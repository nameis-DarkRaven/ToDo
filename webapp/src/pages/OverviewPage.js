(() => {
  const { MODULE_DESCRIPTIONS } = window.ToDo.data;
  const { SAMPLE_NOTES } = window.ToDo.data;
  const { escapeHtml } = window.ToDo.utils;
  const COLLECTION_COLORS = Object.fromEntries(
    window.ToDo.data.COLLECTIONS.map((collection) => [
      collection.name,
      collection.color,
    ]),
  );

  function todayValue() {
    const date = new Date();
    return [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, "0"),
      String(date.getDate()).padStart(2, "0"),
    ].join("-");
  }

  function formatDate(value) {
    if (!value) return "—";
    if (value === todayValue()) return "Today";
    const date = new Date(value + "T12:00:00");
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    if (date.toDateString() === tomorrow.toDateString()) return "Tomorrow";
    return new Intl.DateTimeFormat(undefined, {
      month: "short",
      day: "numeric",
    }).format(date);
  }

  function collectionDot(task) {
    const color =
      COLLECTION_COLORS[task.collection] || COLLECTION_COLORS.Custom;
    return (
      '<span class="collection-dot" style="--collection-color:' +
      color +
      '" title="' +
      escapeHtml(task.collection || "Default") +
      '"></span>'
    );
  }

  function sortHeader(label, key, sort) {
    const marker = sort.key === key ? (sort.direction === "asc" ? " ↑" : " ↓") : "";
    return '<button class="overview-sort-header" data-action="sort-tasks" data-sort-key="' + key + '">' + label + marker + '</button>';
  }

  function taskTable(tasks, filter, sort, collectionFilter, secondarySort = null, importanceFilter = "all") {
    const sortableColumns = ["title", "doDate", "dueDate"];
    sort = sortableColumns.includes(sort.key) ? sort : window.ToDo.utils.DEFAULT_TASK_SORT;
    const today = todayValue();
    const collectionTasks = collectionFilter === "all" ? tasks : tasks.filter((task) => task.collection === collectionFilter);
    let visible =
      filter === "completed"
        ? collectionTasks.filter((task) => task.done)
        : filter === "all" ? collectionTasks : collectionTasks.filter((task) => !task.done);
    if (filter === "today")
      visible = collectionTasks.filter(
        (task) =>
          !task.done && (task.doDate === today || task.dueDate === today),
      );
    if (filter === "upcoming")
      visible = collectionTasks.filter(
        (task) => !task.done && (task.doDate > today || task.dueDate > today),
      );
    if (importanceFilter === "important") visible = visible.filter((task) => task.important);
    if (importanceFilter === "not-important") visible = visible.filter((task) => !task.important);
    const completed = collectionTasks.filter((task) => task.done).length;
    const rows = window.ToDo.utils.sortTasks(visible, sort, secondarySort)
      .map(
        (task) =>
          '<div class="overview-task-row"><button class="overview-task-check ' +
          (task.done ? "checked" : "") +
          '" data-action="toggle-task" data-task-id="' +
          escapeHtml(task.id) +
          '" aria-label="Complete ' +
          escapeHtml(task.title) +
          '"></button>' +
          '<span class="overview-task-name-cell">' +
          collectionDot(task) +
          '<button class="overview-task-title" data-action="open-task" data-task-id="' +
          escapeHtml(task.id) +
          '">' +
          escapeHtml(task.title) +
          "</button></span>" +
          '<span class="overview-task-date">' +
          formatDate(task.doDate) +
          '</span><span class="overview-task-date"><span class="' +
          (task.dueDate === todayValue() ? "due-date-today" : "") +
          '">' +
          formatDate(task.dueDate) +
          "</span></span></div>",
      )
      .join("");
    return (
      '<div class="overview-task-filters">' +
      [
        ["all", "All tasks"],
        ["today", "Today"],
        ["upcoming", "Upcoming"],
      ]
        .map(
          ([key, label]) =>
            '<button class="overview-task-filter ' +
            (filter === key ? "active" : "") +
            '" data-action="task-filter" data-filter="' +
            key +
            '">' +
            label +
            "</button>",
        )
        .join("") +
      window.ToDo.utils.collectionFilterMarkup(collectionFilter) +
      '<label class="collection-filter-label">Importance <select data-importance-filter><option value="all" ' + (importanceFilter === "all" ? "selected" : "") + '>All</option><option value="important" ' + (importanceFilter === "important" ? "selected" : "") + '>Important</option><option value="not-important" ' + (importanceFilter === "not-important" ? "selected" : "") + '>Not important</option></select></label>' +
      '<label class="collection-filter-label">Then by <select data-secondary-sort><option value="">No secondary sort</option>' + [["title","Task name"],["doDate","Do date"],["dueDate","Due date"],["collection","Collection"],["priorityValue","Priority"]].map(([key,label]) => '<option value="' + key + '" ' + (secondarySort?.key === key ? "selected" : "") + '>' + label + '</option>').join("") + '</select></label>' +
      '<label class="task-sort-control">Sort by <select data-sort-select data-sort-options="title,doDate,dueDate" aria-label="Sort tasks">' +
      [["title", "Task"], ["doDate", "Do date"], ["dueDate", "Due date"]].map(([key, label]) => '<option value="' + key + '"' + (sort.key === key ? " selected" : "") + '>' + label + '</option>').join("") +
      '</select></label>' +
      '<button class="overview-task-add" data-action="new-task">+ Add task</button></div>' +
      '<div class="overview-task-table"><div class="overview-task-head"><span></span>' + sortHeader("TASK", "title", sort) + sortHeader("DO DATE", "doDate", sort) + sortHeader("DUE DATE", "dueDate", sort) + '</div>' +
      (rows || '<div class="overview-empty-row">No tasks in this view.</div>') +
      '<button class="overview-completed" data-action="task-filter" data-filter="completed">⌄ &nbsp;' +
      completed +
      " completed</button></div>"
    );
  }

  function dueCalendar(tasks) {
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const offset = (monthStart.getDay() + 6) % 7;
    const gridStart = new Date(
      monthStart.getFullYear(),
      monthStart.getMonth(),
      1 - offset,
    );
    const gridEnd = new Date(
      gridStart.getFullYear(),
      gridStart.getMonth(),
      gridStart.getDate() + 41,
    );
    const keyFor = (date) =>
      [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, "0"),
        String(date.getDate()).padStart(2, "0"),
      ].join("-");
    const byDay = new Map();
    window.ToDo.utils
      .expandTaskOccurrences(
        tasks,
        "dueDate",
        keyFor(gridStart),
        keyFor(gridEnd),
      )
      .forEach((task) => {
        const list = byDay.get(task.dueDate) || [];
        list.push(task);
        byDay.set(task.dueDate, list);
      });
    const labels = ["M", "T", "W", "T", "F", "S", "S"];
    const cells =
      labels
        .map((label) => '<span class="mini-weekday">' + label + "</span>")
        .join("") +
      Array.from({ length: 42 }, (_, index) => {
        const date = new Date(
          gridStart.getFullYear(),
          gridStart.getMonth(),
          gridStart.getDate() + index,
        );
        const key = keyFor(date);
        const due = byDay.get(key) || [];
        const dots = due
          .slice(0, 3)
          .map(
            (task) =>
              '<i style="--collection-color:' +
              (COLLECTION_COLORS[task.collection] || COLLECTION_COLORS.Custom) +
              '"></i>',
          )
          .join("");
        return (
          '<span class="mini-day ' +
          (date.getMonth() !== now.getMonth() ? "outside " : "") +
          (key === todayValue() ? "today" : "") +
          '" data-action="open-calendar-day" data-date="' + key + '" data-date-field="dueDate" data-calendar-context="Due date calendar" tabindex="0" role="button" aria-label="Open ' + key + '" title="' +
          due.map((task) => escapeHtml(task.title)).join(", ") +
          '">' +
          date.getDate() +
          (dots ? '<small class="mini-day-dots">' + dots + "</small>" : "") +
          "</span>"
        );
      }).join("");
    return (
      '<div class="mini-month-title">' +
      new Intl.DateTimeFormat(undefined, {
        month: "short",
        year: "numeric",
      }).format(now) +
      '</div><div class="overview-month full-month">' +
      cells +
      '</div><div class="calendar-footer">' +
      window.ToDo.utils.expandTaskOccurrences(tasks, "dueDate", todayValue(), todayValue()).length +
      ' due today <button data-action="open-module" data-name="Due date calendar">View calendar →</button></div>'
    );
  }

  function timeLabel(value) {
    if (!value) return "No time set";
    const [hours, minutes] = value.split(":").map(Number);
    return (hours % 12 || 12) + ":" + String(minutes || 0).padStart(2, "0") + (hours >= 12 ? " PM" : " AM");
  }

  function timeEvent(task, key) {
    const segment = window.ToDo.utils.scheduledTaskSegment(task, key);
    if (!segment) return "";
    const visibleStart = segment.start, duration = segment.duration;
    const segmentTime = segment.start === 0 && key !== task.doDate ? "12:00 AM" : timeLabel(task.doTime);
    return '<div class="overview-calendar-event" role="button" tabindex="0" data-action="open-task" data-calendar-event data-task-id="' + escapeHtml(task.id) + '" data-date="' + escapeHtml(key) + '" data-start-minute="' + visibleStart + '" data-duration="' + duration + '" data-occurrence-date="' + escapeHtml(task.occurrenceDate || task.doDate) + '" data-task-do-date="' + escapeHtml(task.doDate || key) + '" data-task-due-date="' + escapeHtml(task.dueDate || "") + '" style="--event-start:' + visibleStart + ';--event-duration:' + duration + ';--collection-color:' + (COLLECTION_COLORS[task.collection] || COLLECTION_COLORS.Custom) + '" title="Drag to move; drag the bottom edge to resize"><span class="overview-event-copy"><strong>' + escapeHtml(task.title) + (segment.continues ? ' ↗' : '') + '</strong><small>' + escapeHtml(segmentTime) + ' · ' + duration + ' min</small></span><span class="calendar-event-resize" data-calendar-resize aria-label="Resize task duration"></span></div>';
  }

  function dayTasks(items, key, unscheduledOnly = false) {
    const list = unscheduledOnly ? items.filter((task) => !task.doTime) : items;
    if (!list.length) return '<p class="overview-day-empty">' + (unscheduledOnly ? "All planned tasks have a time." : "Nothing planned.") + '</p>';
    return list.map((task) => '<button class="overview-day-task" data-action="open-task" data-calendar-unscheduled data-task-id="' + escapeHtml(task.id) + '" data-date="' + escapeHtml(key) + '" data-occurrence-date="' + escapeHtml(task.occurrenceDate || key) + '" data-task-do-date="' + escapeHtml(task.doDate || key) + '" data-task-due-date="' + escapeHtml(task.dueDate || "") + '"><i style="--collection-color:' + (COLLECTION_COLORS[task.collection] || COLLECTION_COLORS.Custom) + '"></i><span>' + escapeHtml(task.title) + '</span><small>' + escapeHtml(timeLabel(task.doTime)) + '</small></button>').join("");
  }

  function timeLane(items, key) {
    return '<div class="overview-week-slots" data-time-lane data-date="' + escapeHtml(key) + '">' + items.filter((task) => task.doTime).map((task) => timeEvent(task, key)).join("") + '</div>';
  }

  function todayList(tasks) {
    const today = todayValue();
    const dayBefore = new Date(); dayBefore.setDate(dayBefore.getDate() - 1);
    const yesterday = [dayBefore.getFullYear(), String(dayBefore.getMonth() + 1).padStart(2, "0"), String(dayBefore.getDate()).padStart(2, "0")].join("-");
    const items = window.ToDo.utils.expandTaskOccurrences(tasks, "doDate", yesterday, today).filter((task) => task.doDate === today || (task.doTime && window.ToDo.utils.scheduledTaskSegment(task, today)))
      .sort((left, right) => (left.doTime || "99:99").localeCompare(right.doTime || "99:99") || (left.dueDate || "9999-99-99").localeCompare(right.dueDate || "9999-99-99") || left.title.localeCompare(right.title));
    const hours = Array.from({ length: 24 }, (_, hour) => '<span>' + (hour === 0 ? "12 AM" : hour < 12 ? hour + " AM" : hour === 12 ? "12 PM" : (hour - 12) + " PM") + '</span>').join("");
    const scheduled = items.filter((task) => task.doTime);
    const untimed = items.length ? dayTasks(items, today, true) : '<p class="overview-day-empty">Nothing planned today.</p>';
    return '<div class="today-list-toolbar"><button class="today-date-label" data-action="open-calendar-day" data-date="' + today + '" data-date-field="doDate" data-calendar-context="Today">' + new Intl.DateTimeFormat(undefined, { weekday: "long", month: "short", day: "numeric" }).format(new Date()) + '</button></div><div class="overview-today-calendar"><div class="overview-time-labels">' + hours + '</div>' + timeLane(scheduled, today) + '</div><section class="overview-day-task-list"><h3>Tasks without a planned time</h3>' + untimed + '</section>';
  }

  function weeklyCalendar(tasks) {
    const today = new Date();
    const monday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - ((today.getDay() + 6) % 7));
    const keyFor = (date) => [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
    const previousDay = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() - 1);
    const weekItems = window.ToDo.utils.expandTaskOccurrences(tasks, "doDate", keyFor(previousDay), keyFor(new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 6)));
    const days = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + index);
      const key = keyFor(date);
      const items = weekItems.filter((task) => task.doDate === key || (task.doTime && window.ToDo.utils.scheduledTaskSegment(task, key)));
      const label = (date.getMonth() + 1) + "/" + date.getDate();
      return {
        calendar: '<section class="overview-week-day ' + (date.toDateString() === today.toDateString() ? "today" : "") + '"><strong data-action="open-calendar-day" data-date="' + key + '" data-date-field="doDate" data-calendar-context="This week" tabindex="0" role="button" aria-label="Open ' + key + '">' + label + '</strong>' + timeLane(items, key) + '</section>',
        list: '<section class="overview-week-day-list"><h3>' + label + '</h3>' + dayTasks(items, key) + '</section>'
      };
    });
    const hours = Array.from({ length: 24 }, (_, hour) => '<span>' + (hour === 0 ? "12 AM" : hour < 12 ? hour + " AM" : hour === 12 ? "12 PM" : (hour - 12) + " PM") + '</span>').join("");
    return '<div class="overview-week"><div class="overview-week-times"><strong></strong>' + hours + '</div>' + days.map((day) => day.calendar).join("") + '<div class="overview-week-bottom-spacer"></div>' + days.map((day) => day.list).join("") + '</div>';
  }

  function notesPreview(notes, showComposer) {
    const sample = SAMPLE_NOTES[0];
    const quickEntry = showComposer
      ? '<form class="overview-note-composer" data-form="add-note"><input name="title" placeholder="Note title" aria-label="Note title" required><textarea name="body" placeholder="Write a quick note" aria-label="Note text" required></textarea><div><button type="button" data-action="toggle-note-composer">Cancel</button><button type="submit">Save note</button></div></form>'
      : '<button class="note-quick-entry" data-action="toggle-note-composer">+ Jot something down...</button>';
    const allNotes = notes.length ? notes : [sample[1] + "\n" + sample[2]];
    const previews = allNotes.map((note) => {
      const parts = typeof note === "string" ? note.split("\n") : [];
      const title = parts.length > 1 ? parts[0] : note;
      const body = parts.length > 1 ? parts.slice(1).join(" ") : "";
      return '<button class="note-preview-content" data-action="read-note" data-title="' + escapeHtml(title) + '" data-body="' + escapeHtml(body) + '"><span class="note-preview-title">' + escapeHtml(title) + '</span><span class="note-preview-copy">' + escapeHtml(body) + '</span></button>';
    }).join("");
    const footer = '<div class="notes-footer">' + notes.length + ' notes <button data-action="open-module" data-name="Notes">View all →</button></div>';
    return quickEntry + '<div class="overview-notes-list">' + previews + '</div>' + footer;
  }

  function genericCard(name, tasks, workspace) {
    const customModule = (workspace.customModules || []).find((item) => item.name === name);
    if (customModule) {
      const listCount = customModule.lists.length;
      const itemCount = customModule.lists.reduce((sum, list) => sum + list.items.length, 0);
      return '<div class="module-placeholder"><strong>' + escapeHtml(name) + '</strong><span>' + (customModule.type === "list" ? "Your custom list is ready." : listCount + (listCount === 1 ? " list" : " lists") + " in this page.") + '</span><small>' + itemCount + (itemCount === 1 ? " item" : " items") + ' saved</small></div>';
    }
    if (name === "Class schedule") {
      const meetings = (workspace.classes || []).length;
      return '<div class="module-placeholder"><strong>Recurring class meetings</strong><span>Keep your class schedule separate from assignments and study tasks.</span><small>' + meetings + (meetings === 1 ? " class meeting" : " class meetings") + ' saved</small></div>';
    }
    return (
      '<div class="module-placeholder"><strong>' +
      escapeHtml(name) +
      "</strong><span>" +
      escapeHtml(MODULE_DESCRIPTIONS[name] || "Your module is ready to use.") +
      "</span>" +
      "<small>" +
      tasks.filter((task) => !task.done).length +
      " open tasks connected</small></div>"
    );
  }

  function moduleCard(name, size, workspace, tasks, filter, notes, showNoteComposer, sort, collectionFilter, secondarySort, importanceFilter) {
    const isToday = name === "Do date calendar";
    const title = isToday
      ? "Today"
      : name === "Due date calendar"
        ? "Due dates"
        : name === "Weekly calendar"
          ? "This week"
          : name;
    const helpText = isToday
      ? "Your tasks for today. Drag a task to change its time; drag the bottom edge to adjust its duration."
      : name === "Weekly calendar"
        ? "Your week at a glance. Drag a task across days or times; drag the bottom edge to adjust its duration."
        : "";
    const subtitle = helpText ? "" : MODULE_DESCRIPTIONS[name] || "";
    const quickAdd = "";
    let body;
    if (name === "Tasks") body = taskTable(tasks, filter, sort, collectionFilter, secondarySort, importanceFilter);
    else if (name === "Due date calendar") body = dueCalendar(tasks);
    else if (isToday) body = todayList(tasks);
    else if (name === "Weekly calendar") body = weeklyCalendar(tasks);
    else if (name === "Notes") body = notesPreview(notes, showNoteComposer);
    else body = genericCard(name, tasks, workspace);
    return (
      '<article class="module-card" draggable="true" data-module-card data-name="' +
      escapeHtml(name) +
      '" data-width="' +
      size.width +
      '" data-height="' +
      size.height +
      '" style="--col-span:' +
      size.width +
      ";--row-span:" +
      size.height +
      '">' +
      '<header class="module-card-header"><div><div class="module-card-title-row"><h2 class="module-card-title">' +
      escapeHtml(title) +
      '</h2>' +
      (helpText ? '<span class="module-info" tabindex="0" data-tooltip="' + escapeHtml(helpText) + '" title="' + escapeHtml(helpText) + '" aria-label="Information about ' + escapeHtml(title) + '">i</span>' : "") +
      '</div>' +
      (subtitle ? '<p class="module-card-subtitle">' + escapeHtml(subtitle) + '</p>' : "") +
      "</div>" +
      '<div class="module-card-actions">' +
      quickAdd +
      '<button class="drag-handle" draggable="true" data-action="drag-handle" aria-label="Drag to rearrange" title="Drag to rearrange">⠿</button><button data-action="open-module" data-name="' +
      escapeHtml(name) +
      '" aria-label="Open ' +
      escapeHtml(name) +
      '" title="Open module">↗</button><button data-action="remove-module" data-name="' +
      escapeHtml(name) +
      '" aria-label="Remove ' +
      escapeHtml(name) +
      '" title="Remove module">×</button></div></header>' +
      '<div class="module-card-body">' +
      body +
      '</div><button class="card-resize" data-action="resize-module" aria-label="Resize ' +
      escapeHtml(title) +
      '" title="Drag to resize"></button></article>'
    );
  }

  class OverviewPage {
  render(workspace, store, filter = "all", notes = [], showNoteComposer = false, sort = window.ToDo.utils.DEFAULT_TASK_SORT, collectionFilter = "all", secondarySort = null, importanceFilter = "all") {
      if (workspace.profile === "academic") return new window.ToDo.AcademicOverviewPage().render(workspace, store, sort);
      if (workspace.profile === "home") return new window.ToDo.HomeOverviewPage().render(workspace, store);
      const tasks = store.getTasks();
      const active = tasks.filter((task) => !task.done);
      const dueToday = window.ToDo.utils.expandTaskOccurrences(active, "dueDate", todayValue(), todayValue()).length;
      const plannedToday = window.ToDo.utils.expandTaskOccurrences(active, "doDate", todayValue(), todayValue());
      const focusMinutes = plannedToday
        .reduce((total, task) => total + (Number(task.estimate) || 0), 0);
      const focus =
        focusMinutes >= 60
          ? Math.floor(focusMinutes / 60) +
            "h" +
            (focusMinutes % 60 ? " " + (focusMinutes % 60) + "m" : "")
          : focusMinutes + " min";
      const date = new Intl.DateTimeFormat(undefined, {
        weekday: "long",
        month: "long",
        day: "numeric",
      })
        .format(new Date())
        .toUpperCase();
      const heading =
        '<div class="overview-heading"><div><div class="date-label">' +
        date +
        '</div><h1 class="page-heading">A little structure. A clearer day.</h1><p class="page-subheading">Your tasks, plans, and ideas. All in one place.</p></div></div>';
      const summary =
        '<section class="overview-summary"><div><small>TODAY AT A GLANCE</small><p>Make room for what matters.</p></div><div><strong>' +
        active.length +
        "</strong><span>tasks to do</span></div><div><strong>" +
        dueToday +
        "</strong><span>due today</span></div><div><strong>" +
        focus +
        "</strong><span>planned focus</span><button class=\"focus-start-button\" data-action=\"start-focus\">Start focus</button></div></section>";
      if (!workspace.modules.length) {
        return (
          heading +
          summary +
          '<section class="overview-empty content-main"><div><strong>Your workspace is open.</strong><p>Add modules whenever you’re ready.</p><button class="button button-primary" data-action="pick-modules">＋ Add a module</button></div></section>'
        );
      }
      const order = (workspace.overviewOrder || workspace.modules).filter(
        (name) => workspace.modules.includes(name),
      );
      workspace.modules.forEach((name) => {
        if (!order.includes(name)) order.push(name);
      });
      const cards = order
        .map((name) =>
          moduleCard(
            name,
            workspace.sizes[name] || { width: 1, height: 14 },
            workspace,
            tasks,
            filter,
            notes,
            showNoteComposer,
            sort,
            collectionFilter,
            secondarySort,
            importanceFilter,
          ),
        )
        .join("");
      return (
        heading +
        summary +
        '<div class="overview-toolbar"><p>Arrange your modules to make this space your own.</p></div><section class="overview-grid" aria-label="Workspace modules">' +
        cards +
        "</section>"
      );
    }
  }
  window.ToDo.OverviewPage = OverviewPage;
})();
