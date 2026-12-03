import test from "node:test";
import assert from "node:assert/strict";
import { computeMood } from "../lib/mood.ts";

const a = (change_24h: number) => ({ change_24h }) as never;

test("all assets falling hard gives extreme fear", () => {
  const m = computeMood([a(-12), a(-10), a(-9), a(-13)]);
  assert.equal(m.key, "xfear");
  assert.ok(m.score < 20);
});

test("all assets rising hard gives extreme greed", () => {
  const m = computeMood([a(10), a(12), a(9), a(14)]);
  assert.equal(m.key, "xgreed");
});

test("stablecoin-sized moves are ignored when others move", () => {
  const m = computeMood([a(0.01), a(-0.02), a(-8), a(-9)]);
  assert.equal(m.breadth, 0);
});

test("flat market is neutral and score stays within 0-100", () => {
  const m = computeMood([a(0.1), a(-0.1)]);
  assert.equal(m.key, "neutral");
  const hi = computeMood([a(500), a(900)]);
  assert.ok(hi.score <= 100);
});
