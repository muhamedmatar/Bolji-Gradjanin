import test from "node:test";
import assert from "node:assert/strict";
import { axisPosition, compareAnswers, partyCoverage } from "../src/utils/compass.js";
import { readFileSync } from "node:fs";

const questions = [
  { id: "a", axis: "economy", direction: -1 },
  { id: "b", axis: "economy", direction: 1 },
  { id: "c", axis: "representation", direction: 1 },
];

test("axes use the same normalized weighted formula", () => {
  assert.equal(axisPosition(questions, { a: 2, b: 2 }, "economy"), 0);
  assert.equal(axisPosition(questions, { a: 2, b: 2 }, "economy", { a: 2 }), -1 / 3);
  assert.equal(axisPosition(questions, { a: null }, "economy"), null);
});

test("matching excludes skipped and unknown answers", () => {
  assert.deepEqual(compareAnswers(questions, { a: 2, b: null }, { a: 0, b: 2 }), { match: 50, count: 1 });
  assert.deepEqual(compareAnswers(questions, { a: 2 }, { a: null }), { match: null, count: 0 });
  assert.equal(compareAnswers(questions, { a: 2, b: 0 }, { a: -2, b: 0 }, { a: 2 }).match, 100 / 3);
});

test("all parties have valid codes for the current questions", () => {
  const data = JSON.parse(readFileSync(new URL("../data/quiz.json", import.meta.url)));
  for (const party of data.parties) {
    for (const q of data.questions) {
      assert.ok([null, -2, -1, 0, 1, 2].includes(party.positions[q.id]));
    }
    assert.ok(partyCoverage(data.questions, party.positions) <= data.questions.length);
  }
});

test("neutral answers count while skipped answers do not", () => {
  assert.equal(axisPosition(questions, { a: 2, b: 0 }, "economy"), -0.5);
  assert.equal(axisPosition(questions, { a: 2, b: null }, "economy"), -1);
  assert.deepEqual(compareAnswers(questions, { a: 0 }, { a: 2 }), { match: 50, count: 1 });
  assert.deepEqual(compareAnswers(questions, { a: null }, { a: 2 }), { match: null, count: 0 });
});
