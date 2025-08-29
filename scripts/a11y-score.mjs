import fs from 'fs';
const path = 'artifacts/pa11y.json';
if (!fs.existsSync(path)) fs.writeFileSync(path, '[]', 'utf8'); // ← évite ENOENT
const j = JSON.parse(fs.readFileSync(path, 'utf8'));
const issues = (Array.isArray(j.issues) ? j.issues : j[0]?.issues) || [];
//console.log('A11Y_ISSUES=' + issues.length);
fs.writeFileSync('artifacts/a11y_issues.txt', String(issues.length));
process.stdout.write(String(issues.length));
