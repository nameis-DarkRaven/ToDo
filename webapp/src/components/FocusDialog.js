(() => {
const { escapeHtml } = window.ToDo.utils;
class FocusDialog {
  render(workspace, session) {
    if (!session) {
      const options = (workspace.tasks || []).filter((task) => !task.done).map((task) => '<option value="' + escapeHtml(task.id) + '">' + escapeHtml(task.title + (task.course ? " · " + task.course : "")) + '</option>').join("");
      return '<div class="overlay" data-overlay><section class="dialog focus-dialog" role="dialog" aria-modal="true"><button class="dialog-close" data-action="close-overlay" aria-label="Close">×</button><p class="date-label">FOCUS SESSION</p><h2>Make space for one thing.</h2><p class="page-subheading">A 25-minute focus block, just like the Figma focus view.</p><form data-form="start-focus"><label>Focus on <select name="taskId"><option value="">Choose an open task</option>' + options + '</select></label><label>Or name something else<input name="activity" placeholder="e.g. Read, plan, or review"></label><label class="focus-track-option"><input type="checkbox" name="trackTime" value="true" checked> Log this session as time spent</label><div class="dialog-actions"><button type="button" class="button button-secondary" data-action="close-overlay">Cancel</button><button class="button button-primary" type="submit">Start 25 minutes</button></div></form></section></div>';
    }
    const elapsed = session.elapsedMs + (session.paused ? 0 : Date.now() - session.startedAt);
    const remaining = Math.max(0, session.durationMs - elapsed);
    const seconds = Math.ceil(remaining / 1000);
    const task = (workspace.tasks || []).find((item) => item.id === session.taskId);
    const subject = task ? task.title : session.activity || "Focus time";
    const meta = task ? (task.course || task.collection || "Task") : "Personal focus";
    return '<div class="overlay" data-overlay><section class="dialog focus-dialog focus-active-dialog" role="dialog" aria-modal="true"><p class="date-label">FOCUS SESSION</p><h2>' + escapeHtml(subject) + '</h2><p class="focus-context">' + escapeHtml(meta) + '</p><strong class="focus-countdown" data-focus-countdown>' + String(Math.floor(seconds / 60)).padStart(2, "0") + ':' + String(seconds % 60).padStart(2, "0") + '</strong><p class="focus-status">' + (session.paused ? "Paused" : "One thing at a time.") + '</p><div class="dialog-actions"><button class="button button-secondary" data-action="toggle-focus">' + (session.paused ? "Resume" : "Pause") + '</button><button class="button button-primary" data-action="finish-focus">Done</button></div></section></div>';
  }
}
window.ToDo.FocusDialog = FocusDialog;
})();
