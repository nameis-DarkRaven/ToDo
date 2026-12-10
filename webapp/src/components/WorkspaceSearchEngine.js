(() => {
const stopWords = new Set("a all an and any are as at class classes did do does details for find focus from give have how i in information is it list me my need of on or please search show should spent task tasks assignment assignments due deadline that the this to was were what when where which with work your".split(" "));
const monthNames = ["january","february","march","april","may","june","july","august","september","october","november","december"];
const pad = (value) => String(value).padStart(2, "0");
const dateKey = (date) => date.getFullYear() + "-" + pad(date.getMonth() + 1) + "-" + pad(date.getDate());
function weekBounds(now, offset = 0) {
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7) + offset * 7);
  return [dateKey(monday), dateKey(new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 6))];
}
function dateLabel(value) { return value ? new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" }).format(new Date(value + "T12:00:00")) : "No date"; }
function taskResult(task) { return { type: task.course || task.collection || "Task", title: task.title, meta: [task.course, task.collection, task.doDate ? "Plan " + dateLabel(task.doDate) : "", task.dueDate ? "Due " + dateLabel(task.dueDate) : "", task.estimate ? "Est. " + task.estimate + " min" : "", task.priorityValue ? "Priority " + task.priorityValue : "", task.description ? task.description.slice(0, 90) : ""].filter(Boolean).join(" · "), action: "open-task", id: task.id, score: 0 }; }
class WorkspaceSearchEngine {
  answer(query, store) {
    const q = String(query || "").trim();
    const lower = q.toLocaleLowerCase();
    const tasks = store.getTasks();
    const contentItems = Object.entries(store.active.items || {}).flatMap(([moduleName, items]) => (items || []).filter((item) => typeof item === "string").map((text, index) => {
      const [title, ...body] = text.split("\n");
      const isNotes = /notes?/i.test(moduleName);
      return { type: moduleName, title: title || "Untitled item", body: body.join(" "), action: isNotes ? "read-note" : "open-module", noteTitle: title || "Untitled note", noteBody: body.join(" "), index, moduleName, name: moduleName };
    }));
    const classes = store.active.classes || [];
    (store.active.travelPlans || []).forEach((trip, index) => contentItems.push({ type: "Travel plan", title: trip.destination || "Travel plan", body: [trip.when, trip.how, trip.notes].filter(Boolean).join(" "), action: "open-module", name: "Travel plans", index, moduleName: "Travel plans" }));
    (store.active.routines || []).forEach((routine, index) => contentItems.push({ type: "Household routine", title: routine.title || "Routine", body: [routine.time, routine.endDate, ...(routine.weekdays || []).map((day) => weekdays[day])].filter(Boolean).join(" "), action: "open-module", name: "Household routines", index, moduleName: "Household routines" }));
    (store.active.customModules || []).forEach((module) => (module.lists || []).forEach((list) => (list.items || []).forEach((item, index) => contentItems.push({ type: module.name + " · " + list.name, title: item.text, body: list.name, action: "open-module", name: module.name, index, moduleName: module.name }))));
    if (!q) return { answer: "Search tasks, notes, classes, dates, priorities, and logged time.", hint: "Ask in your own words or search by a name, class, or topic.", results: [] };

    const courseMatch = q.match(/\b[A-Z]{2,}\s*\d{2,4}\b/i);
    const course = courseMatch ? courseMatch[0].replace(/\s+/g, " ").toLocaleLowerCase() : "";
    const wantsTime = /\b(hours?|time|spent|logged|studied|study time)\b/.test(lower) && /\b(how many|much|spent|logged|track|study|time)\b/.test(lower);
    if (wantsTime) {
      const now = new Date();
      let start = "", end = dateKey(now), period = "all time";
      if (/last week/.test(lower)) { [start, end] = weekBounds(now, -1); period = "last week"; }
      else if (/this week|week/.test(lower)) { [start, end] = weekBounds(now); period = "this week"; }
      else if (/today/.test(lower)) { start = end; period = "today"; }
      else if (/yesterday/.test(lower)) { const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1); start = end = dateKey(d); period = "yesterday"; }
      else if (/last month/.test(lower)) { const first = new Date(now.getFullYear(), now.getMonth() - 1, 1); start = dateKey(first); end = dateKey(new Date(now.getFullYear(), now.getMonth(), 0)); period = "last month"; }
      else if (/this month/.test(lower)) { start = dateKey(new Date(now.getFullYear(), now.getMonth(), 1)); period = "this month"; }
      const entries = store.active.timeEntries || [];
      const datedEntries = start ? entries.filter((entry) => entry.loggedAt >= start && entry.loggedAt <= end && (!course || String(entry.course || "").toLocaleLowerCase() === course)) : [];
      const total = start ? datedEntries.reduce((sum, entry) => sum + (Number(entry.minutes) || 0), 0) : tasks.filter((task) => !course || String(task.course || "").toLocaleLowerCase() === course).reduce((sum, task) => sum + (Number(task.loggedMinutes) || 0), 0);
      const subject = courseMatch ? " for " + courseMatch[0].toUpperCase() : "";
      if (start && !datedEntries.length) return { answer: "I don’t have dated time entries" + subject + " for " + period + ".", hint: "Older task totals do not include dates, so they can’t reliably answer a time-range question.", results: [] };
      return { answer: (total / 60).toFixed(1).replace(/\.0$/, "") + " hours logged" + subject + " " + period + ".", hint: "Calculated from this workspace’s time log.", results: [] };
    }

    if (/\b(class|schedule|meeting|lecture|where|when)\b/.test(lower) && classes.length) {
      let requestedDay = weekdays.findIndex((day) => new RegExp("\\b" + day + "\\b", "i").test(lower));
      if (requestedDay < 0 && /tomorrow/.test(lower)) requestedDay = (new Date().getDay() + 6) % 7 + 1;
      if (requestedDay === 7) requestedDay = 0;
      if (requestedDay < 0 && /today/.test(lower)) requestedDay = (new Date().getDay() + 6) % 7;
      const matches = classes.filter((item) => (!course || item.name.toLocaleLowerCase() === course || item.name.toLocaleLowerCase().includes(course)) && (requestedDay < 0 || Number(item.weekday) === requestedDay));
      if (matches.length) return { answer: "Here are the matching class meetings.", hint: "Recurring meetings from your Class schedule.", results: matches.map((item) => ({ type: weekdays[item.weekday] || "Class", title: item.name, meta: [item.start + "–" + item.end, item.location].filter(Boolean).join(" · "), action: "open-module", name: "Class schedule" })) };
      if (requestedDay >= 0) return { answer: "I don’t see a saved class meeting on " + weekdays[requestedDay] + ".", hint: "You can add recurring meetings from the Class schedule module.", results: [] };
    }

    const asksCompleted = /\b(completed|finished|did i finish|have i finished|done tasks)\b/.test(lower);
    let candidates = tasks.filter((task) => asksCompleted ? task.done : !task.done);
    let rangeLabel = "";
    let bounds = null;
    if (/overdue|past due|late/.test(lower)) { bounds = ["0000-00-00", dateKey(new Date(Date.now() - 86400000))]; rangeLabel = "overdue"; candidates = candidates.filter((task) => task.dueDate && task.dueDate < dateKey(new Date())); }
    else if (/today/.test(lower)) { const today = dateKey(new Date()); bounds = [today, today]; rangeLabel = "today"; }
    else if (/tomorrow/.test(lower)) { const tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() + 1); const key = dateKey(tomorrow); bounds = [key, key]; rangeLabel = "tomorrow"; }
    else if (/last week/.test(lower)) { bounds = weekBounds(new Date(), -1); rangeLabel = "last week"; }
    else if (/next week/.test(lower)) { bounds = weekBounds(new Date(), 1); rangeLabel = "next week"; }
    else if (/this week|\bweek\b/.test(lower)) { bounds = weekBounds(new Date()); rangeLabel = "this week"; }
    else if (/this month/.test(lower)) { const now = new Date(); bounds = [dateKey(new Date(now.getFullYear(), now.getMonth(), 1)), dateKey(new Date(now.getFullYear(), now.getMonth() + 1, 0))]; rangeLabel = "this month"; }
    else if (/next month/.test(lower)) { const now = new Date(); bounds = [dateKey(new Date(now.getFullYear(), now.getMonth() + 1, 1)), dateKey(new Date(now.getFullYear(), now.getMonth() + 2, 0))]; rangeLabel = "next month"; }
    else if (/last month/.test(lower)) { const now = new Date(); bounds = [dateKey(new Date(now.getFullYear(), now.getMonth() - 1, 1)), dateKey(new Date(now.getFullYear(), now.getMonth(), 0))]; rangeLabel = "last month"; }
    if (!bounds) {
      const weekday = weekdays.findIndex((day) => new RegExp("\\b" + day + "\\b", "i").test(lower));
      if (weekday >= 0) {
        const now = new Date();
        const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7));
        let target = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + weekday);
        if (target < new Date(now.getFullYear(), now.getMonth(), now.getDate()) || /next /.test(lower)) target = new Date(target.getFullYear(), target.getMonth(), target.getDate() + 7);
        bounds = [dateKey(target), dateKey(target)];
        rangeLabel = "on " + weekdays[weekday];
      }
    }
    if (!bounds) {
      const monthPattern = new RegExp("\\b(" + monthNames.join("|") + ")(?:\\s+(\\d{1,2}))?\\b", "i");
      const monthMatch = lower.match(monthPattern);
      const numericMatch = lower.match(/\b(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\b/);
      if (monthMatch) {
        const month = monthNames.indexOf(monthMatch[1].toLowerCase());
        const thisYear = new Date().getFullYear();
        if (monthMatch[2]) {
          const target = new Date(thisYear, month, Number(monthMatch[2]));
          bounds = [dateKey(target), dateKey(target)];
          rangeLabel = "on " + monthMatch[1] + " " + monthMatch[2];
        } else {
          bounds = [dateKey(new Date(thisYear, month, 1)), dateKey(new Date(thisYear, month + 1, 0))];
          rangeLabel = "in " + monthMatch[1];
        }
      } else if (numericMatch) {
        const yearText = numericMatch[3];
        const year = yearText ? Number(yearText.length === 2 ? "20" + yearText : yearText) : new Date().getFullYear();
        const target = new Date(year, Number(numericMatch[1]) - 1, Number(numericMatch[2]));
        bounds = [dateKey(target), dateKey(target)];
        rangeLabel = "on " + numericMatch[1] + "/" + numericMatch[2];
      }
    }
    if (bounds && rangeLabel !== "overdue") candidates = candidates.filter((task) => [task.doDate, task.dueDate].some((date) => date && date >= bounds[0] && date <= bounds[1]));
    if (course) candidates = candidates.filter((task) => String(task.course || "").toLocaleLowerCase() === course);
    const collection = ["academic", "home", "default", "custom"].find((name) => new RegExp("\\b" + name + "\\b", "i").test(lower));
    if (collection) candidates = candidates.filter((task) => String(task.collection || "").toLocaleLowerCase() === collection);
    if (/urgent|high priority|important/.test(lower)) candidates = candidates.filter((task) => task.important || /urgent|high/i.test(task.priorityValue || "") || (task.priorityType === "number" && Number(task.priorityValue) <= 2));
    if (rangeLabel) candidates.sort((a, b) => (a.doDate || a.dueDate || "9999").localeCompare(b.doDate || b.dueDate || "9999") || (a.dueDate || "9999").localeCompare(b.dueDate || "9999"));
    if (rangeLabel && !candidates.length) return { answer: "No " + (asksCompleted ? "completed" : "open") + " tasks are scheduled " + rangeLabel + ".", hint: "I checked both planned dates and due dates in this workspace.", results: [] };

    const isCount = /\bhow many|count|number of\b/.test(lower);
    if (isCount && (rangeLabel || /tasks?|assignments?/.test(lower))) return { answer: candidates.length + " " + (asksCompleted ? "completed" : "open") + " " + (course ? courseMatch[0].toUpperCase() + " " : "") + (rangeLabel ? rangeLabel + " " : "") + (candidates.length === 1 ? "task" : "tasks") + ".", hint: asksCompleted ? "Based on tasks marked complete in this workspace." : "Based on unfinished tasks and their planned or due dates.", results: candidates.slice(0, 8).map(taskResult) };
    if (/\bwhat should i work on|what do i need to do|what are my tasks|show .*tasks|list .*tasks/.test(lower) && !rangeLabel) candidates.sort((a, b) => (a.dueDate || a.doDate || "9999").localeCompare(b.dueDate || b.doDate || "9999"));

    const tokens = lower.replace(/\b([a-z]{2,})\s*\d{2,4}\b/gi, " ").replace(/[^\p{L}\p{N}\s]/gu, " ").split(/\s+/).filter((token) => token.length > 1 && !stopWords.has(token) && !/^\d+$/.test(token) && !/^\d{4}-\d{2}-\d{2}$/.test(token));
    const semanticTerms = { homework: ["assignment", "task"], assignments: ["task"], assignment: ["task"], todo: ["task", "tasks"], chores: ["routine", "home"], chore: ["routine"], trip: ["travel", "destination"], trips: ["travel", "destination"], focus: ["important", "urgent", "priority"], prioritize: ["important", "urgent", "priority"], school: ["academic", "class", "course"], grocery: ["shopping", "groceries"], shopping: ["grocery", "groceries"] };
    const rankedTokens = [...new Set([...tokens, ...tokens.flatMap((token) => semanticTerms[token] || [])])];
    const rankedTasks = candidates.map((task) => {
      const fields = [task.title, task.description, task.course, task.collection, task.priorityValue].map((v) => String(v || "").toLocaleLowerCase());
      const score = rankedTokens.reduce((sum, token) => sum + (fields[0].includes(token) ? 4 : fields.some((field) => field.includes(token)) ? 2 : 0), 0);
      return { ...taskResult(task), score };
    }).filter((item) => rangeLabel || !tokens.length || item.score > 0).sort((a, b) => b.score - a.score || a.meta.localeCompare(b.meta));
    const rankedContent = contentItems.map((item) => {
      const content = (item.title + " " + item.body + " " + item.moduleName).toLocaleLowerCase();
      return { ...item, meta: item.body.slice(0, 95), score: rankedTokens.reduce((sum, token) => sum + (content.includes(token) ? 2 : 0), 0) };
    }).filter((item) => item.score > 0);
    const rankedClasses = classes.map((item) => {
      const content = (item.name + " " + item.location).toLocaleLowerCase();
      return { type: "Class schedule", title: item.name, meta: [weekdays[item.weekday], item.start + "–" + item.end, item.location].filter(Boolean).join(" · "), action: "open-module", name: "Class schedule", score: rankedTokens.reduce((sum, token) => sum + (content.includes(token) ? 2 : 0), 0) };
    }).filter((item) => item.score > 0);
    const rankedModules = (store.active.modules || []).map((name) => ({ type: "Module", title: name, meta: "Open this workspace module", action: "open-module", name, score: rankedTokens.reduce((sum, token) => sum + (name.toLocaleLowerCase().includes(token) ? 3 : 0), 0) })).filter((item) => item.score > 0);
    let results = [...rankedTasks, ...rankedContent, ...rankedClasses, ...rankedModules].sort((a, b) => b.score - a.score).slice(0, 10);
    const requestedDue = /due|deadline/.test(lower);
    if (requestedDue) results = results.filter((item) => item.action === "open-task" && item.meta.toLocaleLowerCase().includes("due"));
    const answer = results.length
      ? (rangeLabel ? "Here’s what you have " + rangeLabel + "." : isCount ? results.length + " matching items in this workspace." : "Here are the closest matches in your workspace.")
      : "I couldn’t find a matching task, note, or class in this workspace.";
    return { answer, hint: results.length ? "Search includes task details, course names, collections, notes, and class meetings." : "Try a different phrase, a course code, or a date such as today or next week.", results };
  }
}
const weekdays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
window.ToDo.WorkspaceSearchEngine = WorkspaceSearchEngine;
})();
