import { test } from "node:test";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { validate } from "../tools/catalog.js";

const players = JSON.parse(readFileSync("src/season.json", "utf8"));
test("season snapshot includes the five leagues and a working player detail route", () => {
  validate(players);
  assert.equal(new Set(players.map((p) => p.league)).size, 5);
  assert.equal(players.find((p) => p.id === 2458).points, 138518);
});
for (const [name, override] of Object.entries({
  "duplicate ID": { id: players[1].id },
  "unapproved field": { recent: [] },
  "wrong price": { points: 0 },
  "wrong change": { change: 100 },
  "bad trend": { trend: [] },
})) {
  test("reject " + name, () => {
    const invalid = players.slice();
    invalid[0] = { ...players[0], ...override };
    assert.throws(() => validate(invalid), assert.AssertionError);
  });
}
