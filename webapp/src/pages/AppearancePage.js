(() => {
  const { escapeHtml } = window.ToDo.utils;
  const presets = [
    ["default-light", "Default Light", "#4269cf", "#f5f7fc", "#ffffff"],
    ["midnight", "Midnight", "#91a1ff", "#111b2d", "#1c2940"],
    ["soft-pastel", "Soft Pastel", "#9b7bc4", "#faf7fc", "#ffffff"],
    ["professional", "Professional", "#28638b", "#f4f7f8", "#ffffff"],
    ["vibrant", "Vibrant", "#5a55e8", "#f6f5ff", "#ffffff"]
  ];
  const accentColors = [
    ["#e0aa26", "Yellow"], ["#e97845", "Orange"], ["#d95e70", "Rose"],
    ["#9b65bd", "Violet"], ["#4269cf", "Blue"], ["#2b9a9a", "Teal"],
    ["#319568", "Green"], ["#414d62", "Slate"]
  ];

  class AppearancePage {
    render(appearance, workspaces = []) {
      const presetId = appearance.preset || "default-light";
      const mode = appearance.mode || "light";
      const presetCards = presets.map(([id, name, accent, canvas, paper]) =>
        '<button class="preset-card ' + (presetId === id ? "selected" : "") + '" data-action="set-preset" data-preset="' + id + '"><div class="preset-art" style="--preset-accent:' + accent + ';--preset-canvas:' + canvas + ';--preset-paper:' + paper + '"><span></span><i></i><b></b><em></em></div><span>' + name + '</span><small class="preset-check">' + (presetId === id ? "Selected" : "") + '</small></button>'
      ).join("");
      const selected = presets.find(([id]) => id === presetId) || presets[0];
      const accent = appearance.accentColor || selected[2];
      const accentSwatches = accentColors.map(([color, name]) =>
        '<button class="color-swatch ' + (accent.toLowerCase() === color ? "selected" : "") + '" style="--swatch:' + color + '" aria-label="' + name + ' accent" title="' + name + '" data-action="set-accent-color" data-color="' + color + '"></button>'
      ).join("");

      return '<div class="date-label">FEEL AT HOME</div><div class="appearance-title-row"><div><h1 class="page-heading">Your space. Your style.</h1><p class="page-subheading">A different look. The same clear plan.</p></div><span class="saved-label">Saved just for you</span></div>' +
        '<div class="appearance-layout"><div class="appearance-controls"><section class="appearance-panel mode-panel"><div><h2>Appearance</h2><p>Choose light, dark, or follow your device.</p></div><div class="mode-switch">' +
        [["light", "Light"], ["dark", "Dark"], ["system", "System"]].map(([id, label]) => '<button class="' + (mode === id ? "selected" : "") + '" data-action="set-appearance-mode" data-mode="' + id + '">' + label + '</button>').join("") +
        '</div></section><section class="appearance-panel"><div class="appearance-panel-heading"><div><h2>Find your theme</h2><p>Pick a preset for your workspace.</p></div><small>5 PRESETS</small></div><div class="preset-grid">' + presetCards + '</div><div class="theme-caption">You can customize the accent independently.</div></section>' +
        '<section class="appearance-panel"><div class="appearance-panel-heading"><div><h2>Make it yours</h2><p>Change the accent without changing your theme colors.</p></div></div><div class="palette-label">ACCENT COLOR</div><div class="swatch-row">' + accentSwatches +
        '<label class="custom-accent-picker">Custom<input type="color" data-accent-picker value="' + accent + '" aria-label="Choose custom accent color"></label></div><div class="coordinated-note">Accent color is independent of your theme. <button data-action="set-accent-color" data-color="">Use ' + selected[1] + ' accent</button></div></section></div>' +
        '<aside class="appearance-aside"><section class="appearance-panel preview-panel"><small>LIVE PREVIEW</small><h2>' + selected[1] + (appearance.accentColor ? ' - Custom accent' : '') + '</h2><p>A little calm for your everyday.</p><div class="theme-preview"><div class="preview-side"><b>ToDo</b><span>Overview</span><span>Tasks</span><span>Notes</span></div><div class="preview-content"><strong>A clearer day.</strong><span class="preview-stat">5 tasks to do - 1 due today</span><div class="preview-columns"><div><b>Tasks</b><i>Research proposal</i><i>Plan meals</i><i>Book appointment</i></div><div><b>Today</b><i class="preview-block">Research</i><b>Notes</b><i>An idea for later</i></div></div></div></div><h3>A look that is personal.</h3><p>Your modules and plans stay right where they are.</p></section><section class="appearance-panel palette-legend"><h2>Different parts. One life.</h2><p>Module colors stay distinct in every theme.</p><div class="legend-row"><i style="--swatch:var(--blue)"></i><span>Default<small>Tasks, notes and calendars</small></span></div><div class="legend-row"><i style="--swatch:#9657c8"></i><span>Academic<small>Classes and assignments</small></span></div><div class="legend-row"><i style="--swatch:#299a8b"></i><span>Home<small>Groceries and travel</small></span></div><div class="legend-row"><i style="--swatch:#d89436"></i><span>Custom<small>Whatever you create</small></span></div></section></aside></div><section class="appearance-panel global-appearance-panel"><div class="appearance-panel-heading"><div><h2>Use this appearance everywhere</h2><p>Set a global look and exclude workspaces that should keep their own theme.</p></div><button class="button button-secondary" data-action="set-global-appearance" data-enabled="' + (!appearance.globalEnabled) + '">' + (appearance.globalEnabled ? 'Turn global appearance off' : 'Use globally') + '</button></div>' + (appearance.globalEnabled ? '<div class="global-workspace-exclusions"><strong>Keep workspace-specific appearance</strong>' + workspaces.map((workspace) => '<label><input type="checkbox" data-appearance-exclude="' + escapeHtml(workspace.id) + '" ' + (appearance.excludedWorkspaceIds.includes(workspace.id) ? 'checked' : '') + '> ' + escapeHtml(workspace.name) + '</label>').join('') + '</div>' : '') + '</section><footer class="appearance-footer"><span>' + (appearance.globalEnabled ? 'Global appearance is on. Excluded workspaces use their own appearance.' : 'Changes apply to this workspace only.') + '</span><button data-action="reset-appearance">Reset to default</button></footer>';
    }
  }
  window.ToDo.AppearancePage = AppearancePage;
})();
