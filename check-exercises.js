// Checks exercises.js. Run: node check-exercises.js
const { GEAR, EXERCISES, GROUPS } = require('./exercises.js'), { BUILTIN, KINDS } = require('./logic.js');
const gear = Object.values(GEAR).flat(), seen = new Set(), errs = [];
if (new Set(gear).size < gear.length) errs.push('Repeated equipment');
EXERCISES.forEach((e) => {
  const n = e.name.toLowerCase();
  if (seen.has(n)) errs.push('Repeated: ' + e.name); seen.add(n);
  if (!e.name.trim() || e.name.length > 60 || e.name !== e.name.trim()) errs.push('Bad name: ' + e.name);
  if (!KINDS[e.kind]) errs.push(`Unknown type ${e.kind}: ${e.name}`);
  e.needs.flat().forEach((g) => { if (!gear.includes(g)) errs.push(`Unknown equipment ${g}: ${e.name}`); });
});
gear.forEach((g) => { if (g !== 'Machines' && !EXERCISES.some((e) => e.needs.flat().includes(g))) errs.push('No exercise uses ' + g); });
Object.values(BUILTIN).forEach((l) => { const e = EXERCISES.find((x) => x.name === l.name); if (!e || e.kind !== l.kind) errs.push('Built-in lift missing or different: ' + l.name); });
if (errs.length) { console.log(errs.join('\n')); process.exit(1); }
const by = (k) => EXERCISES.filter((e) => e.kind === k).length;
console.log(`OK: ${EXERCISES.length} exercises in ${GROUPS.length} groups, ${gear.length} kinds of equipment. ` + Object.keys(KINDS).map((k) => `${k} ${by(k)}`).join(', '));
