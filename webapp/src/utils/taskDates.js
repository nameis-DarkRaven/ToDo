(() => {
  function dateKey(date) {
    return [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, "0"),
      String(date.getDate()).padStart(2, "0"),
    ].join("-");
  }

  function dateNumber(key) {
    const [year, month, day] = key.split("-").map(Number);
    return Date.UTC(year, month - 1, day) / 86400000;
  }

  function shiftDate(key, days) {
    if (!key) return "";
    const [year, month, day] = key.split("-").map(Number);
    return dateKey(new Date(year, month - 1, day + days));
  }

  function matchesRecurrence(anchor, candidate, recurrence) {
    const difference = dateNumber(candidate) - dateNumber(anchor);
    if (difference < 0) return false;
    if (recurrence === "daily") return true;
    if (recurrence === "weekdays") {
      const weekday = new Date(candidate + "T12:00:00").getDay();
      return weekday !== 0 && weekday !== 6;
    }
    if (recurrence === "weekly") return difference % 7 === 0;
    if (recurrence === "monthly") {
      const [anchorYear, anchorMonth, anchorDay] = anchor.split("-").map(Number);
      const [year, month, day] = candidate.split("-").map(Number);
      const monthDifference = (year - anchorYear) * 12 + month - anchorMonth;
      const lastDay = new Date(year, month, 0).getDate();
      return monthDifference >= 0 && day === Math.min(anchorDay, lastDay);
    }
    return candidate === anchor;
  }

  function expandTaskOccurrences(tasks, dateField, start, end) {
    const startNumber = dateNumber(start);
    const endNumber = dateNumber(end);
    const instances = [];
    tasks.filter((task) => !task.done && task[dateField]).forEach((task) => {
      const anchor = task[dateField];
      const recurrence = task.recurrence || "none";
      if (recurrence === "none") {
        if (dateNumber(anchor) >= startNumber && dateNumber(anchor) <= endNumber) {
          instances.push({ ...task, occurrenceDate: anchor });
        }
        return;
      }
      const firstNumber = Math.max(startNumber, dateNumber(anchor));
      for (let value = firstNumber; value <= endNumber; value++) {
        const date = new Date(value * 86400000);
        const key = dateKey(new Date(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
        if (!matchesRecurrence(anchor, key, recurrence)) continue;
        const shift = value - dateNumber(anchor);
        instances.push({
          ...task,
          doDate: task.doDate ? shiftDate(task.doDate, shift) : "",
          dueDate: task.dueDate ? shiftDate(task.dueDate, shift) : "",
          [dateField]: key,
          occurrenceDate: key,
        });
      }
    });
    return instances;
  }

  function scheduledTaskSegment(task, date) {
    if (!task.doDate || !task.doTime) return null;
    const [startYear, startMonth, startDay] = task.doDate.split("-").map(Number);
    const [year, month, day] = date.split("-").map(Number);
    const offset = Math.round((Date.UTC(year, month - 1, day) - Date.UTC(startYear, startMonth - 1, startDay)) / 86400000);
    const [hour, minute] = task.doTime.split(":").map(Number);
    const start = hour * 60 + (minute || 0);
    const total = Math.max(15, Number(task.estimate) || 30);
    const relativeStart = offset * 1440;
    const relativeEnd = (offset + 1) * 1440;
    const absoluteEnd = start + total;
    if (absoluteEnd <= relativeStart || start >= relativeEnd) return null;
    const visibleStart = Math.max(0, start - relativeStart);
    const visibleEnd = Math.min(absoluteEnd, relativeEnd) - relativeStart;
    return { start: visibleStart, duration: Math.max(1, visibleEnd - visibleStart), continues: absoluteEnd > relativeEnd };
  }

  window.ToDo.utils.expandTaskOccurrences = expandTaskOccurrences;
  window.ToDo.utils.scheduledTaskSegment = scheduledTaskSegment;
})();
