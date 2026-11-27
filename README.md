# BOOKMYDOC – Doctor Appointment Booking System

An interactive 3D doctor appointment booking app built with HTML, CSS, JavaScript and Three.js.

## Features
- 3D stage with 5 doctors (click a doctor or use the arrows to select)
- Doctor details: specialty, experience, fee, working days
- Date picker (next 7 days) and 30-minute time slots with booked/past slots disabled
- Patient details form with validation (name, age, gender, phone, reason)
- Booking confirmation with booking ID and a celebration effect
- My Appointments tab with cancel option (data saved in the browser via localStorage)
- Light and dark mode, responsive layout, keyboard-friendly

## How to run
1. Unzip the folder.
2. Double-click `index.html` (internet needed once for Three.js and fonts from CDN).
   Or run a local server: `npx serve .` or `python -m http.server 8000`, then open http://localhost:8000

## Project structure
```
curaslot-3d/
├── index.html
├── css/style.css
├── js/app.js
└── README.md
```

## Customize
- Edit the `DOCS` array in `js/app.js` to change doctors, fees and working days.
- Edit `TIMES` in `js/app.js` to change clinic hours.
- Edit the CSS variables at the top of `css/style.css` to change colors.
