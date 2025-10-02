import React, { useEffect, useMemo, useRef, useState } from "react";

// Simple, self-contained To‑Do List app
// - Add, edit, delete, toggle complete
// - Filter: All / Active / Completed
// - Validation: disallow empty tasks
// - Persistence: localStorage

const STORAGE_KEY = "todo.tasks.v1";

function uid() {
  if (typeof crypto !== "undefined" && crypto.randomUUID)
    return crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function readFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed;
  } catch (e) {
    console.warn("Failed to read tasks from storage:", e);
    return [];
  }
}

function writeToStorage(tasks) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (e) {
    console.warn("Failed to write tasks to storage:", e);
  }
}

const FILTERS = {
  all: {
    label: "All",
    fn: (t) => true,
  },
  active: {
    label: "Active",
    fn: (t) => !t.completed,
  },
  completed: {
    label: "Completed",
    fn: (t) => t.completed,
  },
};

export default function TodoApp() {
  const [tasks, setTasks] = useState(() => readFromStorage());
  const [filter, setFilter] = useState("all");
  const [input, setInput] = useState("");
  const [error, setError] = useState("");

  // For inline editing state
  const [editingId, setEditingId] = useState(null);
  const [editingText, setEditingText] = useState("");

  const inputRef = useRef(null);

  // Persist to localStorage whenever tasks change
  useEffect(() => {
    writeToStorage(tasks);
  }, [tasks]);

  // Computed list based on filter
  const visibleTasks = useMemo(
    () => tasks.filter(FILTERS[filter].fn),
    [tasks, filter]
  );

  function addTask() {
    const text = input.trim();
    if (!text) {
      return setError("Please enter a task before adding.");
    }
    const next = [
      { id: uid(), text, completed: false, createdAt: Date.now() },
      ...tasks,
    ];
    setTasks(next);
    setInput("");
    setError("");
    inputRef.current?.focus();
  }

  function toggleTask(id) {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  }

  function deleteTask(id) {
    setTasks((prev) => prev.filter((t) => t.id !== id));
    if (editingId === id) {
      setEditingId(null);
      setEditingText("");
    }
  }

  function startEdit(task) {
    setEditingId(task.id);
    setEditingText(task.text);
  }

  function saveEdit() {
    const text = editingText.trim();
    if (!text) return setError("Task text cannot be empty.");
    setTasks((prev) =>
      prev.map((t) => (t.id === editingId ? { ...t, text } : t))
    );
    setEditingId(null);
    setEditingText("");
    setError("");
  }

  function cancelEdit() {
    setEditingId(null);
    setEditingText("");
    setError("");
  }

  function clearCompleted() {
    setTasks((prev) => prev.filter((t) => !t.completed));
  }

  const remaining = tasks.filter((t) => !t.completed).length;

  return (
    <div className="min-h-screen bg-gray-50 py-10">
      <div className="mx-auto w-full max-w-2xl px-4">
        <header className="mb-6 text-center">
          <h1 className="text-3xl font-bold tracking-tight">To‑Do List</h1>
          <p className="mt-1 text-sm text-gray-600">
            A tiny React app with localStorage ✨
          </p>
        </header>

        {/* Add new task */}
        <div className="mb-4 rounded-2xl bg-white p-4 shadow">
          <div className="flex gap-2">
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") addTask();
              }}
              placeholder="What do you need to do?"
              className="flex-1 rounded-xl border border-gray-300 px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <button
              onClick={addTask}
              className="rounded-xl bg-indigo-600 px-4 py-2 text-white shadow hover:bg-indigo-700 active:translate-y-px"
            >
              Add
            </button>
          </div>
          {error && (
            <div
              role="alert"
              aria-live="polite"
              className="mt-2 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700"
            >
              {error}
            </div>
          )}
        </div>

        {/* Filters */}
        <div className="mb-3 flex items-center justify-between">
          <div className="inline-flex gap-2 rounded-xl bg-white p-1 shadow">
            {Object.entries(FILTERS).map(([key, { label }]) => (
              <button
                key={key}
                onClick={() => setFilter(key)}
                className={`rounded-lg px-3 py-1.5 text-sm transition ${
                  filter === key
                    ? "bg-indigo-600 text-white"
                    : "hover:bg-gray-100"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="text-sm text-gray-600">
            {remaining} item{remaining !== 1 ? "s" : ""} left
          </div>
        </div>

        {/* Task List */}
        <ul className="space-y-2">
          {visibleTasks.length === 0 && (
            <li className="rounded-2xl border border-dashed border-gray-300 bg-white p-6 text-center text-gray-500">
              No tasks to show.
            </li>
          )}

          {visibleTasks.map((task) => (
            <li
              key={task.id}
              className="group flex items-center gap-3 rounded-2xl bg-white p-3 shadow"
            >
              <input
                id={`chk-${task.id}`}
                type="checkbox"
                checked={task.completed}
                onChange={() => toggleTask(task.id)}
                className="h-5 w-5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
              />

              {editingId === task.id ? (
                <div className="flex-1">
                  <input
                    value={editingText}
                    onChange={(e) => setEditingText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") saveEdit();
                      if (e.key === "Escape") cancelEdit();
                    }}
                    className="w-full rounded-xl border border-gray-300 px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500"
                    autoFocus
                  />
                </div>
              ) : (
                <label
                  htmlFor={`chk-${task.id}`}
                  className={`flex-1 select-text ${
                    task.completed
                      ? "text-gray-400 line-through"
                      : "text-gray-800"
                  }`}
                >
                  {task.text}
                </label>
              )}

              {editingId === task.id ? (
                <div className="flex gap-2">
                  <button
                    onClick={saveEdit}
                    className="rounded-xl bg-emerald-600 px-3 py-1.5 text-sm text-white hover:bg-emerald-700"
                  >
                    Save
                  </button>
                  <button
                    onClick={cancelEdit}
                    className="rounded-xl bg-gray-200 px-3 py-1.5 text-sm hover:bg-gray-300"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <div className="invisible ml-auto flex gap-2 group-hover:visible">
                  <button
                    onClick={() => startEdit(task)}
                    className="rounded-xl bg-gray-100 px-3 py-1.5 text-sm hover:bg-gray-200"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => deleteTask(task.id)}
                    className="rounded-xl bg-rose-600 px-3 py-1.5 text-sm text-white hover:bg-rose-700"
                  >
                    Delete
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>

        {/* Footer actions */}
        <div className="mt-4 flex items-center justify-between text-sm">
          <button
            onClick={clearCompleted}
            className="rounded-xl bg-gray-100 px-3 py-1.5 hover:bg-gray-200 disabled:opacity-40"
            disabled={tasks.every((t) => !t.completed)}
          >
            Clear completed
          </button>
          <button
            onClick={() => {
              if (confirm("Reset all tasks?")) setTasks([]);
            }}
            className="rounded-xl bg-gray-100 px-3 py-1.5 hover:bg-gray-200"
          >
            Reset
          </button>
        </div>

        {/* <footer className="mt-8 text-center text-xs text-gray-500">
          Built with React hooks & Tailwind • Local persistence via localStorage
        </footer> */}
      </div>
    </div>
  );
}
