import assert from "node:assert/strict";
import test from "node:test";
import {
  emitJsonSchema,
  emitTypeScript,
  inferSchemasByEvent,
  inferTypeAst,
  mergeTypeAsts,
  sanitizeInterfaceName,
} from "../src/utils/schemaInference.js";
import { detectSchemaDrift } from "../src/utils/schemaDrift.js";

test("merges multiple samples into optional fields and nullable unions without leaking raw values", () => {
  const s1 = inferTypeAst({ id: 1, tag: "secret-token-12345", email: "alice@secret.gov" });
  const s2 = inferTypeAst({ id: 2, tag: null, extra: true });
  const merged = mergeTypeAsts(s1, s2);

  const ts = emitTypeScript(merged, "order_update");
  assert.ok(ts.includes("export interface OrderUpdate"));
  assert.ok(ts.includes("id: number;"));
  assert.ok(ts.includes("tag: string | null;"));
  assert.ok(ts.includes("extra?: boolean;"));
  // Zero raw data values leaked in output
  assert.equal(ts.includes("secret-token-12345"), false);
  assert.equal(ts.includes("alice@secret.gov"), false);

  const jsonSchema = emitJsonSchema(merged, "order_update");
  assert.equal(jsonSchema.$schema, "https://json-schema.org/draft/2020-12/schema");
  assert.equal(jsonSchema.type, "object");
});

test("prevents TypeScript code injection via malicious JSON keys and blocks prototype pollution", () => {
  assert.equal(sanitizeInterfaceName("Order; alert(1)//"), "OrderAlert1");

  const payload = JSON.parse('{"a; alert(1)//": 1, "__proto__": {"pwn": true}, "safeKey": "hi"}');
  const ast = inferTypeAst(payload);
  const ts = emitTypeScript(ast, "Evil; drop table");

  // Malicious key must be safely JSON-quoted, never raw executable syntax
  assert.ok(ts.includes('"a; alert(1)//": number;'));
  assert.equal(({}).pwn, undefined);
});

test("detectSchemaDrift flags breaking type changes, missing required fields, and additive fields", () => {
  const baseline = inferTypeAst({ id: 1, price: 42.5, currency: "DKK" });
  const drifted = detectSchemaDrift(baseline, { id: 2, price: null, newFlag: true });

  assert.equal(drifted.hasDrift, true);
  assert.ok(drifted.breaking.some((b) => b.path === "price"));
  assert.ok(drifted.breaking.some((b) => b.path === "currency"));
  assert.ok(drifted.additive.some((a) => a.path === "newFlag"));
});

test("inferSchemasByEvent groups messages by discriminator cleanly", () => {
  const buckets = inferSchemasByEvent([
    { type: "message", data: '{"type":"tick","price":10}' },
    { type: "message", data: '{"type":"tick","price":11,"vol":5}' },
  ]);
  assert.equal(buckets.get("tick").sampleCount, 2);
});
