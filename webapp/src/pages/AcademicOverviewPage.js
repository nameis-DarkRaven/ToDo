(() => {
  const { escapeHtml, sortTasks } = window.ToDo.utils;
  const colors = Object.fromEntries(window.ToDo.data.COLLECTIONS.map((item) => [item.name, item.color]));

  function minutes(value) {
    const amount = Math.max(0, Number(value) || 0);
    const hours = Math.floor(amount / 60);
    const rest = amount % 60;
    return hours ? hours + "h" + (rest ? " " + rest + "m" : "") : rest + "m";
  }

  function sortHeader(label, key, sort) {
    const marker = sort.key === key ? (sort.direction === "asc" ? " ↑" : " ↓") : "";
    return '<button class="academic-sort-header" data-action="sort-tasks" data-sort-key="' + key + '">' + label + marker + '</button>';
  }

  function assignmentTable(tasks, sort, limit, secondarySort = null) {
    const sortableColumns = ["course", "title", "dueDate", "doDate", "estimate", "loggedMinutes"];
    sort = sortableColumns.includes(sort.key) ? sort : window.ToDo.utils.DEFAULT_TASK_SORT;
    const ordered = sortTasks(tasks, sort, secondarySort).slice(0, limit || tasks.length);
    const headers = ['<span></span>', sortHeader("Class", "course", sort), sortHeader("Assignment", "title", sort), sortHeader("Due", "dueDate", sort), sortHeader("Do", "doDate", sort), sortHeader("Est.", "estimate", sort), sortHeader("Logged", "loggedMinutes", sort)].join("");
    const rows = ordered.map((task) => '<div class="academic-assignment-row"><button class="overview-task-check ' + (task.done ? "checked" : "") + '" data-action="toggle-task" data-task-id="' + escapeHtml(task.id) + '" aria-label="Complete ' + escapeHtml(task.title) + '"></button><button class="academic-course" data-action="open-task" data-task-id="' + escapeHtml(task.id) + '" style="--course-color:' + (colors[task.collection] || colors.Custom) + '">' + escapeHtml(task.course || "Other") + '</button><button class="academic-assignment-name" data-action="open-task" data-task-id="' + escapeHtml(task.id) + '">' + escapeHtml(task.title) + '</button><span>' + escapeHtml(task.dueDate || "—") + '</span><span>' + escapeHtml(task.doDate || "—") + '</span><span>' + (task.estimate ? minutes(task.estimate) : "—") + '</span><span>' + (task.loggedMinutes ? minutes(task.loggedMinutes) : "—") + '</span></div>').join("");
    return '<div class="academic-assignment-table"><div class="academic-assignment-head">' + headers + '</div>' + (rows || '<p class="academic-empty">No assignments yet. Add one to start your semester plan.</p>') + '</div>';
  }

  class AcademicOverviewPage {
    render(workspace, store, sort) {
      const tasks = store.getTasks().filter((task) => task.collection === "Academic");
      const open = tasks.filter((task) => !task.done);
      const estimated = open.reduce((total, task) => total + (Number(task.estimate) || 0), 0);
      const today = new Date();
      const monday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - ((today.getDay() + 6) % 7));
      const sunday = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 6);
      const dayKey = (date) => [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
      const weekStart = dayKey(monday), weekEnd = dayKey(sunday);
      const logged = (store.active.timeEntries || []).filter((entry) => entry.loggedAt >= weekStart && entry.loggedAt <= weekEnd && tasks.some((task) => task.id === entry.taskId)).reduce((total, entry) => total + (Number(entry.minutes) || 0), 0);
      const remaining = Math.max(0, estimated - open.reduce((total, task) => total + (Number(task.loggedMinutes) || 0), 0));
      const focusTask = open.find((task) => task.estimate) || open[0];
      const timer = store.active.timerSession;
      const timerTask = timer && tasks.find((task) => task.id === timer.taskId);
      const trackerTask = timerTask || focusTask;
      const elapsed = timer ? Math.max(0, Date.now() - timer.startedAt) : 0;
      const trackerOptions = tasks.map((task) => '<option value="' + escapeHtml(task.id) + '" ' + (trackerTask && trackerTask.id === task.id ? 'selected' : '') + '>' + escapeHtml((task.course ? task.course + ' · ' : '') + task.title) + '</option>').join('');
      const courses = [...new Set(tasks.map((task) => task.course).filter(Boolean))];
      const groups = courses.map((course) => {
        const entries = tasks.filter((task) => task.course === course);
        const total = entries.filter((task) => !task.done).reduce((sum, task) => sum + (Number(task.estimate) || 0), 0);
        const done = entries.filter((task) => !task.done).reduce((sum, task) => sum + (Number(task.loggedMinutes) || 0), 0);
        const color = colors[entries[0].collection] || colors.Academic;
        return '<div class="study-plan-row"><strong style="--course-color:' + color + '">' + escapeHtml(course) + '</strong><span>' + escapeHtml({ WRIT: "Research methods", MATH: "Calculus I", BIO: "Biology" }[course.split(" ")[0]] || "Study plan") + '</span><div><i style="--study-progress:' + (total ? Math.min(100, Math.round(done / total * 100)) : 0) + '%;--course-color:' + color + '"></i></div><small>' + minutes(done) + ' / ' + minutes(total) + '</small></div>';
      }).join("");
      const notes = store.getItems("Course notes");
      return '<div class="academic-overview"><div class="academic-kicker">ACADEMIC / FALL SEMESTER</div><div class="academic-heading"><div><h1>A plan for your semester.</h1><p>Assignments, study time, and course context — connected.</p></div><button class="button button-primary" data-action="new-academic-task">+ Add assignment</button></div>' +
        '<section class="academic-banner"><div><small>MORE THAN A CHECKLIST</small><strong>Know what’s due — and what it takes.</strong></div><div><span>Class context</span><span>Time estimates</span><span>Study tracking</span><span>Linked materials</span></div></section>' +
        '<section class="academic-stats"><article><strong>' + open.length + '</strong><span>open assignments<small>Across ' + courses.length + ' classes</small></span></article><article><strong>' + minutes(remaining) + '</strong><span>study time remaining<small>Based on your estimates</small></span></article><article><strong>' + minutes(logged) + '</strong><span>logged this week<small>Study time recorded</small></span></article></section>' +
        '<section class="academic-dashboard-grid"><article class="academic-panel academic-assignments"><header><div><h2>Academic ToDo list</h2><p>A class, a plan, and a realistic estimate.</p></div><button data-action="new-academic-task">+ Add assignment</button></header>' + assignmentTable(tasks, sort, 6) + '<button class="academic-view-all" data-action="open-module" data-name="Academic ToDo list">View all assignments →</button></article>' +
        '<article class="academic-panel academic-tracker"><h2>Class time tracking</h2>' + (trackerTask ? '<span class="course-pill" style="--course-color:' + (colors[trackerTask.collection] || colors.Academic) + '">' + escapeHtml(trackerTask.course || "Academic") + '</span><h3>' + escapeHtml(trackerTask.title) + '</h3><p>' + (Number(trackerTask.loggedMinutes) || 0) + 'm logged of a ' + minutes(trackerTask.estimate) + ' estimate</p><strong class="academic-timer tracking-clock" data-tracking-clock>' + String(Math.floor(elapsed / 60000)).padStart(2, "0") + ':' + String(Math.floor(elapsed / 1000) % 60).padStart(2, "0") + '</strong><div class="academic-progress"><i style="--study-progress:' + (trackerTask.estimate ? Math.min(100, (Number(trackerTask.loggedMinutes) || 0) / trackerTask.estimate * 100) : 0) + '%"></i></div><p>' + minutes(Math.max(0, (Number(trackerTask.estimate) || 0) - (Number(trackerTask.loggedMinutes) || 0))) + ' left in your estimate</p><form class="time-tracker-controls" data-form="time-tracker"><label>Assignment<select name="taskId">' + trackerOptions + '</select></label><label>Add time<input type="number" name="minutes" min="1" step="1" placeholder="minutes" required></label><button type="submit" class="button button-secondary">Add time</button><button type="button" class="button button-primary" data-action="' + (timer ? 'stop-task-timer' : 'start-task-timer') + '">' + (timer ? 'Stop timer' : 'Start timer') + '</button></form>' : '<p>Add an assignment to start tracking study time.</p>') + '</article>' +
        '<article class="academic-panel academic-study"><h2>A realistic week, by class.</h2><p>' + minutes(estimated) + ' estimated · Progress is based on time logged.</p>' + (groups || '<p class="academic-empty">Add classes to build a study plan.</p>') + '</article>' +
        '<article class="academic-panel academic-context"><h2>More context. Less switching.</h2>' + (focusTask ? '<p>' + escapeHtml(focusTask.title) + ' · ' + (Number(focusTask.loggedMinutes) || 0) + 'm logged</p><p>' + escapeHtml(focusTask.description || "Add a description to keep the assignment context close.") + '</p>' : '<p>Assignment details and course materials stay together.</p>') + '<div><button data-action="open-module" data-name="Course notes">Course notes (' + notes.length + ')</button><button data-action="open-module" data-name="Class schedule">Class schedule</button></div></article></section></div>';
    }

    renderAssignments(tasks, sort, secondarySort = null, courseFilter = "all", statusFilter = "all") {
      const academic = tasks.filter((task) => task.collection === "Academic");
      const courses = [...new Set(academic.map((task) => task.course).filter(Boolean))];
      const visible = academic.filter((task) => (courseFilter === "all" || task.course === courseFilter) && (statusFilter === "all" || (statusFilter === "completed" ? task.done : !task.done)));
      return '<div class="date-label">ACADEMIC / ASSIGNMENTS</div><div class="academic-heading"><div><h1 class="page-heading">Academic ToDo list</h1><p class="page-subheading">Assignments by class, with their dates and study estimates.</p></div><button class="button button-primary" data-action="new-academic-task">+ Add assignment</button></div><section class="academic-panel academic-assignments academic-full-list"><div class="academic-task-controls"><label>Class <select data-academic-filter="course"><option value="all">All classes</option>' + courses.map((course) => '<option value="' + escapeHtml(course) + '" ' + (course === courseFilter ? 'selected' : '') + '>' + escapeHtml(course) + '</option>').join('') + '</select></label><label>Tasks <select data-academic-filter="status"><option value="all" ' + (statusFilter === 'all' ? 'selected' : '') + '>All tasks</option><option value="open" ' + (statusFilter === 'open' ? 'selected' : '') + '>Open</option><option value="completed" ' + (statusFilter === 'completed' ? 'selected' : '') + '>Completed</option></select></label><label>Then by <select data-academic-secondary-sort><option value="">No secondary sort</option>' + [["course","Class"],["title","Assignment"],["dueDate","Due date"],["doDate","Do date"],["estimate","Estimate"],["loggedMinutes","Time logged"]].map(([key,label]) => '<option value="' + key + '" ' + (secondarySort?.key === key ? 'selected' : '') + '>' + label + '</option>').join('') + '</select></label></div>' + assignmentTable(visible, sort, null, secondarySort) + '</section>';
    }
  }
  window.ToDo.AcademicOverviewPage = AcademicOverviewPage;
})();
