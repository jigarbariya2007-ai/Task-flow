# TaskFlow — Collaborative Sprint & Kanban Workspace

**W1: Kanban Board Layout with HTML & CSS**

## Project Structure

- `index.html` — Semantic HTML5 Kanban board layout with **To Do**, **In Progress**, and **Done** columns, workspace header, sprint progress bar, and sample task cards.
- `styles.css` — Responsive 3-column CSS Grid & Flexbox layout, color tokens, priority badges, tag chips, and mobile/tablet breakpoints.

## How to Open

Open `index.html` directly in any web browser.


# TaskFlow: Collaborative Sprint & Kanban Workspace

A simple Kanban board (To Do, In Progress, Done) that runs in the browser, built with plain HTML, CSS and JavaScript. No frameworks and no build step.

## Features

- Three-column Kanban board with a sprint progress bar
- Add tasks with a title, description, due date, tag and column
- Move tasks between columns with the arrow buttons
- Delete tasks with a confirmation step
- Search tasks by title, description or tag
- Responsive layout: 3 columns on desktop, 2 on tablet, 1 on phone
- Accessible: semantic HTML, labelled buttons, visible keyboard focus

## Progress

| Week | Topic | Status |
|------|-------|--------|
| 1 | Kanban board layout with HTML and CSS | Done |
| 2 | Add, move and delete tasks with JavaScript | Done |
| 3 | Saving tasks and importing starter data | Planned |
| 4 | Drag-and-drop, polish and deploy | Planned |

## Run it locally

1. Download or clone this repository.
2. Open `index.html` in any modern browser.

## Project structure

```
taskflow/
├── index.html   # page structure and the add-task dialog
├── style.css    # layout, colours and responsive rules
├── script.js    # task data, add / move / delete logic, rendering
└── README.md
```

## How it works

Tasks live in one `tasks` array of objects: `{ id, title, desc, column, tag, due }`. The functions `addTask()`, `moveTask()` and `deleteTask()` change the array, then call `render()`, which redraws the whole board from it.

## Screenshots

Add your screenshots here:

![Desktop view](screenshots/desktop.png)
![Mobile view](screenshots/mobile.png)

## Author

Your Name
