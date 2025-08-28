import fs from 'fs';
import { makeBadge } from 'badge-maker';

// usage: node scripts/make-badge.mjs <name> <value> "<message>"  "<color>"
let [, , name, value, message, color = 'lightgrey'] = process.argv;

const colorMap = JSON.parse(fs.readFileSync('./scripts/badges-map.json', 'utf-8'))[name];
//console.log(colorMap);
if (colorMap) {
  name = colorMap.name ?? name;
  message = (colorMap.message ?? message ?? value ??'n/a')+(colorMap.unit?' ':'')+(colorMap.unit ?? '');
  const conditions = colorMap.conditions ?? [];
  for (const condition of conditions) {
    if (condition.threshold === 'else' || condition.threshold >= value) {
      color = condition.color;
      message= condition.message ?? message;
      break;
    }
  }
}
if (!fs.existsSync('artifacts/badges')) fs.mkdirSync('artifacts/badges', { recursive: true });
const svg = makeBadge({ label: name, message, color });
fs.writeFileSync(`artifacts/badges/${name}.svg`, svg);
console.log(`badge: artifacts/badges/${name}.svg -> ${message} (${color})`);
