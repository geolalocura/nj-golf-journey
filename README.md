# NJ Golf Journey

**Explore New Jersey. Track your rounds. Follow your golf journey.**

NJ Golf Journey is a browser-based tracker for exploring New Jersey public and municipal golf courses, recording visits and round scores, and following personal progress across the state.

> **Live app:** https://geolalocura.github.io/nj-golf-journey/  
> This address will become active after the GitHub repository is renamed to `nj-golf-journey` and GitHub Pages finishes publishing.

## Features

- **Dashboard:** statewide course progress, county progress, next milestone, and recent rounds.
- **Courses:** browse the New Jersey course list, view played and unplayed courses, and explore course profiles.
- **Rounds:** record a simple 9-hole or 18-hole round with date, tees, total score, par, and optional notes.
- **Performance:** review scoring averages, performance relative to par when par was recorded, course comparisons, trends, and personal records.
- **Achievements:** follow course and round milestones.
- **Backup & Export:** export your tracker data, restore it from a backup, or reset your saved progress while keeping the course directory.
- **Help & Guide:** in-app explanations of each section, scoring statistics, and local data storage.

## What this app tracks

NJ Golf Journey focuses on **which courses you have played and your overall round results**. It does not replace a hole-by-hole scoring app. If you want hole-by-hole statistics, continue using a dedicated golf scoring app alongside this tracker.

Nine-hole and 18-hole rounds are analyzed separately. Scores from older rounds without a saved par can still contribute to total-score statistics, but they cannot be used for score-relative-to-par calculations. Lower scores are better in score comparisons.

## Getting started

1. Open the live app using the link above once it is published.
2. Visit **Courses** to browse courses and mark courses you have played.
3. Use either round-entry option to record a round. Enter the total score and the correct par for that round.
4. Visit **Dashboard**, **Performance**, and **Achievements** to follow your progress.
5. Visit **Help & Guide** whenever you need an explanation of a section or statistic.
6. Use **Backup & Export** periodically to save a copy of your data.

## Where your data is stored

The app currently saves tracker information in the browser's local storage on the device and browser where you use it. It is not automatically synced between devices or browsers. Clearing browser site data can remove locally saved information. Export a backup regularly and keep it somewhere safe.

Restoring a backup replaces the played-course selections and round history in the browser with the data contained in that backup. Make a fresh export before restoring if you want to preserve the current state.

The **Reset My Tracker** control in Backup & Export clears the golfer name, saved rounds, and played-course progress after a confirmation prompt. It does not delete the built-in New Jersey course directory. Export a backup first if you may want to recover your data.

## Project files

- `index.html` — the single-page golf tracker application.
- `README.md` — this project guide.

## Publishing with GitHub Pages

This project is published as a GitHub Pages site from the repository. To publish an update, replace `index.html` with the updated app file, commit the change to the publishing branch, and allow GitHub Pages to deploy it.

After renaming the repository from `nj-golf-tracker` to `nj-golf-journey`, confirm the Pages settings and verify the new public URL. Update any links or bookmarks that point to the old address.

## Important note

Course lists, course details, and available features may be updated as the project evolves. Always verify course information with the course before making a tee time or travel plans.

---

Made for the journey of playing New Jersey golf, one course at a time.
