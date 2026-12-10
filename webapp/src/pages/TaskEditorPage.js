(() => {
const { COLLECTIONS, PRIORITY_OPTIONS } = window.ToDo.data;
const { escapeHtml } = window.ToDo.utils;

function priorityChoices(type, selected) {
  const options = PRIORITY_OPTIONS[type] || [];
  return '<option value="">None</option>' + options.map(([value, label]) => '<option value="' + escapeHtml(value) + '" ' + (value === selected ? "selected" : "") + '>' + escapeHtml(label) + '</option>').join("");
}

class TaskEditorPage {
  render(task, defaultCollection = "Default") {
    const title = task ? task.title : "New task";
    const collectionOptions = COLLECTIONS.map((collection) => '<option value="' + collection.name + '" ' + ((task && task.collection === collection.name) || (!task && collection.name === defaultCollection) ? "selected" : "") + '>' + collection.name + '</option>').join("");
    const priorityType = task ? task.priorityType || "none" : "none";
    const priorityValue = task ? task.priorityValue || "" : "";
    return '<div class="date-label">TASK DETAILS</div><div class="task-editor-heading"><div><h1 class="page-heading">' + escapeHtml(title) + '</h1><p class="page-subheading">A task, with space for a plan.</p></div><button class="page-quiet-button" data-action="cancel-task-editor">Cancel</button></div>' +
      '<div class="task-editor-layout"><form class="task-editor-form" data-form="task-editor"><input type="hidden" name="id" value="' + escapeHtml(task ? task.id : "") + '"><input type="hidden" name="done" value="' + Boolean(task && task.done) + '">' +
      '<label>Task name<input name="title" value="' + escapeHtml(task ? task.title : "") + '" placeholder="What needs to get done?" required></label>' +
      '<label>Description<textarea name="description" placeholder="Add a little context or your plan…">' + escapeHtml(task ? task.description || "" : "") + '</textarea></label>' +
      '<div class="task-editor-fields"><label>Do date<input type="date" name="doDate" value="' + escapeHtml(task ? task.doDate || "" : "") + '"></label><label>Due date<input type="date" name="dueDate" value="' + escapeHtml(task ? task.dueDate || "" : "") + '"></label></div>' +
      '<div class="task-editor-fields"><label>Collection<select name="collection">' + collectionOptions + '</select></label><label>Planned time<input type="time" name="doTime" value="' + escapeHtml(task ? task.doTime || "" : "") + '"></label></div>' +
      (defaultCollection === "Academic" || (task && task.collection === "Academic") ? '<div class="task-editor-fields"><label>Class<input name="course" value="' + escapeHtml(task ? task.course || "" : "") + '" placeholder="e.g. WRIT 210"></label></div>' : '') +
      '<label>Repeat<select name="recurrence"><option value="none" ' + ((!task || !task.recurrence || task.recurrence === "none") ? "selected" : "") + '>Does not repeat</option><option value="daily" ' + (task && task.recurrence === "daily" ? "selected" : "") + '>Every day</option><option value="weekdays" ' + (task && task.recurrence === "weekdays" ? "selected" : "") + '>Every weekday</option><option value="weekly" ' + (task && task.recurrence === "weekly" ? "selected" : "") + '>Every week</option><option value="monthly" ' + (task && task.recurrence === "monthly" ? "selected" : "") + '>Every month</option></select></label>' +
      '<label>Estimated time (minutes)<input type="number" min="0" step="5" name="estimate" value="' + escapeHtml(task && task.estimate ? task.estimate : "") + '" placeholder="Optional"></label>' +
      '<label class="important-option"><input type="checkbox" name="important" value="true" ' + (task && task.important ? "checked" : "") + '> Mark this task as important</label>' +
      '<fieldset class="priority-fieldset"><legend>Priority <small>Optional</small></legend><div class="task-editor-fields"><label>Show priority as<select name="priorityType" data-priority-type><option value="none" ' + (priorityType === "none" ? "selected" : "") + '>No priority</option><option value="number" ' + (priorityType === "number" ? "selected" : "") + '>Number</option><option value="label" ' + (priorityType === "label" ? "selected" : "") + '>Priority name</option><option value="color" ' + (priorityType === "color" ? "selected" : "") + '>Color</option></select></label><label>Priority value<select name="priorityValue" data-priority-value ' + (priorityType === "none" ? "disabled" : "") + '>' + priorityChoices(priorityType, priorityValue) + '</select></label></div></fieldset>' +
      '<div class="task-editor-actions"><button type="button" class="button button-secondary" data-action="cancel-task-editor">Cancel</button><button type="submit" class="button button-primary">Save task</button></div></form>' +
      '<aside class="task-editor-aside"><h2>Your content stays connected</h2><p>This task stays in the Tasks module and its collection. Its do date and due date will place it on the matching calendars.</p><p>Choose Academic, Default, Home, or Custom to set the collection color.</p></aside></div>';
  }

  static priorityOptions(type, selected) {
    return priorityChoices(type, selected);
  }
}
window.ToDo.TaskEditorPage = TaskEditorPage;
})();
