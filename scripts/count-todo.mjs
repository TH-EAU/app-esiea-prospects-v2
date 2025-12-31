//get all text file (exclude .gitignore ?)
import { readFileSync, writeFileSync } from "fs";
import { sync } from "glob";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.join(__dirname, "/..");


const files = sync("**/*.*", {
  root: rootDir,
  nodir: true,
  ignore: ["node_modules/**", ".git/**", "artifacts/**","dist/**","dev-dist/**","**/*.md"],
});
//console.log(files.length + " files found");
// search sequence (TODO, FIXME, HACK, ...)
let todoCount = 0;
const todoPatterns = ["TODO", "FIXME", "HACK"];
files.forEach((file) => {
  const content = readFileSync(file, "utf8");
  todoPatterns.forEach((pattern) => {
    const regex = new RegExp(`\\b${pattern}\\b`, "g");
    const matches = content.match(regex);
    if (matches) {
      todoCount += matches.length;
      //console.log(`${file}: Found ${matches.length} occurrences of ${pattern}`);
    }
  });
});
//count them
writeFileSync("artifacts/todo_count.txt", String(todoCount));
process.stdout.write(String(todoCount));
//console.log(`${todoCount} total TODO/FIXME/HACK found. See artifacts/todo_count.txt`);
