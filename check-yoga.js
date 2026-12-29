// Validates yoga.json. Usage: node check-yoga.js [file]
const plan = JSON.parse(require('fs').readFileSync(process.argv[2] || __dirname + '/yoga.json', 'utf8'));
const errs = [], seen = new Set();
const add = (iso, n) => { const d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
if (!Array.isArray(plan.weeks)) errs.push('weeks must be a list');
else plan.weeks.forEach((w) => {
  if (!/^\d{4}-\d\d-\d\d$/.test(w.start) || new Date(w.start + 'T12:00:00Z').getUTCDay() !== 0) return errs.push(`${w.start}: start must be a Sunday, YYYY-MM-DD`);
  if (seen.has(w.start)) errs.push(`${w.start}: week appears twice`);
  seen.add(w.start);
  if (!Array.isArray(w.days) || w.days.length !== 7) return errs.push(`${w.start}: needs 7 days`);
  w.days.forEach((d, i) => {
    if (d.date !== add(w.start, i)) errs.push(`${w.start}: day ${i + 1} should be ${add(w.start, i)}`);
    if (typeof d.title !== 'string' || !d.title) errs.push(`${d.date}: missing title`);
    if (!Number.isInteger(d.min) || d.min < 1 || d.min > 25) errs.push(`${d.date}: min must be a whole number, 1 to 25`);
    if (!/^[\w-]{11}$/.test(d.video)) errs.push(`${d.date}: video must be the 11-character YouTube id`);
  });
});
if (errs.length) { console.error(errs.join('\n')); process.exit(1); }
console.log(`yoga.json OK, ${plan.weeks.length} week(s)`);
