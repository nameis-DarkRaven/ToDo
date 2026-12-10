(() => {
const { AppShell, CreateWorkspaceDialog, ModulePicker, LaunchPage, ModulePage, OverviewPage, SetupPage, WorkspaceStore } = window.ToDo;
const { DEFAULT_MODULES, ACADEMIC_MODULES, HOME_MODULES } = window.ToDo.data;
const { escapeHtml } = window.ToDo.utils;
class AppController {
  constructor(root) {
    this.root = root;
    this.store = new WorkspaceStore();
    this.shell = new AppShell();
    this.pages = {
      launch: new LaunchPage(),
      setup: new SetupPage(),
      overview: new OverviewPage(),
      module: new ModulePage(),
      tasks: new window.ToDo.TasksPage(),
      notes: new window.ToDo.NotesPage(),
      dueCalendar: new window.ToDo.DueDateCalendarPage(),
      weeklyCalendar: new window.ToDo.WeeklyCalendarPage(),
      appearance: new window.ToDo.AppearancePage(),
      settings: new window.ToDo.SettingsPage(),
      taskEditor: new window.ToDo.TaskEditorPage(),
      academicOverview: new window.ToDo.AcademicOverviewPage(),
      homeOverview: new window.ToDo.HomeOverviewPage(),
      classSchedule: new window.ToDo.ClassSchedulePage(),
      calendarDay: new window.ToDo.CalendarDayPage(),
      householdRoutines: new window.ToDo.HouseholdRoutinesPage(),
      travelPlans: new window.ToDo.TravelPlansPage(),
      library: new window.ToDo.LibraryPage(),
      customModule: new window.ToDo.CustomModulePage()
    };
    this.modulePicker = new ModulePicker();
    this.workspaceDialog = new CreateWorkspaceDialog();
    this.taskDetails = new window.ToDo.TaskDetailsDialog();
    this.searchDialog = new window.ToDo.WorkspaceSearch();
    this.focusDialog = new window.ToDo.FocusDialog();
    this.quickAddDialog = new window.ToDo.QuickAddDialog();
    this.searchQuery = "";
    this.calendarReturnRoute = { type: "overview" };
    this.initialCalendarScrollPending = false;
    this.route = { type: "launch" };
    this.overlay = null;
    this.workspaceMenuOpen = false;
    this.draggedModule = null;
    this.calendarGesture = null;
    this.suppressCalendarClick = false;
    this.taskFilter = "all";
    this.taskCollectionFilter = "all";
    this.taskSort = { ...window.ToDo.utils.DEFAULT_TASK_SORT };
    this.taskSecondarySort = null;
    this.taskImportanceFilter = "all";
    this.academicCourseFilter = "all";
    this.academicStatusFilter = "all";
    this.showTripForm = false;
    this.libraryCategory = "All modules";
    this.libraryQuery = "";
    this.customModuleType = "";
    this.showTaskComposer = false;
    this.showNoteComposer = false;
    this.calendarMonthOffset = 0;
    this.weekOffset = 0;
    this.hideToday = false;
    this.dialogMarkup = null;
    this.taskReturnRoute = { type: "overview" };
    this.root.addEventListener("click", (event) => this.#handleClick(event));
    this.root.addEventListener("submit", (event) => this.#handleSubmit(event));
    this.root.addEventListener("change", (event) => this.#handleChange(event));
    this.root.addEventListener("input", (event) => this.#handleInput(event));
    document.addEventListener("keydown", (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") { event.preventDefault(); this.overlay = "search"; this.render(); }
      if (event.key === "Escape" && (this.overlay || this.dialogMarkup)) { this.overlay = null; this.dialogMarkup = null; this.render(); }
      if ((event.key === "Enter" || event.key === " ") && event.target.matches('[role="button"][data-action="open-calendar-day"]')) { event.preventDefault(); event.target.click(); }
    });
    document.addEventListener("pointerdown", (event) => {
      const popup = this.root.querySelector(".overlay[data-overlay]");
      if (popup && !event.target.closest(".dialog, .workspace-search-dialog")) {
        this.overlay = null;
        this.dialogMarkup = null;
        this.render();
      }
    }, true);
    this.root.addEventListener("dragstart", (event) => this.#handleDragStart(event));
    this.root.addEventListener("dragover", (event) => this.#handleDragOver(event));
    this.root.addEventListener("drop", (event) => this.#handleDrop(event));
    this.root.addEventListener("dragend", () => this.#clearDragStyles());
    this.root.addEventListener("pointerdown", (event) => this.#startResize(event));
    document.addEventListener("click", (event) => {
      this.root.querySelectorAll(".class-add-details[open]").forEach((details) => {
        if (!details.contains(event.target)) details.open = false;
      });
      if (this.workspaceMenuOpen && !event.target.closest(".workspace-menu") && !event.target.closest("#workspaceSelect")) {
        this.workspaceMenuOpen = false;
        this.render();
      }
    });
    this.render();
  }

  render() {
    const renderKey = this.#routeRenderKey();
    const previousScroll = this.lastRenderKey === renderKey ? {
      windowY: window.scrollY,
      containers: [...this.root.querySelectorAll(".module-card-body, .week-calendar-wrap, .class-schedule-wrap, .day-calendar-scroll, .task-table, .overview-notes-list")].map((node) => [node.scrollTop, node.scrollLeft])
    } : null;
    this.#applyTheme();
    if (this.route.type === "launch") {
      this.root.innerHTML = this.pages.launch.render();
      this.lastRenderKey = renderKey;
      return;
    }
    const workspace = this.store.active;
    let content = "";
    if (this.route.type === "setup") content = this.pages.setup.render();
    if (this.route.type === "overview") content = this.pages.overview.render(workspace, this.store, this.taskFilter, this.store.getItems("Notes"), this.showNoteComposer, this.taskSort, this.taskCollectionFilter, this.taskSecondarySort, this.taskImportanceFilter);
    if (this.route.type === "module") content = this.pages.module.render(this.route.name, this.store.getItems(this.route.name));
    if (this.route.type === "tasks") content = this.pages.tasks.render(this.store.getTasks(), this.taskFilter, this.taskSort, this.taskCollectionFilter, this.taskSecondarySort, this.taskImportanceFilter);
    if (this.route.type === "academicTasks") content = this.pages.academicOverview.renderAssignments(this.store.getTasks(), this.taskSort, this.taskSecondarySort, this.academicCourseFilter, this.academicStatusFilter);
    if (this.route.type === "notes") content = this.pages.notes.render(this.store.getItems("Notes"), this.showNoteComposer);
    if (this.route.type === "dueCalendar" || this.route.type === "doCalendar") {
      const collection = this.route.name === "Home calendar" ? "Home" : this.route.name === "Academic calendar" ? "Academic" : null;
      const tasks = collection ? this.store.getTasks().filter((task) => task.collection === collection) : this.store.getTasks();
      content = this.pages.dueCalendar.render(this.calendarMonthOffset, this.hideToday, tasks, this.route.type === "doCalendar" ? "doDate" : "dueDate", collection ? this.route.name : null);
    }
    if (this.route.type === "weeklyCalendar") {
      const tasks = this.route.name === "Study plan" ? this.store.getTasks().filter((task) => task.collection === "Academic") : this.store.getTasks();
      content = this.pages.weeklyCalendar.render(this.weekOffset, this.hideToday, tasks, this.route.name || "Weekly calendar", this.route.name === "Study plan" ? (workspace.classes || []) : []);
    }
    if (this.route.type === "classSchedule") content = this.pages.classSchedule.render(workspace.classes || [], this.weekOffset);
    if (this.route.type === "calendarDay") {
      let tasks = this.store.getTasks();
      if (this.route.collection) tasks = tasks.filter((task) => task.collection === this.route.collection);
      if (this.route.context === "Study plan") tasks = tasks.filter((task) => task.collection === "Academic");
      if (this.route.context === "Class schedule") tasks = [];
      content = this.pages.calendarDay.render(this.route.date, tasks, this.route.dateField || "doDate", this.route.context || "Calendar", workspace.classes || []);
    }
    if (this.route.type === "householdRoutines") content = this.pages.householdRoutines.render(workspace);
    if (this.route.type === "travelPlans") content = this.pages.travelPlans.render({ ...workspace, showTripForm: this.showTripForm });
    if (this.route.type === "appearance") content = this.pages.appearance.render(this.#appearanceSettings(), this.store.all);
    if (this.route.type === "settings") content = this.pages.settings.render(workspace);
    if (this.route.type === "taskEditor") content = this.pages.taskEditor.render(this.store.getTask(this.route.taskId), workspace.profile === "academic" ? "Academic" : workspace.profile === "home" ? "Home" : "Default");
    if (this.route.type === "library") content = this.pages.library.render(workspace, this.libraryCategory, this.libraryQuery);
    if (this.route.type === "customModuleBuilder") content = this.pages.customModule.renderBuilder(this.customModuleType);
    if (this.route.type === "customModule") content = this.pages.customModule.render(this.store.getCustomModule(this.route.id || this.route.name));
    const shellWorkspace = { active: workspace, list: this.store.all, activeId: workspace.id };
    const shellRoute = this.route.type === "overview" && workspace.profile === "academic" ? { ...this.route, name: "Academic overview" } : this.route;
    this.root.innerHTML = this.shell.render({
      workspace: shellWorkspace,
      route: shellRoute,
      content,
      workspaceMenuOpen: this.workspaceMenuOpen,
      focusActive: Boolean(workspace.focusSession),
      trackingActive: Boolean(workspace.timerSession)
    });
    if (previousScroll) {
      const nodes = [...this.root.querySelectorAll(".module-card-body, .week-calendar-wrap, .class-schedule-wrap, .day-calendar-scroll, .task-table, .overview-notes-list")];
      nodes.forEach((node, index) => { const position = previousScroll.containers[index]; if (position) { node.scrollTop = position[0]; node.scrollLeft = position[1]; } });
      window.scrollTo(0, previousScroll.windowY);
    }
    this.lastRenderKey = renderKey;
    if (this.overlay === "search") this.root.insertAdjacentHTML("beforeend", this.searchDialog.render(this.searchQuery, this.store));
    if (this.overlay === "quick-add") this.root.insertAdjacentHTML("beforeend", this.quickAddDialog.render());
    if (this.overlay === "focus") this.root.insertAdjacentHTML("beforeend", this.focusDialog.render(workspace, workspace.focusSession));
    if (this.overlay === "module-picker") this.root.insertAdjacentHTML("beforeend", this.modulePicker.render(workspace.modules));
    if (this.overlay === "create-workspace") this.root.insertAdjacentHTML("beforeend", this.workspaceDialog.render());
    if (this.dialogMarkup) this.root.insertAdjacentHTML("beforeend", this.dialogMarkup);
    if (this.overlay === "module-picker" || this.overlay === "create-workspace") {
      this.root.querySelector(".overlay input")?.focus({ preventScroll: true });
    }
    if (this.overlay === "search") { this.root.querySelector("[data-search-input]")?.focus({ preventScroll: true }); this.root.querySelector("[data-search-input]")?.setSelectionRange(this.searchQuery.length, this.searchQuery.length); }
    if (this.overlay === "focus" && workspace.focusSession) this.#startFocusTicker();
    else if (this.focusTicker) { clearInterval(this.focusTicker); this.focusTicker = null; }
    if (this.route.type === "overview" && workspace.profile === "academic" && workspace.timerSession) this.#startTaskTimerTicker();
    else if (this.taskTimerTicker) { clearInterval(this.taskTimerTicker); this.taskTimerTicker = null; }
    if (this.initialCalendarScrollPending) {
      this.initialCalendarScrollPending = false;
      const renderedRoute = this.route;
      requestAnimationFrame(() => { if (this.route === renderedRoute) this.#scrollCalendarToFirstItem(); });
    }
  }

  #routeRenderKey() {
    const route = this.route || {};
    return [this.store.active?.id, route.type, route.name || "", route.taskId || ""].join("|");
  }

  #scrollCalendarToFirstItem() {
    const targets = [];
    if (this.route.type === "weeklyCalendar") targets.push([this.root.querySelector(".week-calendar-wrap"), ".week-event, .week-class-event"]);
    else if (this.route.type === "classSchedule") targets.push([this.root.querySelector(".class-schedule-wrap"), ".class-meeting"]);
    else if (this.route.type === "calendarDay") targets.push([this.root.querySelector(".day-calendar-scroll"), ".day-time-event, .day-class-event"]);
    else if (this.route.type === "overview") {
      for (const name of ["Do date calendar", "Weekly calendar"]) {
        const card = this.root.querySelector('[data-module-card][data-name="' + CSS.escape(name) + '"]');
        targets.push([card?.querySelector(".module-card-body"), ".overview-calendar-event"]);
      }
    }
    targets.forEach(([container, selector]) => {
      if (!container) return;
      const bounds = container.getBoundingClientRect();
      const first = [...container.querySelectorAll(selector)].reduce((top, item) => Math.min(top, item.getBoundingClientRect().top - bounds.top + container.scrollTop), Infinity);
      if (Number.isFinite(first)) container.scrollTop = Math.max(0, first - 48);
    });
  }

  #renderPreservingScroll() {
    const windowY = window.scrollY;
    const positions = [...this.root.querySelectorAll(".module-card-body, .week-calendar-wrap, .class-schedule-wrap")].map((node) => ({ name: node.closest("[data-name]")?.dataset.name || "", selector: node.classList.contains("module-card-body") ? ".module-card-body" : node.classList.contains("week-calendar-wrap") ? ".week-calendar-wrap" : ".class-schedule-wrap", top: node.scrollTop, left: node.scrollLeft }));
    this.render();
    window.scrollTo(0, windowY);
    positions.forEach((position) => {
      const parent = position.name ? this.root.querySelector('[data-module-card][data-name="' + CSS.escape(position.name) + '"]') : this.root;
      const node = parent?.querySelector(position.selector);
      if (node) { node.scrollTop = position.top; node.scrollLeft = position.left; }
    });
  }

  #startTaskTimerTicker() {
    if (this.taskTimerTicker) clearInterval(this.taskTimerTicker);
    this.taskTimerTicker = setInterval(() => {
      const timer = this.store.active.timerSession;
      const node = this.root.querySelector("[data-tracking-clock]");
      if (!timer || !node) return;
      const elapsed = Math.max(0, Date.now() - timer.startedAt);
      node.textContent = String(Math.floor(elapsed / 60000)).padStart(2, "0") + ":" + String(Math.floor(elapsed / 1000) % 60).padStart(2, "0");
    }, 1000);
  }

  #startFocusTicker() {
    if (this.focusTicker) clearInterval(this.focusTicker);
    this.focusTicker = setInterval(() => {
      const session = this.store.active.focusSession;
      if (!session || session.paused) return;
      const remaining = Math.max(0, session.durationMs - session.elapsedMs - (Date.now() - session.startedAt));
      const node = this.root.querySelector("[data-focus-countdown]");
      if (node) node.textContent = String(Math.floor(Math.ceil(remaining / 1000) / 60)).padStart(2, "0") + ":" + String(Math.ceil(remaining / 1000) % 60).padStart(2, "0");
      if (remaining <= 0) { this.store.finishFocus(); this.overlay = null; this.render(); }
    }, 1000);
  }

  #handleInput(event) {
    if (event.target.matches("[data-library-search]")) {
      this.libraryQuery = event.target.value;
      const selection = event.target.selectionStart;
      this.render();
      const input = this.root.querySelector("[data-library-search]"); input?.focus(); input?.setSelectionRange(selection, selection);
      return;
    }
    if (!event.target.matches("[data-search-input]")) return;
    this.searchQuery = event.target.value;
    const selection = event.target.selectionStart;
    this.render();
    const input = this.root.querySelector("[data-search-input]");
    input?.focus(); input?.setSelectionRange(selection, selection);
  }

  #appearanceSettings() {
    return this.store.getAppearance();
  }

  #applyTheme() {
    const appearance = this.#appearanceSettings();
    let theme = appearance.preset;
    if (appearance.mode === "dark") theme = "midnight";
    if (appearance.mode === "system") {
      const dark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
      theme = dark ? "midnight" : (theme === "midnight" ? "default-light" : theme);
    }
    if (appearance.mode === "light" && theme === "midnight") theme = "default-light";
    if (document.body) {
      document.body.dataset.theme = theme;
      if (appearance.accentColor) document.body.style.setProperty("--blue", appearance.accentColor);
      else document.body.style.removeProperty("--blue");
    }
  }

  #navigateToWorkspace() {
    const mode = this.store.active.mode;
    this.route = mode === "setup" || mode === "prompt" ? { type: "setup" } : { type: "overview" };
    this.initialCalendarScrollPending = this.route.type === "overview";
    this.render();
  }

  #handleClick(event) {
    if (this.suppressCalendarClick && event.target.closest("[data-calendar-event], [data-calendar-unscheduled]")) {
      this.suppressCalendarClick = false;
      return;
    }
    const action = event.target.closest("[data-action]");
    if (!action) return;
    if (action.closest(".workspace-search-dialog") && ["open-task", "read-note", "open-module"].includes(action.dataset.action)) this.overlay = null;
    if (this.workspaceMenuOpen && !action.closest(".workspace-menu") && action.dataset.action !== "toggle-workspaces") {
      this.workspaceMenuOpen = false;
    }
    const name = action.dataset.name;
    switch (action.dataset.action) {
      case "enter":
        this.#navigateToWorkspace();
        break;
      case "overview":
        this.route = { type: "overview" };
        this.initialCalendarScrollPending = true;
        this.render();
        break;
      case "calendar":
        this.route = { type: "weeklyCalendar", name: "Weekly calendar" };
        this.initialCalendarScrollPending = true;
        this.render();
        break;
      case "library":
        this.route = { type: "library" };
        this.libraryCategory = "All modules"; this.libraryQuery = "";
        this.render();
        break;
      case "appearance":
        this.route = { type: "appearance" };
        this.render();
        break;
      case "settings":
        this.route = { type: "settings" };
        this.render();
        break;
      case "toggle-workspaces":
        this.workspaceMenuOpen = !this.workspaceMenuOpen;
        this.render();
        break;
      case "select-workspace":
        this.store.selectWorkspace(action.dataset.id);
        this.workspaceMenuOpen = false;
        this.#navigateToWorkspace();
        break;
      case "create-workspace":
        this.workspaceMenuOpen = false;
        this.overlay = "create-workspace";
        this.render();
        break;
      case "default-setup":
        this.store.setProfile("default");
        this.store.setModules(DEFAULT_MODULES, "default");
        this.route = { type: "overview" };
        this.initialCalendarScrollPending = true;
        this.render();
        break;
      case "academic-setup":
        this.store.setProfile("academic");
        this.store.setModules(ACADEMIC_MODULES, "academic");
        this.store.seedAcademicTasks();
        this.route = { type: "overview" };
        this.initialCalendarScrollPending = true;
        this.render();
        break;
      case "home-setup":
        this.store.setProfile("home");
        this.store.setModules(HOME_MODULES, "home");
        this.route = { type: "overview" };
        this.render();
        break;
      case "pick-from-setup":
      case "pick-modules":
        this.overlay = "module-picker";
        this.render();
        break;
      case "library-category":
        this.libraryCategory = action.dataset.category; this.render(); break;
      case "create-custom-module":
        this.customModuleType = ""; this.route = { type: "customModuleBuilder", name: "Create a module" }; this.render(); break;
      case "choose-custom-type":
        this.customModuleType = action.dataset.type; this.render(); break;
      case "cancel-custom-module":
        this.route = { type: "library" }; this.render(); break;
      case "add-custom-list": {
        const form = action.closest("form"); if (form) this.store.addCustomList(form.dataset.moduleId, new FormData(form).get("name")); this.render(); break;
      }
      case "add-library-module": {
        const modules = [...this.store.active.modules, name];
        this.store.setModules(modules, this.store.active.mode || "custom");
        this.render(); this.showToast(name + " added to this workspace."); break;
      }
      case "scratch-setup":
        this.store.setModules([], "scratch");
        this.route = { type: "overview" };
        this.render();
        break;
      case "apply-modules":
        this.#applyModuleSelection();
        break;
      case "close-overlay":
        this.overlay = null;
        this.render();
        break;
      case "clear-search":
        this.searchQuery = "";
        this.render();
        break;
      case "open-search":
        this.searchQuery = "";
        this.overlay = "search";
        this.render();
        break;
      case "search-sample":
        this.searchQuery = action.dataset.searchSample || "";
        this.render();
        break;
      case "quick-add":
        this.overlay = "quick-add";
        this.render();
        break;
      case "quick-add-task":
        this.overlay = null;
        this.taskReturnRoute = this.route;
        this.route = { type: "taskEditor", taskId: null, name: "New task" };
        this.render();
        break;
      case "quick-add-note":
        this.overlay = null;
        this.showNoteComposer = true;
        this.route = { type: "notes", name: "Notes" };
        this.render();
        break;
      case "start-focus":
        this.overlay = "focus";
        this.render();
        break;
      case "open-focus":
        this.overlay = "focus";
        this.render();
        break;
      case "toggle-focus":
        this.store.toggleFocus();
        this.render();
        break;
      case "finish-focus":
        this.store.finishFocus();
        this.overlay = null;
        this.render();
        break;
      case "open-module":
        this.route = this.#moduleRoute(name);
        this.initialCalendarScrollPending = this.route.type === "weeklyCalendar" || this.route.type === "classSchedule";
        this.render();
        break;
      case "open-calendar-day": {
        const context = action.dataset.calendarContext || this.route.name || "Calendar";
        const collection = context === "Academic calendar" ? "Academic" : context === "Home calendar" ? "Home" : "";
        this.calendarReturnRoute = this.route;
        this.route = { type: "calendarDay", name: "Day", date: action.dataset.date, dateField: action.dataset.dateField || "doDate", context, collection };
        this.initialCalendarScrollPending = action.dataset.dateField === "doDate" || context === "Class schedule" || context === "Study plan";
        this.render();
        break;
      }
      case "back-calendar":
        this.route = this.calendarReturnRoute || { type: "overview" };
        this.render();
        break;
      case "day-prev":
      case "day-next": {
        const date = new Date(this.route.date + "T12:00:00");
        date.setDate(date.getDate() + (action.dataset.action === "day-prev" ? -1 : 1));
        this.route = { ...this.route, date: [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-") };
        this.render();
        break;
      }
      case "day-today": {
        const date = new Date();
        this.route = { ...this.route, date: [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-") };
        this.render();
        break;
      }
      case "remove-module":
        this.store.removeModule(name);
        if (this.route.name === name) this.route = { type: "overview" };
        this.render();
        break;
      case "reset":
        this.store.resetActive();
        this.route = { type: "setup" };
        this.render();
        break;
      case "task-filter":
        this.taskFilter = action.dataset.filter;
        this.render();
        break;
      case "set-global-appearance":
        this.store.setGlobalAppearanceEnabled(action.dataset.enabled === "true"); this.render(); break;
      case "reset-workspace-data":
        if (window.confirm("Clear the saved data in this workspace? This cannot be undone.")) { this.store.resetActiveData(); this.render(); } break;
      case "delete-workspace":
        if (window.confirm("Delete this workspace? This cannot be undone.")) { const result = this.store.deleteActiveWorkspace(); if (!result.ok) this.showToast(result.error); else this.#navigateToWorkspace(); } break;
      case "delete-routine":
        this.store.deleteRoutine(action.dataset.id); this.render(); break;
      case "edit-routine-occurrence":
        this.dialogMarkup = '<div class="overlay" data-overlay><section class="dialog" role="dialog" aria-modal="true"><h2>Edit scheduled routine</h2><form data-form="edit-routine-occurrence" data-id="' + escapeHtml(action.dataset.id) + '" data-occurrence="' + escapeHtml(action.dataset.date) + '"><label>Repeat on<input type="date" name="date" value="' + escapeHtml(action.dataset.date) + '" required></label><label>At time<input type="time" name="time" value="' + escapeHtml(action.dataset.time || '') + '"></label><fieldset><legend>Apply changes to</legend><label><input type="radio" name="scope" value="this" checked> This time only</label><label><input type="radio" name="scope" value="series"> Every occurrence</label></fieldset><div class="dialog-actions"><button type="button" class="button button-secondary" data-action="close-dialog">Cancel</button><button class="button button-primary">Save changes</button></div></form></section></div>';
        this.render(); break;
      case "toggle-trip-form":
        this.showTripForm = !this.showTripForm; this.render(); break;
      case "delete-travel-plan":
        this.store.deleteTravelPlan(action.dataset.id); this.render(); break;
      case "toggle-custom-item":
        this.store.toggleCustomListItem(action.dataset.moduleId, action.dataset.listId, action.dataset.itemId); this.render(); break;
      case "sort-tasks": {
        const key = action.dataset.sortKey;
        this.taskSort = this.taskSort.key === key
          ? { key, direction: this.taskSort.direction === "asc" ? "desc" : "asc" }
          : { key, direction: "asc" };
        this.render();
        break;
      }
      case "toggle-sort-direction":
        this.taskSort = { key: action.dataset.sortKey || this.taskSort.key, direction: (action.dataset.sortDirection || this.taskSort.direction) === "asc" ? "desc" : "asc" };
        this.render();
        break;
      case "start-task-timer": {
        const taskId = action.closest("form")?.querySelector('[name="taskId"]')?.value;
        if (taskId) this.store.startTaskTimer(taskId);
        this.render();
        break;
      }
      case "stop-task-timer":
        this.store.stopTaskTimer();
        this.render();
        this.showToast("Tracked time added to the assignment.");
        break;
      case "delete-class-meeting":
        this.store.deleteClassMeeting(action.dataset.id);
        this.render();
        break;
      case "toggle-task":
        this.store.toggleTask(action.dataset.taskId);
        this.render();
        break;
      case "open-task": {
        const sourceTask = this.store.getTask(action.dataset.taskId);
        const task = sourceTask && action.dataset.occurrenceDate
          ? { ...sourceTask, doDate: action.dataset.taskDoDate || sourceTask.doDate, dueDate: action.dataset.taskDueDate || sourceTask.dueDate }
          : sourceTask;
        if (task) {
          this.dialogMarkup = this.taskDetails.render(task);
          this.render();
        }
        break;
      }
      case "duplicate-task": {
        const copy = this.store.duplicateTask(action.dataset.taskId);
        if (copy) this.dialogMarkup = this.taskDetails.render(copy);
        this.render();
        break;
      }
      case "new-task":
        this.taskReturnRoute = this.route;
        this.route = { type: "taskEditor", taskId: null, name: "New task" };
        this.render();
        break;
      case "new-academic-task":
        this.taskReturnRoute = this.route;
        this.route = { type: "taskEditor", taskId: null, name: "New assignment" };
        this.render();
        break;
      case "open-home-modules":
        this.overlay = "module-picker";
        this.render();
        break;
      case "edit-task":
        this.taskReturnRoute = this.route;
        this.dialogMarkup = null;
        this.route = { type: "taskEditor", taskId: action.dataset.taskId, name: (this.store.getTask(action.dataset.taskId) || {}).title || "New task" };
        this.render();
        break;
      case "cancel-task-editor":
        this.route = this.taskReturnRoute || { type: "overview" };
        this.render();
        break;
      case "toggle-note-composer":
        this.showNoteComposer = !this.showNoteComposer;
        this.render();
        break;
      case "read-note":
        this.dialogMarkup = '<div class="overlay" data-overlay><section class="dialog" role="dialog" aria-modal="true"><h2>' + escapeHtml(action.dataset.title) + '</h2><p class="note-read-dialog">' + escapeHtml(action.dataset.body) + '</p><div class="dialog-actions"><button class="button button-primary" data-action="close-dialog">Close</button></div></section></div>';
        this.render();
        break;
      case "close-dialog":
        this.dialogMarkup = null;
        this.render();
        break;
      case "hide-notes":
        this.store.removeModule("Notes");
        this.route = { type: "overview" };
        this.render();
        break;
      case "browse-notes":
        this.showToast("Showing the Default collection.");
        break;
      case "calendar-tab":
        if (action.dataset.tab === "due") this.route = { type: "dueCalendar", name: "Due date calendar" };
        else if (action.dataset.tab === "week") this.route = { type: "weeklyCalendar", name: "Weekly calendar" };
        else this.route = { type: "doCalendar", name: "Do date calendar" };
        this.initialCalendarScrollPending = this.route.type === "weeklyCalendar";
        this.render();
        break;
      case "month-prev":
        this.calendarMonthOffset -= 1;
        this.render();
        break;
      case "month-next":
        this.calendarMonthOffset += 1;
        this.render();
        break;
      case "week-prev":
        this.weekOffset -= 1;
        this.render();
        break;
      case "week-next":
        this.weekOffset += 1;
        this.render();
        break;
      case "week-today":
        this.weekOffset = 0;
        this.hideToday = false;
        this.render();
        break;
      case "toggle-hide-today":
        this.hideToday = !this.hideToday;
        this.render();
        break;
      case "open-tasks":
        this.route = { type: "tasks", name: "Tasks" };
        this.render();
        break;
      case "set-appearance-mode":
        this.store.setAppearanceMode(action.dataset.mode);
        this.render();
        break;
      case "set-preset":
        this.store.setThemePreset(action.dataset.preset);
        this.render();
        break;
      case "set-accent-color":
        this.store.setAccentColor(action.dataset.color);
        this.render();
        break;
      case "reset-appearance":
        this.store.setThemePreset("default-light");
        this.store.setAccentColor("");
        this.store.setAppearanceMode("light");
        this.render();
        break;
    }
  }

  #handleChange(event) {
    const accentPicker = event.target.closest("[data-accent-picker]");
    if (accentPicker) {
      this.store.setAccentColor(accentPicker.value);
      this.render();
      return;
    }
    const collectionFilter = event.target.closest("[data-collection-filter]");
    if (collectionFilter) {
      this.taskCollectionFilter = collectionFilter.value;
      this.render();
      return;
    }
    const secondarySort = event.target.closest("[data-secondary-sort]");
    if (secondarySort) { this.taskSecondarySort = secondarySort.value ? { key: secondarySort.value, direction: "asc" } : null; this.render(); return; }
    const importanceFilter = event.target.closest("[data-importance-filter]");
    if (importanceFilter) { this.taskImportanceFilter = importanceFilter.value; this.render(); return; }
    const excluded = event.target.closest("[data-appearance-exclude]");
    if (excluded) { this.store.setAppearanceWorkspaceExcluded(excluded.dataset.appearanceExclude, excluded.checked); this.render(); return; }
    const academicFilter = event.target.closest("[data-academic-filter]");
    if (academicFilter) { if (academicFilter.dataset.academicFilter === "course") this.academicCourseFilter = academicFilter.value; else this.academicStatusFilter = academicFilter.value; this.render(); return; }
    const academicSecondary = event.target.closest("[data-academic-secondary-sort]");
    if (academicSecondary) { this.taskSecondarySort = academicSecondary.value ? { key: academicSecondary.value, direction: "asc" } : null; this.render(); return; }
    const sortSelect = event.target.closest("[data-sort-select]");
    if (sortSelect) {
      const allowed = sortSelect.dataset.sortOptions ? sortSelect.dataset.sortOptions.split(",") : [];
      if (allowed.includes(sortSelect.value)) this.taskSort = { key: sortSelect.value, direction: "asc" };
      this.render();
      return;
    }
    const typeSelect = event.target.closest("[data-priority-type]");
    if (!typeSelect) return;
    const valueSelect = this.root.querySelector("[data-priority-value]");
    if (!valueSelect) return;
    const current = valueSelect.value;
    valueSelect.innerHTML = window.ToDo.TaskEditorPage.priorityOptions(typeSelect.value, current);
    valueSelect.disabled = typeSelect.value === "none";
  }

  #moduleRoute(name) {
    const customModule = this.store.getCustomModule(name);
    if (customModule) return { type: "customModule", name: customModule.name, id: customModule.id };
    if (name === "Household routines") return { type: "householdRoutines", name };
    if (name === "Travel plans") return { type: "travelPlans", name };
    if (name === "Tasks") return { type: "tasks", name };
    if (name === "Academic ToDo list") return { type: "academicTasks", name };
    if (name === "Class schedule") return { type: "classSchedule", name };
    if (name === "Study plan") return { type: "weeklyCalendar", name };
    if (name === "Class time tracking") return { type: "overview", name: "Academic overview" };
    if (name === "Academic calendar") return { type: "dueCalendar", name };
    if (name === "Home calendar") return { type: "dueCalendar", name };
    if (name === "Notes") return { type: "notes", name };
    if (name === "Due date calendar") return { type: "dueCalendar", name };
    if (name === "Do date calendar") return { type: "doCalendar", name };
    if (name === "Weekly calendar") return { type: "weeklyCalendar", name };
    return { type: "module", name };
  }

  #applyModuleSelection() {
    const selected = [...this.root.querySelectorAll(".module-picker-grid input:checked")].map((input) => input.value);
    const removedCurrentPage = this.route.name && !selected.includes(this.route.name);
    this.store.setModules(selected, selected.length ? "custom" : "scratch");
    this.overlay = null;
    if (removedCurrentPage) this.route = { type: "overview" };
    else if (this.route.type === "setup") this.route = { type: "overview" };
    this.render();
  }

  #handleSubmit(event) {
    const form = event.target.closest("form[data-form]");
    if (!form) return;
    event.preventDefault();
    if (form.dataset.form === "create-workspace") {
      const result = this.store.createWorkspace(new FormData(form).get("workspaceName"));
      if (!result.ok) {
        form.querySelector(".form-error").textContent = result.error;
        form.querySelector("input").focus();
        return;
      }
      this.overlay = null;
      this.route = { type: "setup" };
      this.render();
      return;
    }
    if (form.dataset.form === "rename-workspace") {
      const result = this.store.renameActiveWorkspace(new FormData(form).get("workspaceName"));
      if (!result.ok) { this.showToast(result.error); return; }
      this.render(); this.showToast("Workspace renamed."); return;
    }
    if (form.dataset.form === "create-custom-module") {
      const data = new FormData(form), result = this.store.createCustomModule(data.get("name"), data.get("type"));
      if (!result.ok) { this.showToast(result.error); return; }
      this.customModuleType = ""; this.route = { type: "customModule", name: result.module.name, id: result.module.id }; this.render(); return;
    }
    if (form.dataset.form === "rename-custom-module") {
      const result = this.store.renameCustomModule(form.dataset.id, new FormData(form).get("name"));
      if (!result.ok) { this.showToast(result.error); return; }
      const custom = this.store.getCustomModule(form.dataset.id); this.route = { ...this.route, name: custom.name }; this.render(); return;
    }
    if (form.dataset.form === "add-custom-list") { this.store.addCustomList(form.dataset.moduleId, new FormData(form).get("name")); this.render(); return; }
    if (form.dataset.form === "add-custom-list-item") { this.store.addCustomListItem(form.dataset.moduleId, form.dataset.listId, new FormData(form).get("text")); this.render(); return; }
    if (form.dataset.form === "save-routine") {
      const data = new FormData(form);
      const weekdays = data.getAll("weekdays").map(Number);
      const today = new Date(); const todayKey = [today.getFullYear(),String(today.getMonth()+1).padStart(2,"0"),String(today.getDate()).padStart(2,"0")].join("-");
      this.store.setRoutine({ title: String(data.get("title") || "").trim(), weekdays, oneOffDate: weekdays.length ? "" : todayKey, time: String(data.get("time") || ""), endDate: String(data.get("endDate") || ""), startDate: todayKey, exceptions: {}, overrides: {} });
      this.render(); return;
    }
    if (form.dataset.form === "edit-routine-occurrence") {
      const data = new FormData(form);
      this.store.updateRoutineOccurrence(form.dataset.id, form.dataset.occurrence, { date: String(data.get("date") || ""), time: String(data.get("time") || ""), scope: String(data.get("scope") || "this") });
      this.dialogMarkup = null; this.render(); return;
    }
    if (form.dataset.form === "save-travel-plan") {
      const data = new FormData(form);
      this.store.saveTravelPlan({ destination: String(data.get("destination") || "").trim(), when: String(data.get("when") || ""), how: String(data.get("how") || ""), notes: String(data.get("notes") || "") });
      this.showTripForm = false; this.render(); return;
    }
    if (form.dataset.form === "start-focus") {
      const data = new FormData(form);
      this.store.startFocus({ taskId: String(data.get("taskId") || ""), activity: String(data.get("activity") || "").trim(), trackTime: data.get("trackTime") === "true" });
      this.overlay = "focus";
      this.render();
      return;
    }
    if (form.dataset.form === "add-class-meeting") {
      const data = new FormData(form);
      if (this.store.addClassMeeting({ name: data.get("name"), weekday: data.get("weekday"), start: data.get("start"), end: data.get("end"), location: data.get("location") })) this.render();
      else this.showToast("Add an end time after the class starts.");
      return;
    }
    if (form.dataset.form === "time-tracker") {
      const data = new FormData(form);
      const taskId = String(data.get("taskId") || "");
      const minutes = Number(data.get("minutes")) || 0;
      if (taskId && minutes > 0) { this.store.addLoggedTime(taskId, minutes); this.render(); this.showToast("Time added to assignment."); }
      return;
    }
    if (form.dataset.form === "add-item") {
      const value = new FormData(form).get("item");
      if (!value || !String(value).trim()) return;
      this.store.addItem(this.route.name, String(value));
      this.render();
      return;
    }
    if (form.dataset.form === "task-editor") {
      const data = new FormData(form);
      const existingTask = this.store.getTask(String(data.get("id") || ""));
      const saved = this.store.saveTask({
        id: String(data.get("id") || ""),
        title: String(data.get("title") || "").trim(),
        description: String(data.get("description") || "").trim(),
        doDate: String(data.get("doDate") || ""),
        dueDate: String(data.get("dueDate") || ""),
        doTime: String(data.get("doTime") || ""),
        estimate: Number(data.get("estimate")) || 0,
        collection: String(data.get("collection") || "Default"),
        course: String(data.get("course") || "").trim(),
        loggedMinutes: Number(existingTask && existingTask.loggedMinutes) || 0,
        important: data.get("important") === "true",
        priorityType: String(data.get("priorityType") || "none"),
        priorityValue: String(data.get("priorityValue") || ""),
        recurrence: String(data.get("recurrence") || "none"),
        done: data.get("done") === "true"
      });
      this.route = this.taskReturnRoute || { type: "tasks", name: "Tasks" };
      this.render();
      return;
    }
    if (form.dataset.form === "add-note") {
      const data = new FormData(form);
      const title = String(data.get("title") || "").trim();
      const body = String(data.get("body") || "").trim();
      if (!title || !body) return;
      this.store.addItem("Notes", title + "\n" + body);
      this.showNoteComposer = false;
      this.render();
    }
  }

  #handleDragStart(event) {
    const card = event.target.closest("[data-module-card]");
    if (!card) return;
    if (!event.target.closest(".drag-handle") || event.target.closest("[data-calendar-event], [data-calendar-unscheduled]")) {
      event.preventDefault();
      return;
    }
    this.draggedModule = card.dataset.name;
    card.classList.add("dragging");
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", this.draggedModule);
  }

  #handleDragOver(event) {
    const card = event.target.closest("[data-module-card]");
    if (!card || !this.draggedModule || card.dataset.name === this.draggedModule) return;
    event.preventDefault();
    this.root.querySelectorAll(".drag-target").forEach((item) => item.classList.remove("drag-target"));
    card.classList.add("drag-target");
  }

  #handleDrop(event) {
    const card = event.target.closest("[data-module-card]");
    if (!card || !this.draggedModule) return;
    event.preventDefault();
    this.store.reorderModules(this.draggedModule, card.dataset.name);
    this.draggedModule = null;
    this.render();
  }

  #clearDragStyles() {
    this.draggedModule = null;
    this.root.querySelectorAll(".dragging, .drag-target").forEach((item) => item.classList.remove("dragging", "drag-target"));
  }

  #startResize(event) {
    const resizeGrip = event.target.closest("[data-calendar-resize]");
    const calendarTask = event.target.closest("[data-calendar-event], [data-calendar-unscheduled]");
    if (calendarTask && (resizeGrip || calendarTask.hasAttribute("data-calendar-event") || calendarTask.hasAttribute("data-calendar-unscheduled"))) {
      this.#startCalendarGesture(event, calendarTask, Boolean(resizeGrip));
      return;
    }
    const handle = event.target.closest("[data-action='resize-module']");
    if (!handle) return;
    event.preventDefault();
    const card = handle.closest("[data-module-card]");
    const startX = event.clientX;
    const startY = event.clientY;
    const originalWidth = Number(card.dataset.width);
    const originalHeight = Number(card.dataset.height);
    const update = (moveEvent) => {
      const grid = card.parentElement;
      const sectionWidth = Math.max(70, grid.clientWidth / 6);
      const width = Math.max(1, Math.min(6, originalWidth + Math.round((moveEvent.clientX - startX) / sectionWidth)));
      const height = Math.max(8, Math.min(60, originalHeight + Math.round((moveEvent.clientY - startY) / 90)));
      card.dataset.width = width;
      card.dataset.height = height;
      card.style.setProperty("--col-span", width);
      card.style.setProperty("--row-span", height);
    };
    const finish = (upEvent) => {
      document.removeEventListener("pointermove", update);
      document.removeEventListener("pointerup", finish);
      const width = Number(card.dataset.width);
      const height = Number(card.dataset.height);
      this.store.resizeModule(card.dataset.name, width, height);
      this.#renderPreservingScroll();
    };
    document.addEventListener("pointermove", update);
    document.addEventListener("pointerup", finish, { once: true });
  }

  #startCalendarGesture(event, source, resizing) {
    if (event.button !== 0) return;
    const lane = source.closest("[data-time-lane]");
    const startMinute = Number(source.dataset.startMinute);
    const duration = Number(source.dataset.duration) || 30;
    const sourceBounds = source.getBoundingClientRect();
    const sourceTask = this.store.getTask(source.dataset.taskId);
    const sourceDay = source.dataset.date || sourceTask?.doDate || "";
    const occurrenceStartDate = source.dataset.taskDoDate || sourceTask?.doDate || "";
    const dayNumber = (value) => { const [year, month, day] = value.split("-").map(Number); return Date.UTC(year, month - 1, day) / 86400000; };
    const taskStartMinute = sourceTask?.doTime ? sourceTask.doTime.split(":").map(Number).reduce((hour, minute) => hour * 60 + minute) : (Number.isFinite(startMinute) ? startMinute : 0);
    const sourceOffset = occurrenceStartDate && sourceDay ? Math.max(0, dayNumber(sourceDay) - dayNumber(occurrenceStartDate)) : 0;
    const resizeOffsetMinutes = Math.max(0, sourceOffset * 1440 + (Number.isFinite(startMinute) ? startMinute : 0) - taskStartMinute);
    const gesture = {
      source,
      taskId: source.dataset.taskId,
      date: source.dataset.date || "",
      startMinute: Number.isFinite(startMinute) ? startMinute : null,
      duration,
      totalDuration: Math.max(15, Number(this.store.getTask(source.dataset.taskId)?.estimate) || duration),
      resizeOffsetMinutes,
      resizing,
      scrollContainer: source.closest(".module-card-body, .week-calendar-wrap"),
      pointerOffset: lane && !resizing ? Math.max(0, event.clientY - sourceBounds.top) : 0,
      pointerX: event.clientX,
      pointerY: event.clientY,
      moved: false,
      targetLane: lane,
      nextStart: Number.isFinite(startMinute) ? startMinute : 0,
      nextDuration: duration,
      ghost: document.createElement("div"),
    };
    if (!gesture.taskId) return;
    if (resizing) event.preventDefault();
    gesture.ghost.className = "overview-calendar-event calendar-event-ghost";
    gesture.ghost.innerHTML = '<span class="overview-event-copy"><strong>' + (source.querySelector("strong")?.textContent || source.querySelector("span")?.textContent || "Task") + '</strong><small></small></span>';
    (lane || source.parentElement).append(gesture.ghost);
    this.calendarGesture = gesture;

    const update = (moveEvent) => {
      const viewport = gesture.scrollContainer?.getBoundingClientRect();
      if (!gesture.resizing && viewport && moveEvent.clientY < viewport.top + 32) gesture.scrollContainer.scrollTop -= 18;
      else if (!gesture.resizing && viewport && moveEvent.clientY > viewport.bottom - 32) gesture.scrollContainer.scrollTop += 18;
      const target = document.elementFromPoint(moveEvent.clientX, moveEvent.clientY);
      const targetLane = gesture.resizing ? lane : target?.closest("[data-time-lane]");
      if (!targetLane) return;
      const bounds = targetLane.getBoundingClientRect();
      const rawY = moveEvent.clientY - bounds.top;
      const y = Math.max(0, Math.min(bounds.height, rawY));
      const snap = (minutes) => Math.max(0, Math.min(1439, Math.round(minutes / 15) * 15));
      let nextStart;
      let nextDuration = gesture.duration;
      if (gesture.resizing) {
        nextStart = gesture.startMinute || 0;
        nextDuration = Math.max(15, Math.min(10080, Math.round(((rawY + bounds.top - sourceBounds.top) / 0.8) / 15) * 15));
      } else {
        const grabOffset = lane ? gesture.pointerOffset : 12;
        nextStart = snap((y - grabOffset) / 0.8);
      }
      gesture.moved ||= Math.abs(moveEvent.clientX - gesture.pointerX) > 3 || Math.abs(moveEvent.clientY - gesture.pointerY) > 3 || Math.abs(nextStart - (gesture.startMinute ?? nextStart)) >= 5 || Math.abs(nextDuration - gesture.duration) >= 5 || targetLane.dataset.date !== gesture.date;
      gesture.targetLane = targetLane;
      gesture.date = targetLane.dataset.date;
      gesture.nextStart = nextStart;
      gesture.nextDuration = nextDuration;
      gesture.ghost.style.setProperty("--event-start", nextStart);
      gesture.ghost.style.setProperty("--event-duration", nextDuration);
      gesture.ghost.style.setProperty("--collection-color", source.style.getPropertyValue("--collection-color") || "var(--blue)");
      if (gesture.ghost.parentElement !== targetLane) targetLane.append(gesture.ghost);
      gesture.ghost.querySelector("small").textContent = this.#formatCalendarTime(nextStart) + " · " + nextDuration + " min";
      gesture.ghost.style.height = "max(30px,calc(var(--event-duration) * .8px))";
      gesture.ghost.style.top = "calc(var(--event-start) * .8px)";
    };

    const finish = (upEvent) => {
      document.removeEventListener("pointermove", update);
      document.removeEventListener("pointerup", finish);
      gesture.ghost.remove();
      if (gesture.moved && gesture.targetLane) {
        const minutes = gesture.resizing ? gesture.startMinute || 0 : gesture.nextStart;
        const schedule = {
          doDate: gesture.date,
          doTime: this.#formatCalendarTime(minutes, true),
        };
        if (gesture.resizing) schedule.estimate = Math.max(15, gesture.resizeOffsetMinutes + gesture.nextDuration);
        this.store.updateTaskSchedule(gesture.taskId, schedule);
        this.suppressCalendarClick = true;
        setTimeout(() => { this.suppressCalendarClick = false; }, 300);
        if (gesture.resizing) {
          this.root.querySelectorAll('[data-calendar-event][data-task-id="' + CSS.escape(gesture.taskId) + '"]').forEach((eventNode) => {
            eventNode.dataset.duration = String(gesture.nextDuration);
            eventNode.style.setProperty("--event-duration", gesture.nextDuration);
            const label = eventNode.querySelector("small, span");
            if (label) label.textContent = this.#formatCalendarTime(gesture.startMinute || 0) + " · " + gesture.nextDuration + " min";
          });
        }
        this.#renderPreservingScroll();
      }
      this.calendarGesture = null;
    };
    document.addEventListener("pointermove", update);
    document.addEventListener("pointerup", finish, { once: true });
  }

  #formatCalendarTime(minutes, valueOnly = false) {
    const clamped = Math.max(0, Math.min(1439, Math.round(minutes / 15) * 15));
    const hours = Math.floor(clamped / 60);
    const mins = clamped % 60;
    if (valueOnly) return String(hours).padStart(2, "0") + ":" + String(mins).padStart(2, "0");
    return (hours % 12 || 12) + ":" + String(mins).padStart(2, "0") + (hours >= 12 ? " PM" : " AM");
  }

  showToast(message) {
    this.root.querySelector(".toast")?.remove();
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;
    document.body.append(toast);
    setTimeout(() => toast.remove(), 2200);
  }
}

window.ToDo.AppController = AppController;
})();
