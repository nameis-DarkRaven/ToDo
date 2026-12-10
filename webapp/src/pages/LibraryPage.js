(() => {
  const { escapeHtml } = window.ToDo.utils;
  const categories = ["All modules", "Default", "Academic", "Home", "Custom"];
  const groupFor = (name, customNames = []) => customNames.includes(name) ? "Custom" : name.startsWith("Academic") || name.startsWith("Class") || name === "Study plan" || name === "Course notes" ? "Academic" : name.startsWith("Home") || name === "Grocery list" || name === "Travel plans" || name === "Household routines" ? "Home" : "Default";
  function semanticMatch(text, query) {
    const haystack = text.toLowerCase();
    const queryText = query.toLowerCase().trim();
    if (!queryText) return true;
    if (haystack.includes(queryText)) return true;
    const tokens = queryText.split(/\s+/).filter(Boolean);
    const aliases = { todo: ["to do", "to-do", "task", "tasks", "things to do"], tasks: ["task", "todo", "to do"], task: ["tasks", "todo", "to do"], list: ["checklist", "tasks"], calendar: ["schedule", "dates", "events"], notes: ["note", "ideas"] };
    if (tokens.length === 1 && aliases[tokens[0]]) return aliases[tokens[0]].some((alias) => haystack.includes(alias));
    if (tokens.includes("basic") && (tokens.includes("todo") || tokens.includes("task"))) return haystack.includes("basic todo") || haystack.includes("simple list") || haystack.includes("tasks");
    return tokens.every((token) => haystack.includes(token) || (aliases[token] || []).some((alias) => haystack.includes(alias)));
  }
  class LibraryPage {
    render(workspace, category = "All modules", query = "") {
      const customs = workspace.customModules || [];
      const customNames = customs.map((item) => item.name);
      const modules = [...window.ToDo.data.MODULE_OPTIONS, ...customs.map((item) => [item.name, item.type === "list" ? "Your own renameable list" : "A page containing multiple lists"])].filter(([name, desc]) => (category === "All modules" || groupFor(name, customNames) === category) && semanticMatch((name === "Tasks" ? "Basic ToDo list " : "") + name + " " + desc, query));
      const tiles = modules.map(([name, description]) => {
        const added = workspace.modules.includes(name);
        const group = groupFor(name, customNames);
        const miniature = name.includes("calendar") || name.includes("Calendar") || name === "Weekly calendar" ? '<div class="library-mini-calendar">' + Array.from({length: 7}, (_,i) => '<i>' + ["M","T","W","T","F","S","S"][i] + '</i>').join("") + '<span></span><span></span><span></span><span></span><span></span></div>' : name.toLowerCase().includes("note") ? '<div class="library-mini-notes"><i>A thought worth keeping.</i><small>Ideas · Personal · Notes</small></div>' : '<div class="library-mini-list"><i>□ &nbsp;' + (group === "Academic" ? 'BIO 201 &nbsp; Lab report' : name === "Travel plans" ? 'Portland, OR ↗' : 'Plan the week') + '</i><i>□ &nbsp;' + (group === "Home" ? 'Dates · details' : 'Read a chapter') + '</i></div>';
        return '<article class="library-tile library-' + group.toLowerCase() + '"><div class="library-tile-meta"><span><i></i>' + group.toUpperCase() + '</span>' + (added ? '<small>✓ Added</small>' : '') + '</div><h2>' + escapeHtml(name === "Tasks" ? "Basic ToDo list" : name === "Notes" ? "Notes list" : name) + '</h2><p>' + escapeHtml(description) + '</p><div class="library-tile-bottom">' + miniature + '<button class="library-tile-action ' + (added ? "manage" : "") + '" data-action="' + (added ? 'open-module' : 'add-library-module') + '" data-name="' + escapeHtml(name) + '">' + (added ? 'Manage' : '+ Add') + '</button></div></article>';
      }).join("");
      return '<div class="library-page"><div class="date-label">MAKE IT YOURS</div><header class="library-heading"><div><h1 class="page-heading">A module for every part of life.</h1><p class="page-subheading">Start simple. Add what you need, and leave the rest.</p></div><button class="button button-primary" data-action="create-custom-module">+ Create module</button></header><label class="library-search">⌕ <input data-library-search value="' + escapeHtml(query) + '" placeholder="Search modules…"></label><div class="library-toolbar"><nav>' + categories.map((item) => '<button class="' + (category === item ? 'active' : '') + '" data-action="library-category" data-category="' + item + '">' + item + '</button>').join('') + '</nav><span>' + modules.length + ' modules · ' + workspace.modules.length + ' in your workspace</span></div><div class="library-grid">' + (tiles || '<p class="library-empty">No modules match your search.</p>') + '</div><section class="library-builder"><div><h2>Your life doesn’t fit a template?</h2><p>Build a module from lists, calendars, notes, and custom fields.</p></div><button data-action="create-custom-module">Build a module →</button></section></div>';
    }
  }
  window.ToDo.LibraryPage = LibraryPage;
})();
