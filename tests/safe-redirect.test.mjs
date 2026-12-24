import { test } from "node:test";
import assert from "node:assert/strict";
import { safeRedirectUrl } from "../src/lib/safe-redirect.ts";

const ORIGIN = "https://rsuhobbyconnect.vercel.app";
const resolve = (next) => safeRedirectUrl(next, ORIGIN).href;

test("keeps same-origin paths, including query and hash", () => {
  assert.equal(resolve("/"), `${ORIGIN}/`);
  assert.equal(resolve("/profile"), `${ORIGIN}/profile`);
  assert.equal(resolve("/communities/42?tab=events#top"), `${ORIGIN}/communities/42?tab=events#top`);
  assert.equal(resolve("/reset-password"), `${ORIGIN}/reset-password`);
});

test("falls back to home when next is missing or empty", () => {
  assert.equal(resolve(null), `${ORIGIN}/`);
  assert.equal(resolve(undefined), `${ORIGIN}/`);
  assert.equal(resolve(""), `${ORIGIN}/`);
});

test("rejects values that would change the host when concatenated", () => {
  // `${origin}@evil.com` is https://user@evil.com, and `${origin}.evil.com` is a different host.
  for (const next of ["@evil.com", ".evil.com", "evil.com", ":8080/x"]) {
    assert.equal(resolve(next), `${ORIGIN}/`, next);
  }
});

test("rejects absolute and protocol-relative URLs", () => {
  for (const next of [
    "https://evil.com",
    "//evil.com",
    "/\\evil.com",
    "/\\/evil.com",
    "\\\\evil.com",
    "javascript:alert(1)",
  ]) {
    assert.equal(resolve(next), `${ORIGIN}/`, next);
  }
});

test("the old concatenation really did leave the origin", () => {
  // Documents the bug this helper fixes.
  assert.equal(new URL(`${ORIGIN}@evil.com`).host, "evil.com");
});
