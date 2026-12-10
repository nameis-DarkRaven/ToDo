(() => {
  const { escapeHtml } = window.ToDo.utils;

  class SettingsPage {
    render(workspace) {
      return '<div class="date-label">YOUR WORKSPACE</div><h1 class="page-heading">Settings</h1><p class="page-subheading">Manage this workspace and its saved information.</p>' +
        '<section class="settings-panel"><form class="workspace-rename-form" data-form="rename-workspace"><div><h2>Workspace name</h2><p>Each workspace needs a distinct name.</p></div><label class="visually-hidden" for="workspaceRename">Workspace name</label><input id="workspaceRename" name="workspaceName" maxlength="40" value="' + escapeHtml(workspace.name) + '" required><button class="button button-secondary">Save name</button></form></section>' +
        '<section class="settings-panel"><div><h2>Reset workspace data</h2><p>Clear tasks, notes, tracked time, class meetings, routines, and travel plans for this workspace.</p></div><button class="button button-secondary" data-action="reset-workspace-data">Reset data</button></section>' +
        '<section class="settings-panel settings-danger"><div><h2>Delete workspace</h2><p>Remove this workspace and switch to another one.</p></div><button class="button button-danger" data-action="delete-workspace">Delete workspace</button></section><section class="settings-panel"><div><h2>Workspace setup</h2><p>Choose your modules and arrange the overview again.</p></div><button class="button button-secondary" data-action="reset">Reset setup</button></section>';
    }
  }
  window.ToDo.SettingsPage = SettingsPage;
})();
