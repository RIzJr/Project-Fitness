# Ephyra roadmap

## 📌 Pinned / flagged

### Apple Health & Android Health Connect (do this with the app-store version)
**Status:** on hold until the app is published to the App Store / Google Play.

- Wrap the web app with Capacitor (native iOS + Android shells).
- iOS: Apple Health (HealthKit). Needs an Apple Developer account (~£79/yr) and a Mac or cloud build service.
- Android: Health Connect (replaces Google Fit). Needs a Google Play account (~£20 one-off) and the Health Connect declaration form.
- Wearables (Apple Watch, Garmin, Fitbit, Oura, Whoop, smart scales) come through these two automatically.

What it unlocks:
- Recover: auto sleep hours, resting heart rate and HRV for a more accurate readiness score
- Cardio: auto-import runs, walks and rides from watches
- Habits: auto-tick the steps habit
- Body: smart-scale weigh-ins appear automatically
- Write sessions back to Apple Health / Health Connect
- Optional sleep, steps and resting HR in client reports (client's permission)

Also needed: per-permission consent prompts, privacy notice update, store health-data review.

### Gym look, next releases (designs on the Ephyra canvas, rows 7-13)
- Today: note from your coach as the headline (today's lifts list with plates: done Dec 2026; pin numbers for machines still to do).
- The climb drawn on real mountain profiles (OS height data), season list with each mountain's silhouette.
- Session done: best set vs last time as a logbook ("How did it feel?" taps your coach reads: done Dec 2026).
- Programme as an ascent (weeks climbing, deload coming down), coach clients sorted by momentum with Nudge / Check in.
- Run summary in orange: splits as bars, zones, metres added to the mountain.
- Coach demo clips (film 20-30 key lifts), plate-clank sound on set done (optional, off by default).
- Done Dec 2026 (canvas row 14): boulder roll on set done, rest-end pulse and GO, session-done climb, chalk-stamp new best, sky by time of day, momentum slope, button press, pull to refresh, opening screen.

### Lock-screen workout timer and programme-day nudges (requested Dec 2026)
**Status:** planned, after the first store release.

- **Live rest timer on the lock screen.** iPhone: a Live Activity (lock screen + Dynamic Island) showing the current exercise, set number and rest countdown, with a "Skip rest" button. Needs a small Swift widget extension (ActivityKit, iOS 16.1+) added to `ios/` and the Codemagic build. Android: an ongoing notification with a countdown (Chronometer) and the same buttons from `PFAndroidPlugin`. Cardio focus mode can use the same thing (time, distance, heart rate).
- **Home/lock-screen widget.** Today's session ("Lower A · 45 min"), momentum % and metres climbed this week; tapping opens the workout. iPhone: WidgetKit reading a shared App Group file the app writes; Android: an App Widget.
- **Programme-day nudge.** The training reminder already sends a kind message on planned days and skips it if they've trained. Next: name the actual session ("Today: Glute builder · Lower B, 6 exercises"), a second gentle nudge later in the day if it's still not done (off by default, quiet hours respected), and a coach option to turn the nudge on for a client.

## Programme planning (next step after coach-planned sessions)
- Multi-week programmes: build a block (e.g. 6 weeks, 4 days a week) once and assign it to a client
- Automatic progression rules (add weight when all reps are hit, deload week)
- Coach dashboard: planned vs completed across all clients, what they actually lifted vs the plan
- Client can swap a planned exercise and the coach sees why

## Later ideas
- Check-in: one question per screen, score trends, coach reply / next-week focus, goal progress
- Smarter deloads (low readiness + stalled lifts)
- Coach-assigned recovery plans
- Body map for pain logging
- Colour-coded client summary for the coach
