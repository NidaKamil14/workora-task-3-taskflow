# TaskFlow

> Plan your day, one page at a time.

TaskFlow is a journal-inspired task board built with HTML, CSS, and plain JavaScript for Workora Web Development Task 3.

![TaskFlow desktop journal with three sample tasks](screenshot.png)

[Mobile preview](screenshot-mobile.png) · [Official check results](screenshot-checks.png)

## Features

- Add tasks with Enter or **Add Task**, edit them in place, mark them complete or reopen them, and delete them individually or with **Clear done**.
- Filter by **All**, **Active**, or **Done**. The address keeps the current filter through refresh and browser navigation.
- See overall progress and tasks remaining across the whole board.
- Customize the background color and wallpaper, including opacity and blur.
- Use native controls and visible focus from the keyboard. Enter saves an inline edit and Escape cancels it.

## Running locally

From this folder, use Node.js 20 or newer. There are no packages to install.

```sh
node serve.mjs
```

Open [http://localhost:8080](http://localhost:8080/). In a second terminal, run:

```sh
node check.mjs
```

## How tasks are saved

TaskFlow stores task data as JSON in this browser under `day-board.tasks`. Appearance settings are saved separately. If saved task data is malformed, the board starts with an empty list or keeps the valid entries it can read. If the browser refuses to save, the board keeps the current change in memory and tells you it will be lost on refresh.

## Verification

The official checker passed **26 of 26**. Chrome checks covered task actions, keyboard editing and focus, filter history, refresh persistence, malformed storage, blocked writes, and wallpaper controls. The layout was checked at 320, 375, and 1280 pixels wide.

## Implementation notes

Pure functions in `tasks.js` change task data, `storage.js` handles persistence, and `main.js` redraws the board from that data. The list uses native controls and renders task names as text, so content entered as a task displays as literal text.
