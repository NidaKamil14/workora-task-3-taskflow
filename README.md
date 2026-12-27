# TaskFlow

> Plan your day, one page at a time.

🌐 Live Demo - https://nidakamil14.github.io/workora-task-3-taskflow/

TaskFlow is a journal-inspired task management board built with HTML, CSS, and vanilla JavaScript as part of Workora Web Development Task 3.

Designed to make everyday planning feel a little more personal, it combines practical task management with a cozy, customizable workspace.

![TaskFlow desktop journal with three sample tasks](screenshot.png)

[Mobile preview](screenshot-mobile.png) · [Official check results](screenshot-checks.png)

## ✨ Features

- **Task Management:** Add tasks using Enter or the Add Task button, edit them inline, mark them complete, reopen them, and delete them individually.
- **Task Filtering:** Switch between All, Active, and Done tasks. Your selected filter is preserved through refreshes and browser navigation.
- **Progress Tracking:** View overall completion progress and the number of tasks remaining.
- **Clear Completed:** Remove all completed tasks with a single action.
- **Personalized Appearance:** Customize the background with preset colors or your own color, upload wallpapers, and adjust opacity and blur.
- **Keyboard Accessibility:** Use keyboard-friendly controls, visible focus indicators, Enter to save edits, and Escape to cancel.

## 🛠️ Built With

- HTML5
- CSS3
- Vanilla JavaScript
- Browser localStorage

## 🚀 Running Locally

Requirements: Node.js 20 or newer. No additional packages are required.

Start the local development server:

```sh
node serve.mjs
```

Open [http://localhost:8080](http://localhost:8080/).

To run the official checker in a separate terminal:

```sh
node check.mjs
```

## 💾 How Tasks Are Saved

TaskFlow stores task data as JSON in the browser using the `day-board.tasks` localStorage key. Appearance preferences are stored separately.

The application handles malformed saved data and unavailable browser storage gracefully. If saving is blocked, the current session continues while the user is informed that changes may not persist after refresh.

Data is stored locally in the current browser and is independent of the original React/Supabase TaskFlow project.

## 🧪 Testing & Verification

**Official Workora checker: 26/26 checks passed.**

Additional Chrome testing covered:

- Task creation, editing, completion, reopening, and deletion.
- Keyboard editing, focus management, and accessibility.
- Filter history and refresh persistence.
- Malformed storage and blocked storage writes.
- Wallpaper upload and appearance controls.
- Responsive layouts at 320px, 375px, and 1280px.

## ⚙️ Implementation Notes

The project follows a modular JavaScript structure:

- `tasks.js` – Pure functions for task operations and filtering.
- `storage.js` – Browser storage and data validation.
- `main.js` – DOM interactions, event handling, and rendering.

Task content is rendered as text rather than interpreted as HTML, helping keep user-entered content safe.

## 📚 About

Built for **Workora Web Development Task 3**, with a focus on JavaScript fundamentals, DOM manipulation, event handling, browser storage, and responsive web development.

---

Made with ☕ and a little love for organized days.
