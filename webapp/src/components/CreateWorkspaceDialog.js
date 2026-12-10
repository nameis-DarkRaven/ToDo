(() => {
class CreateWorkspaceDialog {
  render() {
    return '<div class="overlay" data-overlay><section class="dialog" role="dialog" aria-modal="true" aria-labelledby="newWorkspaceTitle"><h2 id="newWorkspaceTitle">Create a workspace</h2><p>Give this workspace a unique name.</p><form class="workspace-form" data-form="create-workspace"><label for="newWorkspaceName">Workspace name</label><input id="newWorkspaceName" name="workspaceName" maxlength="40" placeholder="e.g. School" autocomplete="off" required><div class="form-error" aria-live="polite"></div><div class="dialog-actions"><button type="button" class="button button-secondary" data-action="close-overlay">Cancel</button><button class="button button-primary" type="submit">Create workspace</button></div></form></section></div>';
  }
}

window.ToDo.CreateWorkspaceDialog = CreateWorkspaceDialog;
})();
