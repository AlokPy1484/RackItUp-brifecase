// Fails if component/feature/layout styles hardcode colors instead of using theme tokens.
// Themes (src/theme) are the only place raw values belong. Use Tailwind theme colors
// (bg-background, text-muted-foreground, text-success…) or var(--color-*) tokens.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const roots = ["src/components", "src/features", "src/layouts", "src/app"].filter((r) => existsSync(r));
const banned = [/#[0-9a-fA-F]{3,8}\b/, /\brgba?\(/, /\bhsla?\(/];
const bad = [];
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.(css|tsx)$/.test(name)) {
      readFileSync(p, "utf8").split("\n").forEach((line, i) => {
        if (/^\s*(\/\/|\/\*|\*)/.test(line)) return;
        if (banned.some((re) => re.test(line))) bad.push(`${p}:${i + 1}: ${line.trim()}`);
      });
    }
  }
};
roots.forEach(walk);
if (bad.length) {
  console.error("Hardcoded colors found (use theme colors like text-muted-foreground or var(--color-*) tokens):\n" + bad.join("\n"));
  process.exit(1);
}
console.log("OK: no hardcoded colors outside src/theme");
