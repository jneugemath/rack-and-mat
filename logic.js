// Pure program logic. Loaded by index.html and testable in Node.
(function (root) {
  const BAR = 45;

  const LIFTS = {
    squat:    { name: 'Squat',          sets: 3, reps: 5, inc: 5,  start: 45 },
    bench:    { name: 'Bench Press',    sets: 3, reps: 5, inc: 5,  start: 45 },
    row:      { name: 'Pendlay Row',    sets: 3, reps: 5, inc: 5,  start: 65 },
    ohp:      { name: 'Overhead Press', sets: 3, reps: 5, inc: 5,  start: 45 },
    deadlift: { name: 'Deadlift',       sets: 1, reps: 5, inc: 10, start: 65 },
  };

  const WORKOUTS = {
    A: ['squat', 'bench', 'row'],
    B: ['squat', 'ohp', 'deadlift'],
  };

  const WARMUP_PCTS = [0.4, 0.6, 0.8];
  const FAILS_BEFORE_DELOAD = 3;
  const DELOAD_PCT = 0.9;

  const round5 = (w) => Math.round(w / 5) * 5;

  function defaultState() {
    const weights = {}, fails = {};
    for (const id in LIFTS) { weights[id] = LIFTS[id].start; fails[id] = 0; }
    return {
      version: 1,
      next: 'A',
      weights,
      fails,
      history: [],
      current: null,
      settings: { restSuccess: 180, restFail: 300, sound: true, vibrate: true, days: [1, 3, 5], sets: 3, hide: [], remindAt: '09:00', start: '2027-01-10' }, // start: first day for lifting and yoga
      custom: { routines: [], log: [], current: null }, // workouts outside the program
      bw: {}, // date -> bodyweight in lb
      yoga: {
        log: {},  // date -> { done, feel, note }
        plan: {}, // date -> { id, title, min, ctx, sig }
        set: { days: [0, 1, 2, 3, 4, 5, 6], liftMin: 10, restMin: 15, level: 1, types: [] },
      },
    };
  }

  // Warmup sets: 40/60/80% of work weight, rounded to 5, never below the bar.
  // Drops duplicates and anything not lighter than the work weight.
  function warmups(work) {
    const out = [];
    for (const p of WARMUP_PCTS) {
      const w = Math.max(BAR, round5(work * p));
      if (w >= work) continue;
      if (out.length && out[out.length - 1].weight === w) continue;
      out.push({ pct: p, weight: w });
    }
    return out;
  }

  // Plates per side for a given total, using standard plates.
  function plates(total) {
    let side = (total - BAR) / 2;
    if (side <= 0) return [];
    const avail = [45, 35, 25, 10, 5, 2.5];
    const out = [];
    for (const p of avail) {
      while (side >= p - 1e-9) { out.push(p); side -= p; }
    }
    return out;
  }

  // 3x5 or 5x5, from settings. Deadlift is always one set.
  const setsFor = (state, id) => (id === 'deadlift' ? 1 : state.settings.sets === 5 ? 5 : 3);

  function newSession(state, dateISO) {
    const type = state.next;
    return {
      date: dateISO,
      type,
      bodyweight: null,
      lifts: WORKOUTS[type].map((id) => ({
        id,
        weight: state.weights[id],
        sets: Array(setsFor(state, id)).fill(null), // null = not done, else reps done
        warm: warmups(state.weights[id]).map(() => false),
      })),
    };
  }

  function liftSucceeded(lift) {
    const target = LIFTS[lift.id].reps;
    return lift.sets.every((r) => r !== null && r >= target);
  }

  // Apply a finished session to state: progression, deloads, rotation, history.
  // Returns a new state and a list of human-readable changes.
  function finishSession(state, session) {
    const s = JSON.parse(JSON.stringify(state));
    const notes = [];
    for (const lift of session.lifts) {
      const def = LIFTS[lift.id];
      const done = lift.weight;
      if (lift.skipped) { notes.push({ id: lift.id, kind: 'skip', from: done, to: s.weights[lift.id] }); continue; }
      if (liftSucceeded(lift)) {
        s.weights[lift.id] = done + def.inc;
        s.fails[lift.id] = 0;
        notes.push({ id: lift.id, kind: 'up', from: done, to: done + def.inc });
      } else {
        s.fails[lift.id] = (s.fails[lift.id] || 0) + 1;
        if (s.fails[lift.id] >= FAILS_BEFORE_DELOAD) {
          const to = Math.max(BAR, round5(done * DELOAD_PCT));
          s.weights[lift.id] = to;
          s.fails[lift.id] = 0;
          notes.push({ id: lift.id, kind: 'deload', from: done, to });
        } else {
          s.weights[lift.id] = done;
          notes.push({ id: lift.id, kind: 'repeat', from: done, to: done, fails: s.fails[lift.id] });
        }
      }
    }
    s.history.push(session);
    s.next = session.type === 'A' ? 'B' : 'A';
    s.current = null;
    return { state: s, notes };
  }

  // ---- Schedule ----
  // days: weekday numbers, 0 = Sunday ... 6 = Saturday.
  const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const PRESETS = { 2: [1, 4], 3: [1, 3, 5] };
  const sameDay = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

  // Upcoming training dates. Today counts if it's a training day and nothing is logged today.
  function upcoming(days, history, now, n, start) {
    const out = [];
    if (!days || !days.length) return out;
    const doneToday = history.some((h) => sameDay(new Date(h.date), now));
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    if (doneToday) d.setDate(d.getDate() + 1);
    if (start && fromISO(start) > d) d.setTime(fromISO(start).getTime());
    for (let i = 0; out.length < n && i < 60; i++) {
      if (days.includes(d.getDay())) out.push(new Date(d));
      d.setDate(d.getDate() + 1);
    }
    return out;
  }

  // Fill in anything missing from saved data (older versions, old backups).
  function normalize(saved) {
    const d = defaultState(), st = Object.assign(defaultState(), saved), y = (saved && saved.yoga) || {};
    st.settings = Object.assign(d.settings, y.set && y.set.start ? { start: y.set.start } : {}, (saved && saved.settings) || {});
    st.custom = Object.assign(d.custom, (saved && saved.custom) || {});
    st.yoga = { log: y.log || {}, plan: y.plan || {}, set: Object.assign(d.yoga.set, y.set || {}) };
    delete st.yoga.set.start; // moved to settings
    if (!saved || !saved.bw) { // older versions only kept bodyweight inside workouts
      st.bw = {};
      st.history.forEach((h) => { if (h.bodyweight) st.bw[localISO(new Date(h.date))] = h.bodyweight; });
    }
    return st;
  }

  // ---- Yoga ----
  // yoga.json is a tagged video library. The app picks from it here, on the phone, so it can
  // use the lifting schedule, the yoga settings and past ratings.
  // Dates are local YYYY-MM-DD strings, so they compare as text.
  const localISO = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const fromISO = (s) => { const p = s.split('-'); return new Date(+p[0], p[1] - 1, +p[2]); };
  const addDays = (s, n) => { const d = fromISO(s); d.setDate(d.getDate() + n); return localISO(d); };
  const weekOf = (s) => addDays(s, -fromISO(s).getDay());
  const dayGap = (a, b) => Math.abs(Math.round((fromISO(a) - fromISO(b)) / 864e5));
  const SLACK = 2; // "about 10 min" allows up to 12
  // What each kind of day wants. A: squat, bench, row. B: squat, press, deadlift.
  const WANTS = { A: ['hips', 'shoulders'], B: ['hamstrings', 'back'], rest: ['full', 'energy'], custom: ['hips', 'shoulders', 'back', 'hamstrings'] };
  const BAD = ['Too hard', 'Sore', "Didn't like it"];

  // Tabs can be turned off in settings. One with a workout in progress stays until it is finished.
  const TABS = { today: 'Workout', custom: 'Custom', yoga: 'Yoga', history: 'History', progress: 'Progress' };
  const tabOn = (state, t) => !(t in TABS) || !state.settings.hide.includes(t) || (t === 'today' && !!state.current) || (t === 'custom' && !!state.custom.current);

  // date -> 'A' or 'B' for lifting days from today on.
  function liftTypes(state, now) {
    const out = {}, other = state.next === 'A' ? 'B' : 'A', c = state.custom;
    c.log.concat(c.current || []).forEach((w) => { if (w.kind !== 'activity') out[localISO(new Date(w.date))] = 'custom'; });
    state.history.forEach((h) => { out[localISO(new Date(h.date))] = h.type; });
    // With the Workout tab off there are no planned lifting days.
    if (tabOn(state, 'today')) upcoming(state.settings.days, state.history, now, 30, state.settings.start).forEach((d, i) => { out[localISO(d)] = i % 2 ? other : state.next; });
    return out;
  }

  // Latest rating for each video id.
  function yogaRatings(y) {
    const r = {};
    Object.keys(y.log).sort().forEach((d) => { if (y.plan[d] && y.log[d].feel) r[y.plan[d].id] = y.log[d].feel; });
    return r;
  }

  function pickYoga(lib, y, date, ctx, avoid) {
    const s = y.set, lifting = ctx !== 'rest', target = lifting ? s.liftMin : s.restMin;
    const cap = lifting ? Math.max(1, s.level - 1) : s.level; // easier on lifting days
    const rated = yogaRatings(y), yday = y.plan[addDays(date, -1)];
    let best = null, top = -Infinity;
    lib.videos.forEach((v) => {
      if (v.id === avoid || v.min > target + SLACK || v.level > cap) return;
      if (v.type !== 'flow' && !s.types.includes(v.type)) return;
      if (BAD.includes(rated[v.id])) return;
      let n = v.focus.some((f) => WANTS[ctx].includes(f)) ? 4 : 0;
      n -= Math.abs(target - v.min) * 0.25;
      for (const d in y.plan) {
        if (d === date || y.plan[d].id !== v.id) continue;
        const g = dayGap(d, date);
        n -= g < 4 ? 20 : g < 8 ? 9 : g < 15 ? 4 : g < 29 ? 1.5 : 0;
      }
      if (!lifting) n += (v.level - 1) * 0.7;
      if (rated[v.id] === 'Good') n += 1.5;
      if (rated[v.id] === 'Too easy') n -= 2;
      if (dayGap(v.added, date) < 15) n += 1;
      if (yday) { const w = lib.videos.find((x) => x.id === yday.id); if (w && w.focus[0] === v.focus[0]) n -= 1; }
      let h = 0; for (const c of v.id + date) h = (h * 31 + c.charCodeAt(0)) >>> 0;
      n += (h % 100) / 50;
      if (n > top) { top = n; best = v; }
    });
    return best;
  }
  const entry = (v, ctx, sig) => ({ id: v.id, title: v.title, min: v.min, ctx, sig });

  // Fills this week (and next week, once it is Saturday). Done days never change. Other days from
  // today on are re-picked only when their settings, lifting day or ratings change.
  function fillYoga(state, lib, now) {
    const y = state.yoga, s = y.set, today = localISO(now), rated = yogaRatings(y), lifts = liftTypes(state, now);
    const start = state.settings.start, from = today > start ? today : start;
    const end = addDays(weekOf(from), now.getDay() === 6 && from === today ? 13 : 6);
    const before = JSON.stringify(y.plan), locked = (d) => y.log[d] && (y.log[d].done || y.log[d].feel);
    Object.keys(y.plan).forEach((d) => { if (d >= today && (d < from || d > end) && !locked(d)) delete y.plan[d]; });
    for (let d = from; d <= end; d = addDays(d, 1)) {
      const e = y.plan[d];
      if (e && locked(d)) continue;
      if (!s.days.includes(fromISO(d).getDay())) { delete y.plan[d]; continue; }
      const ctx = lifts[d] || 'rest';
      const sig = [ctx, ctx === 'rest' ? s.restMin : s.liftMin, s.level, s.types.slice().sort().join('+')].join('|');
      if (e && e.sig === sig && !BAD.includes(rated[e.id])) continue;
      const v = pickYoga(lib, y, d, ctx);
      if (v) y.plan[d] = entry(v, ctx, sig); else delete y.plan[d];
    }
    return JSON.stringify(y.plan) !== before;
  }
  function swapYoga(state, lib, date) {
    const y = state.yoga, e = y.plan[date], v = pickYoga(lib, y, date, e.ctx, e.id);
    if (v) y.plan[date] = entry(v, e.ctx, e.sig);
    return !!v;
  }

  // n yoga days, spread out, using non-lifting days first.
  function spreadDays(n, liftDays) {
    const out = [];
    while (out.length < n) {
      let best = -1, top = -1;
      [2, 4, 0, 6, 1, 3, 5].forEach((d) => {
        if (out.includes(d)) return;
        const gap = out.length ? Math.min(...out.map((o) => Math.min((d - o + 7) % 7, (o - d + 7) % 7))) : 0;
        const score = (liftDays.includes(d) ? 0 : 10) + gap;
        if (score > top) { top = score; best = d; }
      });
      out.push(best);
    }
    return out.sort((a, b) => a - b);
  }

  // Weeks of the plan, split into current/upcoming and past (newest first).
  function yogaWeeks(plan, now) {
    const by = {}, wk = weekOf(localISO(now));
    Object.keys(plan).sort().forEach((d) => { (by[weekOf(d)] = by[weekOf(d)] || []).push(Object.assign({ date: d }, plan[d])); });
    const all = Object.keys(by).sort().map((k) => ({ start: k, days: by[k] }));
    return { now: all.filter((w) => w.start >= wk), past: all.filter((w) => w.start < wk).reverse() };
  }

  // ---- Coming back from a break ----
  const BREAK_DAYS = 14;
  // Days since the last program workout, if it is long enough to ask about lighter weights.
  function breakDays(state, now) {
    const last = state.history[state.history.length - 1];
    if (!last || state.current || state.breakSeen === last.date) return 0;
    const g = dayGap(localISO(now), localISO(new Date(last.date)));
    return g >= BREAK_DAYS ? g : 0;
  }
  // pct 0 keeps the weights. Either way it won't ask again about this break.
  function endBreak(state, pct) {
    state.breakSeen = state.history[state.history.length - 1].date;
    if (!pct) return;
    for (const id in state.weights) {
      state.weights[id] = Math.min(state.weights[id], Math.max(BAR, round5(state.weights[id] * (1 - pct / 100))));
      state.fails[id] = 0;
    }
  }

  // ---- Daily reminder ---- a web app can't alert at a set time on its own, so this makes a repeating calendar event.
  function reminder(state, now, url) {
    const at = state.settings.remindAt.split(':').map(Number), p = (n) => String(n).padStart(2, '0');
    let d = fromISO(localISO(now) > state.settings.start ? localISO(now) : state.settings.start);
    d.setHours(at[0], at[1], 0, 0);
    if (d <= now) d.setDate(d.getDate() + 1);
    const stamp = (x) => localISO(x).replace(/-/g, '') + 'T' + p(x.getHours()) + p(x.getMinutes()) + '00';
    const dates = [stamp(d), stamp(new Date(d.getTime() + 15 * 60000))], title = "Lift and yoga: check today's plan";
    return {
      google: 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(title) + '&dates=' + dates.join('/') +
        '&recur=' + encodeURIComponent('RRULE:FREQ=DAILY') + '&details=' + encodeURIComponent(url),
      ics: ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//3x5 Tracker//EN', 'BEGIN:VEVENT', 'UID:daily-reminder@3x5-tracker', 'DTSTAMP:' + now.toISOString().replace(/[-:]|\.\d+/g, ''),
        'DTSTART:' + dates[0], 'DTEND:' + dates[1], 'RRULE:FREQ=DAILY', 'SUMMARY:' + title, 'DESCRIPTION:' + url, 'URL:' + url,
        'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + title, 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n'),
    };
  }

  // ---- Backup reminder ---- every 30 days once there is data, 7 days after "Later".
  function backupDue(state, now) {
    const t = localISO(now), has = state.history.length || state.custom.log.length || Object.keys(state.bw).length || Object.keys(state.yoga.log).length;
    if (!has) return false;
    if (!state.dataSince) state.dataSince = t;
    if (state.backupLater && t < state.backupLater) return false;
    return t >= addDays(state.lastExport || state.dataSince, 30);
  }

  // ---- Custom workouts ----
  const customSet = (e) => ({ name: e.name, reps: e.reps, weight: e.weight, sets: Array(e.sets).fill(null) });
  function startCustom(state, routine, dateISO) {
    state.custom.current = { kind: 'workout', date: dateISO, name: routine ? routine.name : 'Custom workout', routine: routine ? routine.id : null, ex: routine ? routine.ex.map(customSet) : [] };
  }
  // Logs it. The routine remembers the weights used. Never touches the A/B program.
  function finishCustom(state) {
    const c = state.custom, w = c.current, r = c.routines.find((x) => x.id === w.routine);
    if (r) w.ex.forEach((e) => { const m = r.ex.find((x) => x.name === e.name); if (m) m.weight = e.weight; });
    w.ex.forEach((e) => { e.sets = e.sets.map((x) => x ?? 0); });
    c.log.push(w); c.current = null;
  }

  // Average of the bodyweights logged in the 7 days ending on a date.
  function bwAverage(bw, date) {
    const from = addDays(date, -6), v = Object.keys(bw).filter((d) => d >= from && d <= date).map((d) => bw[d]);
    return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length * 10) / 10 : null;
  }

  const api = { TABS, tabOn, setsFor, reminder, breakDays, endBreak, backupDue, startCustom, finishCustom, customSet, bwAverage, addDays, dayGap, normalize, localISO, fillYoga, swapYoga, spreadDays, yogaWeeks, DAY_NAMES, PRESETS, upcoming, sameDay, BAR, LIFTS, WORKOUTS, round5, defaultState, warmups, plates, newSession, liftSucceeded, finishSession };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.SL = api;
})(this);
