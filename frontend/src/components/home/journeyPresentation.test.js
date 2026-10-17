import test from "node:test";
import assert from "node:assert/strict";
import { nextJourneyNode } from "./journeyPresentation.js";

test("recommendation respects server access and completion, not stars", () => {
  const nodes = [
    { id: "done", unlocked: true, passed: true, starsEarned: 0 },
    { id: "locked", unlocked: false, passed: false },
    { id: "next", unlocked: true, passed: false, starsEarned: 3 },
  ];
  const original = JSON.stringify(nodes);
  assert.equal(nextJourneyNode(nodes), nodes[2]);
  assert.equal(JSON.stringify(nodes), original);
});

test("an unpassed Boss keeps its place before subsequent levels", () => {
  const nodes = [
    { id: "boss", type: "BOSS", unlocked: true, passed: false },
    { id: "level6", type: "LEVEL", unlocked: true, passed: false },
  ];
  assert.equal(nextJourneyNode(nodes), nodes[0]);
});

test("empty, completed or unknown state never invents a next lesson", () => {
  assert.equal(nextJourneyNode(), null);
  assert.equal(nextJourneyNode([{ unlocked: true, passed: true }]), null);
  assert.equal(nextJourneyNode([{ unlocked: true }]), null);
});
