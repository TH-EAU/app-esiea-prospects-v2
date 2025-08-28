import fs from 'fs';
const j = JSON.parse(fs.readFileSync('./artifacts/gitleaks.json', 'utf8'));
const leaks = Array.isArray(j) ? j : j.findings || [];
const leakCount = leaks.length || 0;
process.stdout.write(leakCount.toString());
