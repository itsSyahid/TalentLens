import test from "node:test";
import assert from "node:assert/strict";
import { normalize, review } from "./model.ts";
test("GitHub URL allowlist", () => {
  assert.equal(
    normalize("https://github.com/itsSyahid/Flipplay"),
    "itsSyahid/Flipplay",
  );
  assert.throws(() => normalize("https://example.com/x/y"));
});
test("partial source", () =>
  assert.equal(
    review({
      readme: { exists: true, text: null },
      partial: true,
      paths: [],
      archived: true,
    }).docs[2][1],
    null,
  ));
