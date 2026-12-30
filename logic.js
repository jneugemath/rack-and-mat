// Pure program logic. Loaded by index.html and testable in Node.
(function (root) {
  const X = typeof module !== 'undefined' && module.exports ? require('./exercises.js') : root.SLX;
  // ---- Lifts and programs ----
  // kind: barbell, ez, trap, ssb (plate math, never below the bar), dumbbell (weight of each),
  // kettlebell (moves between the bells you own), other (machine, cable, bodyweight).
  // areas: what the yoga picker loosens up afterwards.
  const L = (name, kind, start, inc, areas) => ({ name, kind, start, inc, areas });
  const BUILTIN = {
    squat:    L('Squat', 'barbell', 45, 5, ['hips']),
    bench:    L('Bench Press', 'barbell', 45, 5, ['shoulders']),
    row:      L('Pendlay Row', 'barbell', 65, 5, ['shoulders', 'back']),
    ohp:      L('Overhead Press', 'barbell', 45, 5, ['shoulders']),
    deadlift: L('Deadlift', 'barbell', 65, 10, ['hamstrings', 'back']),
    rdl:      L('Romanian Deadlift', 'barbell', 65, 5, ['hamstrings', 'back']),
    dbincline: L('Incline Dumbbell Press', 'dumbbell', 20, 5, ['shoulders']),
    dbcurl:   L('Dumbbell Curl', 'dumbbell', 15, 5, ['shoulders']),
    lateral:  L('Lateral Raise', 'dumbbell', 10, 0, ['shoulders']),
    lunge:    L('Dumbbell Lunge', 'dumbbell', 15, 5, ['hips']),
    pullup:   L('Pull-up', 'other', 0, 0, ['shoulders', 'back']),
  };
  const day = (name, ...ex) => ({ name, ex: ex.map(([id, sets, reps]) => ({ id, sets, reps })) });
  const prog = (name, about, ...days) => ({ name, about, days, misses: 3, drop: 10 });
  const TEMPLATES = {
    t3x5: prog('StrongLifts 3×5', 'The StrongLifts A and B days with 3 sets. Shorter workouts.',
      day('A', ['squat', 3, 5], ['bench', 3, 5], ['row', 3, 5]), day('B', ['squat', 3, 5], ['ohp', 3, 5], ['deadlift', 1, 5])),
    t5x5: prog('StrongLifts 5×5', 'The classic, 5 sets. Deadlift is 1×5.',
      day('A', ['squat', 5, 5], ['bench', 5, 5], ['row', 5, 5]), day('B', ['squat', 5, 5], ['ohp', 5, 5], ['deadlift', 1, 5])),
    ss: prog('Starting Strength', 'First phase. Squat and deadlift every time, press and bench alternate.',
      day('A', ['squat', 3, 5], ['ohp', 3, 5], ['deadlift', 1, 5]), day('B', ['squat', 3, 5], ['bench', 3, 5], ['deadlift', 1, 5])),
    ul: prog('Upper / Lower', 'Two days. Barbell and dumbbells.',
      day('Upper', ['bench', 3, 5], ['row', 3, 5], ['ohp', 3, 8], ['dbcurl', 3, 10]), day('Lower', ['squat', 3, 5], ['rdl', 3, 8], ['lunge', 3, 10])),
    ppl: prog('Push / Pull / Legs', 'Three days. Barbell, dumbbells and a pull-up bar.',
      day('Push', ['bench', 3, 5], ['ohp', 3, 8], ['dbincline', 3, 10], ['lateral', 3, 12]), day('Pull', ['deadlift', 1, 5], ['row', 3, 8], ['pullup', 3, 5], ['dbcurl', 3, 10]), day('Legs', ['squat', 3, 5], ['rdl', 3, 8], ['lunge', 3, 10])),
  };
  const clone = (x) => JSON.parse(JSON.stringify(x));
  const WARMUP_PCTS = [0.4, 0.6, 0.8];

  // ---- Equipment ---- plates: size -> pairs you have, null = plenty, 0 = none.
  // big: size -> extra pairs of light plates that are as tall as a 45 (20 kg). Missing until someone is asked.
  const EQUIP = {
    lb: { bar: 45, bars: { ez: 25, trap: 60, ssb: 65 }, plates: { 45: null, 35: null, 25: null, 10: null, 5: null, 2.5: null }, db: { min: 5, max: 50, step: 5 } },
    kg: { bar: 20, bars: { ez: 10, trap: 25, ssb: 30 }, plates: { 25: null, 20: null, 15: null, 10: null, 5: null, 2.5: null, 1.25: null }, db: { min: 2.5, max: 25, step: 2.5 } },
  };
  const KINDS = { barbell: 'Barbell', ez: 'EZ bar', trap: 'Trap bar', ssb: 'Safety bar', dumbbell: 'Dumbbell', kettlebell: 'Kettlebell', other: 'Other' };
  const BARS = { barbell: 'Barbell', ez: 'EZ curl bar', trap: 'Trap bar', ssb: 'Safety squat bar' }; // kinds loaded with plates -> equipment
  const isBar = (kind) => kind in BARS;
  // Common kettlebell sizes. The odd pound sizes are kilo bells.
  const BELLS = {
    lb: [5, 10, 15, 18, 20, 25, 26, 30, 35, 40, 44, 45, 50, 53, 55, 60, 62, 70, 80, 88, 97, 106],
    kg: [2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 32, 36, 40, 44, 48],
  };
  const ITEMS = Object.values(X.GEAR).flat();
  const newEquip = (unit) => Object.assign(clone(EQUIP[unit]), { kb: [], items: ['Barbell', 'Rack', 'Bench'], other: '' });
  // "Machines" stands for the whole machine group.
  const hasGear = (state, x) => state.settings.eq.items.includes(x) || (X.GEAR.Machines.includes(x) && state.settings.eq.items.includes('Machines'));
  const canDo = (state, e) => e.needs.every((any) => any.some((x) => hasGear(state, x)));
  // Equipment as seen by one kind of bar.
  const eqFor = (state, kind) => { const eq = state.settings.eq; return kind in eq.bars ? Object.assign({}, eq, { bar: eq.bars[kind] }) : eq; };
  const r2 = (n) => Math.round(n * 100) / 100;
  const pairs = (eq, p) => (eq.plates[p] === null ? Infinity : eq.plates[p] + ((eq.big || {})[p] || 0));
  const plateSizes = (eq) => Object.keys(eq.plates).map(Number).filter((p) => pairs(eq, p) > 0).sort((x, y) => y - x);
  const barStep = (eq) => { const p = plateSizes(eq); return p.length ? 2 * p[p.length - 1] : 5; };

  // Plates for one side, or null if this weight can't be made with the plates you have.
  function plates(total, eq) {
    const sizes = plateSizes(eq), dead = new Set();
    const go = (left, i) => {
      if (left < 0.01) return [];
      if (i >= sizes.length || dead.has(left + '|' + i)) return null;
      const p = sizes[i], cap = pairs(eq, p);
      for (let n = Math.min(cap, Math.floor((left + 0.001) / p)); n >= 0; n--) {
        const rest = go(r2(left - n * p), i + 1);
        if (rest) return Array(n).fill(p).concat(rest);
      }
      dead.add(left + '|' + i);
      return null;
    };
    const side = r2((total - eq.bar) / 2);
    return side < 0 || !sideSums(side, eq).has(side) ? null : go(side, 0);
  }
  // Every amount one side can hold, up to a limit.
  function sideSums(limit, eq) {
    let sums = new Set([0]);
    for (const p of plateSizes(eq)) {
      const cap = pairs(eq, p), next = new Set(sums);
      sums.forEach((x) => { for (let n = 1; n <= cap && x + n * p <= limit + 0.001; n++) { const t = r2(x + n * p); if (next.has(t) && cap === Infinity) break; next.add(t); } });
      sums = next;
    }
    return sums;
  }
  // Heaviest weight you can load that isn't over this one.
  const closest = (total, eq) => (total <= eq.bar ? eq.bar : r2(eq.bar + 2 * Math.max(...sideSums((total - eq.bar) / 2, eq))));

  // Lifts that start with the bar on the floor need a full-size plate on each side to sit at the right height.
  const fromFloor = (kind, name) => (kind === 'barbell' || kind === 'trap') && /deadlift|\brow\b|clean|snatch/i.test(name) && !/romanian|\brdl\b|upright|seal|hang|t-bar/i.test(name);
  const fullSize = (state) => (state.settings.unit === 'kg' ? 20 : 45);
  // How to load one side, inside out: { side: [{ w, big }], low } or null if it can't be made.
  // low: the bar would sit lower than it does with a 45 on.
  function loadBar(state, kind, name, total) {
    const eq = eqFor(state, kind), full = fullSize(state), floor = fromFloor(kind, name), base = plates(total, eq);
    if (!base) return null;
    const label = (list, e) => { // regular plates first, full-size ones only when those run out
      const used = {};
      return list.map((w) => { used[w] = (used[w] || 0) + 1; return { w, big: e.plates[w] !== null && used[w] > e.plates[w] }; });
    };
    if (!floor || base.some((w) => w >= full)) return { side: label(base, eq), low: false };
    for (const w of Object.keys(eq.big || {}).map(Number).filter((p) => eq.big[p] > 0).sort((a, b) => b - a)) {
      const left = Object.assign({}, eq, { big: Object.assign({}, eq.big, { [w]: eq.big[w] - 1 }) }), rest = plates(r2(total - 2 * w), left);
      if (rest) return { side: [{ w, big: true }].concat(label(rest, left)), low: false };
    }
    return { side: label(base, eq), low: true };
  }

  const stepFor = (state, kind) => (isBar(kind) ? barStep(state.settings.eq) : kind === 'dumbbell' ? state.settings.eq.db.step || 5 : state.settings.unit === 'kg' ? 2.5 : 5);
  const floorFor = (state, kind) => (isBar(kind) ? eqFor(state, kind).bar : 0);
  const bells = (state, kind) => (kind === 'kettlebell' ? state.settings.eq.kb : []);
  function roundFor(state, kind, w) {
    const kb = bells(state, kind), st = stepFor(state, kind);
    if (kb.length) return w ? kb.reduce((a, b) => (Math.abs(b - w) < Math.abs(a - w) ? b : a)) : 0;
    return Math.max(floorFor(state, kind), r2(Math.round(w / st) * st));
  }
  // One step heavier (dir 1) or lighter (dir -1). Kettlebells go to the next bell you own.
  function bump(state, kind, w, dir) {
    const kb = bells(state, kind);
    if (!kb.length) return Math.max(floorFor(state, kind), r2(w + dir * stepFor(state, kind)));
    if (dir > 0) return kb.find((b) => b > w) ?? w;
    return kb.filter((b) => b < w).pop() ?? 0;
  }

  function defaultState() {
    const weights = {}, fails = {};
    for (const id in BUILTIN) { weights[id] = BUILTIN[id].start; fails[id] = 0; }
    return {
      version: 2,
      program: clone(TEMPLATES.t3x5),
      lifts: clone(BUILTIN),
      next: 0, // index into program.days
      weights,
      fails,
      history: [],
      current: null,
      settings: { unit: 'lb', eq: newEquip('lb'), restSuccess: 180, restFail: 300, sound: true, vibrate: true, days: [1, 3, 5], remindAt: '09:00', start: '2027-01-10' }, // start: first day for lifting and yoga
      custom: { routines: [], log: [], current: null }, // workouts outside the program
      tabs: defaultTabs(),
      bw: {}, // date -> bodyweight
      yoga: {
        log: {},  // date -> { done, feel, note }
        plan: {}, // date -> { id, title, min, ctx, wants, sig }
        set: { days: [0, 1, 2, 3, 4, 5, 6], liftMin: 10, restMin: 15, level: 1, types: [], off: [] },
      },
    };
  }

  // Someone's first visit. They start today and get asked to pick a program.
  const newUser = (now) => { const s = defaultState(); s.settings.start = localISO(now); s.welcome = true; return s; };
  // Is this really one of our backups? Ids end up inside the page, so they have to be plain.
  function validBackup(b) {
    if (!b || typeof b !== 'object' || Array.isArray(b) || !b.settings || !b.weights || !Array.isArray(b.history)) return false;
    const ids = Object.keys(b.weights).concat(Object.keys(b.lifts || {}), (b.tabs || []).map((t) => t.id), ((b.custom || {}).routines || []).flatMap((r) => [r.id, r.tab || 'custom']), Object.keys(b.bw || {}), Object.keys((b.yoga || {}).plan || {}));
    return ids.every((x) => /^[\w-]+$/.test(String(x)));
  }

  // Fill in anything missing from saved data (older versions, old backups).
  function normalize(saved) {
    saved = saved || {};
    const d = defaultState(), st = Object.assign(defaultState(), saved), y = saved.yoga || {}, ss = saved.settings || {};
    st.settings = Object.assign(d.settings, y.set && y.set.start ? { start: y.set.start } : {}, ss);
    const eq = newEquip(st.settings.unit);
    st.settings.eq = Object.assign(eq, ss.eq || {});
    st.custom = Object.assign(d.custom, saved.custom || {});
    st.yoga = { log: y.log || {}, plan: y.plan || {}, set: Object.assign(d.yoga.set, y.set || {}) };
    delete st.yoga.set.start; // moved to settings
    if (!saved.bw) { // older versions only kept bodyweight inside workouts
      st.bw = {};
      st.history.forEach((h) => { if (h.bodyweight) st.bw[localISO(new Date(h.date))] = h.bodyweight; });
    }
    if (!saved.program) st.program = clone(ss.sets === 5 ? TEMPLATES.t5x5 : TEMPLATES.t3x5); // version 1 had one program
    if (st.program.name === '3×5') st.program.name = TEMPLATES.t3x5.name; // its old name
    delete st.settings.sets;
    if (!saved.tabs) (ss.hide || []).forEach((id) => { const t = findTab(st, id); if (t) t.on = false; });
    defaultTabs().forEach((t) => { if (!findTab(st, t.id)) st.tabs.push(t); });
    delete st.settings.hide;
    st.version = 2;
    st.lifts = Object.assign(d.lifts, saved.lifts || {});
    st.weights = Object.assign(d.weights, saved.weights || {});
    st.fails = Object.assign(d.fails, saved.fails || {});
    st.next = dayIndex(st, st.next);
    if (st.current) {
      if (st.current.day === undefined) st.current.day = dayIndex(st, st.current.type);
      st.current.lifts.forEach((l) => { l.name = l.name || liftName(st, l.id); l.reps = l.reps || 5; });
    }
    return st;
  }
  // Version 1 stored 'A' or 'B'.
  function dayIndex(state, n) {
    const i = typeof n === 'number' ? n : Math.max(0, state.program.days.findIndex((x) => x.name === n));
    return i < state.program.days.length ? i : 0;
  }
  const liftName = (state, id) => (state.lifts[id] ? state.lifts[id].name : id);
  const dayLabel = (name) => (name.length <= 2 ? 'Workout ' + name : name);
  const nextDay = (state, ahead) => state.program.days[(state.next + (ahead || 0)) % state.program.days.length];
  const programLifts = (state) => [...new Set(state.program.days.flatMap((x) => x.ex.map((e) => e.id)))];

  // Warmup sets: 40/60/80% of the work weight, rounded to what the bar can hold. Barbell lifts only.
  function warmups(state, id, work) {
    if (!state.lifts[id] || !isBar(state.lifts[id].kind)) return [];
    const out = [], { kind, name } = state.lifts[id], eq = eqFor(state, kind);
    const big = fromFloor(kind, name) ? Object.keys(eq.big || {}).map(Number).filter((p) => eq.big[p] > 0) : [];
    const least = big.length ? eq.bar + 2 * Math.min(...big) : 0; // off the floor, start with full-size plates on
    for (const p of WARMUP_PCTS) {
      const w = Math.max(least, roundFor(state, kind, work * p));
      if (w >= work || (out.length && out[out.length - 1].weight === w)) continue;
      out.push({ pct: p, weight: w });
    }
    return out;
  }

  function newSession(state, dateISO) {
    const d = nextDay(state);
    return {
      date: dateISO, type: d.name, day: state.next, bodyweight: null,
      lifts: d.ex.map((e) => ({
        id: e.id, name: liftName(state, e.id), reps: e.reps, weight: state.weights[e.id],
        sets: Array(e.sets).fill(null), // null = not done, else reps done
        warm: warmups(state, e.id, state.weights[e.id]).map(() => false),
      })),
    };
  }

  const liftSucceeded = (lift) => lift.sets.every((r) => r !== null && r >= (lift.reps || 5));

  // Apply a finished session to state: progression, drops, rotation, history.
  // Returns a new state and a list of changes.
  function finishSession(state, session) {
    const s = clone(state), notes = [], { misses, drop } = s.program;
    for (const lift of session.lifts) {
      const id = lift.id, def = s.lifts[id], done = lift.weight, note = { id, name: lift.name, from: done };
      if (lift.skipped) { notes.push(Object.assign(note, { kind: 'skip', to: s.weights[id] })); continue; }
      if (liftSucceeded(lift)) {
        // Any increase on a kettlebell means the next bell up.
        s.weights[id] = def.inc && bells(s, def.kind).length ? bump(s, def.kind, done, 1) : r2(done + def.inc);
        s.fails[id] = 0;
        notes.push(Object.assign(note, { kind: s.weights[id] > done ? 'up' : 'same', to: s.weights[id] }));
        continue;
      }
      s.weights[id] = done;
      s.fails[id] = (s.fails[id] || 0) + 1;
      if (s.fails[id] >= misses) {
        s.fails[id] = 0;
        if (drop) s.weights[id] = bells(s, def.kind).length ? bump(s, def.kind, done, -1) || done : Math.min(done, roundFor(s, def.kind, done * (1 - drop / 100)));
        notes.push(Object.assign(note, { kind: 'deload', to: s.weights[id] }));
      } else notes.push(Object.assign(note, { kind: 'repeat', to: done, fails: s.fails[id] }));
    }
    s.history.push(session);
    s.next = ((session.day === undefined ? s.next : session.day) + 1) % s.program.days.length;
    s.current = null;
    return { state: s, notes };
  }

  // ---- Changing the program ----
  const same = (x, y) => x.trim().toLowerCase() === y.trim().toLowerCase();
  const findLift = (state, name) => Object.keys(state.lifts).find((id) => same(state.lifts[id].name, name));
  function guessAreas(name) {
    const n = name.toLowerCase(), leg = /leg (press|curl|ext)|calf/.test(n), out = [];
    if (/squat|lunge|step.?up|hip|glute|split/.test(n) || leg) out.push('hips');
    if (/dead|hamstring|rdl|leg curl|swing|good.?morning/.test(n)) out.push('hamstrings', 'back');
    if (!leg && /press|bench|push|dip|raise|fly|shoulder|tricep|curl/.test(n)) out.push('shoulders');
    if (/row|pull|chin|lat |shrug|back/.test(n)) out.push('shoulders', 'back');
    return [...new Set(out)];
  }
  // Timed exercises end in (sec) or (min), and their reps are that many seconds or minutes.
  const unitOf = (name) => ((/\((sec|min)\)\s*$/i.exec(name) || [])[1] || 'reps').toLowerCase();
  const baseName = (name) => String(name).replace(/\s*\((sec|min)\)\s*$/i, '');
  const withUnit = (name, unit) => (unit === 'reps' ? baseName(name).trim() : `${baseName(name).trim().slice(0, 54)} (${unit})`.trim());
  // Minutes of timed cardio in a list of { name, sets: [done] }. Planks and carries don't count.
  function cardioMinutes(ex) {
    return ex.reduce((n, e) => {
      const u = unitOf(e.name || ''), x = findExercise(e.name || '');
      if (e.skipped || u === 'reps' || !(x ? x.group === 'Conditioning' || X.MOVES.cardio.includes(x.name) : u === 'min' || /\b(run|running|jog|walk|bike|biking|cycl\w*|elliptical|treadmill|stairs?|swim\w*|ski|rope|sprints?|rowing|rower|hike)\b/i.test(e.name))) return n;
      return n + e.sets.reduce((a, r) => a + (+r || 0), 0) / (u === 'sec' ? 60 : 1);
    }, 0);
  }
  const findExercise = (name) => X.EXERCISES.find((e) => same(e.name, name));
  // An exercise from the list, with a starting weight. Uses your current weight if you already do it.
  function pick(state, e) {
    const id = findLift(state, e.name), eq = state.settings.eq, bar = isBar(e.kind), kg = state.settings.unit === 'kg';
    const l = id ? state.lifts[id] : null, kind = l ? l.kind : e.kind;
    const weight = l ? state.weights[id] : bar ? floorFor(state, kind) : kind === 'dumbbell' ? eq.db.min : kind === 'kettlebell' ? eq.kb[0] || (kg ? 8 : 18) : 0;
    return { name: e.name, kind, sets: 3, reps: e.secs ? 30 : bar ? 5 : 10, weight, inc: l ? l.inc : bar || kind === 'dumbbell' ? stepFor(state, kind) : 0 };
  }
  // Editable copy: each exercise carries its lift's weight, increase and kind.
  function programDraft(state, program) {
    const p = clone(program);
    p.days.forEach((d) => d.ex.forEach((e) => {
      const l = state.lifts[e.id];
      Object.assign(e, { name: l.name, kind: l.kind, inc: l.inc, weight: state.weights[e.id] });
    }));
    return p;
  }
  // A draft from programs.json, where exercises are [name, sets, reps].
  function programFrom(state, p) {
    return { name: p.name, misses: 3, drop: 10, days: p.days.map((d) => ({ name: d.name, ex: d.ex.map(([name, sets, reps]) => {
      const e = findExercise(name);
      return Object.assign(e ? pick(state, e) : { name, kind: 'other', weight: 0, inc: 0 }, { sets, reps });
    }) })) };
  }
  // True once someone has told the app what they have.
  const gearKnown = (state) => !!state.gearSet || JSON.stringify([state.settings.eq.items, state.settings.eq.other]) !== JSON.stringify([newEquip('lb').items, '']);
  const gearText = (state) => {
    const eq = state.settings.eq, on = eq.items.filter((x) => !eq.items.includes('Machines') || !X.GEAR.Machines.includes(x)).concat(eq.items.includes('Machines') ? 'All machines' : [], eq.other.trim() || []);
    return on.length === 0 ? 'None, bodyweight only' : on.length > 8 ? on.slice(0, 6).join(', ') + ` and ${on.length - 6} more` : on.join(', ');
  };
  // Equipment a program needs that isn't on your list.
  const missingGear = (state, p) => [...new Set(p.days.flatMap((d) => d.ex.map((e) => (Array.isArray(e) ? e[0] : BUILTIN[e.id].name))).flatMap((name) => ((findExercise(name) || { needs: [] }).needs).filter((any) => !any.some((x) => hasGear(state, x))).map((any) => any.join(' or '))))];
  function checkDraft(p) {
    if (!p.name.trim()) return 'Give the program a name.';
    if (!p.days.length) return 'Add at least one day.';
    for (const d of p.days) {
      if (!d.name.trim()) return 'Every day needs a name.';
      if (!d.ex.length) return `Add an exercise to ${dayLabel(d.name)}, or remove that day.`;
      if (d.ex.some((e) => !baseName(e.name).trim())) return `An exercise in ${dayLabel(d.name)} needs a name.`;
      if (new Set(d.ex.map((e) => e.name.trim().toLowerCase())).size < d.ex.length) return `${dayLabel(d.name)} has the same exercise twice.`;
    }
    return '';
  }
  // Saves a draft. A lift is matched by name, so it keeps its weight across programs.
  function setProgram(state, p, now) {
    let n = 0;
    state.program = {
      name: p.name.trim(), misses: p.misses, drop: p.drop,
      days: p.days.map((d) => ({ name: d.name.trim(), ex: d.ex.map((e) => {
        let id = findLift(state, e.name);
        if (!id) { id = 'x' + now.getTime() + '_' + n++; state.lifts[id] = { name: e.name.trim(), start: e.weight, areas: (findExercise(e.name) || { areas: guessAreas(e.name) }).areas.slice() }; }
        Object.assign(state.lifts[id], { kind: e.kind, inc: e.inc });
        const w = Math.max(floorFor(state, e.kind), e.weight);
        if (state.weights[id] !== w) state.fails[id] = 0;
        state.weights[id] = w; state.fails[id] = state.fails[id] || 0;
        return { id, sets: e.sets, reps: e.reps };
      }) })),
    };
    state.next = 0;
    delete state._undo; // it belongs to the old program
  }

  // Switch between lb and kg, converting everything already logged.
  function setUnit(state, unit) {
    const s = state.settings;
    if (s.unit === unit) return;
    const f = unit === 'kg' ? 1 / 2.20462 : 2.20462, r1 = (w) => Math.round(w * f * 10) / 10, small = unit === 'kg' ? 1.25 : 2.5;
    const inc = (w) => (w ? Math.max(small, Math.round(w * f / small) * small) : 0);
    s.unit = unit;
    const kb = [...new Set(s.eq.kb.map((b) => BELLS[unit].reduce((x, y) => (Math.abs(y - b * f) < Math.abs(x - b * f) ? y : x))))].sort((x, y) => x - y);
    s.eq = Object.assign(newEquip(unit), { kb, items: s.eq.items, other: s.eq.other });
    for (const id in state.lifts) {
      const l = state.lifts[id];
      l.inc = inc(l.inc); l.start = roundFor(state, l.kind, l.start * f);
      if (state.weights[id]) state.weights[id] = roundFor(state, l.kind, state.weights[id] * f);
    }
    state.history.forEach((h) => { if (h.bodyweight) h.bodyweight = r1(h.bodyweight); h.lifts.forEach((l) => { l.weight = r1(l.weight); }); });
    for (const d in state.bw) state.bw[d] = r1(state.bw[d]);
    state.custom.routines.forEach((r) => r.ex.forEach((e) => { e.weight = e.weight && e.kind ? roundFor(state, e.kind, e.weight * f) : inc(e.weight); }));
    state.custom.log.forEach((c) => (c.ex || []).forEach((e) => { e.weight = r1(e.weight); }));
    delete state._undo;
  }

  // ---- Workouts from an AI ---- the app writes the request; the answer is pasted back and checked here.
  function aiPrompt(state, o) {
    const s = state.settings, u = s.unit, eq = s.eq, has = (x) => eq.items.includes(x), bars = Object.keys(BARS).filter((k) => has(BARS[k]));
    const gear = eq.items.filter((x) => !['Dumbbells', 'Kettlebells', 'Machines'].concat(Object.values(BARS)).includes(x));
    if (has('Machines')) gear.push('a full set of gym machines and cables');
    if (bars.length) gear.unshift(`${bars.map((k) => `${BARS[k].toLowerCase()} (${eqFor(state, k).bar} ${u})`).join(', ')} with plates: ${plateSizes(eq).map((p) => p + (eq.plates[p] === null ? '' : ` (${pairs(eq, p)} pair${pairs(eq, p) === 1 ? '' : 's'})`)).join(', ')} ${u}`);
    if (has('Dumbbells')) gear.push(`dumbbells from ${eq.db.min} to ${eq.db.max} ${u} in steps of ${eq.db.step}`);
    if (has('Kettlebells')) gear.push(eq.kb.length ? `kettlebells: ${eq.kb.join(', ')} ${u}` : 'kettlebells');
    if (eq.other.trim()) gear.push(eq.other.trim());
    const known = programLifts(state).map((id) => `${liftName(state, id)} ${state.weights[id]} ${u}`).join(', ');
    const ex = `{"name": "Goblet Squat", "sets": 3, "reps": 10, "weight": 25, "type": "dumbbell"${o.program ? ', "add": 5' : ''}}`;
    return [
      o.program ? `Design a ${{ cardio: 'cardio', both: 'combined strength and cardio' }[o.focus] || 'strength'} program I can repeat. I train ${s.days.length} days a week, rotating through the program's days in order.` : `Design one ${{ cardio: 'cardio', both: 'combined strength and cardio' }[o.focus] || 'strength'} workout for me.`,
      `Goal: ${o.goal.trim() || 'general strength and fitness'}.`,
      `Time: about ${o.minutes} minutes${o.program ? ' per workout' : ''}, rest between sets included.`,
      `Equipment: ${gear.join('; ') || 'none, bodyweight only'}. Use only this.`,
      `My current working weights: ${known}.`,
      o.avoid.trim() ? `Avoid or work around: ${o.avoid.trim()}.` : '',
      o.focus === 'cardio' || o.focus === 'both' ? 'Cardio can use the equipment above, or walking, running and bodyweight moves. For anything timed, end the name with (sec) or (min) and put the time in "reps", like {"name": "Easy Run (min)", "sets": 1, "reps": 20, "weight": 0, "type": "other"} or intervals like {"name": "Fast Bike (sec)", "sets": 8, "reps": 30, "weight": 0, "type": "other"}.' : '',
      'If something important is unclear, make a sensible, conservative choice instead of asking.',
      '',
      `Reply with a sentence or two on why, then one JSON code block in exactly this shape. Weights are numbers in ${u}, 0 for bodyweight. Dumbbell and kettlebell weight is for each one. "type" is ${Object.keys(KINDS).map((k) => `"${k}"`).join(', ')} (ez, trap and ssb are the EZ curl, trap and safety squat bars; their weights include the bar). "reps" is one number, not a range.${o.program ? ' "add" is how much weight to add after a successful workout, 0 for none.' : ''}`,
      o.program ? `{"name": "Program name", "days": [{"name": "A", "exercises": [${ex}]}]}` : `{"name": "Workout name", "exercises": [${ex}]}`,
    ].filter((x, i, all) => x || all[i - 1]).join('\n');
  }
  // Finds { exercises } or { days } anywhere in the text, or a bare list of exercises.
  function findPlan(t) {
    for (let i = t.indexOf('{'), tries = 0; i >= 0 && tries < 200; i = t.indexOf('{', i + 1), tries++) {
      let depth = 0, str = false; // find the matching }
      for (let k = i; k < t.length; k++) {
        const c = t[k];
        if (str) { if (c === '\\') k++; else if (c === '"') str = false; continue; }
        if (c === '"') str = true; else if (c === '{') depth++; else if (c === '}' && --depth === 0) {
          try { const x = JSON.parse(t.slice(i, k + 1)); if (x.days || x.exercises) return x; } catch (e) {}
          break;
        }
      }
    }
    try {
      const x = JSON.parse(t.slice(t.indexOf('['), t.lastIndexOf(']') + 1));
      if (Array.isArray(x) && x[0] && x[0].exercises) return { days: x };
      if (Array.isArray(x) && x[0] && x[0].name && (x[0].sets || x[0].reps)) return { exercises: x };
    } catch (e) {}
    return null;
  }
  // A plain list or table, like "Goblet Squat: 3x10 @ 25 lb".
  function readPlain(text) {
    const days = [{ name: '', exercises: [] }];
    let title = '';
    text.split('\n').slice(0, 400).forEach((raw) => {
      let line = raw.replace(/[*_`#>]/g, ' ').trim();
      if (line[0] === '|') {
        const c = line.split('|').map((x) => x.trim()).filter(Boolean);
        line = /^\d+$/.test(c[1] || '') ? `${c[0]}: ${c[1]}x${c[2] || ''} ${c.slice(3).join(' ')}` : c.join(' ');
      }
      line = line.replace(/^(?:[-•–+]|\d{1,2}[.)])\s+/, '').trim();
      if (!line || line.length > 160) return;
      const m = line.match(/^(.*?)[\s:(,–—-]*\b(\d{1,2})\s*(?:[x×]|sets?\s*(?:of|[x×])?)\s*(\d{1,3})(?:\s*[-–]\s*\d+)?\s*(sec|s\b|min)?(.*)$/i);
      if (!m) {
        const head = line.replace(/:$/, '');
        if (/^(day|workout|session)\s+\w{1,3}\b|^(push|pull|legs?|upper|lower|full body|mon|tues?|wed|wednes|thurs?|fri|sat|satur|sun)(day)?\b/i.test(head) && head.length <= 30) days.push({ name: head, exercises: [] });
        else if (!title && raw.trim()[0] === '#' && head.length <= 40) title = head;
        return;
      }
      const w = m[5].match(/(\d+(?:\.\d+)?)\s*(?:lbs?|kgs?|pounds|kilos|#)/i);
      const name = (m[1].trim() || m[5].replace(/[@(].*$/, '').replace(/^[\s:–—-]+/, '')).trim();
      if (!/[a-z]{3}/i.test(name) || name.split(/\s+/).length > 8) return;
      days[days.length - 1].exercises.push({ name, sets: m[2], reps: m[3] + (m[4] || ''), weight: w ? w[1] : 0 });
    });
    const full = days.filter((d) => d.exercises.length);
    return !full.length ? null : full.length > 1 ? { name: title, days: full } : { name: title || full[0].name, exercises: full[0].exercises };
  }
  // Reads the pasted answer. Returns { routine } or { program } as a draft to review, or { error }.
  function readAI(state, text) {
    const t = String(text).slice(0, 60000).replace(/[\u201c\u201d]/g, '"').replace(/[\u00a0\u202f]/g, ' ').replace(/[\u200b\ufeff]/g, '');
    if (!t.trim()) return { error: 'Paste the answer first.' };
    if (/Reply with a sentence or two on why, then one JSON/.test(t)) return { error: "That's your request, not the answer. Send it to the AI, then copy what it writes back." };
    // Second try forgives comments and stray commas.
    const j = findPlan(t) || findPlan(t.replace(/(^|[\s,\]}])\/\/[^\n]*/g, '$1').replace(/,(\s*[}\]])/g, '$1')) || (/"(exercises|days|sets)"\s*:/.test(t) ? null : readPlain(t));
    if (!j) return { error: /"(exercises|days)"\s*:/.test(t) ? 'That answer looks cut off. Copy it again, all the way to the end.' : "I couldn't find a workout in that. Copy the AI's whole answer and paste it again." };
    const n = (v, lo, hi, d) => { const x = parseFloat(v); return isFinite(x) ? Math.min(hi, Math.max(lo, x)) : d; };
    const str = (v, d) => (typeof v === 'string' && v.trim() ? v.trim().slice(0, 60) : d);
    // The type it gave, or the usual one for that exercise.
    const kindOf = (e) => {
      const k = String(e.type || '').toLowerCase().trim(), x = findExercise(str(e.name, ''));
      return Object.keys(KINDS).includes(k) ? k : x ? x.kind : /^dumbbell/.test(k) ? 'dumbbell' : /^kettlebell/.test(k) ? 'kettlebell' : 'other';
    };
    const timed = (e) => { const name = str(e.name, ''), m = String(e.reps || '').match(/\d\s*(s|min)/i); return m && !/\((sec|min)\)/i.test(name) ? `${name} (${m[1].toLowerCase() === 's' ? 'sec' : 'min'})` : name; };
    const read = (list) => (Array.isArray(list) ? list : []).slice(0, 20).filter((e) => e && str(e.name, '')).map((e) => ({
      name: timed(e), sets: Math.round(n(e.sets, 1, 20, 3)), reps: Math.round(n(e.reps, 1, 999, 10)), weight: n(e.weight, 0, 2000, 0),
      kind: kindOf(e), inc: n(e.add, 0, 100, findExercise(timed(e)) ? pick(state, findExercise(timed(e))).inc : 0),
    }));
    if (j.days) {
      const days = (Array.isArray(j.days) ? j.days : []).slice(0, 7).map((d, i) => ({ name: str(d && d.name, 'Day ' + (i + 1)), ex: read(d && d.exercises) })).filter((d) => d.ex.length);
      return days.length ? { program: { name: str(j.name, 'AI program'), days, misses: 3, drop: 10 } } : { error: 'That program has no exercises in it.' };
    }
    const ex = read(j.exercises).map((e) => ({ name: e.name, sets: e.sets, reps: e.reps, weight: e.weight, kind: e.kind }));
    return ex.length ? { routine: { name: str(j.name, 'AI workout'), ex } } : { error: 'That workout has no exercises in it.' };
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
  const REST = { ctx: 'rest', wants: ['full', 'energy'], key: [] };
  const CUSTOM = { ctx: 'custom', wants: ['hips', 'shoulders', 'back', 'hamstrings'], key: [] };
  const byOf = (v) => v.by || 'Yoga With Adriene';
  const BAD = ['Too hard', 'Sore', "Didn't like it"];

  // ---- Tabs ---- kind: program, workouts, cardio, yoga, history or progress. People can add workouts and cardio tabs.
  const T = (id, name, icon, kind) => ({ id, name, icon, kind, on: true });
  const defaultTabs = () => [T('today', 'Lifting', '🏋️', 'program'), T('custom', 'Custom', '💪', 'workouts'), T('cardio', 'Cardio', '🏃', 'cardio'),
    T('yoga', 'Yoga', '🧘', 'yoga'), T('history', 'History', '📅', 'history'), T('progress', 'Progress', '📈', 'progress')];
  const findTab = (state, id) => state.tabs.find((t) => t.id === id);
  // A tab with a workout in progress stays until it is finished.
  function tabOn(state, id) {
    const t = findTab(state, id), c = state.custom.current;
    return id === 'settings' || (!!t && (t.on || (id === 'today' && !!state.current) || (!!c && (c.tab || 'custom') === id)));
  }
  function addTab(state, kind, id) {
    const t = kind === 'cardio' ? T(id, 'New cardio', '🚴', kind) : T(id, 'New workouts', '⭐', kind), i = state.tabs.findIndex((x) => x.kind === 'history');
    state.tabs.splice(i < 0 ? state.tabs.length : i, 0, t);
  }
  // Routines from a deleted tab move to the built-in one. History is kept.
  function removeTab(state, id) {
    state.tabs = state.tabs.filter((t) => t.id !== id);
    state.custom.routines.forEach((x) => { if (x.tab === id) { x.tab = 'custom'; findTab(state, 'custom').on = true; } });
  }

  // Cardio minutes for each of the last n weeks, oldest first. Without a tab id, all cardio.
  function cardioWeeks(state, tab, now, n) {
    const wk = weekOf(localISO(now)), out = Array(n).fill(0);
    const add = (date, min) => { const g = Math.round((fromISO(wk) - fromISO(weekOf(localISO(new Date(date))))) / 6048e5); if (min && g >= 0 && g < n) out[n - 1 - g] += min; };
    const main = (state.tabs.find((t) => t.kind === 'cardio') || {}).id; // timed cardio inside workouts counts on the first cardio tab
    state.custom.log.forEach((c) => {
      if (c.kind === 'activity') { if (!tab || (c.tab || 'cardio') === tab) add(c.date, c.min); }
      else if (!tab || tab === main) add(c.date, cardioMinutes(c.ex || []));
    });
    if (!tab || tab === main) state.history.forEach((h) => add(h.date, cardioMinutes(h.lifts.map((l) => ({ name: l.name || (state.lifts[l.id] || {}).name, sets: l.sets || [], skipped: l.skipped })))));
    return out.map(Math.round);
  }

  // What a lifting day asks of the yoga: areas worked, and the ones special to that day.
  function liftNeeds(state, name, ids) {
    const areas = (list) => [...new Set(list.flatMap((id) => (state.lifts[id] && state.lifts[id].areas) || []))];
    const wants = areas(ids), days = state.program.days.map((d) => areas(d.ex.map((e) => e.id)));
    return { ctx: 'd:' + name, wants: wants.length ? wants : CUSTOM.wants, key: wants.filter((x) => !days.every((d) => d.includes(x))) };
  }
  // date -> needs, for lifting and custom workout days from today on.
  function liftTypes(state, now) {
    const out = {}, c = state.custom;
    c.log.concat(c.current || []).forEach((w) => { if (w.kind !== 'activity') out[localISO(new Date(w.date))] = CUSTOM; });
    state.history.forEach((h) => { out[localISO(new Date(h.date))] = liftNeeds(state, h.type, h.lifts.map((l) => l.id)); });
    // With the Workout tab off there are no planned lifting days.
    if (tabOn(state, 'today')) upcoming(state.settings.days, state.history, now, 30, state.settings.start).forEach((d, i) => {
      const p = nextDay(state, i); out[localISO(d)] = liftNeeds(state, p.name, p.ex.map((e) => e.id));
    });
    return out;
  }

  // Latest rating for each video id.
  function yogaRatings(y) {
    const r = {};
    Object.keys(y.log).sort().forEach((d) => { if (y.plan[d] && y.log[d].feel) r[y.plan[d].id] = y.log[d].feel; });
    return r;
  }

  function pickYoga(lib, y, date, need, avoid) {
    const s = y.set, lifting = need.ctx !== 'rest', target = lifting ? s.liftMin : s.restMin;
    const cap = lifting ? Math.max(1, s.level - 1) : s.level; // easier on lifting days
    const rated = yogaRatings(y), yday = y.plan[addDays(date, -1)];
    let best = null, top = -Infinity;
    lib.videos.forEach((v) => {
      if (v.id === avoid || v.min > target + SLACK || v.level > cap) return;
      if (v.type !== 'flow' && !s.types.includes(v.type)) return;
      if (BAD.includes(rated[v.id]) || s.off.includes(byOf(v))) return;
      let n = v.focus.some((f) => need.wants.includes(f)) ? 4 : 0;
      if (v.focus.some((f) => need.key.includes(f))) n += 2;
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
  const entry = (v, need, sig) => ({ id: v.id, title: v.title, by: byOf(v), min: v.min, ctx: need.ctx, wants: need.wants, key: need.key, sig });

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
      const need = lifts[d] || REST;
      const sig = [need.ctx, need.wants.join('+'), need.key.join('+'), need === REST ? s.restMin : s.liftMin, s.level, s.types.slice().sort().join('+')].concat(s.off.length ? 'off:' + s.off.slice().sort().join('+') : []).join('|');
      if (e && e.sig === sig && !BAD.includes(rated[e.id])) continue;
      const v = pickYoga(lib, y, d, need);
      if (v) y.plan[d] = entry(v, need, sig); else delete y.plan[d];
    }
    return JSON.stringify(y.plan) !== before;
  }
  function swapYoga(state, lib, date) {
    const y = state.yoga, e = y.plan[date], v = pickYoga(lib, y, date, e, e.id);
    if (v) y.plan[date] = entry(v, e, e.sig);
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
      state.weights[id] = Math.min(state.weights[id], roundFor(state, state.lifts[id].kind, state.weights[id] * (1 - pct / 100)));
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
  const customSet = (e) => ({ name: e.name, kind: e.kind || 'other', reps: e.reps, weight: e.weight, sets: Array(e.sets).fill(null) });
  // ---- Build me a workout ---- picks from MOVES using what's there.
  // The state as it would be somewhere else: that place's equipment, standard bars and plates.
  const at = (state, items, home) => Object.assign({}, state, { settings: Object.assign({}, state.settings, { eq: Object.assign(home ? clone(state.settings.eq) : Object.assign(newEquip(state.settings.unit), { big: {} }), { items }) }) });
  const QUICK = { 15: [4, 2], 30: [5, 3], 45: [7, 3], 60: [8, 4] }; // minutes -> exercises, sets
  const QUICK_CORE = { 15: [4, 3], 30: [6, 4], 45: [8, 4], 60: [8, 5] };
  const QUICK_CARDIO = { 15: [5, 3], 30: [6, 4], 45: [8, 5], 60: [8, 7] };
  const quickRest = (focus) => (focus === 'Cardio' ? 20 : focus === 'Core' ? 45 : 75);
  // Minutes for a list, to the nearest 5.
  const quickMinutes = (ex, rest) => Math.max(5, Math.round(ex.reduce((n, e) => n + e.sets * ((/\(sec\)/.test(e.name) ? e.reps : 40) + rest), 0) / 300) * 5);
  // Exercises where no weight means it hasn't been set yet.
  const LOADED = X.GEAR.Machines.concat('Smith machine', 'Landmine', 'Medicine ball', 'Slam ball', 'Sandbag', 'Loose plates');
  const needsWeight = (name, kind) => { const e = findExercise(name); if (kind === 'dumbbell' || kind === 'kettlebell') return true; return !!e && e.kind === 'other' && !e.secs && e.needs.some((any) => any.some((x) => LOADED.includes(x))); };
  // The last weight used for this in a custom workout.
  function lastWeight(state, name) {
    for (let i = state.custom.log.length - 1; i >= 0; i--) { const e = (state.custom.log[i].ex || []).find((x) => same(x.name, name) && x.weight); if (e) return e.weight; }
    return 0;
  }
  function quickPick(state, here, move, used, focus, sets, rand) {
    let c = X.MOVES[move].filter((n) => !used.includes(n)).map(findExercise).filter((e) => canDo(here, e));
    const loaded = c.filter((e) => e.needs.some((any) => !any.some((x) => x === 'Bench' || x === 'Plyo box')));
    if (!['core', 'twist', 'spine', 'cardio'].includes(move) && loaded.length) c = loaded; // use real weight if there is any
    if (!c.length) return null;
    const e = c[Math.floor(rand() * c.length)], p = pick(here, e), id = findLift(here, e.name), last = lastWeight(here, e.name);
    const reps = e.secs ? (focus === 'Cardio' ? 40 : 30) : /^(Pull|Chin|Negative Pull)-?/.test(e.name) ? 5 : isBar(p.kind) ? 8 : ['chest', 'delts', 'biceps', 'triceps', 'legs', 'glutes', 'calves', 'cardio'].includes(move) ? 12 : 10;
    // Program weights are for sets of 5, so go lighter for more reps.
    const known = id && (programLifts(state).includes(id) || state.history.some((h) => h.lifts.some((l) => l.id === id)));
    const weight = last ? roundFor(here, p.kind, last) : !known ? floorFor(here, p.kind) : isBar(p.kind) && reps > 5 ? roundFor(here, p.kind, p.weight * 0.85) : p.weight;
    return { name: e.name, kind: p.kind, sets, reps, weight, move };
  }
  // Small repeatable random numbers, so the same seed gives the same workout.
  const random = (seed) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  function buildQuick(state, o) {
    const here = at(state, o.items, o.place === 'Home'), rand = random(o.seed), plan = X.FOCUS[o.focus], ex = [];
    const [n, sets] = (o.focus === 'Cardio' ? QUICK_CARDIO : o.focus === 'Core' ? QUICK_CORE : QUICK)[o.min];
    for (let i = 0; ex.length < n && i < plan.length * 2; i++) {
      const e = quickPick(state, here, plan[i % plan.length], ex.map((x) => x.name), o.focus, sets, rand);
      if (e) ex.push(e);
    }
    return ex;
  }
  function swapQuick(state, o, ex, i, seed) {
    return quickPick(state, at(state, o.items, o.place === 'Home'), ex[i].move, ex.map((x) => x.name), o.focus, ex[i].sets, random(seed));
  }

  function startCustom(state, routine, dateISO, tab) {
    state.custom.current = { kind: 'workout', tab, date: dateISO, name: routine ? routine.name : 'Custom workout', routine: (routine && routine.id) || null, ex: routine ? routine.ex.map(customSet) : [] };
    if (routine && routine.rest) state.custom.current.rest = routine.rest;
    if (routine && routine.away) state.custom.current.away = true;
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

  const api = {
    BUILTIN, TEMPLATES, ITEMS, EQUIP, KINDS, BARS, BELLS, isBar, eqFor, fromFloor, fullSize, loadBar, hasGear, canDo, bump, pick, findExercise, clone, plates, closest, plateSizes, barStep, stepFor, floorFor, roundFor, defaultState, newUser, validBackup, normalize, liftName, dayLabel, nextDay, programLifts,
    warmups, newSession, liftSucceeded, finishSession, programDraft, programFrom, missingGear, gearKnown, gearText, byOf, checkDraft, setProgram, setUnit, unitOf, baseName, withUnit, cardioMinutes, aiPrompt, readAI, readPlain,
    DAY_NAMES, PRESETS, upcoming, sameDay, localISO, addDays, dayGap, findTab, tabOn, addTab, removeTab, cardioWeeks, fillYoga, swapYoga, spreadDays, yogaWeeks,
    breakDays, endBreak, backupDue, reminder, startCustom, at, quickRest, quickMinutes, needsWeight, lastWeight, buildQuick, swapQuick, finishCustom, customSet, bwAverage,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.SL = api;
})(this);
