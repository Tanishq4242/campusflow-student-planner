# CampusFlow — Student Assignment Planner

CampusFlow is a small, responsive assignment planner made with plain HTML, CSS, and JavaScript. It is designed as a beginner-friendly front-end project and runs directly in a web browser.

## Features

- Add assignments with a subject, due date, and priority
- Mark assignments complete or delete them
- Filter by all, upcoming, due today, or completed
- Sort assignments by due date
- See assignment counts, subject count, next deadline, and completion progress
- Keep changes saved in the browser with `localStorage`
- Start with example assignments so the dashboard is ready to explore

## Run the project

1. Download or clone this repository.
2. Open `index.html` in a modern browser.

There are no packages or build steps. The fonts are loaded from Google Fonts; the project uses system fonts if they are unavailable.

## Project files

| File | Purpose |
| --- | --- |
| `index.html` | Page structure and assignment form |
| `styles.css` | Layout, colors, responsive styles, and focus states |
| `app.js` | Assignment data, filtering, progress, and browser storage |

## Concepts used

- Semantic HTML and accessible labels
- CSS Grid, Flexbox, custom properties, and media queries
- JavaScript DOM updates, event listeners, arrays, and `localStorage`

Assignments stay in the browser where they were added. Use the browser's site data settings to clear the sample or saved data and start fresh.

