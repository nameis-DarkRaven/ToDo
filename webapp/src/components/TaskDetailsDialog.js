(() => {
const { COLLECTIONS } = window.ToDo.data;
const { escapeHtml } = window.ToDo.utils;

class TaskDetailsDialog {
  render(task) {
    const colors = Object.fromEntries(COLLECTIONS.map((collection) => [collection.name, collection.color]));
    const color = colors[task.collection] || colors.Custom;
    const priority = task.priorityValue
      ? task.priorityType === "color" ? '<span class="task-priority color"><i class="priority-color" style="--priority-color:' + escapeHtml(task.priorityValue) + '"></i>' + escapeHtml(task.priorityValue) + '</span>' : '<span class="detail-priority">' + escapeHtml(task.priorityValue) + '</span>'
      : "Not set";
    const description = task.description ? escapeHtml(task.description) : "No description yet.";
    const recurrence = { daily: "Every day", weekdays: "Every weekday", weekly: "Every week", monthly: "Every month" }[task.recurrence] || "Does not repeat";
    return '<div class="overlay task-detail-overlay"><section class="dialog task-detail-dialog" role="dialog" aria-modal="true" aria-labelledby="taskDetailTitle"><div class="task-detail-title-row"><span class="collection-dot" style="--collection-color:' + color + '"></span><h2 id="taskDetailTitle">' + escapeHtml(task.title) + '</h2>' + (task.important ? '<span class="task-important">★ Important</span>' : '') + '</div><p class="task-detail-description">' + description + '</p>' +
      '<div class="task-detail-meta"><div><small>COLLECTION</small><strong><i class="collection-dot" style="--collection-color:' + color + '"></i>' + escapeHtml(task.collection || "Default") + '</strong></div><div><small>DO DATE</small><strong>' + escapeHtml(task.doDate || "Not set") + '</strong></div><div><small>DUE DATE</small><strong>' + escapeHtml(task.dueDate || "Not set") + '</strong></div><div><small>PRIORITY</small><strong>' + priority + '</strong></div><div><small>REPEAT</small><strong>' + recurrence + '</strong></div></div>' +
      '<div class="dialog-actions"><button class="button button-secondary" data-action="close-dialog">Close</button><button class="button button-secondary" data-action="duplicate-task" data-task-id="' + escapeHtml(task.id) + '">Duplicate</button><button class="button button-primary" data-action="edit-task" data-task-id="' + escapeHtml(task.id) + '">Edit task</button></div></section></div>';
  }
}
window.ToDo.TaskDetailsDialog = TaskDetailsDialog;
})();
