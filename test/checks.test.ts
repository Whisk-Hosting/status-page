import assert from "node:assert/strict";
import { test } from "node:test";

// checks.ts reaches the database through store.ts, which needs an address to load; the probe
// itself never touches it.
process.env.DATABASE_URL ??= "postgres://test@127.0.0.1:1/test";
const { probe } = await import("../src/checks.js");

test("the monitor never reaches a private, loopback or metadata address", async () => {
  for (const url of ["http://127.0.0.1/", "http://169.254.169.254/latest/meta-data", "http://[::1]/", "http://localhost:8080/", "https://10.0.0.5/", "http://192.168.1.1/"]) {
    const p = await probe(url, "");
    assert.ok("error" in p, url);
    assert.equal(p.error, "Address is not public", url);
  }
});

test("the monitor only calls web addresses", async () => {
  const p = await probe("ftp://example.com/", "");
  assert.ok("error" in p);
  assert.equal(p.error, "Redirected away from the web");
});
