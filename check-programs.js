// Validates programs.json. Usage: node check-programs.js [file]
const list = JSON.parse(require('fs').readFileSync(process.argv[2] || __dirname + '/programs.json', 'utf8')).programs;
const SL = require('./logic.js'), errs = [], ids = new Set(), names = new Set(Object.values(SL.TEMPLATES).map((t) => t.name.toLowerCase()));
const int = (n, lo, hi) => Number.isInteger(n) && n >= lo && n <= hi;
list.forEach((p, i) => {
  const e = (m) => errs.push(`#${i + 1} ${p.name || p.id}: ${m}`), text = (v, max) => typeof v === 'string' && v.trim() && v.length <= max;
  if (!/^[a-z0-9-]{3,40}$/.test(p.id)) e('id must be lowercase letters, numbers and dashes');
  if (ids.has(p.id)) e('id used twice'); ids.add(p.id);
  if (!text(p.name, 40)) return e('name is missing or over 40 characters');
  if (names.has(p.name.toLowerCase())) e('already in the app'); names.add(p.name.toLowerCase());
  if (!text(p.by, 60)) e('by (who made it) is missing or over 60 characters');
  if (!text(p.about, 160)) e('about is missing or over 160 characters');
  if (!(p.by === 'Rack & Mat' && p.source === undefined) && !/^https:\/\/[^\s"'<>]+$/.test(p.source)) e('source must be an https link');
  if (!/^\d{4}-\d\d-\d\d$/.test(p.added)) e('added must be YYYY-MM-DD');
  if (!Array.isArray(p.days) || !p.days.length || p.days.length > 7) return e('needs 1 to 7 days');
  p.days.forEach((d) => {
    if (!text(d.name, 30)) e('a day needs a name of 30 characters or less');
    if (!Array.isArray(d.ex) || !d.ex.length || d.ex.length > 12) return e(`${d.name}: needs 1 to 12 exercises`);
    d.ex.forEach(([n, sets, reps]) => {
      if (!SL.findExercise(String(n))) e(`${d.name}: "${n}" is not in exercises.js`);
      if (!int(sets, 1, 20) || !int(reps, 1, 999)) e(`${d.name}: bad sets or reps for ${n}`);
    });
  });
  if (!errs.length) { const m = SL.checkDraft(SL.programFrom(SL.defaultState(), p)); if (m) e(m); }
});
if (errs.length) { console.error(errs.join('\n')); process.exit(1); }
console.log(`programs.json OK, ${list.length} program${list.length === 1 ? '' : 's'}`);
