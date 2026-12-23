# Store listing: App Store and Google Play

One copy for both stores. Images are in `store/app-store/` (iPhone 6.9", 1320 × 2868) and `store/google-play/` (phone 1080 × 2160, feature graphic 1024 × 500, icon 512 × 512).
To remake them after the app changes: serve the repo (`python3 -m http.server 8767`), then `node scripts/store/shots.mjs` and `node scripts/store/frame.mjs`.

## Names and short text

| Field | Text | Limit |
| --- | --- | --- |
| App name (both) | Ephyra | 30 |
| App Store subtitle | Hybrid training: lift and run | 30 |
| App Store promotional text | New: track your runs and rides with GPS (route map, pace and km splits), plus recovery from your watch and 450+ exercises, 350 with animated demos. | 170 |
| App Store keywords | workout,gym,personal trainer,coach,macro,protein,strength,running,gps,hybrid,recovery,hrv,cardio | 100 |
| Google Play short description | Hybrid training: lifting, running, food and recovery from a UK coach. | 80 |

## Description (both stores)

Ephyra is hybrid training in one app: lifting, running, food, recovery and coaching, built by a UK personal trainer for real clients. Named after Ephyra, the city Sisyphus founded: the boulder keeps rolling, and so do you.

TRAIN WITH A PLAN
• Today shows the session that's next, with every exercise, set, rep and weight ready to go
• Step-by-step workout mode with your last weights for every lift and a rest timer that rings a boxing bell on time
• Your music pauses as rest ends, so you're ready for the next set (or keep it playing, your choice)
• 350+ exercises with clear animated demos, plus easy swaps for a variation when the gym is busy
• Programmes that run for weeks, with flexible days: pick when you can train and your sessions stay in order
• Warm-ups and cool-downs that run themselves, one stretch and one side at a time

CARDIO, PROPERLY TRACKED
• Focus mode: a big timer, live heart rate and zone coaching ("pick it up", "ease off", "in zone")
• Route tracking for outdoor runs, walks and rides: a live map line, distance, pace and kilometre splits, even with the screen locked
• Average and max heart rate and time in each zone saved with every session
• Works with chest straps and watches that broadcast heart rate, or your watch through Apple Health or Health Connect

RECOVER LIKE AN ATHLETE
• Connect Apple Health (iPhone) or Health Connect (Android) to bring in sleep, heart rate, HRV and steps from your watch
• A daily recovery score, training strain and a clear call for the day: push, train, go easy or rest
• Sleep stages, sleep need and a bedtime reminder that helps you keep a steady routine

EAT TO YOUR GOAL
• Quick food logging with a UK food list and restaurant menus
• Calories and protein at a glance, with targets set for your goal
• Scan barcodes with your camera to log packaged food in seconds
• Daily habits like water, steps and sleep, with perfect-day streaks, badges and gentle water reminders

SEE YOUR PROGRESS
• Goals that fill in as you log: a lift, a bodyweight, sessions a week
• Weigh-in trends, personal bests and a weekly progress card to share
• A morning check-in that adjusts the day's session when you're run down

COACH YOUR CLIENTS
• Assign multi-week programmes with the right weights for each week
• Log a client's session as you train them, with their heart rate if they wear a strap
• See who's on track at a glance. Clients choose what to share, and individual meals are never shared

Use it without an account and everything stays on your phone, or sign up to sync and link with your coach.

Ephyra gives coaching and general fitness guidance, not medical advice. Check with your GP before starting a new exercise programme if you have a health condition.

## Screenshot captions (already on the images)

1. Your day, planned
2. 350+ exercises, animated
3. A rest timer that rings
4. Cardio focus mode
5. Recovery from your watch
6. Goals that track themselves

## Links

- Privacy policy: https://rizjr.github.io/Project-Fitness/privacy.html
- Support: https://rizjr.github.io/Project-Fitness/support.html
- Delete your account (Google Play asks for this): https://rizjr.github.io/Project-Fitness/delete-account.html
- Terms of use: https://rizjr.github.io/Project-Fitness/terms.html
- Marketing / website: https://rizjr.github.io/Project-Fitness/
- Contact email: the one on the support page
- Category: Health & Fitness. Price: free.

## Google Play: Data safety answers

- Does the app collect or share user data? **Yes, collects.** Shared with third parties: **No** (Supabase, our database, and Anthropic, for Pulse replies, process data on our behalf as service providers, which Google doesn't count as sharing).
- Encrypted in transit: **Yes**. Users can ask for their data to be deleted: **Yes** (in the app, and the delete-account link above).
- Data types, all **collected, not shared, optional** (the app works without an account), purpose **App functionality** (plus **Account management** for name and email):
  - Personal info: Name, Email address, Phone number (optional, in the profile), User IDs
  - Health and fitness: Health info, Fitness info
  - Messages: Other in-app messages (notes with a coach, Pulse chats)
  - App activity: Other user-generated content (check-in notes)
  - Location: **Precise location** (only while recording a run, walk or ride with "Track my route" on; the route is saved with the session). Collected, not shared, optional, purpose App functionality. Not processed in the background outside a session the person starts.
- Not collected: photos and videos (progress photos stay on the phone), contacts, financial info, web browsing, device IDs, crash logs and diagnostics.

## Age rating

- If **Pulse** (the AI chat) is switched on at launch, choose an age rating of **18+** on both stores (Pulse asks people to confirm they're 18 or over). Apple: App Information › Age Rating › answer the questions, then **Override to a higher age rating** › 18+. Google: Target audience › **18 and over**.
- If Pulse isn't live yet, the answers in APP-STORE.md (Step 6) give 9+ on Apple; Google: Target audience **18 and over** anyway, as the app is made for adults.

## Location (route tracking, Dec 2026)

- **Google Play:** add Location › Precise location in Data safety (above). The app uses a foreground service of type location (with a notification) only during a run, walk or ride the person starts; it does not ask for "all the time" (background) location. If Play Console asks for a foreground-service declaration, choose **Location** and describe: "Tracks the route of a run, walk or ride the user starts, until they end it." A short screen recording of starting a run with Track my route on is usually requested.
- **App Store:** App Privacy › add **Precise Location**, purpose **App Functionality**, linked to the user (it syncs to their account), not used for tracking. The app uses the location background mode only while a session the user started is recording; say so in the review notes.

## Renaming the store listings to Ephyra (Dec 2026)

The app's code, icon, website and phone apps now say Ephyra. The bundle ID (com.rizjr.projectfitness), the web address (rizjr.github.io/Project-Fitness) and everyone's data stay the same, so nothing has to be reinstalled.
- **App Store Connect:** your app › App Information › Name: **Ephyra**, Subtitle: **Hybrid training: lift and run**. The name must be unique on the App Store; if Apple says it's taken, the closest fallback is "Ephyra: Hybrid Training". The new name goes live with the next version you submit.
- **TestFlight / home screen:** the next Codemagic build shows Ephyra under the icon (from the app's display name).
- **Google Play Console:** Grow › Store presence › Main store listing › App name: **Ephyra**, Short description as above, then Save and send for review.
- **Supabase:** Authentication › Emails (each template) and Authentication › URL Configuration: change "Project Fitness" to "Ephyra" in the email subjects and text, so sign-up and password emails match. Redeploy the `companion` and `reminders` functions so Pulse and reminder notifications say Ephyra.
- **Trademark:** an unrelated calorie and workout app called "Ephyra - Calorie & Workout" was on the App Store until about July 2026. Search the UK IPO trademark register (classes 9 and 41) for Ephyra before launch.
