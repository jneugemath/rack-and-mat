# Rack & Mat

A small lifting, cardio and yoga tracker that runs in your phone's browser. No account, no server. Data stays on the phone.

## Programs

Pick one in Settings and change anything: StrongLifts 3×5, StrongLifts 5×5, Starting Strength, Upper / Lower or Push / Pull / Legs. Or build your own with any days and exercises.

- **Progression:** hit every rep and the weight goes up by that exercise's increase. Miss and you repeat it. After 3 misses in a row it drops 10%. Both numbers can be changed.
- **Schedule:** choose training days and a start date. The app goes through the program's days in order.
- **Switching:** an exercise keeps its weight across programs, matched by name.
- **More programs:** `programs.json` holds extra ones. One is added most Saturdays.
- **Skip a lift:** the weight stays put and it doesn't count as a miss.
- **Back from a break:** after 14 days off, the app offers lighter weights.

## Equipment

Pick from about 65 kinds of equipment. Set pounds or kilos, plates, dumbbells, the kettlebell sizes you own, and the weight of each bar. Plate math and warmups use what you have, and the app says when a weight can't be loaded. A picture shows one side of the loaded bar. If you own light plates as tall as a 45, those go on first for lifts that start on the floor.

## Exercises

**Browse exercises** lists about 500, with search and filters by body part and equipment. By default it shows only what you can do with your gear. You can always type your own. Count any exercise by reps, seconds or minutes. Timed ones have a timer that marks the set and then starts your rest. Timed cardio in a workout adds to your weekly minutes on the Cardio tab.

## Tabs

Rename, reorder, hide or change the icon of any tab. Add more workouts tabs (your own routines) and cardio tabs (time, distance and pace).

## Build me a workout

On the Custom tab, say where you are (home, Planet Fitness, a hotel gym, a full gym, a park or nowhere special), what to focus on and how long you have. Each place starts with the equipment it usually has, and the app remembers your changes. Swap, shuffle, start it or save it. It runs on the phone, with no AI.

## Ask AI

For a workout, say where you are, like home or a hotel gym. It asks what equipment you have first. Then it writes a request from your goal, time, equipment and working weights. It opens in Claude or can be copied to any AI. Copy the answer, tap **Paste answer and review**, and it fills in the workout or program for you to check and save. Plain lists and tables like "Squat 3x5 @ 95 lb" work too. Choose lifting, cardio or both. The app itself sends nothing and needs no key.

## Extras

- **Bodyweight:** log it on the Progress tab or in a workout.
- **Daily reminder:** adds a repeating event to your phone's calendar.
- **Screen stays on** while the rest timer runs, so the alert works.
- **Backup reminder:** every 30 days once you have data.

## Yoga

The Yoga tab plans a week of yoga videos from YouTube. It reads your program: lifting days get something short and easy aimed at what you lifted, and other days get a longer full-body session. Set days (or none), lengths, level, teachers and video types in Settings. Single pose, meditation and bedtime videos are off unless you turn them on.

A new week appears on Saturday. Done days are kept. Ratings steer later picks, and anything rated too hard, sore or didn't like it won't come back. Your plan and ratings stay on the phone.

`yoga.json` is the video library. New videos are added on Saturdays. `by` is the channel, and Yoga With Adriene when it's left out.

## Install on your phone

1. Turn on GitHub Pages: repo **Settings → Pages → Deploy from a branch → main / root**.
2. Open `https://<your-username>.github.io/rack-and-mat/` on your phone.
3. iPhone: Share → **Add to Home Screen**. Android: menu → **Install app**.

It works offline after the first load.

## Backup

Everything lives in the browser's local storage. Use **Settings → Export** now and then. Import restores a backup.

## Files

- `index.html` app UI
- `exercises.js` equipment and exercise lists. Run `node check-exercises.js` after changing it
- `logic.js` program rules (progression, deloads, warmups, plates)
- `yoga.json` yoga video library. Run `node check-yoga.js` after editing it. No `VERSION` bump needed.
- `programs.json` extra programs. Run `node check-programs.js` after editing it. No `VERSION` bump needed.
- `sw.js` offline cache. Bump `VERSION` after edits.
