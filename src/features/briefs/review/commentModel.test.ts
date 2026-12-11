import assert from "node:assert/strict";
import { test } from "node:test";
import { readComments, validCommentText } from "./commentModel";

test("existing documents have an empty review, and malformed rows cannot mask signed comments", () => {
  const comment = { id: "test-id", text: "Check the source.", actor: "author", created_at: 1, resolved: false };
  assert.deepEqual(readComments(undefined), { comments: [], unreadable: false });
  assert.deepEqual(readComments([comment, null, { ...comment, id: "another-id", reviewed_at: 1 }, comment]),
    { comments: [comment], unreadable: true });
  const reviewed = { ...comment, resolved: true, reviewed_at: 8_641, reviewed_by: "reviewer" };
  assert.deepEqual(readComments([reviewed]), { comments: [reviewed], unreadable: false });
  assert.equal(readComments([{ ...comment, created_at: 1e30 }]).unreadable, true);
});

test("comment validation counts Unicode scalar values and preserves multiline input", () => {
  assert.equal(validCommentText(" 💡\tNext action\nFollow-up "), true);
  assert.equal(validCommentText("💡".repeat(2000)), true);
  assert.equal(validCommentText("💡".repeat(2001)), false);
  assert.equal(validCommentText(" \n "), false);
  assert.equal(validCommentText("a\u0000b"), false);
  assert.equal(validCommentText("\udfff"), false);
  assert.equal(validCommentText("title\u202efile"), false);
  assert.equal(validCommentText("title\u2069"), false);
});
