# 3x5 Tracker

A small StrongLifts-style lifting tracker that runs in your phone's browser. No account, no server. Data stays on the phone.

## The program

| Workout A | Workout B |
|---|---|
| Squat 3×5 | Squat 3×5 |
| Bench Press 3×5 | Overhead Press 3×5 |
| Pendlay Row 3×5 | Deadlift 1×5 |

Workouts alternate A, B, A, B.

- **Schedule:** pick 2×/week (Mon/Thu) or 3×/week (Mon/Wed/Fri) in Settings, or tap any days you like. The Workout tab shows when the next session is and the next few dates. Set a start date to hold off both lifting and yoga until then. A missed day just pushes the next workout back.

- **Starting weights:** 45 lb for squat, bench and overhead press. 65 lb for rows and deadlift.
- **Progression:** hit every rep and the lift goes up next time. +5 lb, deadlift +10 lb.
- **Misses:** miss a rep and you repeat that weight next time. Miss the same weight 3 times in a row and it drops 10% (StrongLifts deload rule).
- **Warmups:** 40%, 60%, 80% of the work weight, rounded to 5 lb, never below the 45 lb bar. Duplicates are hidden.
- **Rest timer:** starts on its own when you tap a work set. 3:00 after a good set, 5:00 after a missed one. Both are adjustable in Settings.
- **Bodyweight:** log it any day on the Progress tab, or at the top of a workout. One chart, with a 7-day average.

## Using it

Tap a set circle to log 5 reps. Tap again to lower it to 4, 3, 2, 1, 0, then back to empty. Use − / + on a lift to change today's weight. Plates per side show under the weight.

Finish Workout logs it and sets the next weights. The last workout can be undone from History.

## Custom workouts

The Custom tab holds your own routines, one-off workouts and activities. They show in History and never change the A/B program or its weights. A routine remembers the last weights you used.

## Extras

- **3×5 or 5×5:** switch in Settings. Deadlift stays 1×5.
- **Tabs:** turn any tab off in Settings. Its data is kept.
- **Daily reminder:** Settings adds a repeating event to your phone's calendar at the time you pick.
- **Skip a lift:** tap Skip during a workout. The weight stays put and it doesn't count as a miss.
- **Back from a break:** after 14 days off, the app offers to drop your weights 10% or 20%.
- **Backup reminder:** every 30 days once you have data.

## Yoga

The Yoga tab plans a week of Yoga With Adriene videos. It reads your lifting days: Workout A days get short, easy hips and shoulders, Workout B days get hamstrings and back, and other days get a longer full-body session. Set days, lengths, level and video types in Settings. Single pose, meditation and bedtime videos are off unless you turn them on.

A new week appears on Saturday. Done days are kept. Ratings steer later picks, and anything rated too hard, sore or didn't like it won't come back. Your plan and ratings stay on the phone.

`yoga.json` is the video library. New videos are added on Saturdays.

## Install on your phone

1. Turn on GitHub Pages: repo **Settings → Pages → Deploy from a branch → main / root**.
2. Open `https://<your-username>.github.io/stronglifts/` on your phone.
3. iPhone: Share → **Add to Home Screen**. Android: menu → **Install app**.

It works offline after the first load.

## Backup

Everything lives in the browser's local storage. Use **Settings → Export** now and then. Import restores a backup.

## Files

- `index.html` app UI
- `logic.js` program rules (progression, deloads, warmups, plates)
- `yoga.json` yoga video library. Run `node check-yoga.js` after editing it. No `VERSION` bump needed.
- `sw.js` offline cache. Bump `VERSION` after edits.
