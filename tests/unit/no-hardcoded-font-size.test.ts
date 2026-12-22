import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

const SRC = join(process.cwd(), "src");
const ALLOWED = new Set(["styles/tokens.ts", "styles/globalstyle.ts"]);

const walk = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) return walk(full);
    return /\.(ts|tsx)$/.test(name) ? [full] : [];
  });

describe("Governanca tipografica", () => {
  it("nao permite font-size em px/rem literais fora dos tokens (use var(--fs-*))", () => {
    const offenders = walk(SRC)
      .filter((f) => !ALLOWED.has(relative(SRC, f).replace(/\\/g, "/")))
      .flatMap((f) =>
        readFileSync(f, "utf8")
          .split(/\r?\n/)
          .map((line, i) => ({ f, line, n: i + 1 }))
          .filter(({ line }) => /font-size:\s*[\d.]+(px|rem)/.test(line))
          .map(({ f: file, n, line }) => `${relative(SRC, file)}:${n} ${line.trim()}`),
      );

    expect(offenders).toEqual([]);
  });
});
