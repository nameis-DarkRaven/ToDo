(() => {
const STORAGE_KEY = "todo-workspaces-v1";
const ACTIVE_WORKSPACE_KEY = "todo-active-workspace-v1";
const GLOBAL_APPEARANCE_KEY = "todo-global-appearance-v1";

function defaultSizes() {
  return {
    "Tasks": { width: 4, height: 22 },
    "Due date calendar": { width: 2, height: 18 },
    "Do date calendar": { width: 2, height: 14 },
    "Weekly calendar": { width: 4, height: 20 },
    "Notes": { width: 2, height: 12 }
  };
}

function freshWorkspace(name) {
  return {
    id: String(Date.now()) + Math.random().toString(16).slice(2),
    name,
    profile: "default",
    modules: [],
    sizes: {},
    items: {},
    customModules: [],
    tasks: [],
    timeEntries: [],
    focusSession: null,
    timerSession: null,
    classes: [],
    overviewOrder: [],
    defaultTasksSeeded: false,
    completed: [],
    themePreset: "default-light",
    appearanceMode: "light",
    mode: "setup"
  };
}

function dateOffset(offset) {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
}

function localDateKey(date = new Date()) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
}

function createDefaultTasks() {
  return [
    { id: "sample-research", title: "Outline research proposal", description: "Draft the outline and collect the references you need.", collection: "Academic", doDate: dateOffset(0), dueDate: dateOffset(0), doTime: "10:00", estimate: 60, priorityType: "label", priorityValue: "Urgent", important: true, done: false },
    { id: "sample-dentist", title: "Book a dentist appointment", description: "Find a time that works and call the office.", collection: "Default", doDate: dateOffset(0), dueDate: dateOffset(2), doTime: "16:30", estimate: 10, priorityType: "number", priorityValue: "2", done: false },
    { id: "sample-calculus", title: "Review calculus problem set", description: "Work through the remaining problems and check the answers.", collection: "Academic", doDate: dateOffset(0), dueDate: dateOffset(3), doTime: "14:00", estimate: 20, priorityType: "color", priorityValue: "purple", done: false },
    { id: "sample-meals", title: "Plan meals for the week", description: "Choose a few dinners and make a grocery list.", collection: "Home", doDate: dateOffset(1), dueDate: dateOffset(4), doTime: "11:00", estimate: 30, priorityType: "label", priorityValue: "Later", done: false },
    { id: "sample-application", title: "Send internship application", description: "Review the cover letter and submit the application.", collection: "Default", doDate: dateOffset(2), dueDate: dateOffset(6), doTime: "15:00", estimate: 60, priorityType: "number", priorityValue: "1", done: false },
    { id: "sample-library", title: "Renew library books", description: "Return the books before they are due.", collection: "Default", doDate: "", dueDate: "", estimate: 0, priorityType: "none", priorityValue: "", done: true },
    { id: "sample-maya", title: "Reply to Maya", description: "Follow up about the weekend plan.", collection: "Default", doDate: "", dueDate: "", estimate: 0, priorityType: "none", priorityValue: "", done: true }
  ];
}

function createAcademicTasks() {
  return [
    { id: "academic-research", title: "Research proposal", course: "WRIT 210", description: "Collect sources and draft a clear proposal outline.", collection: "Academic", doDate: dateOffset(0), dueDate: dateOffset(0), doTime: "10:00", estimate: 60, loggedMinutes: 25, priorityType: "label", priorityValue: "Urgent", done: false },
    { id: "academic-calculus", title: "Calculus problem set", course: "MATH 120", description: "Finish the remaining problems and check your work.", collection: "Academic", doDate: dateOffset(0), dueDate: dateOffset(2), doTime: "14:00", estimate: 90, loggedMinutes: 30, priorityType: "number", priorityValue: "2", done: false },
    { id: "academic-lab", title: "Lab report", course: "BIO 201", description: "Write up the results and attach the figures.", collection: "Academic", doDate: dateOffset(1), dueDate: dateOffset(3), doTime: "11:00", estimate: 120, loggedMinutes: 0, done: false },
    { id: "academic-reading", title: "Chapter 6 reading", course: "BIO 201", description: "Review the chapter and add notes for discussion.", collection: "Academic", doDate: dateOffset(0), dueDate: dateOffset(1), doTime: "09:00", estimate: 60, loggedMinutes: 60, done: true }
  ];
}

class WorkspaceStore {
  constructor() {
    this.workspaces = this.#load();
    let savedActiveId = null;
    try {
      savedActiveId = localStorage.getItem(ACTIVE_WORKSPACE_KEY);
    } catch {}
    this.activeId = this.workspaces.some((workspace) => workspace.id === savedActiveId)
      ? savedActiveId
      : this.workspaces[0].id;
  }

  #load() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      if (Array.isArray(saved) && saved.length) {
        return saved.map((workspace) => {
          const modules = Array.isArray(workspace.modules) ? workspace.modules : [];
          const sizes = workspace.sizes || {};
          if ((workspace.overviewLayoutVersion || 0) < 4) Object.keys(sizes).forEach((name) => { sizes[name] = { ...sizes[name], width: Math.min(6, Math.max(1, Number(sizes[name]?.width) * 2 || 2)) }; });
          if (workspace.mode === "default" && workspace.overviewLayoutVersion !== 3) {
            const preferred = defaultSizes();
            Object.keys(preferred).forEach((name) => {
              const previousDefaultHeight = name === "Due date calendar" ? [14, 16] : [16];
              if (modules.includes(name) && (!sizes[name] || previousDefaultHeight.includes(sizes[name].height))) {
                sizes[name] = { ...(sizes[name] || preferred[name]), height: preferred[name].height };
              }
            });
          }
          let tasks = Array.isArray(workspace.tasks) ? workspace.tasks : [];
          const legacyTasks = workspace.items && Array.isArray(workspace.items.Tasks) ? workspace.items.Tasks : [];
          if (!tasks.length && legacyTasks.length) {
            tasks = legacyTasks.map((title, index) => ({ id: "legacy-" + index + "-" + Date.now(), title, description: "", collection: "Default", doDate: "", dueDate: "", priorityType: "none", priorityValue: "", done: false }));
          } else if (!Array.isArray(workspace.tasks) && workspace.mode === "default" && modules.includes("Tasks")) {
            tasks = createDefaultTasks();
          }
          return {
            ...workspace,
            modules,
            profile: workspace.profile || "default",
            sizes,
            overviewLayoutVersion: 4,
            items: workspace.items || {},
            customModules: Array.isArray(workspace.customModules) ? workspace.customModules : [],
            tasks,
            timeEntries: Array.isArray(workspace.timeEntries) ? workspace.timeEntries : [],
            focusSession: workspace.focusSession || null,
            timerSession: workspace.timerSession || null,
            classes: Array.isArray(workspace.classes) ? workspace.classes : [],
            overviewOrder: Array.isArray(workspace.overviewOrder) ? workspace.overviewOrder : workspace.mode === "default"
              ? ["Tasks", "Due date calendar", "Weekly calendar", "Do date calendar", "Notes"].filter((name) => modules.includes(name))
              : [...modules],
            defaultTasksSeeded: Boolean(workspace.defaultTasksSeeded || tasks.length),
            completed: Array.isArray(workspace.completed) ? workspace.completed : [],
            themePreset: workspace.themePreset || "default-light",
            appearanceMode: workspace.appearanceMode || "light",
            mode: workspace.mode || "setup"
          };
        });
      }
    } catch {}
    return [freshWorkspace("My workspace")];
  }

  #save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.workspaces));
      localStorage.setItem(ACTIVE_WORKSPACE_KEY, this.activeId);
    } catch {}
  }

  get active() {
    return this.workspaces.find((workspace) => workspace.id === this.activeId) || this.workspaces[0];
  }

  get all() {
    return this.workspaces;
  }

  createWorkspace(name) {
    const normalized = name.trim();
    if (!normalized) return { ok: false, error: "Enter a workspace name." };
    if (this.workspaces.some((workspace) => workspace.name.toLocaleLowerCase() === normalized.toLocaleLowerCase())) {
      return { ok: false, error: "That workspace name is already in use. Choose a different name." };
    }
    const workspace = freshWorkspace(normalized);
    this.workspaces.push(workspace);
    this.activeId = workspace.id;
    this.#save();
    return { ok: true, workspace };
  }

  selectWorkspace(id) {
    if (!this.workspaces.some((workspace) => workspace.id === id)) return;
    this.activeId = id;
    this.#save();
  }

  setModules(names, mode = "custom") {
    const workspace = this.active;
    const uniqueNames = [...new Set(names)];
    const selected = new Set(uniqueNames);
    const ordered = workspace.modules.filter((name) => selected.has(name));
    uniqueNames.forEach((name) => {
      if (!ordered.includes(name)) ordered.push(name);
    });
    workspace.modules = ordered;
    workspace.overviewOrder ||= [...workspace.modules];
    const previousOverviewOrder = workspace.overviewOrder.filter((name) => selected.has(name));
    uniqueNames.forEach((name) => {
      if (!previousOverviewOrder.includes(name)) previousOverviewOrder.push(name);
    });
    workspace.overviewOrder = previousOverviewOrder;
    if (mode === "default") {
      const layoutOrder = ["Tasks", "Due date calendar", "Weekly calendar", "Do date calendar", "Notes"];
      workspace.overviewOrder = [...layoutOrder.filter((name) => selected.has(name)), ...workspace.overviewOrder.filter((name) => !layoutOrder.includes(name))];
    }
    workspace.mode = mode;
    workspace.sizes ||= {};
    ordered.forEach((name) => {
      if (!workspace.sizes[name]) workspace.sizes[name] = { width: 2, height: 14 };
    });
    if (mode === "default") {
      if (workspace.overviewLayoutVersion !== 4) Object.assign(workspace.sizes, defaultSizes());
      workspace.overviewLayoutVersion = 4;
    }
    if (mode === "default" && !workspace.defaultTasksSeeded && !workspace.tasks.length) {
      workspace.tasks = createDefaultTasks();
      workspace.defaultTasksSeeded = true;
    }
    Object.keys(workspace.sizes).forEach((name) => {
      if (!selected.has(name)) delete workspace.sizes[name];
    });
    this.#save();
  }

  setProfile(profile) {
    this.active.profile = profile === "academic" || profile === "home" ? profile : "default";
    this.#save();
  }

  seedAcademicTasks() {
    const tasks = this.getTasks();
    if (!tasks.some((task) => task.collection === "Academic")) {
      this.active.tasks = [...tasks, ...createAcademicTasks()];
      this.#save();
    }
  }

  addLoggedTime(taskId, minutes) {
    const task = this.getTask(taskId);
    if (!task) return;
    const amount = Math.max(1, Number(minutes) || 0);
    task.loggedMinutes = (Number(task.loggedMinutes) || 0) + amount;
    this.active.timeEntries ||= [];
    this.active.timeEntries.push({ id: "time-" + Date.now() + Math.random().toString(16).slice(2), taskId, course: task.course || "", activity: task.title, minutes: amount, loggedAt: localDateKey() });
    this.#save();
  }

  startFocus({ taskId = "", activity = "", trackTime = true } = {}) {
    this.active.focusSession = { taskId, activity, trackTime, durationMs: 25 * 60 * 1000, elapsedMs: 0, startedAt: Date.now(), paused: false };
    this.#save();
  }

  toggleFocus() {
    const session = this.active.focusSession;
    if (!session) return;
    if (session.paused) { session.startedAt = Date.now(); session.paused = false; }
    else { session.elapsedMs += Date.now() - session.startedAt; session.paused = true; }
    this.#save();
  }

  finishFocus() {
    const session = this.active.focusSession;
    if (!session) return;
    const elapsed = session.elapsedMs + (session.paused ? 0 : Date.now() - session.startedAt);
    const minutes = Math.floor(elapsed / 60000);
    if (session.trackTime && minutes > 0) {
      const task = session.taskId ? this.getTask(session.taskId) : null;
      this.active.timeEntries ||= [];
      this.active.timeEntries.push({ id: "time-" + Date.now() + Math.random().toString(16).slice(2), taskId: task ? task.id : "", course: task ? task.course || "" : "", activity: task ? task.title : session.activity || "Focus session", minutes, loggedAt: localDateKey() });
      if (task) task.loggedMinutes = (Number(task.loggedMinutes) || 0) + minutes;
    }
    this.active.focusSession = null;
    this.#save();
  }

  startTaskTimer(taskId) {
    if (!this.getTask(taskId)) return;
    this.active.timerSession = { taskId, startedAt: Date.now() };
    this.#save();
  }

  stopTaskTimer() {
    const timer = this.active.timerSession;
    if (!timer) return 0;
    const minutes = Math.max(1, Math.round((Date.now() - timer.startedAt) / 60000));
    this.addLoggedTime(timer.taskId, minutes);
    this.active.timerSession = null;
    this.#save();
    return minutes;
  }

  addClassMeeting(meeting) {
    const name = String(meeting.name || "").trim();
    const start = String(meeting.start || "");
    const end = String(meeting.end || "");
    if (!name || !start || !end || end <= start) return false;
    this.active.classes ||= [];
    this.active.classes.push({ id: "class-" + Date.now() + Math.random().toString(16).slice(2), name, weekday: Math.max(0, Math.min(6, Number(meeting.weekday))), start, end, location: String(meeting.location || "").trim() });
    this.#save();
    return true;
  }

  deleteClassMeeting(id) {
    this.active.classes = (this.active.classes || []).filter((meeting) => meeting.id !== id);
    this.#save();
  }

  updateTaskSchedule(taskId, schedule) {
    const task = this.getTask(taskId);
    if (!task) return;
    task.doDate = schedule.doDate || "";
    task.doTime = schedule.doTime || "";
    if (schedule.estimate !== undefined && Number.isFinite(Number(schedule.estimate))) {
      task.estimate = Math.max(15, Math.round(Number(schedule.estimate) / 15) * 15);
    }
    this.#save();
  }

  removeModule(name) {
    const workspace = this.active;
    workspace.modules = workspace.modules.filter((moduleName) => moduleName !== name);
    workspace.overviewOrder = (workspace.overviewOrder || []).filter((moduleName) => moduleName !== name);
    delete workspace.sizes[name];
    const custom = (workspace.customModules || []).find((item) => item.name === name);
    if (custom) workspace.customModules = workspace.customModules.filter((item) => item.id !== custom.id);
    if (!workspace.modules.length && workspace.mode !== "setup") workspace.mode = "scratch";
    this.#save();
  }

  reorderModules(sourceName, targetName) {
    const modules = this.active.overviewOrder || this.active.modules;
    const source = modules.indexOf(sourceName);
    const target = modules.indexOf(targetName);
    if (source < 0 || target < 0 || source === target) return;
    modules.splice(target, 0, modules.splice(source, 1)[0]);
    this.#save();
  }

  saveCustomModule({ id = "", name: rawName, lists = [], overviewCard = {} }) {
    const title = String(rawName || "").trim();
    if (!title) return { ok: false, error: "Give this module a name before saving." };
    const existing = id ? this.getCustomModule(id) : null;
    if (this.active.modules.some((moduleName) => moduleName !== existing?.name && moduleName.toLocaleLowerCase() === title.toLocaleLowerCase())) return { ok: false, error: "That module name is already used in this workspace." };
    const previousLists = existing?.lists || [];
    const savedLists = lists.map((list) => {
      const previous = previousLists.find((item) => item.id === list.id);
      return { id: list.id || "list-" + Date.now() + Math.random().toString(16).slice(2), name: String(list.name || "List").trim() || "List", items: previous?.items || [] };
    });
    const module = { id: existing?.id || "custom-" + Date.now() + Math.random().toString(16).slice(2), name: title, lists: savedLists, overviewCard: { showListNames: true, showItems: true, maxItems: 1, listIds: savedLists.map((list) => list.id), ...overviewCard, listIds: Array.isArray(overviewCard.listIds) ? overviewCard.listIds.filter((listId) => savedLists.some((list) => list.id === listId)) : savedLists.map((list) => list.id) } };
    this.active.customModules ||= [];
    if (existing) {
      const oldName = existing.name;
      Object.assign(existing, module);
      if (oldName !== title) {
        this.active.modules = this.active.modules.map((item) => item === oldName ? title : item);
        this.active.overviewOrder = (this.active.overviewOrder || []).map((item) => item === oldName ? title : item);
        if (this.active.sizes[oldName]) { this.active.sizes[title] = this.active.sizes[oldName]; delete this.active.sizes[oldName]; }
      }
    } else {
      this.active.customModules.push(module);
      this.active.modules.push(title);
      this.active.overviewOrder ||= [];
      this.active.overviewOrder.push(title);
      this.active.sizes ||= {};
      this.active.sizes[title] = { width: 2, height: 14 };
    }
    this.#save();
    return { ok: true, module: existing || module };
  }

  getCustomModule(nameOrId) { return (this.active.customModules || []).find((item) => item.id === nameOrId || item.name === nameOrId) || null; }

  renameCustomModule(id, value) {
    const module = this.getCustomModule(id);
    const name = String(value || "").trim();
    if (!module || !name) return { ok: false, error: "Enter a module name." };
    if (this.active.modules.some((item) => item !== module.name && item.toLocaleLowerCase() === name.toLocaleLowerCase())) return { ok: false, error: "That module name is already used." };
    const old = module.name;
    module.name = name;
    this.active.modules = this.active.modules.map((item) => item === old ? name : item);
    this.active.overviewOrder = (this.active.overviewOrder || []).map((item) => item === old ? name : item);
    if (this.active.sizes[old]) { this.active.sizes[name] = this.active.sizes[old]; delete this.active.sizes[old]; }
    if (module.type === "list" && module.lists.length === 1) module.lists[0].name = name;
    this.#save();
    return { ok: true };
  }

  addCustomList(moduleId, name) {
    const module = this.getCustomModule(moduleId), title = String(name || "").trim();
    if (!module || module.type !== "lists" || !title) return;
    module.lists.push({ id: "list-" + Date.now() + Math.random().toString(16).slice(2), name: title, items: [] });
    this.#save();
  }

  addCustomListItem(moduleId, listId, text) {
    const module = this.getCustomModule(moduleId), list = module?.lists.find((item) => item.id === listId), value = String(text || "").trim();
    if (!list || !value) return;
    list.items.push({ id: "item-" + Date.now() + Math.random().toString(16).slice(2), text: value, done: false });
    this.#save();
  }

  toggleCustomListItem(moduleId, listId, itemId) {
    const list = this.getCustomModule(moduleId)?.lists.find((item) => item.id === listId);
    const item = list?.items.find((entry) => entry.id === itemId);
    if (!item) return;
    item.done = !item.done;
    this.#save();
  }

  resizeModule(name, width, height) {
    const size = this.active.sizes[name] || { width: 1, height: 14 };
    this.active.sizes[name] = {
      width: Math.max(1, Math.min(6, width)),
      height: Math.max(8, Math.min(60, height))
    };
    this.#save();
    return size;
  }

  addItem(moduleName, text) {
    const workspace = this.active;
    workspace.items[moduleName] ||= [];
    workspace.items[moduleName].push(text.trim());
    this.#save();
  }

  getItems(moduleName) {
    return this.active.items[moduleName] || [];
  }

  getTasks() {
    return this.active.tasks || [];
  }

  getTask(id) {
    return this.getTasks().find((task) => task.id === id) || null;
  }

  saveTask(task) {
    const tasks = this.active.tasks || (this.active.tasks = []);
    const saved = { ...task, id: task.id || "task-" + Date.now() + Math.random().toString(16).slice(2), done: Boolean(task.done) };
    const index = tasks.findIndex((item) => item.id === saved.id);
    if (index < 0) tasks.push(saved);
    else {
      const previous = tasks[index];
      const difference = (Number(saved.loggedMinutes) || 0) - (Number(previous.loggedMinutes) || 0);
      if (difference > 0) {
        this.active.timeEntries ||= [];
        this.active.timeEntries.push({ id: "time-" + Date.now() + Math.random().toString(16).slice(2), taskId: saved.id, course: saved.course || previous.course || "", activity: saved.title, minutes: difference, loggedAt: localDateKey() });
      }
      tasks[index] = { ...saved, loggedMinutes: saved.loggedMinutes === undefined ? previous.loggedMinutes : saved.loggedMinutes };
    }
    this.#save();
    return saved;
  }

  duplicateTask(id) {
    const task = this.getTask(id);
    if (!task) return null;
    return this.saveTask({
      ...task,
      id: "",
      title: task.title + " (copy)",
      done: false,
      recurrence: task.recurrence || "none",
    });
  }

  toggleTask(id) {
    const task = this.getTask(id);
    if (!task) return;
    task.done = !task.done;
    this.#save();
  }

  deleteTask(id) {
    this.active.tasks = this.getTasks().filter((task) => task.id !== id);
    this.#save();
  }

  getCompleted() {
    return this.active.completed || [];
  }

  toggleCompleted(name) {
    const completed = this.active.completed || (this.active.completed = []);
    this.active.completed = completed.includes(name)
      ? completed.filter((item) => item !== name)
      : [...completed, name];
    this.#save();
  }

  setAppearanceMode(mode) {
    this.#setAppearanceValue("appearanceMode", mode);
  }

  setThemePreset(preset) {
    const current = this.getAppearance();
    this.#setAppearanceValues({ themePreset: preset, appearanceMode: preset === "midnight" ? "dark" : "light", accentColor: current.accentColor || "" });
  }

  setAccentColor(color) {
    if (color && !/^#[0-9a-f]{6}$/i.test(color)) return;
    this.#setAppearanceValue("accentColor", color || "");
  }

  getAppearance() {
    const global = this.#globalAppearance();
    const useGlobal = global.enabled && !global.excludedWorkspaceIds.includes(this.active.id);
    const source = useGlobal ? global : this.active;
    return { preset: source.themePreset || "default-light", mode: source.appearanceMode || "light", accentColor: source.accentColor || "", globalEnabled: global.enabled, excludedWorkspaceIds: [...global.excludedWorkspaceIds] };
  }

  #globalAppearance() {
    try { return { enabled: false, themePreset: "default-light", appearanceMode: "light", accentColor: "", excludedWorkspaceIds: [], ...JSON.parse(localStorage.getItem(GLOBAL_APPEARANCE_KEY) || "{}") }; }
    catch { return { enabled: false, themePreset: "default-light", appearanceMode: "light", accentColor: "", excludedWorkspaceIds: [] }; }
  }

  #setAppearanceValues(values) {
    const global = this.#globalAppearance();
    if (global.enabled && !global.excludedWorkspaceIds.includes(this.active.id)) {
      Object.assign(global, values);
      try { localStorage.setItem(GLOBAL_APPEARANCE_KEY, JSON.stringify(global)); } catch {}
    } else Object.assign(this.active, values);
    this.#save();
  }

  #setAppearanceValue(key, value) { this.#setAppearanceValues({ [key]: value }); }

  setGlobalAppearanceEnabled(enabled) {
    const global = this.#globalAppearance();
    if (enabled) {
      global.themePreset = this.active.themePreset || "default-light";
      global.appearanceMode = this.active.appearanceMode || "light";
      global.accentColor = this.active.accentColor || "";
      global.enabled = true;
      global.excludedWorkspaceIds ||= [];
    } else global.enabled = false;
    try { localStorage.setItem(GLOBAL_APPEARANCE_KEY, JSON.stringify(global)); } catch {}
    this.#save();
  }

  setAppearanceWorkspaceExcluded(id, excluded) {
    const global = this.#globalAppearance();
    const ids = new Set(global.excludedWorkspaceIds || []);
    if (excluded) ids.add(id); else ids.delete(id);
    global.excludedWorkspaceIds = [...ids];
    try { localStorage.setItem(GLOBAL_APPEARANCE_KEY, JSON.stringify(global)); } catch {}
  }

  renameActiveWorkspace(name) {
    const normalized = String(name || "").trim();
    if (!normalized) return { ok: false, error: "Enter a workspace name." };
    if (this.workspaces.some((workspace) => workspace.id !== this.active.id && workspace.name.toLocaleLowerCase() === normalized.toLocaleLowerCase())) return { ok: false, error: "That workspace name is already in use." };
    this.active.name = normalized;
    this.#save();
    return { ok: true };
  }

  resetActiveData() {
    const workspace = this.active;
    workspace.tasks = []; workspace.items = {}; workspace.timeEntries = []; workspace.completed = [];
    workspace.classes = []; workspace.focusSession = null; workspace.timerSession = null;
    workspace.routines = []; workspace.travelPlans = []; workspace.notes = [];
    (workspace.customModules || []).forEach((module) => (module.lists || []).forEach((list) => { list.items = []; }));
    this.#save();
  }

  deleteActiveWorkspace() {
    if (this.workspaces.length <= 1) return { ok: false, error: "Keep at least one workspace." };
    const index = this.workspaces.findIndex((workspace) => workspace.id === this.activeId);
    this.workspaces.splice(index, 1);
    this.activeId = this.workspaces[Math.max(0, index - 1)].id;
    this.#save();
    return { ok: true };
  }

  setRoutine(routine) {
    this.active.routines ||= [];
    const existing = this.active.routines.findIndex((item) => item.id === routine.id);
    if (existing < 0) this.active.routines.push({ ...routine, id: routine.id || "routine-" + Date.now() });
    else this.active.routines[existing] = { ...routine };
    this.#save();
  }

  deleteRoutine(id) { this.active.routines = (this.active.routines || []).filter((item) => item.id !== id); this.#save(); }

  updateRoutineOccurrence(id, occurrenceDate, { date, time, scope }) {
    const routine = (this.active.routines || []).find((item) => item.id === id);
    if (!routine) return;
    if (scope === "this") {
      routine.overrides ||= {};
      routine.exceptions ||= {};
      routine.exceptions[occurrenceDate] = true;
      routine.overrides[occurrenceDate] = { date: date || occurrenceDate, time: time || "" };
    } else {
      const oldWeekday = new Date(occurrenceDate + "T12:00:00").getDay();
      const newWeekday = new Date((date || occurrenceDate) + "T12:00:00").getDay();
      routine.weekdays = [...new Set((routine.weekdays || []).filter((day) => day !== oldWeekday).concat(newWeekday))].sort();
      routine.time = time || "";
    }
    this.#save();
  }

  saveTravelPlan(plan) {
    this.active.travelPlans ||= [];
    const index = this.active.travelPlans.findIndex((item) => item.id === plan.id);
    const saved = { ...plan, id: plan.id || "trip-" + Date.now() };
    if (index < 0) this.active.travelPlans.push(saved); else this.active.travelPlans[index] = saved;
    this.#save();
  }

  deleteTravelPlan(id) { this.active.travelPlans = (this.active.travelPlans || []).filter((item) => item.id !== id); this.#save(); }

  resetActive() {
    const workspace = this.active;
    workspace.modules = [];
    workspace.sizes = {};
    workspace.mode = "setup";
    this.#save();
  }
}

window.ToDo.WorkspaceStore = WorkspaceStore;
})();
