import assert from "node:assert/strict";
import { extractKeysFromMarkdown, isAnswerMatch, parseUserAnswers } from "./index.ts";

// 1. Choose-one & Choose-two in either order
assert.equal(isAnswerMatch(["B"], ["B"]), true);
assert.equal(isAnswerMatch(["D", "A"], ["A", "D"]), true);
assert.equal(isAnswerMatch(["A"], ["A", "D"]), false);

// 2. Malformed line reported rather than guessed
const parsed = parseUserAnswers("7.3: A\nbad line here\n7.2: D, B");
assert.equal(parsed.answers.get("7.3")?.[0], "A");
assert.deepEqual(parsed.answers.get("7.2"), ["B", "D"]);
assert.equal(parsed.malformedLines.length, 1);

// 3. Key extraction from step README format
const sampleMd = `**1. B.** Explanation. *Domain 4, Building Universal AI Applications (4.12 Running Workers).*`;
const keys = extractKeysFromMarkdown(31, sampleMd);
assert.equal(keys.length, 1);
assert.equal(keys[0]!.objective, "4.12 Running Workers");

console.log("ALL SCORER TESTS PASSED (choose-one, choose-two order-independent, malformed input, key extraction).");
