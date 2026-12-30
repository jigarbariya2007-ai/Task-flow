# TaskFlow: Collaborative Sprint & Kanban Workspace

A simple Kanban board (To Do, In Progress, Done) that runs in the browser, built with plain HTML, CSS and JavaScript. No frameworks and no build step.

## Features

- Three-column Kanban board with a sprint progress bar
- Add tasks with a title, description, due date, tag and column
- Move tasks between columns with the arrow buttons
- Delete tasks with a confirmation step
- Tasks are saved automatically in the browser (localStorage) and survive a refresh
- Load starter data, import tasks from a JSON file, export them, or clear the board
- Search tasks by title, description or tag
- Responsive layout: 3 columns on desktop, 2 on tablet, 1 on phone
- Accessible: semantic HTML, labelled buttons, visible keyboard focus

## Progress

| Week | Topic | Status |
|------|-------|--------|
| 1 | Kanban board layout with HTML and CSS | Done |
| 2 | Add, move and delete tasks with JavaScript | Done |
| 3 | Saving tasks and importing starter data | Done |
| 4 | Drag-and-drop, polish and deploy | Planned |

## Run it locally

1. Download or clone this repository.
2. Open `index.html` in any modern browser.

## Project structure

```
taskflow/
├── index.html   # page structure and the add-task dialog
├── style.css    # layout, colours and responsive rules
├── script.js    # task data, saving, import / export, add / move / delete, rendering
├── starter-data.json   # sample tasks you can import
└── README.md
```

## How it works

Tasks live in one `tasks` array of objects: `{ id, title, desc, column, tag, due }`. The functions `addTask()`, `moveTask()` and `deleteTask()` change the array, then call `render()`, which redraws the whole board from it.

## Saving and importing data

- Every change is saved to `localStorage` under the key `taskflow.tasks.v1`. On the first visit the board starts with the starter tasks.
- **Import JSON** adds tasks from a file to the board. The file must be a list of tasks: `[{ "title": "...", "desc": "...", "column": "todo", "tag": "Design", "due": "2026-12-25" }]`. Valid columns are `todo`, `doing` and `done`. Invalid items are skipped.
- **Export JSON** downloads the current board as `taskflow-tasks.json`.
- Loaded and imported data is cleaned first, so a damaged file cannot break the board.

## Screenshots

Add your screenshots here:

![Desktop view](screenshots/desktop.png)
![Mobile view](screenshots/mobile.png)

## Author

Your Name
