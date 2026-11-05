# Expense Tracker

A lightweight expense tracker built with **vanilla JavaScript, HTML and CSS**: no frameworks, no backend.
Add expenses by category, see the running total, and keep your data between visits with `localStorage`.

**Live demo:** https://esafi23.github.io/Expense-Tracker/

![Expense Tracker screenshot](docs/screenshot.png)

## Features

- Add an expense with amount (€), description and category (Food, Transport, Shopping, Other)
- Running total that updates instantly
- Delete any expense with one click
- Data saved in the browser with `localStorage`, so it survives a page refresh
- Form validation that blocks empty descriptions and zero or negative amounts
- Safe rendering: user input is written with `textContent`, never parsed as HTML
- Responsive layout that works on mobile

## What it demonstrates

- DOM manipulation and event delegation (one listener handles every delete button)
- State kept in a single array and re-rendered from it
- Browser storage with JSON serialisation

## Run locally

No build step. Clone and open `index.html` in a browser:

```bash
git clone https://github.com/esafi23/Expense-Tracker.git
cd Expense-Tracker
open index.html     # or double-click the file
```

## Files

```
index.html   # markup and form
style.css    # gradient card layout
script.js    # state, rendering, validation, localStorage
```

## Author

**Eshaq Safi**, Full-Stack Developer (frontend focus) · [GitHub](https://github.com/esafi23) · [LinkedIn](https://www.linkedin.com/in/eshaq-safi)
