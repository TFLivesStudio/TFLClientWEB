/* Compile the original signed-catalog schemas at build time; Workers forbids runtime eval. */
const fs = require("node:fs");
const path = require("node:path");
const Ajv2020 = require("ajv/dist/2020").default;
const addFormats = require("ajv-formats").default;
const standalone = require("ajv/dist/standalone").default;
const base = path.resolve(__dirname, "../src/lib");
const output = path.join(base, "generated");
fs.mkdirSync(output, { recursive: true });
for (const name of ["catalog", "manifest"]) {
  const ajv = new Ajv2020({ strict: false, code: { source: true } });
  addFormats(ajv);
  const schema = JSON.parse(fs.readFileSync(path.join(base, "schemas", name + ".json"), "utf8"));
  const validate = ajv.compile(schema);
  fs.writeFileSync(path.join(output, name + ".cjs"), standalone(ajv, validate));
}
