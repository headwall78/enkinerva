import assert from "node:assert/strict";
import { test } from "node:test";
import { splitLastWord } from "./last-word.ts";

test("splitLastWord: keeps the space with the start, so the text reads the same", () => {
  assert.deepEqual(splitLastWord("Civic Reading Room"), ["Civic Reading ", "Room"]);
});

test("splitLastWord: one word is all last word", () => {
  assert.deepEqual(splitLastWord("Website"), ["", "Website"]);
});

test("splitLastWord: spaces at the end don't leave an empty last word", () => {
  assert.deepEqual(splitLastWord("View event "), ["View ", "event"]);
  assert.deepEqual(splitLastWord(""), ["", ""]);
});
