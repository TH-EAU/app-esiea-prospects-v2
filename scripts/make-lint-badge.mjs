import fs from 'fs'
import { makeBadge } from 'badge-maker'
const env = Object.fromEntries((fs.existsSync('./ci/variables.env') ? fs.readFileSync('./ci/variables.env','utf8') : '')
  .split('\n').filter(Boolean).map(l=>l.split('=')))
const total = Number(env.LINT_TOTAL||0)
const color = total===0 ? 'brightgreen' : total<5 ? 'yellowgreen' : total<20 ? 'orange' : 'red'
const svg = makeBadge({ label:'eslint', message:`${total} issues`, color })
fs.writeFileSync('./ci/lint-badge.svg', svg)
