import fs from 'fs';
const path = './artifacts/osv.json';
if (!fs.existsSync(path)) fs.writeFileSync(path, '[]', 'utf8');
const fileContent = fs.readFileSync(path, 'utf8');
let total = 0,
  high = 0,
  critical = 0;

if (!fileContent) {
} else {
  const j = JSON.parse(fileContent);
  (j.results || []).forEach((r) =>
    (r.packages || []).forEach((p) =>
      (p.vulnerabilities || []).forEach((v) => {
        total++;
        const s = (v.severity || []).map((x) => x.type + ':' + x.score).join(',');
        if (JSON.stringify(v).match(/CRITICAL/i)) critical++;
        else if (JSON.stringify(v).match(/HIGH/i)) high++;
      }),
    ),
  );
}
//console.log(`OSV_TOTAL=${total}`);
fs.writeFileSync('artifacts/osv.txt', `OSV_TOTAL=${total}\nOSV_HIGH=${high}\nOSV_CRITICAL=${critical}`);
process.stdout.write(total.toString());
