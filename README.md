# Modern Time Clock & Timesheets — concept demo by 92 Logics

**This is a concept demo built by 92 Logics. It shows how a modern version of this kind of screen could look. It is an independent concept: it is not affiliated with any existing product and does not use any other company's name, design, code or data.**

Live: https://92logics.github.io/timeclock-modern-ui-demo/

## What it shows

- **Employee clock:** pick an employee, see a live clock and clock in or out; today's punches update straight away.
- **Manager timesheet review:** pay-period entries with filters (all, pending, flagged), single approval and approve-all-unflagged.
- **AI check (simulated):** rule-based review that flags missed clock-outs, very long or very short shifts and unusual early clock-ins, each with a suggested fix.

## Concept, with example data

- All names, records and numbers are fictional and labelled **Example data** on the page.
- The "AI" panels are simple rule-based simulations that run in the browser. No AI service is called and nothing leaves the browser.
- Changes you make stay in the page only and reset on reload.
- Static HTML/CSS/vanilla JavaScript. No back end, no tracking.

## Suggested real stack

- **Front end:** ASP.NET Core with Blazor, or React.
- **Back end:** keep the existing SQL database and business logic; expose it through an ASP.NET Core API and move screens over in stages, so current accounts and links keep working.
- **AI features:** an optional service layer that drafts summaries or flags for a person to review before anything is sent or saved.

## Accessibility

Responsive layout for phones, tablets and desktops; labelled form fields; keyboard-operable tabs (arrow keys) and controls; visible focus styles; colour contrast chosen for WCAG AA.

## Contact

92 Logics
Qaiser Mehmood, CEO
Email: cowork@92logics.com
Phone: +92 330 6669292
Web: https://www.92logics.com

© 2026 92 Logics. MIT licence.
