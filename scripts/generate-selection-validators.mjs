/* Compile the original signed-catalog schemas at build time; Workers forbids runtime eval. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import standalone from "ajv/dist/standalone/index.js";
const base = fileURLToPath(new URL("../src/lib/", import.meta.url));
const output = path.join(base, "generated");
fs.mkdirSync(output, { recursive: true });
for (const name of ["catalog", "manifest"]) {
  const ajv = new Ajv2020({ strict: false, code: { source: true } });
  addFormats(ajv);
  const schema = JSON.parse(fs.readFileSync(path.join(base, "schemas", name + ".json"), "utf8"));
  const validate = ajv.compile(schema);
  fs.writeFileSync(path.join(output, name + ".cjs"), standalone(ajv, validate));
}
