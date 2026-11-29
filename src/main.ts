import "./style.css";
import type { Task, TaskFilter, TaskStatus } from "./types";
import { loadFromStorage, saveToStorage } from "./storage";

// Environment variables (non-rahasia) dari file .env
const appName: string = import.meta.env.VITE_APP_NAME;

const STORAGE_KEY = "tugas-kuliah";

// State aplikasi: array of Task
let tasks: Task[] = loadFromStorage<Task[]>(STORAGE_KEY, []);
let filter: TaskFilter = "Semua";
let editingId: number | null = null; // null = sedang menambah tugas baru
let nextId: number = tasks.reduce((max, t) => Math.max(max, t.id), 0) + 1;

document.title = appName;

const app = document.querySelector<HTMLDivElement>("#app")!;
app.innerHTML = `
  <header class="top">
    <h1></h1>
    <p class="summary" id="summary"></p>
    <div class="progress" aria-hidden="true"><span id="bar"></span></div>
  </header>

  <main>
    <form id="task-form" class="panel form" autocomplete="off">
      <h2 id="form-title">Tambah tugas</h2>
      <label>Judul tugas
        <input id="title" required maxlength="80" />
      </label>
      <label>Mata kuliah
        <input id="course" required maxlength="60" />
      </label>
      <label>Tenggat
        <input id="deadline" type="date" required />
      </label>
      <label>Status
        <select id="status">
          <option>Belum Selesai</option>
          <option>Selesai</option>
        </select>
      </label>
      <div class="actions">
        <button type="submit" class="primary" id="submit-btn">Simpan tugas</button>
        <button type="button" id="cancel-btn" hidden>Batal</button>
      </div>
    </form>

    <section class="panel">
      <div class="filters" role="group" aria-label="Filter status"></div>
      <ul id="list" class="list"></ul>
    </section>
  </main>
`;

app.querySelector("h1")!.textContent = appName;

const form = document.querySelector<HTMLFormElement>("#task-form")!;
const titleInput = document.querySelector<HTMLInputElement>("#title")!;
const courseInput = document.querySelector<HTMLInputElement>("#course")!;
const deadlineInput = document.querySelector<HTMLInputElement>("#deadline")!;
const statusSelect = document.querySelector<HTMLSelectElement>("#status")!;
const formTitle = document.querySelector<HTMLHeadingElement>("#form-title")!;
const submitBtn = document.querySelector<HTMLButtonElement>("#submit-btn")!;
const cancelBtn = document.querySelector<HTMLButtonElement>("#cancel-btn")!;
const listEl = document.querySelector<HTMLUListElement>("#list")!;
const summaryEl = document.querySelector<HTMLParagraphElement>("#summary")!;
const barEl = document.querySelector<HTMLSpanElement>("#bar")!;
const filtersEl = document.querySelector<HTMLDivElement>(".filters")!;

function save(): void {
  saveToStorage<Task[]>(STORAGE_KEY, tasks);
}

function resetForm(): void {
  editingId = null;
  form.reset();
  formTitle.textContent = "Tambah tugas";
  submitBtn.textContent = "Simpan tugas";
  cancelBtn.hidden = true;
}

function startEdit(task: Task): void {
  editingId = task.id;
  titleInput.value = task.title;
  courseInput.value = task.course;
  deadlineInput.value = task.deadline;
  statusSelect.value = task.status;
  formTitle.textContent = "Edit tugas";
  submitBtn.textContent = "Perbarui tugas";
  cancelBtn.hidden = false;
  titleInput.focus();
}

function formatDate(iso: string): string {
  return new Date(iso + "T00:00:00").toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function toggleStatus(task: Task): void {
  task.status = task.status === "Selesai" ? "Belum Selesai" : "Selesai";
  save();
  render();
}

function deleteTask(task: Task): void {
  if (!confirm(`Hapus tugas "${task.title}"?`)) return;
  tasks = tasks.filter((t) => t.id !== task.id);
  if (editingId === task.id) resetForm();
  save();
  render();
}

function makeButton(label: string, className: string, onClick: () => void): HTMLButtonElement {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = className;
  btn.textContent = label;
  btn.addEventListener("click", onClick);
  return btn;
}

function renderFilters(): void {
  const options: TaskFilter[] = ["Semua", "Belum Selesai", "Selesai"];
  filtersEl.replaceChildren(
    ...options.map((option) => {
      const count =
        option === "Semua" ? tasks.length : tasks.filter((t) => t.status === option).length;
      return makeButton(
        `${option} (${count})`,
        option === filter ? "chip active" : "chip",
        () => {
          filter = option;
          render();
        }
      );
    })
  );
}

function renderItem(task: Task, today: string): HTMLLIElement {
  const isDone: boolean = task.status === "Selesai";
  const isLate: boolean = !isDone && task.deadline < today;

  const li = document.createElement("li");
  li.className = isDone ? "item done" : "item";

  const check = makeButton(isDone ? "✓" : "", "check", () => toggleStatus(task));
  check.setAttribute("aria-label", isDone ? "Tandai belum selesai" : "Tandai selesai");

  const info = document.createElement("div");
  info.className = "info";

  const title = document.createElement("strong");
  title.textContent = task.title;

  const course = document.createElement("span");
  course.className = "course";
  course.textContent = task.course;

  const deadline = document.createElement("span");
  deadline.className = isLate ? "deadline late" : "deadline";
  deadline.textContent = isLate
    ? `Terlambat · ${formatDate(task.deadline)}`
    : `Tenggat ${formatDate(task.deadline)}`;

  const badge = document.createElement("span");
  badge.className = "badge";
  badge.textContent = task.status;

  const tags = document.createElement("div");
  tags.className = "tags";
  tags.append(deadline, badge);

  info.append(title, course, tags);

  const actions = document.createElement("div");
  actions.className = "item-actions";
  actions.append(
    makeButton("Edit", "small", () => startEdit(task)),
    makeButton("Hapus", "small danger", () => deleteTask(task))
  );

  li.append(check, info, actions);
  return li;
}

function render(): void {
  renderFilters();

  const today: string = new Date().toLocaleDateString("sv-SE"); // YYYY-MM-DD, waktu lokal
  const visible: Task[] =
    filter === "Semua" ? tasks : tasks.filter((t) => t.status === filter);
  const sorted = [...visible].sort((a, b) => a.deadline.localeCompare(b.deadline));

  if (sorted.length === 0) {
    const empty = document.createElement("li");
    empty.className = "empty";
    empty.textContent =
      tasks.length === 0
        ? "Belum ada tugas. Isi formulir di samping untuk menambahkan tugas pertamamu."
        : `Tidak ada tugas berstatus "${filter}".`
    listEl.replaceChildren(empty);
  } else {
    listEl.replaceChildren(...sorted.map((t) => renderItem(t, today)));
  }

  const done: number = tasks.filter((t) => t.status === "Selesai").length;
  const percent: number = tasks.length === 0 ? 0 : Math.round((done / tasks.length) * 100);
  summaryEl.textContent = `${tasks.length - done} belum selesai · ${done} selesai (${percent}%)`;
  barEl.style.width = `${percent}%`;
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const data = {
    title: titleInput.value.trim(),
    course: courseInput.value.trim(),
    deadline: deadlineInput.value,
    status: statusSelect.value as TaskStatus,
  };
  if (!data.title || !data.course) return;

  if (editingId === null) {
    tasks.push({ id: nextId++, ...data });
  } else {
    tasks = tasks.map((t) => (t.id === editingId ? { ...t, ...data } : t));
  }

  save();
  resetForm();
  render();
});

cancelBtn.addEventListener("click", resetForm);

render();