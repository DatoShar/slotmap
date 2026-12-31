# Slotmap

A single-day appointment planner that makes overlapping times easy to spot. No logins, network requests or build step.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open http://127.0.0.1:8000/ and add appointments using start and end times. The horizontal chart spans a full day and packs overlapping intervals into separate lanes. Conflicts are flagged both on the chart and in the list. Refreshing preserves data in this browser via localStorage.

## Tests

```sh
node --test schedule.test.mjs
```

The pure scheduling module validates times, sorts intervals, allocates lanes and marks conflicts. Tests include adjacent intervals (not overlapping), nested intervals, lane reuse and invalid saved data. Node 18+ is sufficient for tests.

## Limits

One day only; midnight-spanning events and recurring schedules are out of scope. Data is local to the browser and origin — clearing browser storage deletes it. LocalStorage is not an encrypted calendar backup. Serve via localhost (or HTTPS) so the browser can load JavaScript modules and generate identifiers.

Initial implementation and tests were prepared with AI assistance.
