(() => {
const COLLECTIONS = [
  { name: "Default", color: "#4169cf" },
  { name: "Academic", color: "#9657c8" },
  { name: "Home", color: "#299a8b" },
  { name: "Custom", color: "#d89436" }
];
const PRIORITY_OPTIONS = {
  number: [["1", "1 · Highest"], ["2", "2 · Medium"], ["3", "3 · Lowest"]],
  label: [["Urgent", "Urgent"], ["Soon", "Soon"], ["Later", "Later"]],
  color: [["red", "Red"], ["orange", "Orange"], ["yellow", "Yellow"], ["green", "Green"], ["blue", "Blue"], ["purple", "Purple"]]
};
window.ToDo.data.COLLECTIONS = COLLECTIONS;
window.ToDo.data.PRIORITY_OPTIONS = PRIORITY_OPTIONS;

window.ToDo.utils.collectionFilterMarkup = function collectionFilterMarkup(selected) {
  return '<label class="collection-filter-label">Collection <select data-collection-filter aria-label="Filter by collection"><option value="all">All collections</option>' +
    COLLECTIONS.map((collection) => '<option value="' + collection.name + '"' + (selected === collection.name ? ' selected' : '') + '>' + collection.name + '</option>').join('') +
    '</select></label>';
};
})();
