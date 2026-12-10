(() => {
const { escapeHtml } = window.ToDo.utils;
const { Sidebar } = window.ToDo;
class AppShell {
  constructor() {
    this.sidebar = new Sidebar();
  }

  render({ workspace, route, content, workspaceMenuOpen, focusActive = false, trackingActive = false }) {
    const labels = { overview: "Overview", setup: "Overview", library: "Module library", appearance: "Appearance", settings: "Settings", tasks: "Tasks", academicTasks: "Academic ToDo list", notes: "Notes", dueCalendar: "Due date calendar", doCalendar: "Do date calendar", weeklyCalendar: "Weekly calendar", taskEditor: "Tasks" };
    const current = route.name || labels[route.type] || "Overview";
    return '<div class="app-shell">' +
      this.sidebar.render(workspace, route, workspaceMenuOpen) +
      '<main class="main-area"><header class="topbar"><span>Workspace</span><span class="topbar-separator">/</span><span class="topbar-current">' + escapeHtml(current) + '</span><span class="topbar-spacer"></span>' + (trackingActive ? '<button class="focus-active-chip tracking-active-chip" data-action="stop-task-timer">Stop tracking</button>' : '') + (focusActive ? '<button class="focus-active-chip" data-action="open-focus">Focus in progress</button>' : '') + '<button class="workspace-search-trigger" data-action="open-search" aria-label="Search your workspace"><span>⌕</span><span>Search your workspace</span></button><button class="quick-add-trigger" data-action="quick-add">＋ Quick add</button></header>' +
      '<div class="content">' + content + '</div></main></div>';
  }
}

window.ToDo.AppShell = AppShell;
})();
