(() => {
const { MODULE_DESCRIPTIONS, SAMPLE_TASKS } = window.ToDo.data;
const { escapeHtml } = window.ToDo.utils;

function calendarView(name) {
  if (name === "Weekly calendar") {
    const today = new Date();
    const mondayOffset = (today.getDay() + 6) % 7;
    const monday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - mondayOffset);
    const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    const events = ["Research proposal", "Study group", "Calculus problem set", "—", "Meal planning", "—", "—"];
    return '<h2>Week of ' + new Intl.DateTimeFormat(undefined, { month: "long", day: "numeric" }).format(monday) + '</h2><p>Plan the time you have this week.</p><div class="module-calendar-grid weekly-calendar-grid">' +
      days.map((day, index) => {
        const date = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + index);
        const isToday = date.toDateString() === today.toDateString();
        return '<span class="' + (isToday ? "today" : "") + '"><strong>' + day + " " + date.getDate() + '</strong><br><small>' + events[index] + '</small></span>';
      }).join("") + '</div>';
  }
  const now = new Date();
  const offset = (new Date(now.getFullYear(), now.getMonth(), 1).getDay() + 6) % 7;
  const days = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  return '<h2>' + new Intl.DateTimeFormat(undefined, { month: "long", year: "numeric" }).format(now) + '</h2><p>Select a day to plan around it.</p><div class="module-calendar-grid">' +
    Array(offset).fill("<span></span>").join("") +
    Array.from({ length: days }, (_, index) => '<span class="' + (index + 1 === now.getDate() ? "today" : "") + '">' + (index + 1) + '</span>').join("") +
    '</div>';
}

class ModulePage {
  render(name, items) {
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const description = MODULE_DESCRIPTIONS[name] || "A place for your plans and ideas.";
    if (name.includes("calendar")) {
      return '<div class="module-page" data-module="' + slug + '"><header class="module-page-header"><div><h1 class="page-heading">' + escapeHtml(name) + '</h1><p class="page-subheading">' + escapeHtml(description) + '</p></div></header><section class="module-page-content">' + calendarView(name) + '</section></div>';
    }
    const visibleItems = items.length ? items : name === "Tasks" ? SAMPLE_TASKS : [];
    const list = visibleItems.length
      ? '<div class="module-page-list">' + visibleItems.map((item) => '<div class="module-page-list-item"><span class="task-check"></span>' + escapeHtml(item) + '</div>').join("") + '</div>'
      : '<div class="module-empty">' + (name === "Notes" ? "Your notes will appear here." : "Nothing here yet. Add your first item below.") + '</div>';
    const editor = name === "Notes"
      ? '<form class="module-page-form" data-form="add-item"><textarea name="item" aria-label="Write a note" placeholder="Jot something down…" required></textarea><button class="button button-primary" type="submit">Save note</button></form>'
      : '<form class="module-page-form" data-form="add-item"><input name="item" aria-label="New item" placeholder="Add an item…" required><button class="button button-primary" type="submit">Add</button></form>';
    return '<div class="module-page" data-module="' + slug + '"><header class="module-page-header"><div><h1 class="page-heading">' + escapeHtml(name) + '</h1><p class="page-subheading">' + escapeHtml(description) + '</p></div><button class="button button-secondary" data-action="overview">Back to overview</button></header><section class="module-page-content"><h2>' + escapeHtml(name) + '</h2><p>' + escapeHtml(description) + '</p>' + list + editor + '</section></div>';
  }
}

window.ToDo.ModulePage = ModulePage;
})();
