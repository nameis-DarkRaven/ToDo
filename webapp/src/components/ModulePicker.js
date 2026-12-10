(() => {
const { MODULE_OPTIONS } = window.ToDo.data;
const { escapeHtml } = window.ToDo.utils;
class ModulePicker {
  render(selected) {
    const options = MODULE_OPTIONS.map(([name, description]) =>
      '<label class="module-option"><input type="checkbox" value="' + escapeHtml(name) + '" ' + (selected.includes(name) ? "checked" : "") + '><span><strong>' + escapeHtml(name) + '</strong><small>' + escapeHtml(description) + '</small></span></label>'
    ).join("");
    return '<div class="overlay" data-overlay><section class="dialog" role="dialog" aria-modal="true" aria-labelledby="pickerTitle"><h2 id="pickerTitle">Choose your modules</h2><p>Select the pieces you want in this workspace. You can add or remove modules later.</p><div class="module-picker-grid">' + options + '</div><div class="dialog-actions"><button class="button button-secondary" data-action="close-overlay">Cancel</button><button class="button button-primary" data-action="apply-modules">Continue</button></div></section></div>';
  }
}

window.ToDo.ModulePicker = ModulePicker;
})();
