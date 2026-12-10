(() => {
const { SAMPLE_NOTES } = window.ToDo.data;
const { escapeHtml } = window.ToDo.utils;

class NotesPage {
  render(items, showComposer) {
    const notes = items.length
      ? items.map((text) => {
          const parts = text.split("\n");
          return ["PERSONAL", parts[0], parts.slice(1).join("\n") || parts[0]];
        })
      : SAMPLE_NOTES;
    const cards = notes.map(([category, title, body]) => '<article class="note-card"><div class="note-category">' + escapeHtml(category) + '</div><h2>' + escapeHtml(title) + '</h2><p>' + escapeHtml(body) + '</p><button data-action="read-note" data-title="' + escapeHtml(title) + '" data-body="' + escapeHtml(body) + '">Read note →</button></article>').join("");
    return '<div class="date-label">DEFAULT COLLECTION</div><h1 class="page-heading">Notes</h1><p class="page-subheading">A full shelf for thoughts, plans, and possibilities.</p><div class="notes-actions"><button class="button button-secondary" data-action="browse-notes">Browse Default</button><button class="button button-primary" data-action="toggle-note-composer">＋ New note</button><button class="button button-secondary" data-action="hide-notes">Hide from this workspace</button></div>' +
      (showComposer ? '<form class="note-composer" data-form="add-note"><input name="title" placeholder="Give your note a title" aria-label="Note title" required><textarea name="body" placeholder="Write something worth keeping…" aria-label="Note text" required></textarea><button class="button button-primary" type="submit">Save note</button></form>' : "") +
      '<div class="notes-count">' + notes.length + ' notes</div><section class="notes-grid">' + cards + '</section>';
  }
}
window.ToDo.NotesPage = NotesPage;
})();
