(() => {
const DEFAULT_MODULES = [
  "Tasks",
  "Due date calendar",
  "Do date calendar",
  "Weekly calendar",
  "Notes"
];

const MODULE_OPTIONS = [
  ["Tasks", "A simple list for things to do"],
  ["Due date calendar", "Keep deadlines in sight"],
  ["Do date calendar", "Plan when you’ll work on tasks"],
  ["Weekly calendar", "See your week at a glance"],
  ["Notes", "Catch an idea before it disappears"],
  ["Grocery list", "Keep a running shopping list"],
  ["Travel plans", "Gather the details for a trip"],
  ["Household routines", "Stay on top of recurring chores"],
  ["Academic ToDo list", "Assignments, classes, due dates, and study estimates"],
  ["Class time tracking", "Log focused time against coursework"],
  ["Study plan", "See planned study time by class"],
  ["Class schedule", "Keep recurring class meetings in one place"],
  ["Course notes", "Keep course notes close to assignments"],
  ["Academic calendar", "See academic due dates and study plans together"],
  ["Home calendar", "See household tasks and dates together"]
];

const ACADEMIC_MODULES = ["Academic ToDo list", "Class time tracking", "Study plan", "Class schedule", "Academic calendar", "Course notes"];
const HOME_MODULES = ["Grocery list", "Travel plans", "Household routines", "Home calendar", "Notes"];

const MODULE_DESCRIPTIONS = {
  "Tasks": "A little progress, every day.",
  "Due date calendar": "Keep your deadlines in sight.",
  "Do date calendar": "A plan for when you’ll get it done.",
  "Weekly calendar": "Your week at a glance.",
  "Notes": "Catch an idea before it disappears.",
  "Grocery list": "A running list for your next shop.",
  "Travel plans": "Keep the details for your trip together.",
  "Household routines": "Make recurring chores easier to track.",
  "Academic ToDo list": "Assignments, classes, and study estimates.",
  "Class time tracking": "Log focused time against coursework.",
  "Study plan": "A realistic week, organized by class.",
  "Class schedule": "Keep recurring class meetings in view.",
  "Course notes": "A little more context for each assignment.",
  "Academic calendar": "Academic due dates and plans in one calendar.",
  "Home calendar": "Household dates and plans in one calendar."
};

const MODULE_ICONS = {
  "Tasks": "☑",
  "Due date calendar": "▣",
  "Do date calendar": "▣",
  "Weekly calendar": "▦",
  "Notes": "▤",
  "Grocery list": "☷",
  "Travel plans": "◇",
  "Household routines": "⌂"
};

Object.assign(MODULE_ICONS, {
  "Academic ToDo list": "&#9745;",
  "Class time tracking": "&#9711;",
  "Study plan": "&#9638;",
  "Class schedule": "&#9633;",
  "Course notes": "&#9635;",
  "Academic calendar": "&#9633;",
  "Home calendar": "&#9633;"
});

window.ToDo.data = window.ToDo.data || {};
Object.assign(window.ToDo.data, { DEFAULT_MODULES, ACADEMIC_MODULES, HOME_MODULES, MODULE_OPTIONS, MODULE_DESCRIPTIONS, MODULE_ICONS });
})();
