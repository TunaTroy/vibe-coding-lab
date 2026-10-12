import test from "node:test";
import assert from "node:assert/strict";
import { buildSync } from "esbuild";
import { fileURLToPath } from "node:url";

test("session recovery distinguishes unauthorized sessions from temporary network failure", async () => {
  const bundle = buildSync({ entryPoints: [fileURLToPath(new URL("./authService.js", import.meta.url))], bundle: true, write: false,
    format: "esm", define: { "import.meta.env": "{}" } });
  const auth = await import("data:text/javascript;base64," + Buffer.from(bundle.outputFiles[0].text).toString("base64"));
  const original = globalThis.fetch;
  let invalidations = 0;
  const options = { onUnauthorized: () => { invalidations++; } };
  try {
    globalThis.fetch = async () => { throw Error("offline"); };
    assert.equal(await auth.restoreSession(options), null);
    assert.equal(invalidations, 0, "temporary failures must not discard drafts");
    globalThis.fetch = async () => ({ ok: false, status: 401, json: async () => ({ message: "Unauthorized." }) });
    assert.equal(await auth.restoreSession(options), null);
    assert.equal(invalidations, 1, "invalidated session must clear drafts");
    globalThis.fetch = async () => ({ ok: true, status: 200, json: async () => ({ user: { id: "verified-user", email: "qa@example.test", role: "STUDENT" } }) });
    assert.equal((await auth.restoreSession(options)).id, "verified-user");
    assert.equal(invalidations, 1);
  } finally { globalThis.fetch = original; }
});
