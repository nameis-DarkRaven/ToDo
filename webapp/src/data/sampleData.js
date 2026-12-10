(() => {
const SAMPLE_TASKS = [
  "Outline research proposal",
  "Book a dentist appointment",
  "Review calculus problem set",
  "Plan meals for the week",
  "Send internship application"
];

const SAMPLE_AGENDA = [
  ["10:00", "Research proposal"],
  ["14:00", "Calculus problem set"],
  ["16:30", "Book appointment"]
];

const SAMPLE_WEEK = ["Research", "Weekly reset", "Calculus", "—", "Meal plan", "—", "—"];

Object.assign(window.ToDo.data, { SAMPLE_TASKS, SAMPLE_AGENDA, SAMPLE_WEEK });
})();
