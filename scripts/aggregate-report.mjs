import fs from 'fs'
const safeRead = p => { try { return fs.readFileSync(p, 'utf8') } catch { return '' } }

const lint = Number(safeRead('artifacts/lint.total') || 0)
const typecheck = Number(safeRead('artifacts/typecheck.exit') || 1)
const bundle = Number(safeRead('artifacts/bundle.txt') || 0)
const a11y = Number(safeRead('artifacts/a11y_issues.txt') || 0)
const offline = Number(safeRead('artifacts/offline.exit') || 1)
const osvTxt = safeRead('artifacts/osv.txt').split(',')
const osvTotal = Number(osvTxt[0] || 0)
const leaks = (() => {
  const raw = safeRead('artifacts/gitleaks.json'); if (!raw) return 0
  const j = JSON.parse(raw); return Array.isArray(j) ? j.length : (j.findings||[]).length || 0
})()

const md = `# CI Report

| Metric | Value | Badge |
|---|---:|:--|
| Lint issues | ${lint} | ![lint](artifacts/badges/eslint.svg) |
| Typecheck | ${typecheck === 0 ? 'ok' : 'errors'} | ![typecheck](artifacts/badges/typecheck.svg) |
| Bundle (kB js+css) | ${bundle} | ![bundle](artifacts/badges/bundler.svg) |
| A11y issues | ${a11y} | ![a11y](artifacts/badges/a11y.svg) |
| E2E offline | ${offline === 0 ? 'pass' : 'fail'} | ![offline](artifacts/badges/e2e.svg) |
| OSV vulns | ${osvTotal} | ![osv](artifacts/badges/osv.svg) |
| Secrets (gitleaks) | ${leaks} | ![secrets](artifacts/badges/gitleaks.svg) |

*Artifacts utiles:* \`coverage/\`, \`playwright-report/\`, \`artifacts/pa11y.json\`, \`artifacts/osv.json\`.
`
fs.mkdirSync('ci', { recursive: true })
fs.writeFileSync('artifacts/report.md', md)
//fs.writeFileSync('artifacts/report.html', `<html><body><pre>${md.replace(/&/g,'&amp;').replace(/</g,'&lt;')}</pre></body></html>`)
console.log('Report generated: artifacts/report.md')
