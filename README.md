# Simra Support Center

A responsive, dependency-free customer support inbox built with HTML, CSS and vanilla JavaScript.

## Run
Open `index.html` in a browser, or use VS Code Live Server. Keep all four source files in the same directory.

## Features
- Responsive inbox/conversation layout with breakpoints at 480, 768, 1024 and 1440px.
- Dynamic ticket counts, search, status/priority/category filtering and sorting.
- Create tickets, change status/priority/assignee and save simulated replies.
- Local Storage persistence, dark mode and restore demo data.
- Native dialog, labelled controls and keyboard focus styles.

## Data and limitations
The original five ticket records and available last-message previews are extracted from the supplied HTML. Earlier messages and exact creation timestamps were not supplied; created sorting uses original record order as a demo proxy. Original message counts are retained and incremented for new replies. External avatar photos are replaced with text/initials. Static notification and settings icons are replaced by working theme and reset controls. No backend, authentication, actual email delivery or multi-agent sync is implemented. Local Storage is suitable only for fictional demo data, not sensitive production support records.

## Structure
- `index.html`: semantic application shell and form.
- `style.css`: tokens, layout, components and responsive breakpoints.
- `data.js`: original sample tickets.
- `app.js`: reusable components, state and event handlers.

## Visual revision
Restores the original white header, blue brand colour and slate background. Ticket priorities and status indicators use the original semantic orange, green, purple and blue palette. The split-pane layout and existing functionality are retained.

## Chat interface refinement
Local SVG icons, customer/agent initials, left/right chat bubbles, and improved spacing. Original message previews are retained; new replies are local simulations.
