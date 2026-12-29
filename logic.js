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
      settings: { restSuccess: 180, restFail: 300, sound: true, vibrate: true, days: [1, 3, 5] },
      yoga: { log: {} }, // date -> { done, feel, note }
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

  function newSession(state, dateISO) {
    const type = state.next;
    return {
      date: dateISO,
      type,
      bodyweight: null,
      lifts: WORKOUTS[type].map((id) => ({
        id,
        weight: state.weights[id],
        sets: Array(LIFTS[id].sets).fill(null), // null = not done, else reps done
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
  function upcoming(days, history, now, n) {
    const out = [];
    if (!days || !days.length) return out;
    const doneToday = history.some((h) => sameDay(new Date(h.date), now));
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    if (doneToday) d.setDate(d.getDate() + 1);
    for (let i = 0; out.length < n && i < 60; i++) {
      if (days.includes(d.getDay())) out.push(new Date(d));
      d.setDate(d.getDate() + 1);
    }
    return out;
  }

  // ---- Yoga ----
  // plan: contents of yoga.json. Dates are local YYYY-MM-DD strings, so they compare as text.
  const localISO = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');

  // Splits the plan into today's session, current/upcoming weeks (soonest first) and past weeks (newest first).
  function yogaWeeks(plan, now) {
    const t = localISO(now);
    const weeks = plan.weeks.filter((w) => w.days.length).sort((a, b) => (a.start < b.start ? -1 : 1));
    const isPast = (w) => w.days[w.days.length - 1].date < t;
    let today = null;
    weeks.forEach((w) => w.days.forEach((d) => { if (d.date === t) today = d; }));
    return { today, now: weeks.filter((w) => !isPast(w)), past: weeks.filter(isPast).reverse() };
  }

  // Plain-text log of the last 14 days, to paste into a chat.
  function yogaReport(plan, log, now) {
    const t = localISO(now), from = localISO(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 13));
    const lines = [];
    plan.weeks.forEach((w) => w.days.forEach((d) => {
      if (d.date < from || (d.date > t && !log[d.date])) return;
      const l = log[d.date] || {};
      lines.push([d.date, d.title, l.done ? 'done' : 'not done', l.feel, l.note].filter(Boolean).join(' | '));
    }));
    return 'My yoga log:\n' + lines.sort().join('\n');
  }

  const api = { localISO, yogaWeeks, yogaReport, DAY_NAMES, PRESETS, upcoming, sameDay, BAR, LIFTS, WORKOUTS, round5, defaultState, warmups, plates, newSession, liftSucceeded, finishSession };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.SL = api;
})(this);
