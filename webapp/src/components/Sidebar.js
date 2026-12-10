(() => {
const { MODULE_ICONS } = window.ToDo.data;
const { escapeHtml, iconMark } = window.ToDo.utils;

class Sidebar {
  render(workspace, route, workspaceMenuOpen) {
    const moduleRows = workspace.active.modules.length
      ? workspace.active.modules.map((name) => {
          const active = route.name === name || ((route.type === "tasks" || route.type === "taskEditor") && name === "Tasks") || (route.type === "academicTasks" && name === "Academic ToDo list");
          return '<div class="module-link-row"><button class="module-link ' + (active ? "active" : "") + '" data-action="open-module" data-name="' + escapeHtml(name) + '"><span aria-hidden="true">' + (MODULE_ICONS[name] || "&#9633;") + '</span>　' + escapeHtml(name) + '</button><button class="module-remove" data-action="remove-module" data-name="' + escapeHtml(name) + '" aria-label="Remove ' + escapeHtml(name) + '" title="Remove module">&times;</button></div>';
        }).join("")
      : '<div class="module-menu-empty">Your modules will appear here.</div>';

    const workspaceMenu = workspaceMenuOpen
      ? '<div class="workspace-menu" role="menu">' + workspace.list.map((item) =>
          '<button role="menuitem" data-action="select-workspace" data-id="' + escapeHtml(item.id) + '" class="' + (item.id === workspace.active.id ? "selected" : "") + '">' + escapeHtml(item.name) + '</button>'
        ).join("") + '<button class="create-workspace" data-action="create-workspace">+ New workspace</button></div>'
      : "";

    const profile = workspace.active.profile || "default";
    const overviewLabel = profile === "academic" ? "Academic overview" : "Overview";
    const modulesLabel = profile === "academic" ? "ACADEMIC MODULES" : profile === "home" ? "HOME MODULES" : "MY MODULES";
    return '<aside class="sidebar">' +
      '<div class="brand-small">' + iconMark() + '<span class="brand-name">ToDo</span></div>' +
      '<div class="section-label">YOUR PERSONAL SPACE</div>' +
      '<button class="space-select" id="workspaceSelect" data-action="toggle-workspaces"><span>' + escapeHtml(workspace.active.name) + '</span><span class="space-select-arrow" aria-hidden="true">&#8964;</span></button>' +
      workspaceMenu +
      '<nav class="side-nav" aria-label="Main navigation">' +
        '<button class="nav-link ' + (route.type === "overview" ? "active" : "") + '" data-action="overview"><span class="nav-icon">&#9638;</span><span>' + overviewLabel + '</span></button>' +
        '<button class="nav-link ' + (route.type === "dueCalendar" || route.type === "doCalendar" || route.type === "weeklyCalendar" ? "active" : "") + '" data-action="calendar"><span class="nav-icon">&#9633;</span><span>My calendar</span></button>' +
        '<button class="nav-link ' + (route.type === "library" ? "active" : "") + '" data-action="library"><span class="nav-icon">&#8855;</span><span>Module library</span></button>' +
      '</nav>' +
      '<section class="modules-section"><div class="section-heading"><div class="section-label">' + modulesLabel + '</div><button class="icon-button" aria-label="Add a module" title="Add a module" data-action="pick-modules">+</button></div><div class="sidebar-module-list">' + moduleRows + '</div>' +
      '<button class="overview-add" data-action="pick-modules">+ Add a module</button></section>' +
      '<div class="sidebar-bottom"><div class="side-note"><strong>A space that fits you</strong>Build a workspace around what matters to you.</div>' +
      '<button class="nav-link ' + (route.type === "appearance" ? "active" : "") + '" style="margin-top:24px" data-action="appearance"><span class="nav-icon">&#9673;</span><span>Appearance</span></button><button class="nav-link ' + (route.type === "settings" ? "active" : "") + '" data-action="settings"><span class="nav-icon">&#9776;</span><span>Settings</span></button></div>' +
      '</aside>';
  }
}
window.ToDo.Sidebar = Sidebar;
})();
