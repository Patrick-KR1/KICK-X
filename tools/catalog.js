import assert from "node:assert/strict";

const fields = [
  "id",
  "name",
  "pos",
  "club",
  "team",
  "league",
  "goals",
  "assists",
  "rating",
  "played",
  "trend",
  "points",
  "change",
].sort();

export function validate(players) {
  assert.equal(players.length, 2658);
  assert.equal(new Set(players.map((p) => p.id)).size, players.length);
  let previous = Infinity;
  for (const p of players) {
    assert.deepEqual(Object.keys(p).sort(), fields);
    assert(Number.isSafeInteger(p.id) && p.id > 0);
    assert(Number.isSafeInteger(p.club) && p.club > 0);
    assert(["GK", "DF", "MF", "FW"].includes(p.pos));
    assert([1, 3, 4, 5, 6].includes(p.league));
    assert(
      [p.name, p.team].every(
        (s) =>
          typeof s === "string" &&
          s.length > 0 &&
          s.length < 128 &&
          !/[@<>:/]/.test(s),
      ),
    );
    assert(
      [p.played, p.goals, p.assists].every(
        (v) => Number.isSafeInteger(v) && v >= 0,
      ),
    );
    assert(Number.isFinite(p.rating) && p.rating > 0 && p.rating <= 10);
    assert(p.played > 0 && p.played + 1 === p.trend.length);
    assert(p.trend.every((v) => Number.isSafeInteger(v) && v >= 10000));
    assert.equal(p.trend[0], 100000);
    assert.equal(p.points, p.trend.at(-1));
    assert.equal(p.change, +(100 * (p.points / p.trend.at(-2) - 1)).toFixed(2) + 0);
    assert(p.points <= previous);
    previous = p.points;
  }
}
