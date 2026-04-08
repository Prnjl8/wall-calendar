# Interactive Wall Calendar

A highly interactive, physical-feeling wall calendar built with React. The goal here was to move away from the standard, boring flat grids we see in most scheduling apps and create something that actually feels tactile, heavy, and fun to play with.

## Getting Started

To run this locally on your machine, just follow the standard Vite setup:

1. Clone or download the repository.
2. Install the dependencies:
   ```bash
   npm install
   ```
3. Start the local development server:
   ```bash
   npm run dev
   ```
4. Open the `localhost` URL provided in your terminal (usually `http://localhost:5173`).

## Features

- **3D Coverflow Month Navigation** — smooth hardware-accelerated card 
  transitions between months, with adjacent months visible in the background
- **Date Range Selection** — click a start and end date; days in between 
  get a highlight band with a "X days selected" summary
- **Pinned Notes** — right-click or long-press any date to attach a note; 
  dot indicators appear on dates with saved notes
- **Monthly Reflections** — three structured note fields per month 
  (Focus / Milestones / Reflections) saved automatically
- **Generative Backgrounds** — procedural watercolor wash (light mode) 
  and interactive starfield physics (dark mode) unique to each month
- **Constellation Lines** — particle system draws glowing lines between 
  your selected date range endpoints
- **Dark / Light Theme Toggle** — full theme switch between dark and light modes
- **Fully Responsive** — collapses to a stacked mobile layout with 
  touch-friendly date selection and a slide-up notes panel
- **localStorage Persistence** — all monthly and date-specific notes 
  survive page refresh and browser close

## Design & Architecture

**1. 3D Coverflow Engine**  
Instead of unmounting and remounting components on month change, the app 
renders 5 month cards simultaneously (two left, one active, two right) and 
uses hardware-accelerated CSS transforms to slide them. No layout thrash, 
no flash — just smooth physical motion.

**2. Canvas Physics & Generative Art**  
Two independent background systems run outside the React render cycle:

- *Watercolor Wash:* An HTML5 canvas procedurally paints blurred orbs on 
  each month entry, with colors mathematically mapped per month 
  (January = reds, April = pinks, etc.)
- *Starfield Physics:* A custom 60fps particle engine where floating 
  dust reacts to mouse gravity and draws glowing constellation lines 
  between selected date range endpoints

**3. Glassmorphism Layout**  
A frosted glass container (`backdrop-filter`) sits over the generative 
background, with an SVG noise layer injected into the grid to simulate 
textured physical paper. Interactive and visual layers are kept 
deliberately separate.

**4. State Persistence**  
Pinned notes and reflections sync to `localStorage` 
keyed by date or `YYYY-MM`. No backend required — all note data survives refresh, 
tab close, and theme switching.

---

## Tech Stack

- React + Vite
- CSS transforms + `backdrop-filter` for glassmorphism
- HTML5 Canvas for generative backgrounds
- localStorage for persistence