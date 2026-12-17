# Verdant Athletic Club — Multi-Page Website

**Course:** CS-181L — Application of ICT Lab (Semester Project)  
**Department:** Faculty of Computing & Artificial Intelligence — Department of Computer Science, Air University Islamabad  
**Class / Section:** BSCS (Evening) — A  
**Lab Instructor:** Muhammad Saqib Raza  
**Course Instructor:** Mr. M. Junaid Nazar  

---

## Group Members

| # | Student Name | Registration No. | Primary Contribution |
| :-: | :--- | :--- | :--- |
| 1 | *[Add Member 1 Name]* | *[Add Reg. No.]* | Home & About pages, shared navigation/footer, visual identity (`css/style.css`) |
| 2 | *[Add Member 2 Name]* | *[Add Reg. No.]* | Programs & Plans page, Membership Table, BMI Calculator & Filter JS |
| 3 | *[Add Member 3 Name]* | *[Add Reg. No.]* | Schedule/Gallery/FAQ bonus page, Contact page, Form Validation & Report |

---

## Website overview

Verdant Athletic Club is a fictional gym in Sector F-7/2, Islamabad. The design uses warm white, charcoal and vermilion with original condensed lettering. Light mode is the default. The moon and sun control switches themes and remembers the choice when browser storage is available.

## Run locally

Open `index.html` in a modern browser. Keep the HTML files and asset folders together. No build step, package installation or server is required. All styling, images, fonts and interactive code are local. Google Maps only loads when requested.

## Pages

| Page | Features |
| --- | --- |
| `index.html` | Layered runner artwork, three-room scroll tour, guided playback with manual controls, featured programs and trial links |
| `about.html` | Club history, training principles and four coach profiles with session inquiries |
| `services.html` | Six filterable programs, three monthly plans, BMI calculator and optional goal-based program suggestions |
| `schedule.html` | Weekly timetable with day and intensity filters, session inquiries, six gallery images and FAQs |
| `contact.html` | Trial, plan, class and coaching requests with local validation, a request preview, opening hours and area map |

The tour follows scrolling on taller screens. Use the arrows to browse manually or select **Tour the club** to start playback. Visitors can pause or skip the tour. The layout respects reduced-motion preferences and switches to manual navigation on short screens.

## Demo limitations

The contact form validates and previews an inquiry locally. It does not send messages, reserve classes, create accounts or collect payment. All club details and prices are project examples. Plan and class links pass selections to the form. Personal contact details stay out of the URL.

## Files

- `css/style.css` contains the shared typography, layout, light and dark colors, animations and responsive breakpoints.
- `css/vendor/` contains the local Bootstrap 5 grid stylesheet and MIT license.
- `js/script.js` contains the navigation, tour, filter, calculator, dialog and form logic. The profiles and gallery use native dialogs. FAQs use expandable HTML details.
- `fonts/verdant-display.woff` contains the custom all-caps display face.
- `images/` contains the club photos, two transparent WebP artwork layers and the SVG club mark.

## Publishing on GitHub & GitHub Pages (Bonus)

1. Create a public GitHub repository (e.g., `verdant-athletic-club`).
2. Ensure every group member pushes **at least 5 meaningful commits** to the repository.
3. Enable **GitHub Pages** under **Settings → Pages → Deploy from a branch** (`main` / root).
4. Add your live GitHub repository URL and GitHub Pages URL to the cover page of your submitted PDF report.
