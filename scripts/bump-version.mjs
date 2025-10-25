import fs from 'fs';
const path = 'artifacts/mr.json';
let [, , lastArgv = null,manualArgv=false] = process.argv;
if (!fs.existsSync(path)) fs.writeFileSync(path, '[]', 'utf8');

const mr = JSON.parse(fs.readFileSync(path, 'utf8'))[0] || {};
const labelArr = mr.labels ?? [];
const labels = labelArr ? labelArr.map((l) => l.toLowerCase()) : '';

//search via labels
let bump = 'patch';
if (labels.includes('release:major')) bump = 'major';
else if (labels.includes('release:minor')) bump = 'minor';
else if (labels.includes('release:patch') || labels.includes('release:hotfix')) bump = 'patch';

// backup via commits message
const msg = process.env.CI_COMMIT_MESSAGE?.toLowerCase() || '';
if (/#[m]ajor/.test(msg)) bump = 'major';
else if (/#[m]inor/.test(msg)) bump = 'minor';
else if (/#[p]atch|#[h]otfix/.test(msg)) bump = 'patch';

const last = (lastArgv || process.env.last || 'v0.0.0').replace(/^v/, '');
const manual = manualArgv=="true"?"-manual":"";

let [M, m, p] = last.split('.').map((n) => parseInt(n || '0', 10));
if (bump === 'major') {
  M++;
  m = 0;
  p = 0;
} else if (bump === 'minor') {
  m++;
  p = 0;
} else {
  p++;
}
const v = `${M}.${m}.${p}${manual}`;
fs.mkdirSync('artifacts', { recursive: true });
fs.writeFileSync('artifacts/version.env', `VERSION=${v}\nTAG=v${v}\n`);
//TODO : bump node package file with https://docs.npmjs.com/cli/v8/commands/npm-version
console.log('Bump:', bump, 'from', last, 'to:', v);
