import fs from 'fs';
const path = './artifacts/eslint-report.json';
if (!fs.existsSync(path)) fs.writeFileSync(path, '[]', 'utf8'); // ← évite ENOENT
const data = JSON.parse(fs.readFileSync(path, 'utf8'));
let errors = 0,
  warnings = 0;
for (const f of data) {
  errors += f.errorCount || 0;
  warnings += f.warningCount || 0;
}
const total = errors + warnings;
fs.writeFileSync(
  './artifacts/variables.env',
  `LINT_ERRORS=${errors}\nLINT_WARNINGS=${warnings}\nLINT_TOTAL=${total}\n`,
);
process.stdout.write(total.toString());