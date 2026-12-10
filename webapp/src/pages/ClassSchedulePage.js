(() => {
const { escapeHtml } = window.ToDo.utils;
const weekdays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const label = (hour) => hour === 0 ? "12 AM" : hour < 12 ? hour + " AM" : hour === 12 ? "12 PM" : (hour - 12) + " PM";
class ClassSchedulePage {
  render(classes, weekOffset = 0) {
    const now = new Date();
    const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7) + weekOffset * 7);
    const days = weekdays.map((name, index) => {
      const date = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + index);
      const events = classes.filter((item) => Number(item.weekday) === index).map((item) => {
        const [hour, minute] = item.start.split(":").map(Number);
        const [endHour, endMinute] = item.end.split(":").map(Number);
        const start = hour * 60 + minute;
        const duration = Math.max(15, endHour * 60 + endMinute - start);
        return '<article class="class-meeting" style="--meeting-start:' + start + ';--meeting-duration:' + duration + '"><strong>' + escapeHtml(item.name) + '</strong><span>' + escapeHtml(item.start + "–" + item.end) + '</span>' + (item.location ? '<small>' + escapeHtml(item.location) + '</small>' : '') + '<button data-action="delete-class-meeting" data-id="' + escapeHtml(item.id) + '" aria-label="Remove ' + escapeHtml(item.name) + '">×</button></article>';
      }).join("");
      return '<section class="class-day"><header data-action="open-calendar-day" data-date="' + date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, "0") + '-' + String(date.getDate()).padStart(2, "0") + '" data-date-field="classSchedule" data-calendar-context="Class schedule" tabindex="0" role="button" aria-label="Open ' + escapeHtml(new Intl.DateTimeFormat(undefined, { weekday: "long", month: "long", day: "numeric" }).format(date)) + '"><span>' + name.slice(0,3) + '</span><strong>' + date.getDate() + '</strong></header><div class="class-day-lane">' + events + '</div></section>';
    }).join("");
    const hours = Array.from({ length: 24 }, (_, hour) => '<span>' + label(hour) + '</span>').join("");
    const range = new Intl.DateTimeFormat(undefined,{month:"short",day:"numeric"}).format(monday) + " – " + new Intl.DateTimeFormat(undefined,{month:"short",day:"numeric",year:"numeric"}).format(new Date(monday.getFullYear(),monday.getMonth(),monday.getDate()+6));
    return '<div class="date-label">ACADEMIC / WEEKLY SCHEDULE</div><div class="class-schedule-heading"><div><h1 class="page-heading">Class schedule</h1><p class="page-subheading">Your recurring class meetings, separate from assignments and study plans.</p></div><details class="class-add-details"><summary class="button button-primary">＋ Add class</summary><form data-form="add-class-meeting"><label>Class name<input name="name" placeholder="e.g. CS 340" required></label><label>Day<select name="weekday">' + weekdays.map((day,index)=>'<option value="'+index+'">'+day+'</option>').join("") + '</select></label><div class="class-time-fields"><label>Starts<input type="time" name="start" required></label><label>Ends<input type="time" name="end" required></label></div><label>Location<input name="location" placeholder="Optional"></label><button class="button button-primary" type="submit">Save class meeting</button></form></details></div><div class="class-schedule-toolbar"><button data-action="week-prev" aria-label="Previous week">‹</button><strong>' + range + '</strong><button data-action="week-today">Today</button><button data-action="week-next" aria-label="Next week">›</button></div><div class="class-schedule-wrap"><div class="class-schedule-grid"><div class="class-hours"><strong></strong>' + hours + '</div>' + days + '</div></div>' + (!classes.length ? '<p class="class-schedule-empty">Add your recurring class meetings to see them here.</p>' : '');
  }
}
window.ToDo.ClassSchedulePage = ClassSchedulePage;
})();
