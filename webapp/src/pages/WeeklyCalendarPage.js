(() => {
  const { COLLECTIONS } = window.ToDo.data;
  const { escapeHtml } = window.ToDo.utils;
  const colors = Object.fromEntries(COLLECTIONS.map((collection) => [collection.name, collection.color]));

  function dateKey(date) {
    return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
  }

  function clockLabel(hour) {
    if (hour === 0) return "12 AM";
    if (hour < 12) return hour + " AM";
    if (hour === 12) return "12 PM";
    return (hour - 12) + " PM";
  }

  class WeeklyCalendarPage {
    render(weekOffset, hideToday, tasks, pageTitle = "Weekly calendar", classes = []) {
      const current = new Date();
      const monday = new Date(current.getFullYear(), current.getMonth(), current.getDate() - ((current.getDay() + 6) % 7) + (weekOffset * 7));
      const days = Array.from({ length: 7 }, (_, index) => new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + index));
      const previousDay = new Date(days[0].getFullYear(), days[0].getMonth(), days[0].getDate() - 1);
      const instances = window.ToDo.utils.expandTaskOccurrences(tasks, "doDate", dateKey(previousDay), dateKey(days[6]));
      const columns = days.map((day, index) => {
        const key = dateKey(day);
        const items = instances.filter((task) => task.doDate === key || (task.doTime && window.ToDo.utils.scheduledTaskSegment(task, key))).sort((a, b) => (a.doTime || "99:99").localeCompare(b.doTime || "99:99"));
        const events = items.filter((task) => task.doTime).map((task) => {
          const segment = window.ToDo.utils.scheduledTaskSegment(task, key);
          if (!segment) return "";
          const hour = Math.floor(segment.start / 60);
          const minute = segment.start % 60;
          const duration = segment.duration;
          const color = colors[task.collection] || colors.Custom;
          const startMinute = segment.start;
          return '<button class="week-event" style="--event-hour:' + hour + ';--event-minute:' + minute + ';--event-duration:' + duration + ';--event-color:' + color + ';--collection-color:' + color + '" data-action="open-task" data-calendar-event data-task-id="' + escapeHtml(task.id) + '" data-date="' + escapeHtml(key) + '" data-start-minute="' + startMinute + '" data-duration="' + duration + '" data-occurrence-date="' + escapeHtml(task.occurrenceDate || key) + '" data-task-do-date="' + escapeHtml(task.doDate || "") + '" data-task-due-date="' + escapeHtml(task.dueDate || "") + '" data-date-field="doDate"><strong>' + escapeHtml(task.title) + '</strong><span>' + escapeHtml(task.doTime) + (task.estimate ? ' · ' + task.estimate + ' min' : '') + '</span><i class="calendar-event-resize" data-calendar-resize aria-label="Resize task duration"></i></button>';
        }).join("");
        const classEvents = pageTitle === "Study plan" ? classes.filter((meeting) => Number(meeting.weekday) === index).map((meeting) => {
          const [hourText, minuteText] = meeting.start.split(":");
          const [endHourText, endMinuteText] = meeting.end.split(":");
          const hour = Number(hourText) || 0;
          const minute = Number(minuteText) || 0;
          const duration = Math.max(15, (Number(endHourText) * 60 + Number(endMinuteText)) - (hour * 60 + minute));
          return '<button class="week-class-event" style="--event-hour:' + hour + ';--event-minute:' + minute + ';--event-duration:' + duration + '" data-action="open-module" data-name="Class schedule"><strong>' + escapeHtml(meeting.name) + '</strong><span>' + escapeHtml(meeting.start + "–" + meeting.end + (meeting.location ? " · " + meeting.location : "")) + '</span></button>';
        }).join("") : "";
        const taskList = items.length
          ? items.map((task) => '<button class="weekly-day-task" data-action="open-task" data-calendar-unscheduled data-task-id="' + escapeHtml(task.id) + '" data-date="' + escapeHtml(key) + '" data-occurrence-date="' + escapeHtml(task.occurrenceDate || key) + '" data-task-do-date="' + escapeHtml(task.doDate || "") + '" data-task-due-date="' + escapeHtml(task.dueDate || "") + '" data-date-field="doDate"><i style="--task-color:' + (colors[task.collection] || colors.Custom) + '"></i><span>' + escapeHtml(task.title) + '</span><small>' + (task.doTime ? escapeHtml(task.doTime) : "Any time") + '</small></button>').join("")
          : '<p class="weekly-day-empty">Nothing planned.</p>';
        const isToday = day.toDateString() === current.toDateString() && !hideToday;
        return '<div class="week-day-column"><header class="' + (isToday ? "today" : "") + '" data-action="open-calendar-day" data-date="' + key + '" data-date-field="doDate" data-calendar-context="' + escapeHtml(pageTitle) + '" tabindex="0" role="button" aria-label="Open ' + escapeHtml(new Intl.DateTimeFormat(undefined, { weekday: "long", month: "long", day: "numeric" }).format(day)) + '"><span>' + new Intl.DateTimeFormat(undefined, { weekday: "short" }).format(day) + '</span><strong>' + day.getDate() + '</strong></header><div class="week-day-events" data-time-lane data-date="' + key + '">' + classEvents + events + '</div><section class="weekly-day-tasks"><h3>Tasks for the day</h3>' + taskList + '</section></div>';
      }).join("");
      const timeLabels = Array.from({ length: 24 }, (_, hour) => '<span>' + clockLabel(hour) + '</span>').join("");
      const heading = new Intl.DateTimeFormat(undefined, { month: "long", day: "numeric" }).format(days[0]) + "–" + new Intl.DateTimeFormat(undefined, { day: "numeric", year: "numeric" }).format(days[6]);
      return '<div class="date-label">YOUR TIME, WITH INTENTION</div><h1 class="page-heading">' + escapeHtml(pageTitle) + '</h1><p class="page-subheading">' + heading + ' · Plan a week that works for you.</p><div class="calendar-switcher"><button class="calendar-tab" data-action="calendar-tab" data-tab="due">Due</button><button class="calendar-tab" data-action="calendar-tab" data-tab="do">Do</button><button class="calendar-tab active" data-action="calendar-tab" data-tab="week">Week</button></div><div class="calendar-actions"><button class="button button-primary" data-action="new-task">Add task</button><button class="page-quiet-button" data-action="toggle-hide-today">' + (hideToday ? "Show current" : "Hide current") + '</button></div><div class="calendar-month-heading"><h2>' + heading + '</h2><div class="month-controls"><button data-action="week-prev" aria-label="Previous week">‹</button><button data-action="week-today">Today</button><button data-action="week-next" aria-label="Next week">›</button></div></div><p class="calendar-caption">Monday to Sunday · 24 hours. Tasks without a time appear below each day.</p><div class="week-calendar-wrap"><div class="weekly-grid"><div class="week-time-column"><span class="time-heading">TIME</span>' + timeLabels + '<div class="time-list-spacer"></div></div>' + columns + '</div></div>';
    }
  }

  window.ToDo.WeeklyCalendarPage = WeeklyCalendarPage;
})();
