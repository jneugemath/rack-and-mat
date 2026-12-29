// Validates yoga.json. Usage: node check-yoga.js [file]
const lib = JSON.parse(require('fs').readFileSync(process.argv[2] || __dirname + '/yoga.json', 'utf8'));
const FOCUS = ['full', 'energy', 'hips', 'hamstrings', 'back', 'shoulders', 'feet', 'core', 'calm'];
const TYPES = ['flow', 'pose', 'meditation', 'bedtime'];
const errs = [], seen = new Set(), by = {};
lib.videos.forEach((v, i) => {
  const e = (m) => errs.push(`#${i + 1} ${v.title || v.id}: ${m}`);
  if (!/^[\w-]{11}$/.test(v.id)) e('id must be the 11-character YouTube id');
  if (seen.has(v.id)) e('listed twice');
  seen.add(v.id);
  if (typeof v.title !== 'string' || !v.title) e('missing title');
  if (v.by !== undefined && (typeof v.by !== 'string' || !v.by.trim() || v.by.length > 60)) e('by must be the channel name');
  if (v.by) { const k = v.by.toLowerCase(); if ((by[k] = by[k] || v.by) !== v.by) e(`by is spelled "${by[k]}" on other videos`); }
  if (!Number.isInteger(v.min) || v.min < 1 || v.min > 60) e('min must be a whole number, 1 to 60');
  if (!Array.isArray(v.focus) || !v.focus.length || v.focus.some((f) => !FOCUS.includes(f))) e('focus must use: ' + FOCUS.join(', '));
  if (!TYPES.includes(v.type)) e('type must be one of: ' + TYPES.join(', '));
  if (![1, 2, 3].includes(v.level)) e('level must be 1, 2 or 3');
  if (!/^\d{4}-\d\d-\d\d$/.test(v.added)) e('added must be YYYY-MM-DD');
});
if (errs.length) { console.error(errs.join('\n')); process.exit(1); }
console.log(`yoga.json OK, ${lib.videos.length} videos`);
