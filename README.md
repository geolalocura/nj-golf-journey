# NJ Golf Journey

A personal golf dashboard for exploring New Jersey public golf courses,
tracking the courses you've played, and following your progress across
the state.

**Live app:** https://geolalocura.github.io/nj-golf-journey/

## What it does

NJ Golf Journey is designed to track your New Jersey golf journey at the
**course level**. It keeps course visits and overall round results
organized without replacing a dedicated golf-scoring app.

-   Explore a directory of **144 New Jersey golf courses**.
-   See which courses you've played and which ones are still on your
    list.
-   View course details and your personal history at each course.
-   Record a round using either the course page or the Rounds area.
-   Track overall scores, score averages, personal bests, and progress.
-   Review achievements, milestones, and county/course completion.
-   Import historical rounds from an 18Birdies JSON archive.
-   Review imported rounds that still need course par information.
-   Back up and restore your tracker data.

> **This app does not track hole-by-hole scores.** Use 18Birdies or
> another golf app for detailed scoring during a round; NJ Golf Journey
> focuses on your courses played and your overall golf history.

## Main sections

### Dashboard

Your home page for overall progress, recent rounds, course completion,
county progress, milestones, and the New Jersey course map.

### Courses

Browse the New Jersey course directory, filter and discover courses, and
see which courses you've already played.

### Course profiles

Open a course to review your visits and course-specific performance,
including round history and score comparisons when the required
information is available.

### Rounds

View your round history and add a round. You can enter a round from a
course profile or from the Rounds section.

Round details can include: - Date - Course - 9 or 18 holes - Total
score - Tees, when known - Course par - Optional notes

### Performance

Review overall scoring trends, averages, course comparisons, and
personal records. Score-versus-par statistics depend on having a par
value recorded for the round.

### Achievements & milestones

Follow course-played milestones and your progress toward completing the
New Jersey course directory.

### Backup & Export

Export your tracker data, restore a tracker backup, import an 18Birdies
history archive, and review imported rounds that are missing par
information.

### Help & Guide

Use the in-app guide for explanations of the dashboard, course tracking,
round entry, statistics, and backup tools.

## Importing 18Birdies history

The **Import 18Birdies History** tool accepts an 18Birdies JSON archive.

The importer: 1. Reads the rounds and played-club information from the
archive. 2. Matches course names to the NJ Golf Journey course
directory. 3. Lets you manually match unmatched course names or skip
them. 4. Adds matched rounds and played courses while preserving
existing tracker entries. 5. Uses each 18Birdies round's unique ID to
recognize rounds already imported, so importing the same archive again
does not add those same rounds a second time.

Only courses matched to the New Jersey directory are imported into the
NJ course tracker. Courses outside New Jersey can be skipped.

### Missing par information

18Birdies archive data may not include course par. NJ Golf Journey does
**not** guess missing par values.

Use **Review Imported Rounds Missing Par** in Backup & Export to add the
correct par: - Apply a par value to a group of rounds at the same course
and hole count. - Adjust an individual round when it used a different
layout. - Use the course scorecard to verify the correct par before
saving.

Rounds without par still contribute to total-score statistics, but they
are excluded from score-versus-par calculations until par is entered.

## Saving and backing up your data

NJ Golf Journey stores tracker data in your browser on the device where
you use it. It does not automatically synchronize data between your
phone and computer.

**Recommended:** Export a backup regularly, especially before clearing
browser data or changing devices.

-   **Export:** Save a JSON backup of your tracker.
-   **Restore:** Load a previously exported NJ Golf Journey backup.
    Restore replaces the tracker data currently stored in that browser;
    it is not a merge.
-   **18Birdies import:** This is a separate import workflow that merges
    matched 18Birdies rounds and played courses into your existing
    tracker.

Keep a copy of your backup file somewhere safe. A backup stored only on
one device may be lost if that device or its browser data is lost.

## Resetting your tracker

The Reset My Tracker action is confirmation-protected. It clears your
personal tracker information, such as rounds and played-course
selections, while retaining the New Jersey course directory.

Use it carefully and export a backup first if you may want to keep your
data.

## Technology

-   HTML, CSS, and JavaScript
-   Browser-based storage
-   GitHub repository and GitHub Pages hosting

The app is designed to run as a static website; no account or
server-side database is required for the core tracker.

## Running or publishing the project

This project is hosted with GitHub Pages.

To publish an update: 1. Open the `nj-golf-journey` repository on
GitHub. 2. Replace or edit the site's `index.html` with the updated app
file. 3. Commit the change to the branch configured for GitHub Pages. 4.
Wait for GitHub Pages to publish the update, then refresh the live site.

The public site URL is:

https://geolalocura.github.io/nj-golf-journey/

## Project goals

NJ Golf Journey is intended to make it easy to: - See how much of New
Jersey's public golf scene you've explored. - Keep a reliable history of
courses and rounds. - Compare your results across courses and over
time. - Discover the next course to play. - Preserve your golf journey
with backups and historical imports.

Suggestions and bug reports are welcome through the repository's GitHub
Issues page.
