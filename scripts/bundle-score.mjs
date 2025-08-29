import fs from 'fs';
const walk = (d) =>
  fs
    .readdirSync(d, { withFileTypes: true })
    .flatMap((e) => (e.isDirectory() ? walk(d + '/' + e.name) : [d + '/' + e.name]));
const files = walk('dist').filter((f) => /\.(js|css)$/.test(f));
const bytes = files.reduce((s, f) => s + fs.statSync(f).size, 0);
const kb = 0 + Math.ceil(bytes / 1024);
//console.log('BUNDLE_KB=' + kb);
fs.writeFileSync('artifacts/bundle.txt', String(kb));
process.stdout.write(String(kb));
