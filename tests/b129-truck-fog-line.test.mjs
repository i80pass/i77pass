import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
// B-129: "bind trucks first in fog" and the launch week claim had no VDOT source.
test("unsourced truck fog line is gone", () => {
  for (const f of ["app/restrictions/page.js", "app/chains/page.js"]) {
    const s = readFileSync(new URL("../" + f, import.meta.url), "utf8");
    assert.ok(!/bind trucks first in fog/.test(s), f);
    assert.ok(!/as recently as the week this site launched/.test(s), f);
    assert.ok(/as VDOT posts them/.test(s), f);
  }
});
