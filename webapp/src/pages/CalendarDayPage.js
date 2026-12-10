(() => {
const { escapeHtml } = window.ToDo.utils;
const colors = Object.fromEntries(window.ToDo.data.COLLECTIONS.map((item) => [item.name, item.color]));
const weekdays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const dateKey = (date) => [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
const clock = (hour) => hour === 0 ? "12 AM" : hour < 12 ? hour + " AM" : hour === 12 ? "12 PM" : (hour - 12) + " PM";
class CalendarDayPage {
  render(value, tasks, dateField, context, classes = []) {
    const date = new Date(value + "T12:00:00");
    const key = dateKey(date);
    const weekday = (date.getDay() + 6) % 7;
    const previous = new Date(date.getFullYear(), date.getMonth(), date.getDate() - 1);
    const priorKey = dateKey(previous);
    const dayTasks = context === "Class schedule" ? [] : window.ToDo.utils.expandTaskOccurrences(tasks, dateField === "doDate" ? "doDate" : dateField, dateField === "doDate" ? priorKey : key, key).filter((task) => dateField !== "doDate" ? task[dateField] === key : task.doDate === key || (task.doTime && window.ToDo.utils.scheduledTaskSegment(task, key)));
    const showsTime = dateField === "doDate" || context === "Class schedule" || context === "Study plan";
    const classMeetings = showsTime ? classes.filter((item) => Number(item.weekday) === weekday).map((item) => {
      const [hour, minute] = item.start.split(":").map(Number);
      const [endHour, endMinute] = item.end.split(":").map(Number);
      const start = hour * 60 + minute;
      const duration = Math.max(15, endHour * 60 + endMinute - start);
      return '<button class="day-class-event" style="--day-start:' + start + ';--day-duration:' + duration + '" data-action="open-module" data-name="Class schedule"><strong>' + escapeHtml(item.name) + '</strong><span>' + escapeHtml(item.start + "–" + item.end + (item.location ? " · " + item.location : "")) + '</span></button>';
    }).join("") : "";
    const timedTasks = showsTime ? dayTasks.filter((task) => task.doTime).map((task) => {
      const segment = window.ToDo.utils.scheduledTaskSegment(task, key);
      if (!segment) return "";
      const start = segment.start;
      const duration = segment.duration;
      const color = colors[task.collection] || colors.Custom;
      return '<button class="day-time-event" style="--day-start:' + start + ';--day-duration:' + duration + ';--collection-color:' + color + '" data-action="open-task" data-calendar-event data-task-id="' + escapeHtml(task.id) + '" data-date="' + key + '" data-start-minute="' + start + '" data-duration="' + duration + '" data-occurrence-date="' + escapeHtml(task.occurrenceDate || task.doDate) + '" data-task-do-date="' + escapeHtml(task.doDate) + '" data-task-due-date="' + escapeHtml(task.dueDate || "") + '"><strong>' + escapeHtml(task.title) + (segment.continues ? ' ↗' : '') + '</strong><span>' + (start === 0 && key !== task.doDate ? '12:00 AM' : escapeHtml(task.doTime)) + ' · ' + duration + ' min</span><i data-calendar-resize class="calendar-event-resize" aria-label="Resize task duration"></i></button>';
    }).join("") : "";
    const hours = Array.from({ length: 24 }, (_, hour) => '<span>' + clock(hour) + '</span>').join("");
    const timeGrid = showsTime ? '<div class="day-calendar-scroll"><div class="day-calendar-grid"><div class="day-time-labels"><strong>TIME</strong>' + hours + '</div><div class="day-time-lane" data-time-lane data-date="' + key + '">' + classMeetings + timedTasks + '</div></div></div>' : "";
    const untimed = dayTasks.filter((task) => !showsTime || !task.doTime);
    const title = new Intl.DateTimeFormat(undefined, { weekday: "long", month: "long", day: "numeric", year: "numeric" }).format(date);
    const listTitle = dateField === "dueDate" ? "Tasks due this day" : "Tasks without a planned time";
    const taskSection = context === "Class schedule" ? "" : '<section class="day-calendar-task-list"><h2>' + listTitle + '</h2>' + untimed.map((task) => '<button class="day-task-row" data-action="open-task" data-task-id="' + escapeHtml(task.id) + '"><i style="--collection-color:' + (colors[task.collection] || colors.Custom) + '"></i><span>' + escapeHtml(task.title) + '</span><small>' + escapeHtml(task.collection || "Task") + '</small></button>').join("") + (untimed.length ? "" : '<p class="day-calendar-empty">Nothing else scheduled for this day.</p>') + '</section>';
    return '<div class="date-label">' + escapeHtml(context || "CALENDAR") + '</div><div class="day-calendar-heading"><div><h1 class="page-heading">' + escapeHtml(title) + '</h1><p class="page-subheading">' + (context === "Class schedule" ? "Recurring class meetings" : dateField === "dueDate" ? "Due dates and deadlines" : "Your planned time and tasks") + '</p></div><button class="page-quiet-button" data-action="back-calendar">← Back to calendar</button></div><div class="day-calendar-toolbar"><button data-action="day-prev" aria-label="Previous day">‹</button><button data-action="day-today">Today</button><button data-action="day-next" aria-label="Next day">›</button></div>' + timeGrid + taskSection + '</div>';
  }
}
window.ToDo.CalendarDayPage = CalendarDayPage;
})();
