const STORAGE_KEY = "campusflow-assignments-v1";
const DAY_MS = 24 * 60 * 60 * 1000;

const elements = {
  list: document.querySelector("#task-list"),
  form: document.querySelector("#task-form"),
  openForm: document.querySelector("#open-form-button"),
  closeForm: document.querySelector("#close-form-button"),
  titleInput: document.querySelector("#task-title"),
  dateInput: document.querySelector("#task-date"),
  heading: document.querySelector("#list-title"),
  headingCount: document.querySelector("#heading-count"),
  openStat: document.querySelector("#open-stat"),
  todayStat: document.querySelector("#today-stat"),
  completedStat: document.querySelector("#completed-stat"),
  allCount: document.querySelector("#all-count"),
  todayCount: document.querySelector("#today-count"),
  progressTrack: document.querySelector("#progress-track"),
  progressFill: document.querySelector("#progress-fill"),
  progressLabel: document.querySelector("#progress-label"),
  progressCount: document.querySelector("#progress-count"),
  subjectCount: document.querySelector("#subject-count"),
  nextDeadline: document.querySelector("#next-deadline"),
};

function dateOffset(days) {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() + days);
  return toDateInputValue(date);
}

function toDateInputValue(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function createStarterTasks() {
  return [
    { id: "seed-1", title: "Read chapter 4 and write a short summary", subject: "Biology", dueDate: dateOffset(1), priority: "normal", completed: false },
    { id: "seed-2", title: "Practice problems: limits & continuity", subject: "Mathematics", dueDate: dateOffset(2), priority: "high", completed: false },
    { id: "seed-3", title: "Draft an outline for the history essay", subject: "World History", dueDate: dateOffset(4), priority: "low", completed: false },
    { id: "seed-4", title: "Finish the first programming exercise", subject: "Computer Science", dueDate: dateOffset(6), priority: "normal", completed: false },
  ];
}

function loadTasks() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return createStarterTasks();
    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed)) return createStarterTasks();
    return parsed.filter((task) => task && typeof task.id === "string" && typeof task.title === "string");
  } catch (error) {
    console.warn("CampusFlow could not load saved assignments.", error);
    return createStarterTasks();
  }
}

let tasks = loadTasks();
let activeFilter = "all";
let newestFirst = false;

function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (error) {
    console.warn("CampusFlow could not save assignments in this browser.", error);
  }
}

function localToday() {
  return toDateInputValue(new Date());
}

function formatDueDate(value) {
  const date = new Date(`${value}T12:00:00`);
  const today = localToday();
  if (value === today) return "Today";
  if (value === dateOffset(1)) return "Tomorrow";
  return new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" }).format(date);
}

function visibleTasks() {
  let result = [...tasks];
  if (activeFilter === "today") result = result.filter((task) => !task.completed && task.dueDate === localToday());
  if (activeFilter === "upcoming") result = result.filter((task) => !task.completed && task.dueDate >= localToday());
  if (activeFilter === "completed") result = result.filter((task) => task.completed);
  result.sort((a, b) => {
    const completionOrder = Number(a.completed) - Number(b.completed);
    if (completionOrder !== 0) return completionOrder;
    const dateOrder = a.dueDate.localeCompare(b.dueDate);
    return newestFirst ? -dateOrder : dateOrder;
  });
  return result;
}

function makeTaskRow(task) {
  const row = document.createElement("article");
  row.className = `task-row${task.completed ? " is-complete" : ""}`;

  const checkbox = document.createElement("input");
  checkbox.className = "task-check";
  checkbox.type = "checkbox";
  checkbox.checked = Boolean(task.completed);
  checkbox.setAttribute("aria-label", `${task.completed ? "Mark incomplete" : "Complete"}: ${task.title}`);
  checkbox.addEventListener("change", () => {
    task.completed = checkbox.checked;
    saveTasks();
    render();
  });

  const main = document.createElement("div");
  main.className = "task-main";
  const title = document.createElement("p");
  title.className = "task-title";
  title.textContent = task.title;
  const meta = document.createElement("div");
  meta.className = "task-meta";
  const subject = document.createElement("span");
  subject.className = "subject-tag";
  subject.textContent = task.subject;
  const priority = document.createElement("span");
  priority.className = `priority-mark ${task.priority || "normal"}`;
  priority.title = `${(task.priority || "normal").replace(/^./, (letter) => letter.toUpperCase())} priority`;
  meta.append(subject, priority);
  main.append(title, meta);

  const due = document.createElement("span");
  due.className = `task-due${task.dueDate === localToday() && !task.completed ? " is-today" : ""}`;
  due.textContent = task.dueDate ? formatDueDate(task.dueDate) : "No date";

  const remove = document.createElement("button");
  remove.className = "delete-task";
  remove.type = "button";
  remove.textContent = "×";
  remove.setAttribute("aria-label", `Delete ${task.title}`);
  remove.addEventListener("click", () => {
    tasks = tasks.filter((item) => item.id !== task.id);
    saveTasks();
    render();
  });

  row.append(checkbox, main, due, remove);
  return row;
}

