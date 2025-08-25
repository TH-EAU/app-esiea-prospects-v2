import fs from 'fs'
const data = JSON.parse(fs.readFileSync('eslint-report.json','utf8'))
let errors = 0, warnings = 0
for (const f of data) { errors += f.errorCount||0; warnings += f.warningCount||0 }
const total = errors + warnings
fs.writeFileSync('variables.env', `LINT_ERRORS=${errors}\nLINT_WARNINGS=${warnings}\nLINT_TOTAL=${total}\n`)
