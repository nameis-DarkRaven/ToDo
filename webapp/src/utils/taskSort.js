(() => {
  const DEFAULT_TASK_SORT = { key: "doDate", direction: "asc" };

  function compareValue(left, right, key, direction) {
    const a = left[key];
    const b = right[key];
    const aEmpty = a === undefined || a === null || a === "";
    const bEmpty = b === undefined || b === null || b === "";
    if (aEmpty || bEmpty) return aEmpty === bEmpty ? 0 : aEmpty ? 1 : -1;
    const result = typeof a === "number" || typeof b === "number"
      ? (Number(a) || 0) - (Number(b) || 0)
      : String(a).localeCompare(String(b), undefined, { sensitivity: "base", numeric: true });
    return direction === "desc" ? -result : result;
  }

  function sortTasks(tasks, sort = DEFAULT_TASK_SORT, secondary = null) {
    const primary = sort && sort.key ? sort.key : DEFAULT_TASK_SORT.key;
    const direction = sort && sort.direction === "desc" ? "desc" : "asc";
    return [...tasks].sort((left, right) => {
      if (Boolean(left.done) !== Boolean(right.done)) return left.done ? 1 : -1;
      let result = compareValue(left, right, primary, direction);
      if (result) return result;
      if (secondary && secondary.key && secondary.key !== primary) {
        result = compareValue(left, right, secondary.key, secondary.direction === "desc" ? "desc" : "asc");
        if (result) return result;
      }
      for (const key of ["doDate", "dueDate", "title"]) {
        if (key === primary) continue;
        result = compareValue(left, right, key, "asc");
        if (result) return result;
      }
      return 0;
    });
  }

  window.ToDo.utils.DEFAULT_TASK_SORT = DEFAULT_TASK_SORT;
  window.ToDo.utils.sortTasks = sortTasks;
})();
