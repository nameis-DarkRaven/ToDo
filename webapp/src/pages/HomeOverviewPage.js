(() => {
  const { MODULE_DESCRIPTIONS } = window.ToDo.data;
  const { escapeHtml } = window.ToDo.utils;
  const HOME_MODULES = ["Grocery list", "Travel plans", "Household routines", "Home calendar", "Notes"];

  class HomeOverviewPage {
    render(workspace, store) {
      const available = HOME_MODULES.filter((name) => workspace.modules.includes(name));
      const cards = available.map((name) => {
        const items = store.getItems(name);
        const descriptions = {
          "Grocery list": "Your shopping list, minus the forgetting.",
          "Travel plans": "The when, where, and how of getting away.",
          "Household routines": "Small recurring chores, organized by room.",
          "Home calendar": "Household dates and plans together.",
          Notes: "A home for ideas, big and small."
        };
        return '<article class="home-module-card"><div class="home-card-kicker">' + (name === "Notes" ? "DEFAULT" : "HOME") + '</div><h2>' + escapeHtml(name === "Grocery list" ? "Grocery lists" : name) + '</h2><p>' + escapeHtml(descriptions[name] || MODULE_DESCRIPTIONS[name]) + '</p><div class="home-card-summary">' + (name === "Home calendar" ? "Open your month and household dates." : items.length ? items.length + " saved items" : "Ready when you are") + '</div><button data-action="open-module" data-name="' + escapeHtml(name) + '">Open module →</button></article>';
      }).join("");
      return '<div class="home-overview"><div class="home-kicker">HOME COLLECTION</div><div class="home-heading"><div><h1>Home, a little lighter.</h1><p>Lists, plans, and small routines for life outside work.</p></div><div><button class="button button-secondary" data-action="pick-modules">Arrange modules</button><button class="button button-primary" data-action="open-home-modules">Browse home</button></div></div><section class="home-banner"><strong>A little structure for the everyday.</strong><p>Grocery essentials, your next trip, and the little things that keep home running.</p></section><h2 class="home-modules-heading">Your home modules</h2><section class="home-module-grid">' + (cards || '<p class="home-empty">Choose home modules to add them to this overview.</p>') + '</section><section class="home-routines-callout"><div class="home-card-kicker">NEW IN HOME</div><h2>Household routines</h2><p>Track recurring chores by room and cadence. A kitchen reset can live beside your grocery list.</p><button data-action="open-module" data-name="Household routines">Explore routines</button></section></div>';
    }
  }
  window.ToDo.HomeOverviewPage = HomeOverviewPage;
})();
