(() => {
class SetupPage {
  render() {
    return '<div class="date-label">' + new Intl.DateTimeFormat(undefined, { weekday: "long", month: "long", day: "numeric" }).format(new Date()).toUpperCase() + '</div>' +
      '<h1 class="page-heading">A little structure. A clearer day.</h1>' +
      '<p class="page-subheading">Your tasks, plans, and ideas. All in one place.</p>' +
      '<section class="setup-frame content-main"><div class="setup-prompt">' +
      '<div class="setup-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 9h8M8 13h5"/></svg></div>' +
      '<h2>How would you like to begin?</h2>' +
      '<p>This is your space. Start with a few helpful basics, choose only the pieces you need, or keep it open and build as you go.</p>' +
      '<div class="setup-choices"><button class="setup-choice primary" data-action="default-setup">Start with the default</button><button class="setup-choice" data-action="academic-setup">Academic workspace</button><button class="setup-choice" data-action="home-setup">Home workspace</button><button class="setup-choice" data-action="pick-from-setup">Pick and Choose</button><button class="setup-choice" data-action="scratch-setup">Start from scratch</button></div>' +
      '<div class="setup-hint">You can change your setup any time.</div></div></section>';
  }
}

window.ToDo.SetupPage = SetupPage;
})();
