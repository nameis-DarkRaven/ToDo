(() => {
class QuickAddDialog {
  render() {
    return '<div class="overlay" data-overlay><section class="dialog quick-add-dialog" role="dialog" aria-modal="true"><button class="dialog-close" data-action="close-overlay" aria-label="Close">×</button><p class="date-label">QUICK ADD</p><h2>What would you like to capture?</h2><p class="page-subheading">Add a task to your workspace or jot down a note.</p><div class="quick-add-options"><button data-action="quick-add-task"><span>✓</span><strong>New task</strong><small>Add dates, a collection, and details.</small></button><button data-action="quick-add-note"><span>✎</span><strong>New note</strong><small>Save an idea or a quick reminder.</small></button></div></section></div>';
  }
}
window.ToDo.QuickAddDialog = QuickAddDialog;
})();
