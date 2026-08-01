"use-strict";

const fp = require("fastify-plugin");
const fs = require("fs");
const path = require("path");
const Ajv = require("ajv");
const AjvKeywords = require("ajv-keywords");
const AjvErrors = require("ajv-errors");
const addFormats = require("ajv-formats");

const defaultAjvSettngs = {
  allErrors: true,
  removeAdditional: false,
  useDefaults: true,
  // Querystring + path params arrive as strings; coerce them against the
  // declared `type` (integer/number/boolean) so `?limit=20` validates as 20.
  // "array" is Fastify's recommended value — same as `true` but also handles
  // single-value → array coercion for repeated params.
  coerceTypes: "array"
};
const defaultKeywords = ["transform", "uniqueItemProperties"];

const validateSchema =
  ajv =>
  ({ schema, data, key }) => {
    let validate = ajv.getSchema(key);
    if (!validate) {
      ajv.addSchema(schema, key);
      validate = ajv.getSchema(key);
    }
    if (!validate(data)) {
      return { success: false, errors: validate.errors };
    }
    return { success: true };
  };

// Extract individual schemas from a parsed JSON schema file
const parseSchemaFile = parsed => {
  if (Array.isArray(parsed)) return parsed;
  if (parsed.$defs) return Object.values(parsed.$defs);
  if (parsed.definitions) return Object.values(parsed.definitions);
  return [parsed];
};

// Load JSON schemas dynamically from a given directory
const loadSchemasFromDir = dir => {
  const schemas = [];
  if (!fs.existsSync(dir)) return schemas;
  const files = fs.readdirSync(dir).filter(file => file.endsWith(".schema.json"));
  for (const file of files) {
    const parsed = JSON.parse(fs.readFileSync(path.join(dir, file), "utf-8"));
    schemas.push(...parseSchemaFile(parsed));
  }
  return schemas;
};

// Load all schemas: infrastructure schemas + org-level entity schemas
const loadSchemas = () => {
  const commonsRoot = path.join(__dirname, "../../../commons");
  return [
    ...loadSchemasFromDir(path.join(commonsRoot, "schemas")),
    ...loadSchemasFromDir(path.join(commonsRoot, "entities"))
  ];
};

const addFastifySchema = (mod, schemas) => schemas.forEach(schema => mod.addSchema(schema));

async function ajvPlugin(fastify, { settings = defaultAjvSettngs, keywords = defaultKeywords }) {
  try {
    const ajv = new Ajv(settings);
    AjvKeywords(ajv, keywords);
    AjvErrors(ajv);
    addFormats(ajv);

    const schemas = loadSchemas();
    addFastifySchema(fastify, schemas);
    addFastifySchema(ajv, schemas);

    fastify.decorate("validateSchema", validateSchema(ajv));
    fastify.setValidatorCompiler(({ schema }) => {
      return ajv.compile(schema);
    });
  } catch (err) {
    fastify.log.error(err, err.message);
    fastify.log.error("AJV compilation failed");
    throw Error(`AJV compilation failed ${err}`);
  }
}

module.exports = fp(ajvPlugin);
