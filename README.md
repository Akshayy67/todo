<div align="center">

# To-Do List

**A small, quick to-do app: add, edit, complete and filter tasks, all saved in your browser.**

[![Live demo](https://img.shields.io/badge/Live_demo-todo--theta--bice--92.vercel.app-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://todo-theta-bice-92.vercel.app)

![React](https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite_7-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)

</div>

---

## What it does

- **Add tasks** with Enter or the Add button. Empty tasks are rejected with an inline message.
- **Edit in place**: Enter saves, Escape cancels. Tick to complete, or delete.
- **Filter** by All, Active or Completed, with a live "items left" counter.
- **Clean up** with "Clear completed", or reset the whole list after a confirm prompt.
- **Survives a refresh**: tasks persist in `localStorage` under `todo.tasks.v1`.

## Built with

- **React 19** with hooks (`useState`, `useEffect`, `useMemo`, `useRef`)
- **Vite 7** for dev server and build
- **Tailwind CSS** for styling
- Deployed on **Vercel**

## Run it locally

```bash
git clone https://github.com/Akshayy67/todo.git
cd todo
npm install
npm run dev        # opens on http://localhost:5173
```

Other scripts: `npm run build`, `npm run preview`, `npm run lint`.

## How it works

- **`src/TodoApp.jsx`** is the whole app: state, handlers and UI in one component.
- Tasks are read from `localStorage` once in the `useState` initializer and written back by a `useEffect` whenever they change.
- Filters are a `FILTERS` map of predicate functions, and `useMemo` derives the visible list from it.
- Task IDs come from `crypto.randomUUID()`, with a timestamp-based fallback for older browsers.

---

<div align="center">

Made by [@Akshayy67](https://github.com/Akshayy67)

</div>