function updateSummary() {
  const open = tasks.filter((task) => !task.completed);
  const completed = tasks.filter((task) => task.completed);
  const dueToday = open.filter((task) => task.dueDate === localToday());
  const progress = tasks.length ? Math.round((completed.length / tasks.length) * 100) : 0;
  const uniqueSubjects = new Set(tasks.map((task) => task.subject.trim()).filter(Boolean));
  const nextTask = open.filter((task) => task.dueDate >= localToday()).sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0];

  elements.openStat.textContent = open.length;
  elements.todayStat.textContent = dueToday.length;
  elements.completedStat.textContent = completed.length;
  elements.allCount.textContent = open.length;
  elements.todayCount.textContent = dueToday.length;
  elements.progressFill.style.width = `${progress}%`;
  elements.progressTrack.setAttribute("aria-valuenow", String(progress));
  elements.progressLabel.textContent = `${progress}% complete`;
  elements.progressCount.textContent = `${completed.length} of ${tasks.length} tasks`;
  elements.subjectCount.textContent = uniqueSubjects.size;
  elements.nextDeadline.textContent = nextTask ? formatDueDate(nextTask.dueDate) : "All clear";
}

function updateFilterLabels() {
  const titles = { all: "All assignments", today: "Due today", upcoming: "Upcoming", completed: "Completed" };
  elements.heading.firstChild.textContent = titles[activeFilter];
  document.querySelectorAll("[data-filter]").forEach((button) => {
    const isActive = button.dataset.filter === activeFilter;
    if (button.classList.contains("filter-tab")) {
      button.classList.toggle("is-active", isActive);
      button.setAttribute("aria-selected", String(isActive));
    } else {
      button.classList.toggle("is-active", isActive);
      if (isActive) button.setAttribute("aria-current", "page");
      else button.removeAttribute("aria-current");
    }
  });
}

function render() {
  updateSummary();
  updateFilterLabels();
  const shown = visibleTasks();
  elements.headingCount.textContent = shown.length;
  elements.list.replaceChildren();

  if (shown.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    const icon = document.createElement("div");
    icon.className = "empty-illustration";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = activeFilter === "completed" ? "✓" : "✦";
    const title = document.createElement("strong");
    title.textContent = activeFilter === "completed" ? "Nothing completed just yet" : "A little breathing room";
    const copy = document.createElement("p");
    copy.textContent = activeFilter === "today" ? "No assignments are due today. Enjoy the space." : "Add an assignment whenever you’re ready.";
    empty.append(icon, title, copy);
    elements.list.append(empty);
    return;
  }

  elements.list.append(...shown.map(makeTaskRow));
}

function setFilter(filter) {
  activeFilter = filter;
  render();
}

function showForm() {
  elements.form.hidden = false;
  elements.titleInput.focus();
}

function hideForm() {
  elements.form.hidden = true;
  elements.form.reset();
}

document.querySelectorAll("[data-filter]").forEach((button) => {
  button.addEventListener("click", () => setFilter(button.dataset.filter));
});

elements.openForm.addEventListener("click", showForm);
elements.closeForm.addEventListener("click", hideForm);
document.querySelector("#sort-button").addEventListener("click", () => {
  newestFirst = !newestFirst;
  render();
});

elements.form.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(elements.form);
  const newTask = {
    id: globalThis.crypto?.randomUUID?.() || `task-${Date.now()}-${Math.random().toString(16).slice(2)}`,
    title: String(formData.get("title")).trim(),
    subject: String(formData.get("subject")).trim(),
    dueDate: String(formData.get("dueDate")),
    priority: String(formData.get("priority")),
    completed: false,
  };
  if (!newTask.title || !newTask.subject || !newTask.dueDate) return;
  tasks.push(newTask);
  saveTasks();
  hideForm();
  setFilter("all");
});

const dateLabel = new Intl.DateTimeFormat(undefined, { weekday: "long", month: "long", day: "numeric" });
document.querySelector("#current-date").textContent = dateLabel.format(new Date()).toUpperCase();
elements.dateInput.min = localToday();
render();

