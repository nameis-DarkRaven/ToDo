(() => {
  const { COLLECTIONS } = window.ToDo.data;
  const { escapeHtml } = window.ToDo.utils;
  const collectionColors = Object.fromEntries(COLLECTIONS.map((collection) => [collection.name, collection.color]));

  function sortHeader(label, key, sort) {
    const marker = sort.key === key ? (sort.direction === "asc" ? " ↑" : " ↓") : "";
    return '<button class="task-sort-header" data-action="sort-tasks" data-sort-key="' + key + '">' + label + marker + '</button>';
  }

  function dateLabel(value) {
    if (!value) return "—";
    const today = new Date();
    const todayKey = [today.getFullYear(), String(today.getMonth() + 1).padStart(2, "0"), String(today.getDate()).padStart(2, "0")].join("-");
    if (value === todayKey) return "Today";
    const date = new Date(value + "T12:00:00");
    const next = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
    if (date.toDateString() === next.toDateString()) return "Tomorrow";
    return new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" }).format(date);
  }

  function priorityMarkup(task) {
    const important = task.important ? '<span class="task-important" title="Important" aria-label="Important">★</span>' : "";
    if (!task.priorityType || task.priorityType === "none" || !task.priorityValue) return important;
    const value = task.priorityType === "color"
      ? '<i class="priority-color" style="--priority-color:' + escapeHtml(task.priorityValue) + '"></i>'
      : '<span class="priority-value">' + escapeHtml(task.priorityValue) + '</span>';
    return important + '<span class="task-priority ' + escapeHtml(task.priorityType) + '">' + value + '</span>';
  }

  class TasksPage {
    render(tasks, filter, sort = window.ToDo.utils.DEFAULT_TASK_SORT, collectionFilter = "all", secondarySort = null, importanceFilter = "all") {
      const sortableColumns = ["title", "doDate", "dueDate"];
      sort = sortableColumns.includes(sort.key) ? sort : window.ToDo.utils.DEFAULT_TASK_SORT;
      const collectionTasks = collectionFilter === "all" ? tasks : tasks.filter((task) => task.collection === collectionFilter);
      const filteredCompleted = collectionTasks.filter((task) => task.done);
      const filteredOpen = collectionTasks.filter((task) => !task.done);
      let visible = filter === "completed" ? filteredCompleted : filter === "all" ? collectionTasks : filteredOpen;
      if (filter === "today") {
        const today = new Date();
        const key = [today.getFullYear(), String(today.getMonth() + 1).padStart(2, "0"), String(today.getDate()).padStart(2, "0")].join("-");
        visible = filteredOpen.filter((task) => task.doDate === key || task.dueDate === key);
      }
      if (filter === "upcoming") visible = filteredOpen.filter((task) => task.doDate || task.dueDate);
      if (importanceFilter === "important") visible = visible.filter((task) => task.important);
      if (importanceFilter === "not-important") visible = visible.filter((task) => !task.important);
      const rows = window.ToDo.utils.sortTasks(visible, sort, secondarySort).map((task) =>
        '<div class="task-table-row" data-action="open-task" data-task-id="' + escapeHtml(task.id) + '" role="button" tabindex="0">' +
        '<button class="task-table-check ' + (task.done ? "checked" : "") + '" data-action="toggle-task" data-task-id="' + escapeHtml(task.id) + '" aria-label="Mark ' + escapeHtml(task.title) + (task.done ? " active" : " complete") + '"></button>' +
        '<span class="task-name-cell"><i class="task-color-dot" style="--dot-color:' + (collectionColors[task.collection] || collectionColors.Custom) + '" title="' + escapeHtml(task.collection || "Default") + '"></i><span>' + escapeHtml(task.title) + '</span>' + priorityMarkup(task) + '</span>' +
        '<span>' + dateLabel(task.doDate) + '</span><span><span class="' + (dateLabel(task.dueDate) === "Today" ? "due-today" : "") + '">' + dateLabel(task.dueDate) + '</span></span></div>'
      ).join("");

      return '<div class="date-label">YOUR TASKS, AT YOUR PACE</div><h1 class="page-heading">Tasks</h1>' +
        '<div class="tasks-layout"><div class="task-page-actions"><button class="page-quiet-button" data-action="overview">Back</button><button class="button button-primary" data-action="new-task">+ New task</button></div>' +
        '<aside class="progress-card"><h2>Your progress</h2><strong class="progress-number">' + filteredOpen.length + '</strong><span>open tasks</span><p>' + filteredCompleted.length + ' completed</p><p>Select a task to see its description, dates, collection, and priority.</p></aside>' +
        '<p class="task-page-lead">Every task, even when its workspace widget is hidden.</p>' +
        '<section class="tasks-panel"><header class="panel-heading"><div><h2>Tasks</h2><p>A little progress, every day.</p></div></header><div class="task-filters">' +
        [["all", "All tasks"], ["today", "Today"], ["upcoming", "Upcoming"], ["completed", "Completed"]].map(([key, label]) =>
          '<button class="task-filter ' + (filter === key ? "active" : "") + '" data-action="task-filter" data-filter="' + key + '">' + label + '</button>'
        ).join("") +
        window.ToDo.utils.collectionFilterMarkup(collectionFilter) + '<label class="collection-filter-label">Importance <select data-importance-filter><option value="all" ' + (importanceFilter === "all" ? "selected" : "") + '>All</option><option value="important" ' + (importanceFilter === "important" ? "selected" : "") + '>Important</option><option value="not-important" ' + (importanceFilter === "not-important" ? "selected" : "") + '>Not important</option></select></label>' +
        '<label class="collection-filter-label">Then by <select data-secondary-sort><option value="">No secondary sort</option>' + [["title","Task name"],["doDate","Do date"],["dueDate","Due date"],["collection","Collection"],["priorityValue","Priority"],["course","Class"],["estimate","Estimate"],["loggedMinutes","Time logged"]].map(([key,label]) => '<option value="' + key + '" ' + (secondarySort?.key === key ? "selected" : "") + '>' + label + '</option>').join("") + '</select></label>' +
        '<button class="inline-add" data-action="new-task">+ Add task</button></div><div class="task-table"><div class="task-table-head"><span></span>' +
        sortHeader("TASK", "title", sort) + sortHeader("DO DATE", "doDate", sort) + sortHeader("DUE DATE", "dueDate", sort) + '</div>' +
        (rows || '<div class="task-no-results">No tasks in this view.</div>') +
        '<button class="completed-summary" data-action="task-filter" data-filter="completed">' + filteredCompleted.length + ' completed</button></div></section></div>';
    }
  }
  window.ToDo.TasksPage = TasksPage;
})();
