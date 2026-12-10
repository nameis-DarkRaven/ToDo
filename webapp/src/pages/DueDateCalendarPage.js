(() => {
const { COLLECTIONS } = window.ToDo.data;
const { escapeHtml } = window.ToDo.utils;
const colors = Object.fromEntries(COLLECTIONS.map((collection) => [collection.name, collection.color]));

function dateKey(date) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
}

class DueDateCalendarPage {
  render(monthOffset, hideToday, tasks, dateField = "dueDate", titleOverride = null) {
    const isDo = dateField === "doDate";
    const now = new Date();
    const month = new Date(now.getFullYear(), now.getMonth() + monthOffset, 1);
    const offset = (month.getDay() + 6) % 7;
    const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    const previousDays = new Date(month.getFullYear(), month.getMonth(), 0).getDate();
    const tasksByDate = new Map();
    const monthStart = dateKey(new Date(month.getFullYear(), month.getMonth(), 1));
    const monthEnd = dateKey(new Date(month.getFullYear(), month.getMonth() + 1, 0));
    window.ToDo.utils.expandTaskOccurrences(tasks, dateField, monthStart, monthEnd).forEach((task) => {
      if (!tasksByDate.has(task[dateField])) tasksByDate.set(task[dateField], []);
      tasksByDate.get(task[dateField]).push(task);
    });
    const cells = [];
    for (let index = 0; index < offset; index++) {
      cells.push('<div class="due-day outside">' + (previousDays - offset + index + 1) + '</div>');
    }
    for (let day = 1; day <= days; day++) {
      const date = new Date(month.getFullYear(), month.getMonth(), day);
      const key = dateKey(date);
      const today = key === dateKey(now) && !hideToday;
      const dayTasks = tasksByDate.get(key) || [];
      const events = dayTasks.slice(0, 3).map((task) => '<button class="calendar-event ' + escapeHtml((task.collection || "Default").toLowerCase()) + '" data-action="open-task" data-task-id="' + escapeHtml(task.id) + '" data-occurrence-date="' + escapeHtml(task.occurrenceDate || key) + '" data-task-do-date="' + escapeHtml(task.doDate || "") + '" data-task-due-date="' + escapeHtml(task.dueDate || "") + '" data-date-field="' + dateField + '" title="' + escapeHtml(task.title) + '">' + escapeHtml(task.title) + '</button>').join("");
      const extra = dayTasks.length > 3 ? '<small class="calendar-more">+' + (dayTasks.length - 3) + ' more</small>' : "";
      cells.push('<div class="due-day ' + (today ? "today-cell" : "") + '" data-action="open-calendar-day" data-date="' + key + '" data-date-field="' + dateField + '" data-calendar-context="' + (titleOverride || (isDo ? "Do date calendar" : "Due date calendar")) + '" tabindex="0" role="button" aria-label="Open ' + key + '"><span class="day-number ' + (today ? "today-number" : "") + '">' + day + '</span>' + events + extra + '</div>');
    }
    const trailing = (7 - cells.length % 7) % 7;
    for (let index = 1; index <= trailing; index++) cells.push('<div class="due-day outside">' + index + '</div>');
    const title = titleOverride || (isDo ? "Do date calendar" : "Due date calendar");
    const description = titleOverride ? "Household dates, errands, and plans in view." : isDo ? "Plan when you’ll work on each task." : "See what’s coming. Make space before it’s due.";
    return '<div class="date-label">YOUR TIME, WITH INTENTION</div><h1 class="page-heading">' + title + '</h1><p class="page-subheading">' + description + '</p><div class="calendar-switcher"><button class="calendar-tab ' + (!isDo ? "active" : "") + '" data-action="calendar-tab" data-tab="due">Due</button><button class="calendar-tab ' + (isDo ? "active" : "") + '" data-action="calendar-tab" data-tab="do">Do</button><button class="calendar-tab" data-action="calendar-tab" data-tab="week">Week</button></div><div class="calendar-actions"><button class="button button-primary" data-action="open-tasks">Add task</button><button class="page-quiet-button" data-action="toggle-hide-today">' + (hideToday ? "Show current" : "Hide current") + '</button></div><div class="calendar-month-heading"><h2>' + new Intl.DateTimeFormat(undefined, { month: "long", year: "numeric" }).format(month) + '</h2><div class="month-controls"><button data-action="month-prev" aria-label="Previous month">‹</button><span>' + (monthOffset === 0 ? "Today · " + now.toLocaleDateString(undefined, { month: "short", day: "numeric" }) : "") + '</span><button data-action="month-next" aria-label="Next month">›</button></div></div><div class="due-calendar"><div class="due-weekdays">' + ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => '<span>' + day + '</span>').join("") + '</div><div class="due-days">' + cells.join("") + '</div></div>';
  }
}
window.ToDo.DueDateCalendarPage = DueDateCalendarPage;
})();
