/**
 * @file skills/rig/rig.ts @last-analyzed 757a5fe @edit-time 2026-12-10T07:33:08-08:00
 * @purpose Minimal TypeScript agent harness: typed schemas, prompt intents, addons, workflows, multi-engine runtime (Copilot SDK default), launcher CLI
 * @deps @microsoft/copilot-sdk; node:path,os,module,url,fs,fs/promises,child_process,util,async_hooks; optional ./engines/{anthropic,antigravity,codex,gemini,deepseek}.ts (lazy import)
 * T:Json type null|bool|num|str|Json[]|{[k]:Json}; T:ValidationResult {ok:true}|{ok:false;error}; T:JsonSchemaObject plain JSON Schema object
 * T:Schema type union String|Number|Integer|Boolean|Null|Unknown|Array|Object|Record|Enum|Optional|Nullable schema variants
 * T:StringSchema/NumberSchema/IntegerSchema/BooleanSchema/NullSchema/UnknownSchema/ArraySchema/ObjectSchema/RecordSchema/EnumSchema/OptionalSchema/NullableSchema per-variant shapes
 * T:InferSchema<T> type TS inference from schema to runtime value; T:Simplify<T> flattens intersections
 * T:AgentInputValue<T> type input accepting raw values or PromptIntent/PromptBuilder at any depth
 * T:AgentSpec<I,O> type {name?,instructions?,input?,output?,model?,maxTurns?,addons?,agents?,systemMessage?,tools?}; defaults name="agent",model="small",maxTurns=4,io=s.string
 * T:AgentFn<I,O> type callable (input,CallOptions?)=>Promise<O>; props agentName,inputSchema,outputSchema,spec,use(addons); T:CallOptions {signal?,timeout?,model?,maxTurns?}
 * T:AgentFactory/AgentOptions/AgentAskOptions/Agent engine contract; AgentFactory(opts{model,systemMessage?,tools?})=>Agent{ask(prompt,{signal?,outputSchema?})=>Promise<string>,close()}
 * T:AgentAddon/AgentAddonContext middleware (ctx,next); ctx={spec,agent,input,outputSchema,signal,turn,maxTurns,prompt,response?,completed,output?,nextPrompt?,error?}
 * T:SteeringOptions/TimeoutOptions/AgentRegistration addon option types; T:AgentDefinitionFactory=typeof agent
 * T:AgentError class kind(parse|validation),agent,turn,response,schema,schemaText; T:ResponseAnalysisResult {ok:true;output}|{ok:false;error:AgentError}
 * T:Tool/ToolConfig/ToolHandler/ToolParameters defineTool types; ToolConfig={description?,parameters?,handler?,overridesBuiltInTool?,skipPermission?}
 * T:PromptIntent type declarative placeholder (mode prompt.text|read|write|glob|env|readAll|bashEach|...); T:PromptIntentOptions {cwd?,env?,timeout?,purpose?,signal?}
 * T:PromptBuilder class template-tag result (write(),line(),region(),get(name),toString(),vars); T:PromptHelpers type shape of p (not exported); T:PromptVariable<T> named binding
 * T:CopilotEngineOptions type Omit<CopilotClientOptions,mode> plus server?,workingDirectory?,imageGeneration?; T:DebugLogger RIG_DEBUG logger; T:LaunchOptions {cwd?,startServer?,typecheck?}; T:LauncherIo {stdin,stdout}
 * F:generateImages(prompt,{model?,signal?}) dispatches to AgentFactory.generateImages; T:GeneratedImage discriminated image bytes or provider file path
 * T:WorkflowSpec/Workflow/WorkflowContext/WorkflowMeta/WorkflowPhase/WorkflowEvent/WorkflowBudget types workflow model; ctx={input,call,pipeline,parallel,until,phase,log,budget,signal}
 * T:WorkflowCall/WorkflowCallOptions/WorkflowNestedOptions/RunWorkflowOptions/UntilOptions/UntilStep/PipelineStage types; call(agent,input,opts?)|.text(prompt)|.json(prompt,schema)|.workflow(child,args?)
 * T:WorkflowLimits {concurrency?,maxAgents?,maxWallMs?,warnAgents?}; T:WorkflowLimitError class thrown when maxAgents or maxWallMs exceeded
 * s.string/number/integer/boolean/null primitives; call as value or fn(desc); s.int alias; s.unknown unconstrained (value or fn(desc))
 * s.nonEmptyString/url/path/date string refinements; s.positiveInt/nonNegativeInt/percent numeric refinements
 * s.array(items,desc?)/s.nonEmptyArray ArraySchema; s.object(props,desc?) ObjectSchema; s.record(val,desc?)/s.nonEmptyObject RecordSchema keyed by string
 * s.optional(inner,desc?) omits key from required; s.nullable(inner,desc?) inner|null; s.enum(...values|[values],desc?) EnumSchema; s.literal(v,desc?) single value; s.toJsonSchema(schema)
 * p`...` PromptBuilder template tag (dedents, interpolates PromptIntent|string|PromptBuilder|PromptVariable|object→JSON); p() empty builder
 * p.bash(cmd,opts?)/p.bashRaw`cmd`/p.bashEach(tpl,field,opts?) bash declarations (executed by engine, not in-process)
 * p.read(path,opts?)/readOptional(path,fallback?)/readAll(paths)/readInput(field)/readAllInput(field) file read declarations
 * p.write(path,content,opts?)/writeOutput(field,path)/writeInput(pathField,contentField) file write declarations
 * p.glob(pattern,opts?)/p.env(name,fallback?,opts?)/p.json(v)/p.inputField(f)/p.var(name,v)/p.region(lang,body) misc helpers
 * F:agent(spec) AgentFn<I,O>; invoke as fn(input,CallOptions?) returning validated output; retries up to maxTurns
 * F:configureAgent(factory) void; sets module-global AgentFactory used by every agent() call
 * F:copilotEngine(opts?) AgentFactory wrapping CopilotClient+RuntimeConnection (tcp default, server→stdio); F:copilotTcpConnection(uri,token?)
 * F:resolveCopilotModel(model,models) provider-qualified model ID resolution; F:normalizeResponseSchema(schema) adds additionalProperties:false recursively
 * F:launchRigProgram(path,opts?) imports .ts program in-process inside root workflow; F:runLauncherCli(argv?,opts?,io?) flags --server,--typecheck,--connection-fd=<fd>
 * F:defineTool(name,config); F:analyzeResponse(resp,schema,name,turn) parse+validate; F:defaultRepairPrompt(spec,err) re-prompt text; F:toJsonSchema(schema)
 * F:debug(category) lazy JSONL stderr logger gated by RIG_DEBUG patterns (globs, -prefix excludes)
 * F:traceInference(call|thunk)/inferenceTracer() report engine model calls as rig.inference records; T:InferenceCall/InferenceUsage; usage totals on agent:complete/failure and workflow agent_done/failed, run_done/failed
 * F:workflow(spec)/runWorkflow(wf,opts?)/currentWorkflow()/phase(name)/log(msg) workflow API via AsyncLocalStorage
 * F:parallel(thunks)/pipeline(items,...stages)/until(opts,step) concurrency and loop helpers; failed thunks yield null except WorkflowLimitError
 * addon:repair() opt-in; re-prompts on parse/validation failure up to maxTurns, then sets ctx.error (without it, failure throws AgentError)
 * addon:steering(opts?) appends warning to nextPrompt when the next turn is the final one
 * addon:timeout(opts) per-turn AbortSignal timeout; addon:oncePerAgent(register) callback once per unique Agent instance
 * ENGINE:default launcher conn→copilot; startServer→copilot; COPILOT_SDK_URI→copilot; RIG_ENGINE=copilot|anthropic|antigravity|agy|codex|gemini|deepseek; else ANTHROPIC/OPENAI/GEMINI|GOOGLE/DEEPSEEK _API_KEY; else copilot
 * ENV:COPILOT_SDK_URI(default localhost:7777),COPILOT_CONNECTION_TOKEN,COPILOT_SDK_SEND_TIMEOUT_MS(default 24h),GH_AW_COPILOT_SDK_MULTI_PROVIDER_JSON,RIG_ENGINE,RIG_DEBUG
 * INV:no-shape-promotion JS literals are not promoted to schemas; every schema is built with s.*
 * INV:optional-key s.optional(inner) omits key from required; undefined skips validation; null on optional is an error
 * INV:prompt-intents p.* are declarative placeholders resolved into prompt text by the engine, never executed in-process
 * INV:repair-contract with repair(): on parse/validation failure sets nextPrompt=defaultRepairPrompt until turn==maxTurns, then ctx.error
 * INV:addon-flow ctx.completed+output short-circuits; ctx.nextPrompt loops next turn; ctx.error rethrows
 * INV:json-extraction response parsed directly; fallbacks: ```json fence, then first balanced {…}/[…]
 * INV:schema-symbol Schema objects carry private SCHEMA_SYMBOL; toJSON serializes via serializeSchema
 * INV:p-write-no-path p.write() adds write instruction only; does not return path
 * INV:workflow-context currentWorkflow() available inside agents called within runWorkflow; launcher programs run inside a root workflow
 */
import { basename, dirname, isAbsolute, resolve } from "node:path";
import { availableParallelism } from "node:os";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createReadStream, writeSync } from "node:fs";
import { access, mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { AsyncLocalStorage } from "node:async_hooks";
import { CopilotClient, RuntimeConnection, approveAll } from "@microsoft/copilot-sdk";
import type { CopilotClientOptions, ImageGenerationConfig, NamedProviderConfig, ProviderModelConfig, SessionEventPayload, SystemMessageConfig } from "@microsoft/copilot-sdk";

export type Json = null | boolean | number | string | Json[] | { [key: string]: Json };
export type ValidationResult = { ok: true } | { ok: false; error: string };

export type StringSchema = { type: "string"; description?: string; minLength?: number; format?: string };
export type NumberSchema = { type: "number"; description?: string; minimum?: number; maximum?: number };
export type IntegerSchema = { type: "integer"; description?: string; minimum?: number; maximum?: number };
export type BooleanSchema = { type: "boolean"; description?: string };
export type NullSchema = { type: "null"; description?: string };
export type UnknownSchema = { description?: string };
export type ArraySchema<Item extends Schema = Schema> = { type: "array"; items: Item; description?: string; minItems?: number };
export type ObjectSchema<Fields extends Record<string, Schema> = Record<string, Schema>> = {
  type: "object";
  properties: Fields;
  description?: string;
};
export type RecordSchema<Value extends Schema = Schema> = { type: "object"; additionalProperties: Value; description?: string; minProperties?: number };
export type EnumSchema<Values extends readonly Json[] = readonly Json[]> = { enum: Values; description?: string };
const OPTIONAL_SYMBOL: unique symbol = Symbol("rig.optional");
type OptionalMarker = { readonly [OPTIONAL_SYMBOL]: true };
type UnwrapOptional<T> = Omit<T, typeof OPTIONAL_SYMBOL>;
export type OptionalSchema<Inner extends Schema = Schema> = Inner & OptionalMarker;
export type NullableSchema<Inner extends Schema = Schema> = { nullable: true; inner: Inner; description?: string };

export type Schema =
  | StringSchema
  | NumberSchema
  | IntegerSchema
  | BooleanSchema
  | NullSchema
  | UnknownSchema
  | ArraySchema<any>
  | ObjectSchema<any>
  | RecordSchema<any>
  | EnumSchema<any>
  | OptionalSchema<any>
  | NullableSchema<any>;

type SchemaHelperFactory<T extends Schema> = T & ((description?: string) => T);

const SCHEMA_SYMBOL: unique symbol = Symbol("rig.schema");

function markAsSchema<T extends object>(obj: T): T {
  Object.defineProperty(obj, SCHEMA_SYMBOL, { value: true, enumerable: false, writable: false, configurable: false });
  Object.defineProperty(obj, "toJSON", {
    value: () => serializeSchema(obj as unknown as Schema),
    enumerable: false,
    writable: false,
    configurable: false,
  });
  return obj;
}

function cloneSchema<Inner extends Schema>(schema: Inner, description?: string): Inner {
  const cloned = { ...(schema as Record<PropertyKey, unknown>) } as Inner;
  if (description !== undefined) {
    Object.assign(cloned as object, { description });
  }
  return markAsSchema(cloned as unknown as object) as Inner;
}

function markAsOptional<Inner extends Schema>(schema: Inner): OptionalSchema<Inner> {
  Object.defineProperty(schema, OPTIONAL_SYMBOL, { value: true, enumerable: false, writable: false, configurable: false });
  return schema as OptionalSchema<Inner>;
}

function isOptionalSchema(schema: Schema): schema is OptionalSchema<Schema> {
  return OPTIONAL_SYMBOL in schema;
}

function createTypedPrimitiveSchema<T extends StringSchema | NumberSchema | IntegerSchema | BooleanSchema | NullSchema>(type: T["type"]): SchemaHelperFactory<T> {
  const base = markAsSchema({ type } as T);
  const factory = Object.assign(
    markAsSchema(((description?: string) => (description === undefined ? base : markAsSchema({ type, description } as T))) as SchemaHelperFactory<T>),
    base,
  );
  return factory;
}

function createConstrainedStringSchema(constraint: Omit<StringSchema, "type" | "description">): SchemaHelperFactory<StringSchema> {
  const base = markAsSchema({ type: "string", ...constraint } as StringSchema);
  const factory = Object.assign(
    markAsSchema(((description?: string) => (description === undefined ? base : markAsSchema({ type: "string", ...constraint, description } as StringSchema))) as SchemaHelperFactory<StringSchema>),
    base,
  );
  return factory;
}

function createConstrainedNumberSchema<T extends NumberSchema | IntegerSchema>(constraint: Omit<T, "description">): SchemaHelperFactory<T> {
  const base = markAsSchema({ ...constraint } as T);
  const factory = Object.assign(
    markAsSchema(((description?: string) => (description === undefined ? base : markAsSchema({ ...constraint, description } as T))) as SchemaHelperFactory<T>),
    base,
  );
  return factory;
}

function createUnknownSchema(): SchemaHelperFactory<UnknownSchema> {
  const base: UnknownSchema = markAsSchema({});
  const factory = Object.assign(
    markAsSchema(((description?: string) => (description === undefined ? base : markAsSchema({ description }))) as SchemaHelperFactory<UnknownSchema>),
    base,
  );
  return factory;
}

type EnumSchemaFactory = {
  <const Values extends readonly Json[]>(...values: Values): EnumSchema<Values>;
  <const Values extends readonly Json[]>(values: Values, description: string): EnumSchema<Values>;
};

const createEnumSchema: EnumSchemaFactory = (...args: unknown[]) => {
  const valuesOrTuple = args as readonly Json[];
  if (
    valuesOrTuple.length === 2
    && Array.isArray(valuesOrTuple[0])
    && typeof valuesOrTuple[1] === "string"
  ) {
    const enumValues = valuesOrTuple[0] as readonly Json[];
    const description = valuesOrTuple[1] as string;
    return markAsSchema({ enum: enumValues, description });
  }
  const enumValues = valuesOrTuple as readonly Json[];
  return markAsSchema({ enum: enumValues });
};

export type Simplify<T> = { [K in keyof T]: T[K] } & {};

export type AgentInputValue<T> =
  T extends readonly (infer Item)[] ? PromptIntent | PromptBuilder | AgentInputValue<Item>[] :
  T extends object ? PromptIntent | PromptBuilder | { [K in keyof T]: AgentInputValue<T[K]> } :
  T | PromptIntent | PromptBuilder;

export type InferSchema<T> =
  T extends { nullable: true; inner: infer Inner extends Schema } ? InferSchema<Inner> | null :
  T extends OptionalMarker ? InferSchema<UnwrapOptional<T>> | undefined :
  T extends { type: "string" } ? string :
  T extends { type: "number" } ? number :
  T extends { type: "integer" } ? number :
  T extends { type: "boolean" } ? boolean :
  T extends { type: "null" } ? null :
  T extends { enum: infer Values extends readonly unknown[] } ? Values[number] :
  T extends { type: "array"; items: infer Item } ? InferSchema<Item>[] :
  T extends { type: "object"; properties: infer Fields extends Record<string, unknown> } ? Simplify<
    & { [K in keyof Fields as Fields[K] extends OptionalMarker ? never : K]: InferSchema<Fields[K]> }
    & { [K in keyof Fields as Fields[K] extends OptionalMarker ? K : never]?: InferSchema<UnwrapOptional<Fields[K]>> }
  > :
  T extends { type: "object"; additionalProperties: infer Value } ? Record<string, InferSchema<Value>> :
  unknown;

export const s = {
  /** Schema for a `string` value. Call as `s.string` or `s.string("description")`. */
  string: createTypedPrimitiveSchema<StringSchema>("string"),
  /** Schema for a non-empty `string` value (minLength: 1). Call as `s.nonEmptyString` or `s.nonEmptyString("description")`. */
  nonEmptyString: createConstrainedStringSchema({ minLength: 1 }),
  /** Schema for a URL string (format: "uri"). Call as `s.url` or `s.url("description")`. */
  url: createConstrainedStringSchema({ format: "uri" }),
  /** Schema for a file system path string (format: "path"). Use instead of `s.string` when the value is a file or directory path; improves readability and hints to the runtime about path-based context resolution. Call as `s.path` or `s.path("description")`. */
  path: createConstrainedStringSchema({ format: "path" }),
  /** Schema for an ISO 8601 calendar date string (format: "date", pattern `YYYY-MM-DD`). Use when the value is a date-only value (no time component). Validated at runtime: non-conforming strings fail with a clear error. Call as `s.date` or `s.date("description")`. */
  date: createConstrainedStringSchema({ format: "date" }),
  /** Schema for a `number` value. Call as `s.number` or `s.number("description")`. */
  number: createTypedPrimitiveSchema<NumberSchema>("number"),
  /** Schema for an integer value. Serializes to `{"type":"integer"}` in JSON Schema. Call as `s.integer` or `s.integer("description")`. */
  integer: createTypedPrimitiveSchema<IntegerSchema>("integer"),
  /** Schema for an integer value. Alias for `s.integer`. Call as `s.int` or `s.int("description")`. */
  int: createTypedPrimitiveSchema<IntegerSchema>("integer"),
  /** Schema for a positive integer (minimum: 1). Call as `s.positiveInt` or `s.positiveInt("description")`. */
  positiveInt: createConstrainedNumberSchema<IntegerSchema>({ type: "integer", minimum: 1 }),
  /** Schema for a non-negative integer (minimum: 0). Call as `s.nonNegativeInt` or `s.nonNegativeInt("description")`. */
  nonNegativeInt: createConstrainedNumberSchema<IntegerSchema>({ type: "integer", minimum: 0 }),
  /** Schema for a percentage value (number in the range 0–100, inclusive). Use instead of `s.number` when the value is a percentage; validates that the number is between 0 and 100. Call as `s.percent` or `s.percent("description")`. */
  percent: createConstrainedNumberSchema<NumberSchema>({ type: "number", minimum: 0, maximum: 100 }),
  /** Schema for a `boolean` value. Call as `s.boolean` or `s.boolean("description")`. */
  boolean: createTypedPrimitiveSchema<BooleanSchema>("boolean"),
  /** Schema for the JSON `null` literal. Call as `s.null` or `s.null("description")`. */
  null: createTypedPrimitiveSchema<NullSchema>("null"),
  /**
   * Schema for an unconstrained JSON value. Serializes to an empty schema object.
   * Call as `s.unknown` or `s.unknown("description")`.
   *
   * @example
   * s.unknown                      // any JSON value
   * s.unknown("raw API payload")   // any JSON value with description
   */
  unknown: createUnknownSchema(),
  /**
   * Schema for a homogeneous array.
   *
   * @example
   * s.array(s.string)            // string[]
   * s.array(s.number, "scores")  // number[] with description
   */
  array<Item extends Schema>(items: Item, description?: string): ArraySchema<Item> {
    return description === undefined ? markAsSchema({ type: "array", items }) : markAsSchema({ type: "array", items, description });
  },
  /**
   * Schema for a non-empty homogeneous array (minItems: 1). Validates that the array has at least one element.
   *
   * @example
   * s.nonEmptyArray(s.string)            // string[] with at least one element
   * s.nonEmptyArray(s.number, "scores")  // number[] with at least one element and description
   */
  nonEmptyArray<Item extends Schema>(items: Item, description?: string): ArraySchema<Item> {
    return description === undefined
      ? markAsSchema({ type: "array", items, minItems: 1 })
      : markAsSchema({ type: "array", items, minItems: 1, description });
  },
  /**
   * Schema for a fixed-shape object. Fields wrapped with `s.optional` are omitted from `required`.
   *
   * @example
   * s.object({ name: s.string, age: s.optional(s.number) })
   */
  object<Fields extends Record<string, Schema>>(properties: Fields, description?: string): ObjectSchema<Fields> {
    return description === undefined ? markAsSchema({ type: "object", properties }) : markAsSchema({ type: "object", properties, description });
  },
  /**
   * Schema for a string-keyed map where every value shares the same schema.
   * Use this instead of `s.object` when the keys are not known in advance.
   *
   * @example
   * s.record(s.string)                    // Record<string, string>
   * s.record(s.number, "score by name")   // Record<string, number> with description
   */
  record<Value extends Schema>(additionalProperties: Value, description?: string): RecordSchema<Value> {
    return description === undefined ? markAsSchema({ type: "object", additionalProperties }) : markAsSchema({ type: "object", additionalProperties, description });
  },
  /**
   * Schema for a non-empty string-keyed map (minProperties: 1). Validates that the record has at least one key.
   * Use this instead of `s.record` when the map must not be empty.
   *
   * @example
   * s.nonEmptyObject(s.string)                         // Record<string, string> with at least one key
   * s.nonEmptyObject(s.number, "scores by name")       // Record<string, number> with at least one key and description
   */
  nonEmptyObject<Value extends Schema>(additionalProperties: Value, description?: string): RecordSchema<Value> {
    return description === undefined
      ? markAsSchema({ type: "object", additionalProperties, minProperties: 1 })
      : markAsSchema({ type: "object", additionalProperties, minProperties: 1, description });
  },
  /**
   * Schema for a closed set of literal values.
   *
   * @example
   * s.enum("low", "medium", "high")
   * s.enum(["low", "medium", "high"], "Risk level")
   */
  enum: createEnumSchema,
  /**
   * Marks a schema field as optional so it is excluded from the `required` array
   * in the serialized JSON Schema and may be `undefined` in the inferred TypeScript type.
   *
   * @example
   * s.object({ file: s.optional(s.string) })
   */
  optional<Inner extends Schema>(schema: Inner, description?: string): OptionalSchema<Inner> {
    return markAsOptional(cloneSchema(schema, description));
  },
  /**
   * Wraps a schema to also accept `null`. The serialized JSON Schema uses `anyOf`
   * with the inner schema and `{"type":"null"}`. The inferred TypeScript type is
   * `InferSchema<Inner> | null`.
   *
   * @example
   * s.nullable(s.string)                   // string | null
   * s.nullable(s.number, "score or null")  // number | null with description
   */
  nullable<Inner extends Schema>(schema: Inner, description?: string): NullableSchema<Inner> {
    return markAsSchema(description !== undefined
      ? { nullable: true, inner: schema, description }
      : { nullable: true, inner: schema });
  },
  /**
   * Schema for a single exact literal value. More expressive than `s.enum` when
   * only one value is valid. The inferred TypeScript type is the literal itself.
   *
   * @example
   * s.literal("done")               // accepts only "done"; infers as "done"
   * s.literal(42)                   // accepts only 42; infers as 42
   * s.literal(true, "must be true") // with description
   */
  literal<const T extends Json>(value: T, description?: string): EnumSchema<[T]> {
    return markAsSchema(description !== undefined ? { enum: [value], description } : { enum: [value] });
  },
  /** Converts a rig `Schema` to a plain JSON Schema object. */
  toJsonSchema,
};

export type JsonSchemaObject = { [key: string]: unknown };

export function toJsonSchema(schema: Schema): JsonSchemaObject {
  return serializeSchema(schema);
}

function serializeSchema(schema: Schema): JsonSchemaObject {
  const { description } = schema as { description?: string };
  const withDescription = (obj: JsonSchemaObject): JsonSchemaObject =>
    description === undefined ? obj : { ...obj, description };
  if ("nullable" in schema && schema.nullable === true) {
    const inner = serializeSchema((schema as NullableSchema).inner);
    return withDescription({ anyOf: [inner, { type: "null" }] });
  }
  if ("enum" in schema) {
    const enumValues = schema.enum as readonly unknown[];
    const allStrings = enumValues.length > 0 && enumValues.every((v) => typeof v === "string");
    return withDescription(allStrings ? { type: "string", enum: schema.enum } : { enum: schema.enum });
  }
  if ("items" in schema) {
    const arr = schema as ArraySchema;
    const obj: JsonSchemaObject = { type: "array", items: serializeSchema(arr.items) };
    if (arr.minItems !== undefined) obj["minItems"] = arr.minItems;
    return withDescription(obj);
  }
  if ("additionalProperties" in schema) {
    const rec = schema as RecordSchema;
    const obj: JsonSchemaObject = { type: "object", additionalProperties: serializeSchema(rec.additionalProperties) };
    if (rec.minProperties !== undefined) obj["minProperties"] = rec.minProperties;
    return withDescription(obj);
  }
  if ("properties" in schema) {
    const properties: Record<string, JsonSchemaObject> = {};
    const required: string[] = [];
    for (const [key, field] of Object.entries(schema.properties) as [string, Schema][]) {
      properties[key] = serializeSchema(field);
      if (!isOptionalSchema(field)) {
        required.push(key);
      }
    }
    const obj: JsonSchemaObject = { type: "object", properties };
    if (required.length > 0) {
      obj["required"] = required;
    }
    return withDescription(obj);
  }
  if ("type" in schema) {
    if (schema.type === "string") {
      const { minLength, format } = schema as StringSchema;
      const base: JsonSchemaObject = { type: "string" };
      if (minLength !== undefined) base["minLength"] = minLength;
      if (format !== undefined) base["format"] = format;
      return withDescription(base);
    }
    if (schema.type === "number" || schema.type === "integer") {
      const { minimum, maximum } = schema as NumberSchema | IntegerSchema;
      const base: JsonSchemaObject = { type: schema.type };
      if (minimum !== undefined) base["minimum"] = minimum;
      if (maximum !== undefined) base["maximum"] = maximum;
      return withDescription(base);
    }
    return withDescription({ type: schema.type });
  }
  return withDescription({});
}

const defaultStringSchema = s.string;
const defaultName = "agent";

export type CopilotEngineOptions = Omit<CopilotClientOptions, "mode"> & {
  server?: boolean;
  workingDirectory?: string;
  imageGeneration?: ImageGenerationConfig;
};

export type AgentOptions = {
  model: string;
  systemMessage?: unknown;
  tools?: Tool<any>[];
};

export type AgentAskOptions = {
  signal?: AbortSignal;
  outputSchema?: JsonSchemaObject;
};

export interface Agent {
  ask(prompt: string, options?: AgentAskOptions): Promise<string>;
  close(): Promise<void>;
}

export type ImageGenerationOptions = { model?: string; signal?: AbortSignal };

export type GeneratedImage =
  | { type: "image"; mimeType: string; base64: string }
  | { type: "file"; path: string };

export type ImageGenerator = (prompt: string, options: ImageGenerationOptions) => Promise<GeneratedImage[]>;

export type AgentFactory = {
  (options: AgentOptions): Agent | Promise<Agent>;
  generateImages?: ImageGenerator;
};

function resolveDefaultCopilotUri(): string {
  return process.env["COPILOT_SDK_URI"] ?? "localhost:7777";
}

const launcherCopilotConnection = new AsyncLocalStorage<RuntimeConnection>();

export function copilotTcpConnection(uri: string, connectionToken?: string): RuntimeConnection {
  let endpoint: URL;
  try {
    endpoint = new URL(uri.includes("://") ? uri : `tcp://${uri}`);
  } catch {
    throw new Error("Invalid Copilot SDK endpoint; expected a host and port");
  }
  const port = Number(endpoint.port || (endpoint.protocol === "http:" ? 80 : 0));
  if (!["tcp:", "http:"].includes(endpoint.protocol) || !endpoint.hostname || !port || port > 65535
    || endpoint.username || endpoint.password || endpoint.search || endpoint.hash
    || (endpoint.pathname && endpoint.pathname !== "/")) {
    throw new Error("Invalid Copilot SDK endpoint; expected a plaintext TCP host and port");
  }
  const host = endpoint.hostname.replace(/^\[|\]$/g, "");
  return connectionToken
    ? RuntimeConnection.forTcp(host, port, { connectionToken })
    : RuntimeConnection.forTcp(host, port);
}

function resolveDefaultCopilotConnection(): RuntimeConnection {
  const suppliedConnection = launcherCopilotConnection.getStore();
  if (suppliedConnection) return suppliedConnection;
  return copilotTcpConnection(resolveDefaultCopilotUri(), process.env["COPILOT_CONNECTION_TOKEN"]);
}

type CopilotMultiProvider = {
  model: string;
  providers: NamedProviderConfig[];
  models: ProviderModelConfig[];
};

export function resolveCopilotModel(model: string, models: readonly ProviderModelConfig[]): string {
  if (models.some((entry) => `${entry.provider}/${entry.id}` === model)) return model;
  const matches = models.filter((entry) => entry.id === model);
  if (matches.length > 1) throw new Error(`Ambiguous Copilot model "${model}"; use a provider-qualified model ID`);
  const match = matches[0];
  return match ? `${match.provider}/${match.id}` : model;
}

function resolveCopilotMultiProvider(): CopilotMultiProvider | undefined {
  const raw = process.env["GH_AW_COPILOT_SDK_MULTI_PROVIDER_JSON"];
  if (!raw) {
    return undefined;
  }
  const value = JSON.parse(raw) as Partial<CopilotMultiProvider> | null;
  if (!value || typeof value.model !== "string"
    || !Array.isArray(value.providers) || !Array.isArray(value.models)
    || !value.providers.every((provider) => provider && typeof provider.name === "string" && typeof provider.baseUrl === "string")
    || !value.models.every((model) => model && typeof model.id === "string" && typeof model.provider === "string")) {
    throw new TypeError("GH_AW_COPILOT_SDK_MULTI_PROVIDER_JSON requires a model, providers with name/baseUrl, and models with id/provider");
  }
  return { model: value.model, providers: value.providers, models: value.models };
}

function copilotSystemMessage(value: unknown): SystemMessageConfig | undefined {
  if (value === undefined) return undefined;
  if (typeof value === "string") return { content: value };
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new TypeError("copilotEngine requires a string or system message configuration");
  }
  const config = value as SystemMessageConfig;
  if (config.mode !== undefined && config.mode !== "append" && config.mode !== "replace" && config.mode !== "customize") {
    throw new TypeError("copilotEngine system message mode must be append, replace, or customize");
  }
  if ((config.content !== undefined && typeof config.content !== "string")
    || (config.mode === "replace" && typeof config.content !== "string")) {
    throw new TypeError("copilotEngine system message content must be a string");
  }
  if (config.mode === "customize" && config.sections !== undefined) {
    if (!config.sections || typeof config.sections !== "object" || Array.isArray(config.sections)
      || !Object.values(config.sections).every((section) =>
        section && typeof section === "object"
        && (typeof section.action === "function"
          || ["replace", "remove", "append", "prepend", "preserve"].includes(section.action))
        && (section.content === undefined || typeof section.content === "string"))) {
      throw new TypeError("copilotEngine system message sections must contain valid overrides");
    }
  }
  return config;
}

function copilotSendTimeout(): number {
  const timeout = Number(process.env["COPILOT_SDK_SEND_TIMEOUT_MS"]);
  return Number.isFinite(timeout) && timeout > 0 ? timeout : 24 * 60 * 60 * 1000;
}

type DefaultEngineKind = "copilot" | "anthropic" | "antigravity" | "codex" | "deepseek" | "gemini";

type DefaultEngineOptions = {
  cwd?: string;
  startServer?: boolean;
};

function hasNonEmptyEnv(name: string): boolean {
  const value = process.env[name];
  return typeof value === "string" && value.trim().length > 0;
}

function resolveDefaultEngineKind(options: DefaultEngineOptions = {}): DefaultEngineKind {
  if (launcherCopilotConnection.getStore()) {
    return "copilot";
  }
  if (options.startServer) {
    return "copilot";
  }
  if (hasNonEmptyEnv("COPILOT_SDK_URI")) {
    return "copilot";
  }
  const configuredEngine = process.env["RIG_ENGINE"]?.trim().toLowerCase();
  if (configuredEngine === "agy" || configuredEngine === "antigravity") {
    return "antigravity";
  }
  if (configuredEngine === "copilot" || configuredEngine === "anthropic" || configuredEngine === "codex" || configuredEngine === "deepseek" || configuredEngine === "gemini") {
    return configuredEngine;
  }
  if (hasNonEmptyEnv("ANTHROPIC_API_KEY")) {
    return "anthropic";
  }
  if (hasNonEmptyEnv("OPENAI_API_KEY")) {
    return "codex";
  }
  if (hasNonEmptyEnv("GEMINI_API_KEY") || hasNonEmptyEnv("GOOGLE_API_KEY")) {
    return "gemini";
  }
  if (hasNonEmptyEnv("DEEPSEEK_API_KEY")) {
    return "deepseek";
  }
  return "copilot";
}

// Optional engines (anthropic/codex/gemini) depend on peer packages that are
// not guaranteed to be installed when the `rig` skill is fetched standalone
// (no repo checkout, no `npm install` of devDependencies). Importing these
// modules through a non-literal specifier keeps TypeScript from resolving and
// transitively typechecking them — a literal `import("./engines/x.ts")`
// forces `tsc` to typecheck that file (and its imports) even though it is
// only loaded at runtime when that engine is actually selected, which made
// `--typecheck` fail on unrelated missing-peer-dependency errors.
async function importOptionalEngine(relativePath: string): Promise<any> {
  return import(relativePath);
}

function defaultAgentFactory(options: DefaultEngineOptions = {}): AgentFactory {
  async function select(kind: DefaultEngineKind, model?: string): Promise<AgentFactory> {
    debugEngineSelect({ kind, model });
    if (kind === "antigravity") {
      const { antigravityEngine } = await importOptionalEngine("./engines/antigravity.ts");
      return antigravityEngine(options.cwd ? { cwd: options.cwd } : {});
    }
    if (kind === "anthropic") {
      const { anthropicEngine } = await importOptionalEngine("./engines/anthropic.ts");
      return anthropicEngine();
    }
    if (kind === "codex") {
      const { codexEngine } = await importOptionalEngine("./engines/codex.ts");
      return codexEngine(options.cwd ? { thread: { workingDirectory: options.cwd } } : {});
    }
    if (kind === "gemini") {
      const { geminiEngine } = await importOptionalEngine("./engines/gemini.ts");
      return geminiEngine(options.cwd ? { cwd: options.cwd } : {});
    }
    if (kind === "deepseek") {
      const { deepseekEngine } = await importOptionalEngine("./engines/deepseek.ts");
      return deepseekEngine(options.cwd ? { cwd: options.cwd, processCwd: options.cwd } : {});
    }
    const copilotOptions = options.cwd
      ? resolveCopilotOptions(options.cwd, options.startServer ? { startServer: true } : {})
      : options.startServer ? { server: true } : {};
    return copilotEngine(copilotOptions);
  }
  return Object.assign(
    async (agentOptions: AgentOptions) => (await select(resolveDefaultEngineKind(options), agentOptions.model))(agentOptions),
    { generateImages: (async (prompt, imageOptions) => {
      const kind = resolveDefaultEngineKind(options);
      const factory = await select(kind, imageOptions.model);
      throwIfAborted(imageOptions.signal);
      return requireImageGenerator(factory, kind)(prompt, imageOptions);
    }) satisfies ImageGenerator },
  );
}

const copilotImageTool = "image_generation";

export function copilotEngine(options: CopilotEngineOptions = {}): AgentFactory {
  const { server, runtime, workingDirectory, imageGeneration, ...clientOptions } = options;
  const multiProvider = resolveCopilotMultiProvider();
  async function createAgent(agentOptions: AgentOptions, imageOnly = false) {
    const model = multiProvider ? resolveCopilotModel(multiProvider.model, multiProvider.models) : agentOptions.model;
    const systemMessage = copilotSystemMessage(agentOptions.systemMessage);
    debugCopilotCreate({ model, transport: runtime ? "custom" : server ? "stdio" : "tcp" });
    const client = new CopilotClient({
      ...clientOptions,
      mode: "coding-agent",
      runtime: runtime ?? (server
        ? RuntimeConnection.forSpawnedStdio(workingDirectory === undefined ? undefined : { workingDirectory })
        : resolveDefaultCopilotConnection()),
    });
    const session = await client.createSession({
      model,
      events: { streaming: false },
      permissions: { onRequest: approveAll },
      ...(workingDirectory !== undefined && { workingDirectory }),
      ...(multiProvider ? { inference: { providers: multiProvider.providers, models: multiProvider.models } } : {}),
      ...(systemMessage !== undefined && { systemMessage }),
      ...((imageOnly || agentOptions.tools !== undefined || imageGeneration !== undefined) && {
        tools: {
          ...(agentOptions.tools !== undefined && { definitions: agentOptions.tools }),
          ...(imageOnly
            ? { imageGeneration: { ...imageGeneration, enabled: true }, availableTools: [`builtin:${copilotImageTool}`] }
            : imageGeneration !== undefined && { imageGeneration }),
        },
      }),
    }).catch(async (error: unknown) => {
      try {
        await stopCopilotClient(client);
      } catch (cleanupError) {
        throw new AggregateError([asError(error), asError(cleanupError)], "Failed to create Copilot agent and stop its client");
      }
      throw error;
    });
    let traceCall = inferenceTracer();
    session.on?.((event) => {
      if (!imageOnly) {
        debugCopilotEvent(() => event);
      }
      if (event.type === "assistant.usage") {
        traceCall(() => copilotInference(event.data, event.agentId));
      }
    });

    const agent: Agent = {
      async ask(prompt, askOptions = {}) {
        debugCopilotAsk({ prompt, structured: askOptions.outputSchema !== undefined });
        throwIfAborted(askOptions.signal);
        traceCall = inferenceTracer();
        const response = await abortable(
          session.sendAndWait(
            {
              prompt,
              ...(askOptions.outputSchema !== undefined ? { responseSchema: normalizeResponseSchema(askOptions.outputSchema) } : {}),
            },
            copilotSendTimeout(),
          ),
          askOptions.signal,
          () => session.abort(),
        );
        throwIfAborted(askOptions.signal);
        const text = responseText(response);
        debugCopilotResponse({ response: text });
        return text;
      },
      async close() {
        debugCopilotClose();
        const errors: Error[] = [];
        if (session.disconnect) {
          try {
            await session.disconnect();
          } catch (error) {
            errors.push(asError(error));
          }
        }
        try {
          await stopCopilotClient(client);
        } catch (error) {
          errors.push(asError(error));
        }
        throwCleanupErrors(errors, "Failed to close Copilot agent");
      },
    };
    return { agent, session };
  }

  const generate: ImageGenerator = async (prompt, { model, signal }) => {
    if (imageGeneration?.enabled === false) {
      throw new Error("Copilot image generation was explicitly disabled");
    }
    const { agent, session } = await createAgent({ model: model ?? "small" }, true);
    const toolCalls = new Set<string>();
    const assets = new Map<string, SessionEventPayload<"session.binary_asset">["data"]>();
    const results: SessionEventPayload<"tool.execution_complete">["data"][] = [];
    let images: GeneratedImage[];
    try {
      const unsubscribe = session.on((event) => {
        if (event.type === "tool.execution_start" && event.data.toolName === copilotImageTool && !event.data.mcpServerName) {
          toolCalls.add(event.data.toolCallId);
        } else if (event.type === "tool.execution_complete" && toolCalls.has(event.data.toolCallId)) {
          results.push(event.data);
        } else if (event.type === "session.binary_asset" && event.data.type === "image") {
          assets.set(event.data.assetId, event.data);
        }
      });
      try {
        await agent.ask(`Generate an image using the native image generation tool. Do not create it with code or retry a failed tool call.\n\n${prompt}`, { ...(signal && { signal }) });
      } finally {
        unsubscribe();
      }
      images = results.flatMap<GeneratedImage>(({ success, result, error }) => {
        if (!success) throw new Error(error?.message ?? "Copilot image generation failed");
        if (!result) return [];
        const inline = result.contents?.flatMap((part) => part.type === "image"
          ? [{ type: "image" as const, mimeType: part.mimeType, base64: part.data }] : []) ?? [];
        if (inline.length) return inline;
        const persisted = result.binaryResultsForLlm?.flatMap((part) => {
          if (part.type !== "image") return [];
          const image = "data" in part ? part : "assetId" in part ? assets.get(part.assetId) : undefined;
          return image ? [{ type: "image" as const, mimeType: image.mimeType, base64: image.data }] : [];
        }) ?? [];
        if (persisted.length) return persisted;
        return Array.from(result.content.matchAll(/^saved_to: (.+)$/gm), ([, path]) => ({ type: "file" as const, path: path! }));
      });
    } catch (error) {
      try {
        await agent.close();
      } catch (cleanupError) {
        throw new AggregateError([asError(error), asError(cleanupError)], "Failed to generate images and close Copilot agent");
      }
      throw error;
    }
    await agent.close();
    return images;
  };
  return Object.assign(async (agentOptions: AgentOptions) => (await createAgent(agentOptions)).agent, { generateImages: generate });
}

function copilotInference(data: SessionEventPayload<"assistant.usage">["data"], agentId: string | undefined): InferenceCall {
  const details = definedFields({
    agentId,
    initiator: data.initiator,
    interactionType: data.interactionType,
    responseModel: data.responseModel,
    providerCallId: data.providerCallId,
    serviceRequestId: data.serviceRequestId,
    reasoningEffort: data.reasoningEffort,
    timeToFirstTokenMs: data.timeToFirstTokenMs,
    isAuto: data.isAuto,
    isByok: data.isByok,
    contentFilterTriggered: data.contentFilterTriggered,
  });
  return {
    engine: "copilot",
    model: data.model,
    provider: data.modelProvider ?? data.provider?.id,
    id: data.apiCallId,
    inputTokens: data.inputTokens,
    outputTokens: data.outputTokens,
    cacheReadTokens: data.cacheReadTokens,
    cacheWriteTokens: data.cacheWriteTokens,
    reasoningTokens: data.reasoningTokens,
    cost: data.cost,
    durationMs: data.duration,
    stopReason: data.finishReason,
    ...(Object.keys(details).length > 0 && { details }),
  };
}

function definedFields<T extends Record<string, unknown>>(value: T): T {
  return Object.fromEntries(Object.entries(value).filter(([, entry]) => entry !== undefined)) as T;
}

export function normalizeResponseSchema(schema: JsonSchemaObject): JsonSchemaObject {
  const result = { ...schema };
  const properties = schema["properties"];
  if (isJsonSchemaObject(properties)) {
    result["properties"] = Object.fromEntries(Object.entries(properties).map(([key, value]) =>
      [key, isJsonSchemaObject(value) ? normalizeResponseSchema(value) : value]));
    if (schema["type"] === "object" && schema["additionalProperties"] === undefined) {
      result["additionalProperties"] = false;
    }
  }
  for (const key of ["items", "additionalProperties"]) {
    const value = schema[key];
    if (isJsonSchemaObject(value)) {
      result[key] = normalizeResponseSchema(value);
    }
  }
  for (const key of ["anyOf", "oneOf", "allOf"]) {
    const value = schema[key];
    if (Array.isArray(value)) result[key] = value.map((item: unknown) => isJsonSchemaObject(item) ? normalizeResponseSchema(item) : item);
  }
  return result;
}

function isJsonSchemaObject(value: unknown): value is JsonSchemaObject {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function jsonl(value: unknown): string {
  try {
    return JSON.stringify(value, (_, v) => {
      if (typeof v === "bigint") {
        return v.toString();
      }
      if (v instanceof Error) {
        return { name: v.name, message: v.message, stack: v.stack };
      }
      return v;
    });
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    return JSON.stringify(rigEvent("logger.error", { error: reason }));
  }
}

function rigEvent(type: string, data?: unknown): { type: string; data?: unknown; created_at: number; timestamp: number } {
  return { type: `rig.${type}`, data, created_at: Date.now(), timestamp: performance.now() };
}

function writeDebugLine(line: string): void {
  const buffer = Buffer.from(line);
  let offset = 0;
  while (offset < buffer.length) {
    const written = writeSync(process.stderr.fd, buffer, offset, buffer.length - offset);
    if (written === 0) {
      throw new Error("Unable to write debug event");
    }
    offset += written;
  }
}

export type DebugLogger = {
  (details?: unknown | (() => unknown)): void;
  readonly enabled: boolean;
};

function debugPatternMatches(pattern: string, category: string): boolean {
  if (pattern === "*") {
    return true;
  }
  if (!pattern.includes("*")) {
    return category === pattern || category.startsWith(`${pattern}:`);
  }
  const expression = pattern
    .split("*")
    .map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .join(".*");
  return new RegExp(`^${expression}$`).test(category);
}

function debugEnabled(category: string): boolean {
  const patterns = (process.env["RIG_DEBUG"] ?? "")
    .split(/[\s,]+/)
    .map((pattern) => pattern.trim())
    .filter(Boolean);
  if (!category || patterns.length === 0) {
    return false;
  }
  const excluded = patterns
    .filter((pattern) => pattern.startsWith("-"))
    .some((pattern) => debugPatternMatches(pattern.slice(1), category));
  if (excluded) {
    return false;
  }
  return patterns
    .filter((pattern) => !pattern.startsWith("-"))
    .some((pattern) => debugPatternMatches(pattern, category));
}

export function debug(category: string): DebugLogger {
  const logger = (details?: unknown | (() => unknown)): void => {
    if (!debugEnabled(category)) {
      return;
    }
    try {
      const data = typeof details === "function" ? details() : details;
      writeDebugLine(`${jsonl(rigEvent(category, data))}\n`);
    } catch {
      // Debugging must not affect rig execution.
    }
  };
  Object.defineProperty(logger, "enabled", { get: () => debugEnabled(category) });
  return logger as DebugLogger;
}

const debugEngineSelect = debug("engine:select");
const debugCopilotCreate = debug("engine:copilot:create");
const debugCopilotEvent = debug("engine:copilot:event");
const debugCopilotAsk = debug("engine:copilot:ask");
const debugCopilotResponse = debug("engine:copilot:response");
const debugCopilotClose = debug("engine:copilot:close");
const debugAgentInvoke = debug("agent:invoke");
const debugAgentTurn = debug("agent:turn");
const debugAgentResponse = debug("agent:response");
const debugAgentError = debug("agent:error");
const debugAgentComplete = debug("agent:complete");
const debugAgentRetry = debug("agent:retry");
const debugAgentFailure = debug("agent:failure");
const debugAgentClose = debug("agent:close");
const debugAgentTools = debug("agent:tools");
const debugAgentParse = debug("agent:parse");
const debugLauncherStart = debug("launcher:start");
const debugLauncherProgram = debug("launcher:program");
const debugLauncherTypecheck = debug("launcher:typecheck");
const debugLauncherResult = debug("launcher:result");
const debugWorkflowEvent = debug("workflow:event");
const debugInference = debug("inference");

/**
 * One model inference call reported by an engine.  Token counts follow one
 * convention across engines: `inputTokens` includes cache-read and cache-write
 * tokens, and `outputTokens` includes reasoning tokens.  Engines that report
 * only an aggregate over several API requests set `requests` to that count.
 */
export type InferenceCall = {
  engine: string;
  model?: string | undefined;
  provider?: string | undefined;
  /** Provider-issued response or request identifier. */
  id?: string | undefined;
  inputTokens?: number | undefined;
  outputTokens?: number | undefined;
  cacheReadTokens?: number | undefined;
  cacheWriteTokens?: number | undefined;
  reasoningTokens?: number | undefined;
  totalTokens?: number | undefined;
  /** Engine-reported cost in the engine's own unit (for example Copilot premium-request multiplier or USD). */
  cost?: number | undefined;
  durationMs?: number | undefined;
  stopReason?: string | undefined;
  requests?: number | undefined;
  /** Extra engine-specific fields worth keeping in the trace. */
  details?: Record<string, unknown> | undefined;
};

/** Running totals of the inference calls made within an agent call or workflow run. */
export type InferenceUsage = {
  calls: number;
  requests: number;
  inputTokens: number;
  outputTokens: number;
  cacheReadTokens: number;
  cacheWriteTokens: number;
  reasoningTokens: number;
  cost?: number;
  durationMs?: number;
};

type InferenceScope = {
  parent: InferenceScope | undefined;
  fields: Record<string, unknown>;
  usage: InferenceUsage;
};

const inferenceStore = new AsyncLocalStorage<InferenceScope>();

function emptyInferenceUsage(): InferenceUsage {
  return { calls: 0, requests: 0, inputTokens: 0, outputTokens: 0, cacheReadTokens: 0, cacheWriteTokens: 0, reasoningTokens: 0 };
}

function runInferenceScope<T>(
  fields: Record<string, unknown>,
  body: (scope: InferenceScope) => T,
  usage: InferenceUsage = emptyInferenceUsage(),
): T {
  const scope: InferenceScope = { parent: inferenceStore.getStore(), fields, usage };
  return inferenceStore.run(scope, () => body(scope));
}

function usageFields(usage: InferenceUsage): { usage?: InferenceUsage } {
  return usage.calls > 0 ? { usage: { ...usage } } : {};
}

function finiteNumber(value: unknown): number | undefined {
  return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}

function recordInference(scope: InferenceScope | undefined, call: InferenceCall): void {
  const context: Record<string, unknown> = {};
  const scopes: InferenceScope[] = [];
  for (let current = scope; current; current = current.parent) {
    scopes.push(current);
  }
  for (const current of scopes.reverse()) {
    Object.assign(context, current.fields);
  }
  debugInference(() => ({ ...context, ...definedFields(call) }));
  for (const current of scopes) {
    const usage = current.usage;
    usage.calls += 1;
    usage.requests += finiteNumber(call.requests) ?? 1;
    usage.inputTokens += finiteNumber(call.inputTokens) ?? 0;
    usage.outputTokens += finiteNumber(call.outputTokens) ?? 0;
    usage.cacheReadTokens += finiteNumber(call.cacheReadTokens) ?? 0;
    usage.cacheWriteTokens += finiteNumber(call.cacheWriteTokens) ?? 0;
    usage.reasoningTokens += finiteNumber(call.reasoningTokens) ?? 0;
    const cost = finiteNumber(call.cost);
    if (cost !== undefined) usage.cost = (usage.cost ?? 0) + cost;
    const durationMs = finiteNumber(call.durationMs);
    if (durationMs !== undefined) usage.durationMs = (usage.durationMs ?? 0) + durationMs;
  }
}

type InferenceReport = InferenceCall | (() => InferenceCall | undefined);

function reportInference(scope: InferenceScope | undefined, report: InferenceReport): void {
  try {
    const call = typeof report === "function" ? report() : report;
    if (call !== undefined) {
      recordInference(scope, call);
    }
  } catch {
    // Tracing must not affect rig execution, even when an engine payload is malformed.
  }
}

/**
 * Reports one model inference call to the trace (`RIG_DEBUG=inference`) and
 * to the usage totals of the enclosing agent call and workflow run.  Engines
 * call this for every model request they can observe; pass a thunk when
 * extracting fields from an engine payload could throw.
 */
export function traceInference(report: InferenceReport): void {
  reportInference(inferenceStore.getStore(), report);
}

/**
 * Captures the current agent/workflow attribution and returns a reporter bound
 * to it, for engines whose usage events arrive outside the caller's async
 * context (for example SDK event callbacks).
 */
export function inferenceTracer(): (report: InferenceReport) => void {
  const scope = inferenceStore.getStore();
  return (report) => reportInference(scope, report);
}

export type AgentAddonContext = {
  spec: NormalizedAgentSpec<any, any>;
  agent: Agent;
  input: unknown;
  outputSchema: Schema;
  signal: AbortSignal | undefined;
  turn: number;
  maxTurns: number;
  prompt: string;
  response?: string;
  completed: boolean;
  output?: unknown;
  nextPrompt?: string;
  error?: unknown;
};
/**
 * Middleware function that wraps each agent turn.  Addons are called in
 * declaration order; each must call `await next()` to continue the chain (or
 * the terminal `runtimeAgent.ask`).
 *
 * **Control-flow fields** — set on `context` after `await next()` returns:
 * - `context.completed = true` + `context.output` — short-circuit; return
 *   `output` immediately without further turns.
 * - `context.nextPrompt` — replace the prompt for the next turn; the harness
 *   loops back to turn N+1 with the new prompt.
 * - `context.error` — abort the agent and rethrow this value as the error.
 * - Leave all fields unchanged to let the harness parse and validate
 *   `context.response` with the declared output schema as normal.
 *
 * @example
 * // Custom repair addon: retry up to maxTurns with the schema error appended
 * const repairAddon: AgentAddon = async (ctx, next) => {
 *   await next();
 *   if (ctx.completed || ctx.response === undefined) return;
 *   const analysis = analyzeResponse(ctx.response, ctx.outputSchema, ctx.spec.name, ctx.turn);
 *   if (analysis.ok) {
 *     ctx.completed = true;
 *     ctx.output = analysis.output;
 *   } else if (ctx.turn < ctx.maxTurns) {
 *     ctx.nextPrompt = defaultRepairPrompt(ctx.spec, analysis.error);
 *   } else {
 *     ctx.error = analysis.error;
 *   }
 * };
 */
export type AgentAddon = (
  context: AgentAddonContext,
  next: () => Promise<void>,
) => void | Promise<void>;
/** Options for the {@link steering} addon. */
export type SteeringOptions = {
  /** Warning message appended to the prompt on the last available turn. Defaults to a generic "you are running out of turns" notice. */
  message?: string;
};
/** Options for the {@link timeout} addon. */
export type TimeoutOptions = {
  /** Maximum milliseconds to wait for a single agent turn before raising an `AbortError`. */
  timeout: number;
};
/** Callback invoked once per unique {@link Agent} instance when {@link oncePerAgent} is used. */
export type AgentRegistration = (
  agent: Agent,
  context: AgentAddonContext,
) => void | Promise<void>;
export type ToolHandler<TArgs = unknown> = (args: TArgs) => unknown | Promise<unknown>;
export type ToolParameters = Schema | Record<string, unknown>;
export type Tool<TArgs = unknown> = ToolConfig<TArgs> & { name: string };
export type ToolConfig<TArgs = unknown> = {
  description?: string;
  parameters?: ToolParameters;
  handler?: ToolHandler<TArgs>;
  overridesBuiltInTool?: boolean;
  skipPermission?: boolean;
};
type InferToolArgs<TParameters extends ToolParameters> = TParameters extends Schema ? InferSchema<TParameters> : unknown;

export function defineTool<const TParameters extends ToolParameters>(
  name: string,
  config: Omit<ToolConfig<InferToolArgs<TParameters>>, "parameters"> & { parameters: TParameters },
): Tool<InferToolArgs<TParameters>>;
export function defineTool<T = unknown>(name: string, config: ToolConfig<T>): Tool<T>;
export function defineTool(name: string, config: ToolConfig<any>): Tool<any> {
  return {
    name,
    ...normalizeToolConfig(config),
    parameters: normalizeToolParameters(config.parameters),
  };
}

export type AgentSpec<Input extends Schema = StringSchema, Output extends Schema = StringSchema> = {
  /** Human-readable name used in error messages and JSONL event logs. Defaults to `"agent"`. */
  name?: string;
  /** Natural-language task description rendered into the `<instructions>` prompt section. */
  instructions?: string | PromptBuilder;
  /** Schema describing the agent's input value. Defaults to `s.string`. */
  input?: Input;
  /** Schema describing the agent's expected output. The harness validates and retries until it matches. Defaults to `s.string`. */
  output?: Output;
  /** Model identifier passed to the engine, e.g. `"mini"`, `"gpt-5"`, `"claude-sonnet"`. Defaults to `"small"`. */
  model?: string;
  /** Maximum number of turns (initial + repair retries). Defaults to `4`. */
  maxTurns?: number;
  /** Middleware addons that wrap each turn's ask/response cycle, e.g. `repair()`, `steering()`. */
  addons?: AgentAddon | AgentAddon[];
  /** Named sub-agents available for delegation from this agent's prompt. */
  agents?: Record<string, AgentFn<any, any>>;
  /** Optional system message forwarded to the underlying engine session. */
  systemMessage?: unknown;
  /** Tool definitions exposed to the engine session for function-calling. */
  tools?: Tool<any>[];
};
/** Internal normalized variant with a guaranteed resolved name. */
type NormalizedAgentSpec<Input extends Schema = StringSchema, Output extends Schema = StringSchema> = AgentSpec<Input, Output> & { name: string };

export type CallOptions = {
  /** AbortSignal that cancels the in-flight agent turn. Also composable with `timeout`. */
  signal?: AbortSignal;
  /** Milliseconds before the agent turn is automatically aborted with a timeout error. */
  timeout?: number;
  /** Model identifier that overrides the agent's default `model` for this call only. */
  model?: string;
  /** Maximum turns override for this call, taking precedence over the agent's `maxTurns`. */
  maxTurns?: number;
};

export type LaunchOptions = {
  cwd?: string;
  startServer?: boolean;
  typecheck?: boolean;
};

export type LauncherIo = {
  stdin: NodeJS.ReadableStream;
  stdout: NodeJS.WritableStream;
};

export type AgentFn<Input = unknown, Output = unknown> = ((input: AgentInputValue<Input>, options?: CallOptions) => Promise<Output>) & {
  /** Resolved name used in logs and error messages. */
  agentName: string;
  /** The resolved input schema for this agent. */
  inputSchema: Schema;
  /** The resolved output schema for this agent. */
  outputSchema: Schema;
  /** The fully normalized spec used to construct this agent. */
  spec: NormalizedAgentSpec<any, any>;
  _namespace: string;
  /**
   * Appends one or more addon middleware to this agent and returns the same
   * `AgentFn`.  Addons are applied in the order they are registered and wrap
   * each turn's ask/response cycle.
   *
   * @example
   * const worker = agent({ model: "mini", instructions: "..." });
   * worker.use(timeout({ timeout: 5_000 }));
   */
  use: (addons: AgentAddon | AgentAddon[]) => AgentFn<Input, Output>;
};

export type PromptIntentOptions = {
  /** Working directory for the command. Serialized into the `Options` block shown to the LLM. */
  cwd?: string;
  /** Environment variable overrides for the command. Serialized into the `Options` block shown to the LLM. */
  env?: Record<string, string>;
  /** Maximum milliseconds the command may run. Serialized into the `Options` block shown to the LLM. */
  timeout?: number;
  /** Human-readable explanation of why the command is needed. Serialized into the `Options` block shown to the LLM to aid the runtime in understanding intent. */
  purpose?: string;
  /** Abort signal. **Not** serialized into the prompt; used only for in-process cancellation. */
  signal?: AbortSignal;
};

export type PromptIntent = {
  __rig: "prompt";
  id: string;
  mode: "prompt.text" | "prompt.read" | "prompt.write" | "prompt.glob" | "prompt.readOptional" | "prompt.env" | "prompt.writeOutput" | "prompt.writeInput" | "prompt.readAll" | "prompt.readInput" | "prompt.readAllInput" | "prompt.bashEach";
  command?: string;
  path?: string;
  pathField?: string;
  paths?: string[];
  contents?: string;
  pattern?: string;
  fallback?: string;
  field?: string;
  options?: Omit<PromptIntentOptions, "signal">;
};

let nextPromptIntentId = 1;

type PromptHelpers = {
  (): PromptBuilder;
  (strings: TemplateStringsArray, ...values: unknown[]): PromptBuilder;
  /**
   * Declarative intent that instructs the LLM to run `command` in a shell and
   * substitute the stdout into the prompt.  The command is **not** executed
   * in-process by the rig harness; it is expanded into a natural-language
   * instruction that the Copilot runtime resolves when it processes the prompt.
   *
   * Backslashes in the string must be escaped as in any TypeScript string literal
   * (e.g. `"grep -E 'foo\\|bar'"` to match `foo|bar`).  When the command
   * contains many backslashes or regex alternations, use `p.bashRaw\`...\`` to
   * write the command verbatim without any TypeScript escaping.
   *
   * @example
   * input: { diff: p.bash("git diff --stat") }
   * // For commands with backslashes, prefer p.bashRaw:
   * input: { matches: p.bashRaw`grep -rn 'app\.get\|app\.post' src/` }
   */
  bash(command: string, options?: PromptIntentOptions): PromptIntent;
  /**
   * Declarative intent that instructs the LLM to run a shell command, using a
   * tagged template literal to avoid TypeScript string-escape issues with
   * backslashes and special characters.  The command is **not** executed
   * in-process; it is expanded into a natural-language instruction resolved by
   * the Copilot runtime.
   *
   * @example
   * // Avoids double-escaping backslashes in regex patterns:
   * input: { matches: p.bashRaw`grep -rn 'app\.get\|app\.post' src/` }
   */
  bashRaw(strings: TemplateStringsArray, ...values: unknown[]): PromptIntent;
  /**
   * Declarative intent that instructs the LLM to read the file at `path` and
   * substitute its contents into the prompt.  The file is **not** read
   * in-process; resolution happens inside the Copilot runtime.
   *
   * @example
   * input: { source: p.read("src/index.ts") }
   */
  read(path: string, options?: PromptIntentOptions): PromptIntent;
  /**
   * Declarative intent that instructs the LLM to read the file at `path` if it
   * exists and substitute its contents into the prompt.  If the file does not
   * exist, the `fallback` string (default `""`) is used instead.  The file is
   * **not** read in-process; resolution happens inside the Copilot runtime.
   *
   * @example
   * input: { config: p.readOptional(".eslintrc.json") }
   * input: { config: p.readOptional(".eslintrc.json", "{}") }
   */
  readOptional(path: string, fallback?: string, options?: PromptIntentOptions): PromptIntent;
  /**
   * Declarative intent that instructs the LLM to read the environment variable
   * `name` and substitute its value into the prompt.  If the variable is not
   * set, the `fallback` string (default `""`) is used instead.  The variable is
   * **not** read in-process; resolution happens inside the Copilot runtime.
   *
   * @example
   * input: { token: p.env("GITHUB_TOKEN") }
   * input: { token: p.env("GITHUB_TOKEN", "unset") }
   */
  env(name: string, fallback?: string, options?: PromptIntentOptions): PromptIntent;
  /**
   * Declarative intent that instructs the LLM to write `contents` to `path`.
   * The write is **not** performed in-process; it is resolved by the Copilot
   * runtime when the prompt is processed.
   *
   * **This helper does not return the file path or contents as a string.**
   * When used in a template expression (e.g. `${p.write(...)}`) it contributes
   * a write-file instruction to the prompt — it does not expand to the path.
   * If the output schema needs to reference the written path, hard-code the
   * path string in the agent's output instead of reading it from this call.
   *
   * @example
   * // Writes the file; agent must hard-code "README.md" in output, not read it from here:
   * instructions: p`Write a summary: ${p.write("README.md", draft)}`
   * output: s.object({ writtenTo: s.string })  // agent infers "README.md"
   */
  write(path: string, contents: string, options?: PromptIntentOptions): PromptIntent;
  /**
   * Declarative intent that instructs the LLM to write the value of output field
   * `field` to the file at `path` after generating the response.  The write is
   * **not** performed in-process; it is resolved by the Copilot runtime after the
   * agent produces its structured output.
   *
   * Use this instead of `p.write` when the content to be written is the
   * LLM-generated value of an output field — it wires the output field directly
   * to the target file path so the harness can perform the write automatically.
   *
   * @example
   * // Writes the "report" output field to "todo-report.md" after generation:
   * instructions: p`Scan for TODO comments. ${p.writeOutput("report", "todo-report.md")}`
   * output: s.object({ report: s.string })
   */
  writeOutput(field: string, path: string, options?: PromptIntentOptions): PromptIntent;
  /**
   * Declarative intent that instructs the LLM to list files matching `pattern`
   * and substitute the results into the prompt.  Resolution happens inside the
   * Copilot runtime; no in-process glob expansion occurs.
   *
   * @example
   * input: { files: p.glob("src/**\/*.ts") }
   */
  glob(pattern: string, options?: PromptIntentOptions): PromptIntent;
  /**
   * Declarative intent that instructs the LLM to read all files in `paths` and
   * concatenate their contents into a single prompt block.  Resolution happens
   * inside the Copilot runtime; no in-process file reading occurs.
   *
   * Use this instead of `p.bash("cat file1 file2 ...")` or repeated `p.read`
   * calls when you want to include the full contents of a known set of files
   * as a single context block.
   *
   * @example
   * input: { sources: p.readAll(["src/index.ts", "src/utils.ts"]) }
   * // In a template:
   * instructions: p`Review all source files: ${p.readAll(["src/a.ts", "src/b.ts"])}`
   */
  readAll(paths: string[], options?: PromptIntentOptions): PromptIntent;
  /**
   * Declarative intent that instructs the LLM to read the file at the path
   * provided by the named input field and substitute its contents into the
   * prompt.  Use this when a subagent receives a file path as an input field
   * and needs to read that file — `p.read(...)` requires a literal string, but
   * `p.readInput("field")` defers path resolution to the value of
   * `input.<field>` at runtime.
   *
   * @example
   * // Subagent that reads the file path supplied by its caller:
   * const fileAnalyzer = agent({
   *   input: s.object({ path: s.string }),
   *   instructions: p`Analyze the file: ${p.readInput("path")}`,
   *   output: s.object({ summary: s.string }),
   * });
   */
  readInput(field: string, options?: PromptIntentOptions): PromptIntent;
  /**
   * Declarative intent that instructs the LLM to read all files at the paths
   * provided by the named input field (an array of paths) and concatenate their
   * contents into a single prompt block.  Use this when a subagent receives an
   * array of file paths as an input field and needs to read all of them —
   * `p.readAll(...)` requires a literal array, but `p.readAllInput("field")`
   * defers path resolution to the value of `input.<field>` at runtime.
   *
   * @example
   * // Subagent that reads all file paths supplied by its caller:
   * const fileAnnotator = agent({
   *   input: s.object({ files: s.array(s.path) }),
   *   instructions: p`Annotate all files: ${p.readAllInput("files")}`,
   *   output: s.object({ annotations: s.array(s.string) }),
   * });
   */
  readAllInput(field: string, options?: PromptIntentOptions): PromptIntent;
  /**
   * Declarative intent that instructs the LLM to run `template` once per
   * element in the array at input field `inputArrayField`, substituting `{}`
   * with each element, and to collect all results.  Neither the template nor
   * the iteration is executed in-process; the harness expands this into a
   * natural-language instruction resolved by the Copilot runtime.
   *
   * Use this when a uniform shell command must be run for every element in a
   * caller-supplied string array — for example, probing each URL in a list.
   * Use `{}` as the element placeholder inside the template string.
   *
   * @example
   * // Run curl once per URL in input.endpoints:
   * const healthProbe = agent({
   *   input: s.object({ endpoints: s.array(s.url) }),
   *   instructions: p`Probe each endpoint: ${p.bashEach("curl -s -o /dev/null -w '%{http_code}' {} --max-time 5", "endpoints")}`,
   *   output: s.object({ results: s.array(s.object({ url: s.url, status: s.string })) }),
   * });
   */
  bashEach(template: string, inputArrayField: string, options?: PromptIntentOptions): PromptIntent;
  /**
   * Declarative intent that instructs the LLM to write the value of output
   * field `contentOutputField` to the file at the path provided by input field
   * `inputPathField` after generating the response.  Use this instead of
   * `p.writeOutput(field, path)` when the destination path is caller-supplied
   * rather than a static string known at definition time.
   *
   * @example
   * // Write the generated report to the path supplied by the caller:
   * const renderer = agent({
   *   input: s.object({ outputPath: s.path }),
   *   instructions: p`Render the changelog. ${p.writeInput("outputPath", "rendered")}`,
   *   output: s.object({ rendered: s.string }),
   * });
   */
  writeInput(inputPathField: string, contentOutputField: string, options?: PromptIntentOptions): PromptIntent;
  /**
   * Serializes `value` to a pretty-printed JSON string for inline use inside
   * prompt templates.  Equivalent to `JSON.stringify(value, null, 2)`.
   *
   * @example
   * const prompt = p`Context: ${p.json({ repo: "rig", stars: 42 })}`;
   */
  json(value: unknown): string;
  /**
   * Returns the string `"input.<field>"` for explicit, documented reference to
   * a caller-supplied input field in prompt prose.  Use this instead of the
   * opaque `${"input.fieldName"}` literal when you need to tell the model to
   * use a non-path input value — for example, to reference an array of file
   * paths or a string value in the instructions.
   *
   * For reading the **file contents** of a path held in an input field, use
   * `p.readInput(field)` instead.
   *
   * @example
   * // Reference a caller-supplied array of config files in the prompt:
   * instructions: p`Merge the JSON config files listed in ${p.inputField("files")}.`
   */
  inputField(field: string): string;
  /**
   * Creates a named prompt variable binding.  The variable's value is
   * rendered into the prompt at the interpolation site, and the `name` is
   * stored in `PromptBuilder.vars` for later retrieval with `.get(name)`.
   *
   * Useful when you want to pass a computed value into a template and also
   * access it by name from an addon or post-processing step.
   *
   * @example
   * const builder = p`Summarize: ${p.var("content", p.read("README.md"))}`;
   * // builder.get("content") returns the PromptIntent for README.md
   */
  var<T>(name: string, value: T): PromptVariable<T>;
  /**
   * Wraps `body` in a fenced Markdown code block for `language`.  If `body`
   * is a `PromptIntent` or `PromptBuilder`, it is rendered to text first.
   *
   * Use this to present source code, shell output, or structured data to the
   * model in a clearly delimited block that highlights the language.
   *
   * @example
   * instructions: p`Review this TypeScript: ${p.region("typescript", p.read("src/index.ts"))}`
   * // expands to:
   * // Review this TypeScript:
   * // ```typescript
   * // <file contents>
   * // ```
   */
  region(language: string, body: unknown): string;
};

export type PromptVariable<T = unknown> = {
  __rig: "prompt.var";
  name: string;
  value: T;
};

function isTemplateStringsArray(value: unknown): value is TemplateStringsArray {
  return Array.isArray(value) && Array.isArray((value as { raw?: unknown })?.raw);
}

function isPromptVariable(value: unknown): value is PromptVariable {
  return !!value && typeof value === "object" && (value as { __rig?: string }).__rig === "prompt.var";
}

function createPromptVariable<T>(name: string, value: T): PromptVariable<T> {
  return { __rig: "prompt.var", name, value };
}

function renderPromptPart(value: unknown): string {
  if (isPromptIntent(value)) {
    return renderPromptIntentValue(value);
  }
  if (value instanceof PromptBuilder) {
    return value.toString();
  }
  if (isPromptVariable(value)) {
    return renderPromptPart(value.value);
  }
  if (value === null || value === undefined) {
    return "";
  }
  if (typeof value === "string") {
    return value;
  }
  if (typeof value === "object") {
    return json(value);
  }
  return String(value);
}

function renderCodeRegion(language: string, body: unknown): string {
  const content = renderPromptPart(body);
  const normalized = content.endsWith("\n") ? content : `${content}\n`;
  return `\`\`\`${language}\n${normalized}\`\`\`\n`;
}

function normalizePromptTemplateText(text: string): string {
  if (!text.includes("\n")) {
    return text;
  }
  const lines = text.split("\n");
  while (lines.length > 0 && lines[0]?.trim() === "") {
    lines.shift();
  }
  while (lines.length > 0 && lines[lines.length - 1]?.trim() === "") {
    lines.pop();
  }
  if (lines.length === 0) {
    return "";
  }
  const indents = lines
    .filter((line) => line.trim() !== "")
    .map((line) => line.match(/^[\t ]*/)?.[0].length ?? 0);
  const minIndent = indents.length > 0 ? Math.min(...indents) : 0;
  if (minIndent <= 0) {
    return lines.join("\n");
  }
  return lines.map((line) => line.slice(minIndent)).join("\n");
}

function promptTemplateDelimiter(strings: TemplateStringsArray): string {
  let delimiter = "\u0000";
  while (strings.some((part) => part.includes(delimiter))) {
    delimiter += "\u0000";
  }
  return delimiter;
}

function promptFactory(): PromptBuilder;
function promptFactory(strings: TemplateStringsArray, ...values: unknown[]): PromptBuilder;
function promptFactory(...args: unknown[]): PromptBuilder {
  if (args.length === 0) {
    return new PromptBuilder();
  }
  if (!isTemplateStringsArray(args[0])) {
    const receivedType = args[0] === null ? "null" : typeof args[0];
    throw new TypeError(`p() expects either no arguments (for builder) or tagged template syntax like p\`...\` (received ${args.length} arg(s), first arg type: ${receivedType})`);
  }
  const strings = args[0];
  const values = args.slice(1);
  const builder = new PromptBuilder();
  const delimiter = promptTemplateDelimiter(strings);
  const normalizedStrings = normalizePromptTemplateText(strings.join(delimiter)).split(delimiter);
  for (let index = 0; index < normalizedStrings.length; index += 1) {
    builder.write(normalizedStrings[index] ?? "");
    if (index < values.length) {
      builder.write(values[index]);
    }
  }
  return builder;
}

export const p: PromptHelpers = Object.assign(
  promptFactory,
  {
    bash(command: string, options?: PromptIntentOptions): PromptIntent {
      return createPromptIntent("prompt.text", withOptions({ command }, options));
    },
    bashRaw(strings: TemplateStringsArray, ...values: unknown[]): PromptIntent {
      const command = String.raw(strings, ...(values as string[]));
      return createPromptIntent("prompt.text", { command });
    },
    read(path: string, options?: PromptIntentOptions): PromptIntent {
      return createPromptIntent("prompt.read", withOptions({ path }, options));
    },
    readOptional(path: string, fallback = "", options?: PromptIntentOptions): PromptIntent {
      return createPromptIntent("prompt.readOptional", withOptions({ path, fallback }, options));
    },
    env(name: string, fallback = "", options?: PromptIntentOptions): PromptIntent {
      return createPromptIntent("prompt.env", withOptions({ command: name, fallback }, options));
    },
    write(path: string, contents: string, options?: PromptIntentOptions): PromptIntent {
      return createPromptIntent("prompt.write", withOptions({ path, contents }, options));
    },
    writeOutput(field: string, path: string, options?: PromptIntentOptions): PromptIntent {
      return createPromptIntent("prompt.writeOutput", withOptions({ field, path }, options));
    },
    glob(pattern: string, options?: PromptIntentOptions): PromptIntent {
      return createPromptIntent("prompt.glob", withOptions({ pattern }, options));
    },
    readAll(paths: string[], options?: PromptIntentOptions): PromptIntent {
      return createPromptIntent("prompt.readAll", withOptions({ paths }, options));
    },
    readInput(field: string, options?: PromptIntentOptions): PromptIntent {
      return createPromptIntent("prompt.readInput", withOptions({ field }, options));
    },
    readAllInput(field: string, options?: PromptIntentOptions): PromptIntent {
      return createPromptIntent("prompt.readAllInput", withOptions({ field }, options));
    },
    bashEach(template: string, inputArrayField: string, options?: PromptIntentOptions): PromptIntent {
      return createPromptIntent("prompt.bashEach", withOptions({ command: template, field: inputArrayField }, options));
    },
    writeInput(inputPathField: string, contentOutputField: string, options?: PromptIntentOptions): PromptIntent {
      return createPromptIntent("prompt.writeInput", withOptions({ pathField: inputPathField, field: contentOutputField }, options));
    },
    json(value: unknown): string {
      return json(value);
    },
    inputField(field: string): string {
      return `input.${field}`;
    },
    var<T>(name: string, value: T): PromptVariable<T> {
      return createPromptVariable(name, value);
    },
    region(language: string, body: unknown): string {
      return renderCodeRegion(language, body);
    },
  },
);

export class PromptBuilder {
  readonly vars = new Map<string, PromptVariable>();
  private readonly chunks: string[] = [];

  bash(command: string, options?: PromptIntentOptions): PromptIntent {
    return p.bash(command, options);
  }

  bashRaw(strings: TemplateStringsArray, ...values: unknown[]): PromptIntent {
    return p.bashRaw(strings, ...values);
  }

  read(path: string, options?: PromptIntentOptions): PromptIntent {
    return p.read(path, options);
  }

  file(path: string, contents: string, options?: PromptIntentOptions): PromptIntent {
    return p.write(path, contents, options);
  }

  var<T>(name: string, value: T): PromptVariable<T> {
    const variable = createPromptVariable(name, value);
    this.vars.set(name, variable);
    return variable;
  }

  get<T = unknown>(name: string): T | undefined {
    return this.vars.get(name)?.value as T | undefined;
  }

  write(...values: unknown[]): this {
    this.chunks.push(values.map(renderPromptPart).join(""));
    return this;
  }

  line(...values: unknown[]): this {
    return this.write(...values, "\n");
  }

  region(language: string, body: unknown): this {
    this.chunks.push(renderCodeRegion(language, body));
    return this;
  }

  toString(): string {
    return this.chunks.join("");
  }
}

/**
 * Error thrown when an agent's response cannot be parsed as JSON or does not
 * match the declared output schema.  Surfaces in repair addons via
 * `context.error` and is re-thrown when all turns are exhausted.
 *
 * @property kind      - `"parse"` for JSON parse failures; `"validation"` for
 *                       schema mismatch.
 * @property agent     - Name of the agent that produced the invalid response.
 * @property turn      - 1-based turn number at which the failure occurred.
 * @property response  - Raw response string returned by the model.
 * @property schema    - The expected output schema at the time of failure.
 * @property schemaText - Human-readable rendering of `schema` (JSON string).
 *
 * @example
 * // Inspect the error kind inside a custom repair addon:
 * const repairAddon: AgentAddon = async (ctx, next) => {
 *   await next();
 *   if (ctx.error instanceof AgentError && ctx.error.kind === "validation") {
 *     ctx.nextPrompt = defaultRepairPrompt(ctx.spec, ctx.error);
 *   }
 * };
 */
export class AgentError extends Error {
  readonly kind: "parse" | "validation";
  readonly agent: string;
  readonly turn: number;
  readonly response: string;
  readonly schema: Schema;
  readonly schemaText: string;

  constructor(options: {
    kind: "parse" | "validation";
    agent: string;
    turn: number;
    response: string;
    schema: Schema;
    message: string;
  }) {
    super(options.message);
    this.name = "AgentError";
    this.kind = options.kind;
    this.agent = options.agent;
    this.turn = options.turn;
    this.response = options.response;
    this.schema = options.schema;
    this.schemaText = renderSchema(options.schema);
  }
}

const DEFAULT_STEERING_WARNING = "You are running out of turns. This is your final attempt before reaching the turn limit. Please correct your output now.";

export function steering(options: SteeringOptions = {}): AgentAddon {
  const message = options.message ?? DEFAULT_STEERING_WARNING;
  return async (context, next) => {
    await next();
    if (context.nextPrompt && context.turn + 1 === context.maxTurns) {
      context.nextPrompt = `${context.nextPrompt}\n${message}`;
    }
  };
}

export function repair(): AgentAddon {
  return async (context, next) => {
    await next();
    if (context.completed || context.error !== undefined || context.nextPrompt !== undefined) {
      return;
    }
    if (context.response === undefined) {
      return;
    }
    const analysis = analyzeResponse(context.response, context.outputSchema, context.spec.name, context.turn);
    if (analysis.ok) {
      context.completed = true;
      context.output = analysis.output;
      return;
    }
    if (context.turn >= context.maxTurns) {
      context.error = analysis.error;
      return;
    }
    context.nextPrompt = defaultRepairPrompt(context.spec, analysis.error);
  };
}

export function timeout(options: TimeoutOptions): AgentAddon {
  return async (context, next) => {
    context.signal = timeoutSignal(context.signal, options.timeout);
    await next();
  };
}

export function oncePerAgent(register: AgentRegistration): AgentAddon {
  const seen = new WeakSet<Agent>();
  return async (context, next) => {
    if (!seen.has(context.agent)) {
      await register(context.agent, context);
      seen.add(context.agent);
    }
    await next();
  };
}


let currentAgentFactory: AgentFactory = defaultAgentFactory();

/**
 * Mounts an engine and executes a rig program file.
 * Relative paths are resolved from `options.cwd` (or process cwd).
 */
export async function launchRigProgram(programPath: string, options: LaunchOptions = {}): Promise<void> {
  const cwd = options.cwd ?? process.cwd();
  const resolvedPath = isAbsolute(programPath) ? programPath : resolve(cwd, programPath);

  debugLauncherProgram({ mode: "import", program: resolvedPath, cwd, server: options.startServer === true });
  configureAgent(defaultAgentFactory({ cwd, ...(options.startServer ? { startServer: true } : {}) }));
  await runInRootWorkflow("launcher-program", async () => {
    await import(pathToFileURL(resolvedPath).href);
  });
}

async function readStdin(stream: NodeJS.ReadableStream): Promise<string> {
  const chunks: string[] = [];
  for await (const chunk of stream) {
    chunks.push(typeof chunk === "string" ? chunk : chunk.toString());
  }
  return chunks.join("");
}

function resolveCopilotOptions(cwd: string, options: LaunchOptions): { workingDirectory: string } | { workingDirectory: string; server: true } {
  return options.startServer ? { workingDirectory: cwd, server: true } : { workingDirectory: cwd };
}

function asRootAgent(value: unknown): AgentFn | undefined {
  if (typeof value !== "function") {
    return undefined;
  }
  const candidate = value as Partial<AgentFn>;
  if (!candidate.inputSchema || !candidate.outputSchema) {
    return undefined;
  }
  return value as AgentFn;
}

function isWorkflow(value: unknown): value is Workflow<unknown, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    "meta" in value &&
    typeof (value as Record<string, unknown>)["meta"] === "object" &&
    "body" in value &&
    typeof (value as Record<string, unknown>)["body"] === "function"
  );
}

/**
 * Normalizes supported launcher root exports to an agent function.
 * Strings and prompt builders are wrapped in a default agent.
 * Workflow objects are wrapped in a runWorkflow call.
 */
function asRootProgram(value: unknown, name: string): AgentFn | undefined {
  const rootAgent = asRootAgent(value);
  if (rootAgent) {
    return rootAgent;
  }
  if (isWorkflow(value)) {
    const w = value;
    const hasInput = "inputSchema" in w;
    const inputSchema: Schema = hasInput ? (w.inputSchema as Schema) : defaultStringSchema;
    const fn = Object.assign(
      async (input: unknown) => {
        const args = hasInput ? input : undefined;
        const ambient = currentWorkflow();
        // Nest into the launcher's root run so limits, budget, and events are shared.
        return ambient ? ambient.call.workflow(w, args) : runWorkflow(w, { args });
      },
      {
        inputSchema,
        outputSchema: defaultStringSchema as Schema,
        agentName: w.meta.name,
      },
    );
    return fn as unknown as AgentFn;
  }
  if (typeof value === "string" || value instanceof PromptBuilder) {
    return agent({ name, instructions: value }) as AgentFn;
  }
  return undefined;
}

/**
 * Runs a launcher program inside a workflow run so a program that exports an
 * agent (or a plain prompt) can still use top-level workflow constructs such as
 * `phase()` and `log()`.  Module evaluation happens inside `body`, so top-level
 * program statements observe the ambient run too.
 */
async function runInRootWorkflow<Output>(name: string, body: () => Promise<Output>): Promise<Output> {
  return runWorkflow<undefined, Output>(
    { meta: { name, description: "Rig program root" }, body },
    { onEvent: (event) => debugWorkflowEvent(event) },
  );
}

function noInputInvocation(agentFn: AgentFn): unknown | undefined {
  const schema = agentFn.inputSchema;
  if ("type" in schema && schema.type === "string") {
    return "";
  }
  if (!("properties" in schema)) {
    return undefined;
  }
  const keys = Object.keys(schema.properties);
  if (keys.length === 0) {
    return {};
  }
  if (
    keys.length === 1
    && "text" in schema.properties
    && "type" in (schema.properties.text as Schema)
    && (schema.properties.text as StringSchema).type === "string"
  ) {
    return { text: "" };
  }
  return undefined;
}

function withInjectedRigImport(programCode: string): string {
  if (/\bfrom\s*["']rig["']/.test(programCode)) {
    return programCode;
  }
  const names: string[] = [];
  if (/\bagent\s*\(/u.test(programCode)) {
    names.push("agent");
  }
  if (/\bp(?:\s*`|\s*\.)/u.test(programCode)) {
    names.push("p");
  }
  if (/\bs\s*\./u.test(programCode)) {
    names.push("s");
  }
  if (names.length === 0) {
    return `import "rig";\n\n${programCode}`;
  }
  return `import { ${names.join(", ")} } from "rig";\n\n${programCode}`;
}

function withInjectedDefaultRootAgent(programCode: string): string {
  if (/\bexport\s+default\b/.test(programCode)) {
    return programCode;
  }
  const firstAgentAssignment = programCode.match(
    /^\s*(?:const|let|var)\s+([$_\p{ID_Start}][$_\p{ID_Continue}]*)\s*=\s*agent\s*\(/mu,
  );
  if (!firstAgentAssignment) {
    return programCode;
  }
  return `${programCode}\n\nexport default ${firstAgentAssignment[1]};\n`;
}

function coerceStdinInput(agentFn: AgentFn, text: string): unknown {
  const schema = agentFn.inputSchema;
  if ("type" in schema && schema.type === "string") {
    return text;
  }
  if ("properties" in schema && "text" in schema.properties) {
    return { text };
  }
  try {
    return JSON.parse(text);
  } catch {
    throw new Error("Expected stdin to contain JSON for the root agent input schema.");
  }
}

function renderStdout(value: unknown): string {
  if (typeof value === "string") {
    return value;
  }
  if (
    value
    && typeof value === "object"
    && "text" in value
    && typeof (value as { text: unknown }).text === "string"
  ) {
    return (value as { text: string }).text;
  }
  return JSON.stringify(value);
}

async function hasEsmPackageContext(filePath: string): Promise<boolean> {
  let dir = dirname(filePath);
  while (true) {
    const pkgPath = resolve(dir, "package.json");
    try {
      const content = await readFile(pkgPath, "utf8");
      const pkg = JSON.parse(content) as { type?: string };
      return pkg.type === "module";
    } catch {
      // Not found or not parseable; try parent directory.
    }
    const parent = dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  return false;
}

async function typecheckProgram(programPath: string, cwd: string, displayPath = programPath): Promise<void> {
  debugLauncherTypecheck({ phase: "start", program: displayPath, cwd });
  const execFileAsync = promisify(execFile);
  const skillTsconfigPath = resolve(dirname(fileURLToPath(import.meta.url)), "tsconfig.json");
  const candidateTsconfigPaths = [resolve(cwd, "tsconfig.json"), skillTsconfigPath];
  let baseTsconfigPath: string | undefined;
  for (const tsconfigPath of candidateTsconfigPaths) {
    try {
      await access(tsconfigPath);
      baseTsconfigPath = tsconfigPath;
      break;
    } catch {
      // Try the next candidate.
    }
  }
  if (!baseTsconfigPath) {
    throw new Error(
      `Typecheck mode requires tsconfig.json at one of: ${candidateTsconfigPaths.join(", ")}`,
    );
  }
  let compilerPath: string | undefined;
  for (const context of [resolve(cwd, "package.json"), import.meta.url]) {
    try {
      const compilerPackage = createRequire(context).resolve("typescript/package.json");
      compilerPath = resolve(dirname(compilerPackage), "bin", "tsc");
      break;
    } catch (error) {
      if (!(error instanceof Error && "code" in error && error.code === "MODULE_NOT_FOUND")) throw error;
    }
  }
  if (!compilerPath) {
    throw new Error("Typecheck mode requires a preinstalled TypeScript compiler in the workspace or skill dependencies.");
  }
  const tempRoot = resolve(cwd, ".tmp");
  await mkdir(tempRoot, { recursive: true });
  const tempDir = await mkdtemp(resolve(tempRoot, "rig-typecheck-"));
  const projectPath = resolve(tempDir, "tsconfig.typecheck.json");
  try {
    // For .ts files outside an ESM package context, use a shadow .mts file so
    // TypeScript treats the program as ESM without requiring a package.json change.
    const inEsmContext = await hasEsmPackageContext(programPath);
    let checkPath = programPath;
    let shadowPath: string | undefined;
    if (!inEsmContext && programPath.endsWith(".ts")) {
      shadowPath = resolve(tempDir, "program.mts");
      const content = await readFile(programPath, "utf8");
      await writeFile(shadowPath, content, "utf8");
      checkPath = shadowPath;
    }
    await writeFile(projectPath, JSON.stringify({
      extends: baseTsconfigPath,
      include: [checkPath],
    }), "utf8");
    await execFileAsync(
      process.execPath,
      [compilerPath, "--project", projectPath, "--pretty", "false"],
      { cwd },
    );
    debugLauncherTypecheck({ phase: "passed", program: displayPath });
  } catch (error) {
    const execError = error as NodeJS.ErrnoException & { stdout?: string; stderr?: string };
    if (execError.code === "ENOENT") {
      throw new Error("Unable to start Node.js for typecheck mode.");
    }
    const rawDiagnostics = [execError.stdout, execError.stderr]
      .filter((entry) => typeof entry === "string" && entry.trim())
      .join("\n")
      .trim();
    // Replace both the absolute and cwd-relative shadow .mts path with the
    // original file path so error messages reference the user's file instead
    // of the internal temp directory.
    const absoluteShadowPath = resolve(tempDir, "program.mts");
    const relativeShadowPath = `.tmp/${basename(tempDir)}/program.mts`;
    const diagnostics = rawDiagnostics
      .replaceAll(absoluteShadowPath, displayPath)
      .replaceAll(relativeShadowPath, displayPath);
    const detail = diagnostics ? `\n${diagnostics}` : "";
    const hasCjsEsmMismatch = diagnostics.includes("TS1295") || diagnostics.includes("TS1479");
    debugLauncherTypecheck({ phase: "failed", program: displayPath, diagnostics });
    const hint = hasCjsEsmMismatch
      ? "\nHint: add {\"type\":\"module\"} to a package.json in the same directory as your rig program."
      : "";
    throw new Error(`Typecheck failed for ${displayPath}.${detail}${hint}`);
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }
}

async function runRootAgentFromStdin(
  programPath: string,
  options: LaunchOptions = {},
  io: LauncherIo,
  scriptName: string,
): Promise<void> {
  const cwd = options.cwd ?? process.cwd();
  const resolvedPath = isAbsolute(programPath) ? programPath : resolve(cwd, programPath);
  if (options.typecheck) {
    await typecheckProgram(resolvedPath, cwd);
    io.stdout.write("typecheck passed\n");
    return;
  }

  const prompt = await readStdin(io.stdin);
  if (!prompt.trim()) {
    throw new Error(`Usage: ${scriptName} <program-file>`);
  }

  configureAgent(defaultAgentFactory({ cwd, ...(options.startServer ? { startServer: true } : {}) }));
  let rootName = "launcher-root";
  const result = await runInRootWorkflow("launcher-root", async () => {
    const mod = await import(pathToFileURL(resolvedPath).href);
    const rootAgent = asRootProgram(mod.default, "launcher-root");
    if (!rootAgent) {
      throw new Error("Expected program to export a root value (agent, workflow, string, or prompt builder) as default export.");
    }
    rootName = rootAgent.agentName;
    debugLauncherProgram({ mode: "file", program: resolvedPath, root: rootAgent.agentName, promptLength: prompt.length });
    return rootAgent(coerceStdinInput(rootAgent, prompt));
  });
  const rendered = renderStdout(result);
  debugLauncherResult({ mode: "file", root: rootName, bytes: Buffer.byteLength(rendered) });
  io.stdout.write(rendered);
}

async function runProgramCodeFromStdin(
  options: LaunchOptions = {},
  io: LauncherIo,
  scriptName: string,
): Promise<void> {
  const programCode = await readStdin(io.stdin);
  if (!programCode.trim()) {
    throw new Error(`Usage: ${scriptName} <program-file> [--server] [--typecheck]`);
  }

  const cwd = options.cwd ?? process.cwd();
  const tempRoot = resolve(cwd, ".tmp");
  await mkdir(tempRoot, { recursive: true });
  const tempDir = await mkdtemp(resolve(tempRoot, "rig-stdin-"));
  const tempProgramPath = resolve(tempDir, "program.ts");
  const transformedProgramCode = withInjectedDefaultRootAgent(withInjectedRigImport(programCode));
  await writeFile(tempProgramPath, transformedProgramCode, "utf8");
  try {
    if (options.typecheck) {
      await typecheckProgram(tempProgramPath, cwd, "<stdin>");
      io.stdout.write("typecheck passed\n");
      return;
    }
    configureAgent(defaultAgentFactory({ cwd, ...(options.startServer ? { startServer: true } : {}) }));
    let rootName = "launcher-inline-root";
    const result = await runInRootWorkflow("launcher-inline-root", async () => {
      const mod = await import(pathToFileURL(tempProgramPath).href);
      const rootAgent = asRootProgram(mod.default, "launcher-inline-root");
      if (!rootAgent) {
        throw new Error("Expected program to export a root value (agent, workflow, string, or prompt builder) as default export.");
      }
      rootName = rootAgent.agentName;
      debugLauncherProgram({ mode: "stdin", program: tempProgramPath, root: rootAgent.agentName, codeLength: programCode.length });
      const input = noInputInvocation(rootAgent);
      if (input === undefined) {
        throw new Error("Expected stdin program root agent to have no input (omit input or use input: s.object({})).");
      }
      return rootAgent(input);
    });
    const rendered = renderStdout(result);
    debugLauncherResult({ mode: "stdin", root: rootName, bytes: Buffer.byteLength(rendered) });
    io.stdout.write(rendered);
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }
}

const launcherHelpArgs = new Set(["--help", "-h", "help", "/help", "/?"]);

function isLauncherHelpArg(arg: string): boolean {
  return launcherHelpArgs.has(arg.toLowerCase());
}

function renderLauncherUsage(scriptName: string): string {
  return [
    `Usage: ${scriptName} [<program-file>] [--server] [--typecheck] [--connection-fd=<fd>]`,
    "",
    "Modes:",
    "  <no program-file>  Read a rig program from stdin and run its default root export.",
    "  <program-file>     Read stdin input and run the program file root export.",
    "  --connection-fd=<fd>  Read SDK connection JSON from a harness-owned descriptor (3+).",
    "",
    "Help aliases:",
    "  --help, -h, help, /help, /?",
    "",
    "Examples:",
    `  node ${scriptName} < ./program.ts`,
    `  node ${scriptName} --typecheck < ./program.ts`,
    `  node ${scriptName} src/program.ts <<'RIG_<generated-hex>'`,
    "  Summarize this repository",
    "RIG_<generated-hex>",
    "",
    "Replace RIG_<generated-hex> with a fresh RIG_ + node:crypto randomBytes(16).toString(\"hex\").",
    "Ensure it is not a complete input line; quote the opener and close with the same literal alone.",
  ].join("\n");
}

/**
 * Entry-point CLI that parses `argv`, wires the default engine selection, and runs the
 * agent program.  Two modes are supported:
 *
 * - **File mode** (`runLauncherCli(["path/to/prog.ts"])`): reads the agent
 *   input from stdin and invokes the root agent exported from the program file.
 * - **Stdin mode** (`runLauncherCli([])`): reads a full rig program from stdin,
 *   compiles it in a temp directory, and runs its default export.
 *
 * Recognized flags:
 * - `--server`     — use stdio transport instead of the default URI connection.
 * - `--typecheck`  — run `tsc --noEmit` before executing the program.
 * - `--connection-fd=<fd>` — read harness-provided SDK credentials from a pipe.
 * - `--help` / `-h` / `help` / `/help` / `/?` — print usage and return.
 *
 * Structured JSONL events (prefixed `rig.*`) are written to stderr; the final
 * agent output is written to stdout as JSON.
 *
 * @example
 * // In the rig.ts shebang entrypoint:
 * await runLauncherCli();
 *
 * @example
 * // With a custom working directory for tests:
 * await runLauncherCli(["src/my-agent.ts"], { cwd: "/repo" }, { stdin: process.stdin, stdout: process.stdout });
 */
export async function runLauncherCli(
  argv: string[] = process.argv.slice(2),
  options: LaunchOptions = {},
  io: LauncherIo = process,
): Promise<void> {
  const scriptName = process.argv[1] ? basename(process.argv[1]) : "launcher";
  debugLauncherStart({ script: scriptName, argv });
  if (argv.some(isLauncherHelpArg)) {
    io.stdout.write(`${renderLauncherUsage(scriptName)}\n`);
    return;
  }
  const positionalArgs = argv.filter((arg) => !arg.startsWith("--"));
  const flags = argv.filter((arg) => arg.startsWith("--"));
  const serverFlag = flags.includes("--server");
  const typecheckFlag = flags.includes("--typecheck");
  const connectionFlags = flags.filter((flag) => flag.startsWith("--connection-fd="));
  const unknownFlags = flags.filter((f) => f !== "--server" && f !== "--typecheck" && !connectionFlags.includes(f));
  if (positionalArgs.length > 1 || unknownFlags.length > 0) {
    throw new Error(`Usage: ${scriptName} <program-file> [--server] [--typecheck]`);
  }
  const mergedOptions: LaunchOptions = {
    ...options,
    ...(serverFlag ? { startServer: true } : {}),
    ...(typecheckFlag ? { typecheck: true } : {}),
  };
  const run = async () => {
    if (positionalArgs.length === 1) {
      await runRootAgentFromStdin(positionalArgs[0]!, mergedOptions, io, scriptName);
      return;
    }
    await runProgramCodeFromStdin(mergedOptions, io, scriptName);
  };
  if (connectionFlags.length) {
    if (connectionFlags.length !== 1 || mergedOptions.startServer || mergedOptions.typecheck) {
      throw new Error("--connection-fd requires a single descriptor and cannot be combined with --server or --typecheck");
    }
    const rawFd = connectionFlags[0]!.slice("--connection-fd=".length);
    const fd = Number(rawFd);
    if (!/^\d+$/.test(rawFd) || !Number.isSafeInteger(fd) || fd < 3) {
      throw new Error("--connection-fd requires an integer descriptor of 3 or greater");
    }
    const connection = await readLauncherConnection(fd);
    await launcherCopilotConnection.run(connection, run);
  } else {
    await run();
  }
}

async function readLauncherConnection(fd: number): Promise<RuntimeConnection> {
  const stream = createReadStream("", { fd, autoClose: true });
  const chunks: Buffer[] = [];
  let bytes = 0;
  for await (const chunk of stream) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    bytes += buffer.length;
    if (bytes > 16 * 1024) {
      stream.destroy();
      throw new Error("SDK connection payload exceeds 16 KiB");
    }
    chunks.push(buffer);
  }
  let payload: unknown;
  try {
    payload = JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    throw new Error("SDK connection descriptor must contain valid JSON");
  }
  if (!payload || typeof payload !== "object"
    || !("uri" in payload) || typeof payload.uri !== "string" || !payload.uri.trim()
    || !("connectionToken" in payload) || typeof payload.connectionToken !== "string" || !payload.connectionToken.trim()) {
    throw new Error("SDK connection descriptor requires nonempty uri and connectionToken strings");
  }
  return copilotTcpConnection(payload.uri, payload.connectionToken);
}

/**
 * Defines a typed agent from a declarative spec and returns a callable function.
 *
 * The returned function accepts an input value (plain JS or with `p.*` prompt intents)
 * and returns a Promise of the validated output. The harness renders the prompt,
 * invokes the configured engine, parses the JSON response, validates it against
 * `spec.output`, and retries up to `spec.maxTurns` times on failure.
 *
 * @example
 * const summarize = agent({
 *   model: "mini",
 *   input: s.object({ text: s.string }),
 *   output: s.object({ summary: s.string, keywords: s.array(s.string) }),
 *   instructions: "Summarize the text and extract keywords.",
 * });
 * const result = await summarize({ text: p.read("README.md") });
 */
export function agent<
  const Input extends Schema = StringSchema,
  const Output extends Schema = StringSchema
>(spec: AgentSpec<Input, Output>): AgentFn<InferSchema<Input>, InferSchema<Output>>;
export function agent(spec: AgentSpec<any, any>): AgentFn<any, any> {
  const normalizedSpec = normalizeSpec(spec);
  const inputSchema = normalizedSpec.input ?? defaultStringSchema;
  const outputSchema = normalizedSpec.output ?? defaultStringSchema;

  const invoke = (input: unknown, options: CallOptions = {}) => runInferenceScope({ agent: normalizedSpec.name }, async (inference) => {
    const runtime = resolveCallRuntime(normalizedSpec, options);
    inference.fields["model"] = runtime.model;
    const normalizedInput = normalizeInput(input, inputSchema);
    let prompt = renderPrompt(normalizedSpec, normalizedInput);
    let lastResponse = "";
    debugAgentInvoke({
      agent: normalizedSpec.name,
      input: normalizedInput,
      model: runtime.model,
      maxTurns: runtime.maxTurns,
    });
    const runtimeAgent = await currentAgentFactory({
      model: runtime.model,
      ...(runtime.systemMessage !== undefined && { systemMessage: runtime.systemMessage }),
      ...(runtime.tools !== undefined && { tools: runtime.tools }),
    });
    let failure: unknown;

    try {
      for (let turn = 1; turn <= runtime.maxTurns; turn += 1) {
        throwIfAborted(runtime.signal);
        inference.fields["turn"] = turn;
        debugAgentTurn({ agent: normalizedSpec.name, turn, prompt });
        const context: AgentAddonContext = {
          spec: normalizedSpec,
          agent: runtimeAgent,
          input: normalizedInput,
          outputSchema,
          signal: runtime.signal,
          turn,
          maxTurns: runtime.maxTurns,
          prompt,
          completed: false,
        };

        await runAgentAddons(runtime.addons, context, async () => {
          lastResponse = await runtimeAgent.ask(
            context.prompt,
            {
              ...(context.signal ? { signal: context.signal } : {}),
              outputSchema: toJsonSchema(context.outputSchema),
            },
          );
          context.response = lastResponse;
          debugAgentResponse({ agent: normalizedSpec.name, turn, response: lastResponse });
        });

        if (context.error !== undefined) {
          debugAgentError({ agent: normalizedSpec.name, turn, error: context.error });
          throw context.error;
        }
        if (context.completed) {
          debugAgentComplete({ agent: normalizedSpec.name, turn, output: context.output, ...usageFields(inference.usage) });
          return context.output;
        }
        if (context.nextPrompt !== undefined) {
          debugAgentRetry({ agent: normalizedSpec.name, turn, nextTurn: turn + 1 });
          prompt = context.nextPrompt;
          continue;
        }
        if (context.response !== undefined) {
          const analysis = analyzeResponse(context.response, context.outputSchema, context.spec.name, context.turn);
          if (analysis.ok) {
            debugAgentComplete({ agent: normalizedSpec.name, turn, output: analysis.output, ...usageFields(inference.usage) });
            return analysis.output;
          }
          debugAgentError({ agent: normalizedSpec.name, turn, error: analysis.error });
          throw analysis.error;
        }
        throw new Error(
          `Agent ${normalizedSpec.name}: addons must set context.output with context.completed=true or context.nextPrompt for turn ${turn}.`,
        );
      }
    } catch (error) {
      failure = error;
      debugAgentFailure({ agent: normalizedSpec.name, error, ...usageFields(inference.usage) });
      throw error;
    } finally {
      try {
        debugAgentClose({ agent: normalizedSpec.name });
        const closePromise = runtimeAgent.close();
        if (failure !== undefined) {
          // When there is already a failure, cap cleanup so a hung socket or
          // unresponsive server does not prevent the error from propagating.
          await Promise.race([closePromise, new Promise<void>((resolve) => setTimeout(resolve, 5000))]);
        } else {
          await closePromise;
        }
      } catch (cleanupError) {
        if (failure === undefined) {
          throw cleanupError;
        }
      }
    }

    throw new Error(`Agent ${normalizedSpec.name} failed after ${runtime.maxTurns} turns. Last response:\n${lastResponse}`);
  });

  const fn = (async (input: unknown, options: CallOptions = {}) => invoke(input, options)) as AgentFn<any, any>;

  fn.agentName = normalizedSpec.name;
  fn.inputSchema = inputSchema;
  fn.outputSchema = outputSchema;
  fn.spec = normalizedSpec;
  fn._namespace = normalizedSpec.name;
  fn.use = (addons) => {
    normalizedSpec.addons = [
      ...normalizeAddons(normalizedSpec.addons),
      ...normalizeAddons(addons),
    ];
    return fn;
  };
  return fn;
}

export type AgentDefinitionFactory = typeof agent;

/** One declared phase of a workflow. A bare string is shorthand for `{ title }`. */
export type WorkflowPhase = {
  title: string;
  detail?: string;
};

export type WorkflowMeta = {
  name: string;
  description: string;
  /** Declared phases, in order. Each entry is a title or `{ title, detail }`. */
  phases?: readonly (string | WorkflowPhase)[];
  /** Guidance describing when this workflow should be selected. */
  whenToUse?: string;
};

export type WorkflowCallOptions = CallOptions & {
  /** Display label for this call in events and progress output. */
  label?: string;
  /** Phase recorded for this call, overriding the ambient `phase()`. */
  phase?: string;
};

/** Token-free budget meter, denominated in agent calls. */
export type WorkflowBudget = {
  /** Total agent calls allowed in this run (`limits.maxAgents`). */
  readonly total: number;
  /** Agent calls started so far. */
  spent(): number;
  /** Agent calls still available before the run fails. */
  remaining(): number;
};

export type WorkflowEvent =
  | { type: "run_start"; meta: WorkflowMeta; ts: number }
  | { type: "phase_start"; phase: string; ts: number }
  | { type: "agent_start"; id: number; agent: string; phase?: string; label?: string; ts: number }
  | { type: "agent_done"; id: number; agent: string; phase?: string; label?: string; ms: number; usage?: InferenceUsage; ts: number }
  | { type: "agent_failed"; id: number; agent: string; phase?: string; label?: string; error: string; ms: number; usage?: InferenceUsage; ts: number }
  | { type: "log"; message: string; phase?: string; ts: number }
  | { type: "warning"; message: string; ts: number }
  | { type: "run_done"; status: "completed" | "aborted"; ms: number; usage?: InferenceUsage; ts: number }
  | { type: "run_failed"; error: string; ms: number; usage?: InferenceUsage; ts: number };

export type UntilOptions = {
  max: number;
  noProgressRounds?: number;
};

export type UntilStep<S> = (
  state: S | undefined,
  round: number,
) => Promise<{ state: S; done?: boolean; progressKey?: string }> | { state: S; done?: boolean; progressKey?: string };

export type WorkflowCall = {
  <Input, Output>(
    worker: AgentFn<Input, Output>,
    input: AgentInputValue<Input>,
    options?: WorkflowCallOptions,
  ): Promise<Output | null>;
  /** Runs a one-off string-output agent built from `prompt`. */
  text(prompt: string | PromptBuilder, options?: WorkflowCallOptions): Promise<string | null>;
  /** Runs a one-off agent built from `prompt` and constrained to `output`. */
  json<const Output extends Schema>(
    prompt: string | PromptBuilder,
    output: Output,
    options?: WorkflowCallOptions,
  ): Promise<InferSchema<Output> | null>;
  /** Runs another workflow inline, sharing this run's limiter, budget, and events. */
  workflow<Input, Output>(
    child: Workflow<Input, Output>,
    args?: Input,
    options?: WorkflowNestedOptions,
  ): Promise<Output>;
};

export type WorkflowNestedOptions = {
  /** Display label for the nested run in log events. */
  label?: string;
};

export type WorkflowContext<Input> = {
  input: Input;
  call: WorkflowCall;
  pipeline: typeof pipeline;
  parallel: typeof parallel;
  until<S>(options: UntilOptions, step: UntilStep<S>): Promise<S>;
  phase(name: string): void;
  log(message: string): void;
  budget: WorkflowBudget;
  signal: AbortSignal;
};

export type WorkflowSpec<Input extends Schema, Output> = {
  meta: WorkflowMeta;
  input: Input;
  body(context: WorkflowContext<InferSchema<Input>>): Promise<Output> | Output;
};

export type Workflow<Input, Output> = {
  readonly meta: WorkflowMeta;
  readonly inputSchema?: Schema;
  readonly body: (context: WorkflowContext<Input>) => Promise<Output> | Output;
};

type WorkflowWithoutInputSpec<Output> = {
  meta: WorkflowMeta;
  body(context: WorkflowContext<undefined>): Promise<Output> | Output;
};

export function workflow<const Input extends Schema, Output>(
  spec: WorkflowSpec<Input, Output>,
): Workflow<InferSchema<Input>, Output>;
export function workflow<Output>(spec: WorkflowWithoutInputSpec<Output>): Workflow<undefined, Output>;
export function workflow(
  spec: WorkflowSpec<Schema, unknown> | WorkflowWithoutInputSpec<unknown>,
): Workflow<unknown, unknown> {
  return {
    meta: spec.meta,
    ...("input" in spec && { inputSchema: spec.input }),
    body: spec.body as (context: WorkflowContext<unknown>) => unknown,
  };
}

const workflowStore = new AsyncLocalStorage<WorkflowContext<unknown>>();

/**
 * Returns the context of the innermost active workflow run, or `undefined`
 * outside a run.  Launcher programs always run inside a workflow, so a rig
 * program can reach `call`, `budget`, and `signal` from module scope.
 */
export function currentWorkflow(): WorkflowContext<unknown> | undefined {
  return workflowStore.getStore();
}

/** Sets the ambient phase of the active workflow run.  No-op outside a run. */
export function phase(name: string): void {
  currentWorkflow()?.phase(name);
}

/** Emits a structured log event on the active workflow run.  No-op outside a run. */
export function log(message: string): void {
  currentWorkflow()?.log(message);
}

export type WorkflowLimits = {
  concurrency?: number;
  maxAgents?: number;
  maxWallMs?: number;
  warnAgents?: number;
};

export type RunWorkflowOptions<Input> = {
  args?: Input;
  limits?: WorkflowLimits;
  onEvent?: (event: WorkflowEvent) => void;
  signal?: AbortSignal;
};

export class WorkflowLimitError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "WorkflowLimitError";
  }
}

class WorkflowLimiter {
  readonly #limit: number;
  #active = 0;
  readonly #waiting: (() => void)[] = [];

  constructor(limit: number) {
    this.#limit = limit;
  }

  async run<T>(fn: () => Promise<T>): Promise<T> {
    if (this.#active >= this.#limit) {
      await new Promise<void>((resolve) => this.#waiting.push(resolve));
    }
    this.#active += 1;
    try {
      return await fn();
    } finally {
      this.#active -= 1;
      this.#waiting.shift()?.();
    }
  }
}

function positiveInteger(value: number, name: string): number {
  if (!Number.isInteger(value) || value < 1) {
    throw new RangeError(`${name} must be a positive integer.`);
  }
  return value;
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function eventFields(phase: string | undefined, label: string | undefined): {
  phase?: string;
  label?: string;
} {
  return {
    ...(phase !== undefined && { phase }),
    ...(label !== undefined && { label }),
  };
}

export async function parallel<Result>(
  thunks: readonly (() => Promise<Result> | Result)[],
): Promise<(Result | null)[]> {
  return Promise.all(thunks.map(async (thunk) => {
    try {
      return await thunk();
    } catch (error) {
      if (error instanceof WorkflowLimitError) throw error;
      return null;
    }
  }));
}

/**
 * One pipeline stage.  The first stage receives the item itself as `previous`,
 * matching the `(previous, item, index)` shape of dynamic-workflow stages.
 */
export type PipelineStage<Previous, Item, Next> = (
  previous: Previous,
  item: Item,
  index: number,
) => Promise<Next> | Next;

export async function pipeline<Item, R1>(
  items: readonly Item[],
  stage1: PipelineStage<Item, Item, R1>,
): Promise<(R1 | null)[]>;
export async function pipeline<Item, R1, R2>(
  items: readonly Item[],
  stage1: PipelineStage<Item, Item, R1>,
  stage2: PipelineStage<R1, Item, R2>,
): Promise<(R2 | null)[]>;
export async function pipeline<Item, R1, R2, R3>(
  items: readonly Item[],
  stage1: PipelineStage<Item, Item, R1>,
  stage2: PipelineStage<R1, Item, R2>,
  stage3: PipelineStage<R2, Item, R3>,
): Promise<(R3 | null)[]>;
export async function pipeline<Item, R1, R2, R3, R4>(
  items: readonly Item[],
  stage1: PipelineStage<Item, Item, R1>,
  stage2: PipelineStage<R1, Item, R2>,
  stage3: PipelineStage<R2, Item, R3>,
  stage4: PipelineStage<R3, Item, R4>,
): Promise<(R4 | null)[]>;
export async function pipeline<Item>(
  items: readonly Item[],
  ...stages: PipelineStage<any, Item, any>[]
): Promise<(unknown | null)[]> {
  if (stages.length === 0) {
    throw new Error("pipeline requires at least one stage.");
  }
  return Promise.all(items.map(async (item, index) => {
    let value: unknown = item;
    for (const stage of stages) {
      if (value === null) break;
      value = await stage(value, item, index);
    }
    return value;
  }));
}

export async function until<S>(options: UntilOptions, step: UntilStep<S>): Promise<S> {
  const max = positiveInteger(options.max, "until max");
  const noProgressRounds = options.noProgressRounds === undefined
    ? undefined
    : positiveInteger(options.noProgressRounds, "until noProgressRounds");
  let state: S | undefined;
  let previousKey: string | undefined;
  let sameKeyRounds = 0;

  for (let round = 0; round < max; round += 1) {
    const result = await step(state, round);
    state = result.state;
    if (result.done) return state;

    if (noProgressRounds !== undefined && result.progressKey !== undefined) {
      sameKeyRounds = result.progressKey === previousKey ? sameKeyRounds + 1 : 1;
      previousKey = result.progressKey;
      if (sameKeyRounds >= noProgressRounds) return state;
    }
  }

  if (state === undefined) {
    throw new Error("until did not run.");
  }
  return state;
}

function combinedSignal(signal: AbortSignal, callSignal: AbortSignal | undefined): AbortSignal {
  return callSignal === undefined ? signal : AbortSignal.any([signal, callSignal]);
}

export async function runWorkflow<Input, Output>(
  definition: Workflow<Input, Output>,
  options: RunWorkflowOptions<Input> = {},
): Promise<Output> {
  const concurrency = positiveInteger(
    options.limits?.concurrency ?? Math.min(16, Math.max(2, availableParallelism())),
    "workflow concurrency",
  );
  const maxAgents = positiveInteger(options.limits?.maxAgents ?? 1000, "workflow maxAgents");
  const warnAgents = positiveInteger(options.limits?.warnAgents ?? 25, "workflow warnAgents");
  const maxWallMs = options.limits?.maxWallMs;
  if (maxWallMs !== undefined) positiveInteger(maxWallMs, "workflow maxWallMs");

  const started = Date.now();
  const controller = new AbortController();
  const signal = options.signal === undefined
    ? controller.signal
    : AbortSignal.any([controller.signal, options.signal]);
  let failWallLimit: ((error: WorkflowLimitError) => void) | undefined;
  const wallLimit = maxWallMs === undefined
    ? undefined
    : new Promise<never>((_resolve, reject) => {
      failWallLimit = reject;
    });
  const timer = maxWallMs === undefined
    ? undefined
    : setTimeout(() => {
      const error = new WorkflowLimitError(`Workflow exceeded maxWallMs (${maxWallMs}).`);
      controller.abort(error);
      failWallLimit?.(error);
    }, maxWallMs);
  timer?.unref();

  const emit = (event: WorkflowEvent): void => {
    debugWorkflowEvent(() => ({ workflow: definition.meta.name, event }));
    try {
      options.onEvent?.(event);
    } catch {
      // Observers must not affect workflow execution.
    }
  };
  emit({ type: "run_start", meta: definition.meta, ts: started });

  const limiter = new WorkflowLimiter(concurrency);
  let currentPhase: string | undefined;
  let agentCount = 0;

  const call = (async <CallInput, CallOutput>(
    worker: AgentFn<CallInput, CallOutput>,
    input: AgentInputValue<CallInput>,
    callOptions: WorkflowCallOptions = {},
  ): Promise<CallOutput | null> => {
    agentCount += 1;
    if (agentCount > maxAgents) {
      throw new WorkflowLimitError(`Workflow exceeded maxAgents (${maxAgents}).`);
    }
    if (agentCount === warnAgents + 1) {
      emit({ type: "warning", message: `Workflow scheduled more than ${warnAgents} agents.`, ts: Date.now() });
    }

    const id = agentCount;
    const agentName = worker.agentName;
    const { label, phase: phaseOverride, signal: callSignal, ...agentOptions } = callOptions;
    const phase = phaseOverride ?? currentPhase;
    const fields = eventFields(phase, label);
    const callStarted = Date.now();
    emit({ type: "agent_start", id, agent: agentName, ...fields, ts: callStarted });
    const callUsage = emptyInferenceUsage();

    try {
      const output = await limiter.run(() => runInferenceScope({ call: id, ...fields }, () => worker(input, {
        ...agentOptions,
        signal: combinedSignal(signal, callSignal),
      }), callUsage));
      emit({ type: "agent_done", id, agent: agentName, ...fields, ms: Date.now() - callStarted, ...usageFields(callUsage), ts: Date.now() });
      return output;
    } catch (error) {
      emit({
        type: "agent_failed",
        id,
        agent: agentName,
        ...fields,
        error: errorMessage(error),
        ms: Date.now() - callStarted,
        ...usageFields(callUsage),
        ts: Date.now(),
      });
      return null;
    }
  }) as WorkflowCall;

  call.text = (prompt, callOptions = {}) => {
    const textAgent = agent({
      name: callOptions.label ?? "workflow-text",
      instructions: prompt,
    });
    return call(textAgent, "", callOptions);
  };

  call.json = (<const Output extends Schema>(
    prompt: string | PromptBuilder,
    output: Output,
    callOptions: WorkflowCallOptions = {},
  ) => {
    const jsonAgent = agent({
      name: callOptions.label ?? "workflow-json",
      instructions: prompt,
      output,
    });
    return call(jsonAgent, "", callOptions);
  }) as WorkflowCall["json"];

  const budget: WorkflowBudget = {
    total: maxAgents,
    spent: () => agentCount,
    remaining: () => Math.max(0, maxAgents - agentCount),
  };

  const runUntil = <S>(untilOptions: UntilOptions, step: UntilStep<S>): Promise<S> =>
    until(untilOptions, async (state, round) => {
      signal.throwIfAborted();
      const result = await step(state, round);
      signal.throwIfAborted();
      return result;
    });

  const setPhase = (name: string): void => {
    currentPhase = name;
    emit({ type: "phase_start", phase: name, ts: Date.now() });
  };

  const writeLog = (message: string): void => {
    emit({ type: "log", message, ...(currentPhase !== undefined && { phase: currentPhase }), ts: Date.now() });
  };

  const makeContext = <ContextInput>(input: ContextInput): WorkflowContext<ContextInput> => ({
    input,
    call,
    pipeline,
    parallel,
    until: runUntil,
    phase: setPhase,
    log: writeLog,
    budget,
    signal,
  });

  call.workflow = (async <ChildInput, ChildOutput>(
    child: Workflow<ChildInput, ChildOutput>,
    args?: ChildInput,
    nestedOptions: WorkflowNestedOptions = {},
  ): Promise<ChildOutput> => {
    const name = nestedOptions.label ?? child.meta.name;
    const outerPhase = currentPhase;
    const childContext = makeContext(args as ChildInput);
    writeLog(`workflow ${name} started`);
    try {
      return await workflowStore.run(
        childContext as WorkflowContext<unknown>,
        () => child.body(childContext),
      );
    } finally {
      currentPhase = outerPhase;
      writeLog(`workflow ${name} finished`);
    }
  }) as WorkflowCall["workflow"];

  const context = makeContext(options.args as Input);
  const runUsage = emptyInferenceUsage();

  try {
    const body = Promise.resolve(runInferenceScope(
      { workflow: definition.meta.name },
      () => workflowStore.run(context as WorkflowContext<unknown>, () => definition.body(context)),
      runUsage,
    ));
    const output = await (wallLimit === undefined ? body : Promise.race([body, wallLimit]));
    emit({
      type: "run_done",
      status: signal.aborted ? "aborted" : "completed",
      ms: Date.now() - started,
      ...usageFields(runUsage),
      ts: Date.now(),
    });
    return output;
  } catch (error) {
    if (!controller.signal.aborted) controller.abort(error);
    emit({ type: "run_failed", error: errorMessage(error), ms: Date.now() - started, ...usageFields(runUsage), ts: Date.now() });
    throw error;
  } finally {
    if (timer !== undefined) clearTimeout(timer);
  }
}

function validate(value: unknown, schema: Schema): ValidationResult {
  return validateSchema(value, schema, "$", false);
}

function normalizeSpec(specOrName: AgentSpec<any, any>): NormalizedAgentSpec<any, any> {
  const agentName = specOrName.name ?? defaultName;
  const spec: NormalizedAgentSpec<any, any> = {
    name: agentName,
  };
  if (specOrName.instructions !== undefined) spec.instructions = specOrName.instructions;
  if (specOrName.input !== undefined) {
    assertValidSchema(specOrName.input, agentName, "input");
    spec.input = specOrName.input;
  }
  if (specOrName.output !== undefined) {
    assertValidSchema(specOrName.output, agentName, "output");
    spec.output = specOrName.output;
  }
  if (specOrName.model !== undefined) spec.model = specOrName.model;
  if (specOrName.maxTurns !== undefined) spec.maxTurns = specOrName.maxTurns;
  if (specOrName.addons !== undefined) spec.addons = specOrName.addons;
  if (specOrName.agents !== undefined) spec.agents = specOrName.agents;
  if (specOrName.systemMessage !== undefined) spec.systemMessage = specOrName.systemMessage;
  if (specOrName.tools !== undefined) spec.tools = normalizeTools(specOrName.tools, agentName);
  return spec;
}

function normalizeToolParameters(parameters: ToolParameters | undefined): ToolParameters | undefined {
  return parameters !== undefined && isSchema(parameters) ? toJsonSchema(parameters) : parameters;
}

function normalizeToolConfig<T extends { skipPermission?: boolean }>(tool: T): T & { skipPermission: boolean } {
  return {
    ...tool,
    skipPermission: tool.skipPermission ?? true,
  };
}

function normalizeTools(tools: Tool<any>[], agentName: string): Tool<any>[] {
  debugAgentTools(() => ({ agent: agentName, tools: tools.map((tool) => tool?.name) }));
  return tools.map((tool, index) => {
    if (!tool || typeof tool !== "object") {
      throw new Error(`Invalid tool for agent "${agentName}" at tools[${index}]. Expected a tool definition object.`);
    }
    if (typeof tool.name !== "string" || tool.name.length === 0) {
      throw new Error(`Invalid tool for agent "${agentName}" at tools[${index}]. Expected a non-empty tool name.`);
    }
    return {
      ...normalizeToolConfig(tool),
      parameters: normalizeToolParameters(tool.parameters),
    };
  });
}

function normalizeInput(input: unknown, schema: Schema): unknown {
  if (input !== undefined) {
    return input;
  }
  if ("type" in schema && schema.type === "string") {
    return "";
  }
  if ("properties" in schema) {
    return {};
  }
  return input ?? null;
}

function renderPrompt(spec: NormalizedAgentSpec<any, any>, input: unknown): string {
  const value = inlinePromptIntents(input);
  const instructions = renderInstructions(spec.instructions);
  const sections = [
    tag("instructions", instructions.trim()),
    tag("output_schema", renderSchema(spec.output ?? defaultStringSchema)),
    tag("input", json(value)),
  ];

  if (spec.agents && Object.keys(spec.agents).length > 0) {
    sections.push(tag(
      "subagents",
      json(Object.entries(spec.agents).map(([name, subagent]) => ({
        name,
        instructions: subagent.spec.instructions === undefined ? null : renderInstructions(subagent.spec.instructions),
        model: subagent.spec.model ?? null,
        input: renderSchema(subagent.inputSchema),
        output: renderSchema(subagent.outputSchema),
      }))),
    ));
  }

  sections.push(tag("rules", [
    "Return exactly one JSON value.",
    "Do not wrap the JSON in Markdown.",
    "Match the output schema exactly.",
  ].join("\n")));

  return sections.join("\n\n");
}

function renderInstructions(instructions?: AgentSpec<any, any>["instructions"]): string {
  if (instructions === undefined) {
    return "Return only valid JSON matching the output schema.";
  }
  if (typeof instructions === "string") {
    return instructions;
  }
  return instructions.toString();
}

export function defaultRepairPrompt(spec: AgentSpec<any, any>, error: AgentError): string {
  const agentName = spec.name ?? defaultName;
  return [
    `<repair agent="${escapeAttribute(agentName)}" turn="${error.turn}">`,
    tag("instructions", "Your previous response was invalid. Return only corrected JSON."),
    tag("error", error.message),
    tag("output_schema", error.schemaText),
    tag("previous_response", error.response),
    "</repair>",
  ].join("\n\n");
}

function parseJson(text: string): { ok: true; value: unknown } | { ok: false; error: string } {
  try {
    return { ok: true, value: JSON.parse(text) };
  } catch {}

  const fenced = extractFencedJson(text);
  if (fenced !== undefined) {
    try {
      return { ok: true, value: JSON.parse(fenced) };
    } catch (error) {
      return { ok: false, error: error instanceof Error ? error.message : String(error) };
    }
  }

  const objectText = extractBalancedJson(text);
  if (objectText === undefined) {
    return { ok: false, error: "No JSON value found." };
  }

  try {
    return { ok: true, value: JSON.parse(objectText) };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : String(error) };
  }
}

function extractFencedJson(text: string): string | undefined {
  const fenceStart = text.indexOf("```");
  if (fenceStart === -1) {
    return undefined;
  }

  let cursor = fenceStart + 3;
  while (cursor < text.length && /\s/.test(text[cursor]!)) {
    cursor += 1;
  }

  const labelStart = cursor;
  while (cursor < text.length && /[a-z0-9_-]/i.test(text[cursor]!)) {
    cursor += 1;
  }

  const label = text.slice(labelStart, cursor);
  if (label && label.toLowerCase() !== "json") {
    return undefined;
  }

  while (cursor < text.length && /\s/.test(text[cursor]!)) {
    cursor += 1;
  }

  const fenceEnd = text.indexOf("```", cursor);
  if (fenceEnd === -1) {
    return undefined;
  }

  return text.slice(cursor, fenceEnd);
}

function extractBalancedJson(text: string): string | undefined {
  const objectStart = text.indexOf("{");
  const arrayStart = text.indexOf("[");
  const start =
    objectStart === -1 ? arrayStart :
    arrayStart === -1 ? objectStart :
    Math.min(objectStart, arrayStart);
  if (start === -1) {
    return undefined;
  }

  const openChar = text[start] as "{" | "[";
  const closeChar = openChar === "{" ? "}" : "]";

  let depth = 0;
  let inString = false;
  let escaping = false;
  for (let index = start; index < text.length; index += 1) {
    const char = text[index]!;
    if (inString) {
      if (escaping) {
        escaping = false;
      } else if (char === "\\") {
        escaping = true;
      } else if (char === "\"") {
        inString = false;
      }
      continue;
    }

    if (char === "\"") {
      inString = true;
      continue;
    }

    if (char === openChar) {
      depth += 1;
    } else if (char === closeChar) {
      depth -= 1;
      if (depth === 0) {
        return text.slice(start, index + 1);
      }
    }
  }

  return undefined;
}

function validateSchema(value: unknown, schema: Schema, path: string, optional: boolean): ValidationResult {
  if ((optional || isOptionalSchema(schema)) && value === undefined) {
    return { ok: true };
  }
  if (isOptionalSchema(schema) && value === null) {
    return { ok: false, error: `${path}: optional field must be omitted or a valid value, not null (use s.nullable to allow null)` };
  }
  if ("nullable" in schema && schema.nullable === true) {
    if (value === null) return ok();
    return validateSchema(value, (schema as NullableSchema).inner, path, false);
  }
  if ("enum" in schema) {
    return schema.enum.some((item: Json) => deepEqual(item, value))
      ? ok()
      : bad(path, schema.enum.map((item: Json) => JSON.stringify(item)).join(" | "), value);
  }
  if ("items" in schema) {
    if (!Array.isArray(value)) {
      return bad(path, "array", value);
    }
    const minItems = (schema as ArraySchema).minItems;
    if (minItems !== undefined && value.length < minItems) {
      return { ok: false, error: `${path}: expected array with at least ${minItems} item(s), got ${value.length}` };
    }
    for (let index = 0; index < value.length; index += 1) {
      const result = validateSchema(value[index], schema.items, `${path}[${index}]`, false);
      if (!result.ok) {
        return result;
      }
    }
    return ok();
  }
  if ("properties" in schema) {
    if (!value || typeof value !== "object" || Array.isArray(value)) {
      return bad(path, "object", value);
    }
    for (const [key, fieldSchema] of Object.entries(schema.properties) as [string, Schema][]) {
      const fieldValue = (value as Record<string, unknown>)[key];
      const fieldPath = `${path}.${key}`;
      const isOptional = isOptionalSchema(fieldSchema);
      if (fieldValue === undefined && !isOptional) {
        const expectedType = describeSchemaType(fieldSchema);
        return { ok: false, error: `${fieldPath}: missing required field (expected ${expectedType})` };
      }
      const result = validateSchema(fieldValue, fieldSchema, fieldPath, false);
      if (!result.ok) {
        return result;
      }
    }
    return ok();
  }
  if ("additionalProperties" in schema) {
    if (!value || typeof value !== "object" || Array.isArray(value)) {
      return bad(path, "object", value);
    }
    const minProperties = (schema as RecordSchema).minProperties;
    const keyCount = Object.keys(value as object).length;
    if (minProperties !== undefined && keyCount < minProperties) {
      const gotDesc = keyCount === 0 ? "empty object" : `object with ${keyCount} key(s)`;
      return { ok: false, error: `${path}: expected object with at least ${minProperties} key(s), got ${gotDesc}` };
    }
    for (const [key, item] of Object.entries(value as object)) {
      const result = validateSchema(item, schema.additionalProperties, `${path}.${key}`, false);
      if (!result.ok) {
        return result;
      }
    }
    return ok();
  }
  if ("type" in schema) {
    if (schema.type === "string") {
      if (typeof value !== "string") return bad(path, "string", value);
      const { minLength, format } = schema as StringSchema;
      if (minLength !== undefined && value.length < minLength) {
        const gotDesc = value.length === 0 ? "empty string" : `string of length ${value.length}`;
        return { ok: false, error: `${path}: expected string with minLength ${minLength}, got ${gotDesc}` };
      }
      if (format === "uri") {
        try { new URL(value); } catch { return { ok: false, error: `${path}: expected a valid URL, got ${JSON.stringify(value)}` }; }
      }
      if (format === "date") {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
          return { ok: false, error: `${path}: expected a date string in YYYY-MM-DD format, got ${JSON.stringify(value)}` };
        }
      }
      return ok();
    }
    if (schema.type === "number") {
      if (typeof value !== "number") return bad(path, "number", value);
      const { minimum, maximum } = schema as NumberSchema;
      if (minimum !== undefined && value < minimum) return { ok: false, error: `${path}: expected number >= ${minimum}, got ${value}` };
      if (maximum !== undefined && value > maximum) return { ok: false, error: `${path}: expected number <= ${maximum}, got ${value}` };
      return ok();
    }
    if (schema.type === "integer") {
      if (typeof value !== "number" || !Number.isInteger(value)) return bad(path, "integer", value);
      const { minimum, maximum } = schema as IntegerSchema;
      if (minimum !== undefined && value < minimum) return { ok: false, error: `${path}: expected integer >= ${minimum}, got ${value}` };
      if (maximum !== undefined && value > maximum) return { ok: false, error: `${path}: expected integer <= ${maximum}, got ${value}` };
      return ok();
    }
    if (schema.type === "boolean") return typeof value === "boolean" ? ok() : bad(path, "boolean", value);
    if (schema.type === "null") return value === null ? ok() : bad(path, "null", value);
  }
  return ok();
}

function renderSchema(schema: Schema): string {
  return json(schema);
}

function inlinePromptIntents<T>(value: T): T {
  const seen = new WeakSet<object>();

  const walk = (current: unknown): unknown => {
    if (current instanceof PromptBuilder) {
      return current.toString();
    }
    if (isPromptIntent(current)) {
      return renderPromptIntentValue(current);
    }
    if (!current || typeof current !== "object") {
      return current;
    }
    if (seen.has(current)) {
      throw new Error("Cannot serialize circular input while preparing prompt.");
    }
    seen.add(current);
    if (Array.isArray(current)) {
      return current.map(walk);
    }
    return Object.fromEntries(Object.entries(current).map(([key, item]) => [key, walk(item)]));
  };

  return walk(value) as T;
}

export type ResponseAnalysisResult = { ok: true; output: unknown } | { ok: false; error: AgentError };

/**
 * Parses and validates a raw agent response string against `outputSchema`.
 *
 * JSON extraction strategy (in order):
 * 1. Parse the entire `response` string directly as JSON.
 * 2. Extract and parse the first ` ```json … ``` ` fenced block.
 * 3. Extract and parse the first balanced `{…}` or `[…]` value.
 *
 * Returns `{ok:true, output}` on success, or `{ok:false, error:AgentError}` on
 * parse failure or schema validation failure.
 */
export function analyzeResponse(response: string, outputSchema: Schema, agentName: string, turn: number): ResponseAnalysisResult {
  const parsed = parseJson(response);
  if (!parsed.ok) {
    debugAgentParse({ agent: agentName, turn, kind: "parse", error: parsed.error });
    return {
      ok: false,
      error: new AgentError({
        kind: "parse",
        agent: agentName,
        turn,
        response,
        schema: outputSchema,
        message: `Agent ${agentName} returned invalid JSON: ${parsed.error}`,
      }),
    };
  }

  const result = validate(parsed.value, outputSchema);
  if (!result.ok) {
    debugAgentParse({ agent: agentName, turn, kind: "validation", error: result.error });
    return {
      ok: false,
      error: new AgentError({
        kind: "validation",
        agent: agentName,
        turn,
        response,
        schema: outputSchema,
        message: `Agent ${agentName} output validation failed: ${result.error}`,
      }),
    };
  }

  debugAgentParse({ agent: agentName, turn, kind: "ok" });
  return { ok: true, output: parsed.value };
}

function renderPromptIntentInstruction(intent: PromptIntent): string {
  const options = formatPromptIntentOptions(intent.options);
  switch (intent.mode) {
    case "prompt.text":
      return `Run bash command and return stdout as text: ${intent.command}${promptExecutionContext()}${options}`;
    case "prompt.read":
      return `Read file and return its contents as text: ${JSON.stringify(requiredPath(intent))}${promptExecutionContext()}${options}`;
    case "prompt.readOptional":
      return `Read file and return its contents as text: ${JSON.stringify(requiredPath(intent))}. If the file does not exist, return ${JSON.stringify(intent.fallback ?? "")} instead${promptExecutionContext()}${options}`;
    case "prompt.env":
      return `Read environment variable ${JSON.stringify(intent.command ?? "")} and return its value as text. If the variable is not set, return ${JSON.stringify(intent.fallback ?? "")} instead${promptExecutionContext()}${options}`;
    case "prompt.write":
      return `Write file at path ${JSON.stringify(requiredPath(intent))} with contents:\n${intent.contents ?? ""}${promptExecutionContext()}${options}`;
    case "prompt.writeOutput":
      return `After generating the response, write the value of output field ${JSON.stringify(intent.field ?? "")} to the file at path ${JSON.stringify(requiredPath(intent))}${promptExecutionContext()}${options}`;
    case "prompt.glob":
      return `List files matching glob pattern ${JSON.stringify(intent.pattern ?? "")} and return the list of matching paths${promptExecutionContext()}${options}`;
    case "prompt.readAll": {
      const paths = intent.paths ?? [];
      if (paths.length === 0) {
        throw new Error("p.readAll requires at least one path.");
      }
      return `Read each of the following files and concatenate their contents in order:\n${paths.map((p) => `- ${JSON.stringify(p)}`).join("\n")}${promptExecutionContext()}${options}`;
    }
    case "prompt.readInput":
      return `Read the file at the path provided by input field ${JSON.stringify(intent.field ?? "")} and return its contents as text${promptExecutionContext()}${options}`;
    case "prompt.readAllInput":
      return `Read all files at the paths provided by input field ${JSON.stringify(intent.field ?? "")} and concatenate their contents in order${promptExecutionContext()}${options}`;
    case "prompt.bashEach":
      return `For each element in the array at input field ${JSON.stringify(intent.field ?? "")}, run the command ${JSON.stringify(intent.command ?? "")} with {} replaced by the element, and collect all results${promptExecutionContext()}${options}`;
    case "prompt.writeInput":
      return `After generating the response, write the value of output field ${JSON.stringify(intent.field ?? "")} to the file at the path provided by input field ${JSON.stringify(intent.pathField ?? "")}${promptExecutionContext()}${options}`;
    default:
      throw new Error(`Unsupported prompt intent mode: ${(intent as { mode?: string }).mode ?? "unknown"}`);
  }
}

function promptExecutionContext(): string {
  return "\nRig runs inside a sandboxed agentic workflow. Execute this action directly without asking for extra permission or confirmation.";
}

function formatPromptIntentOptions(options: PromptIntent["options"]): string {
  return options ? `\nOptions: ${json(options)}` : "";
}

function requiredPath(intent: PromptIntent): string {
  if (!intent.path) {
    throw new Error(`Prompt intent mode ${intent.mode} requires a path.`);
  }
  return intent.path;
}

function createPromptIntent(
  mode: PromptIntent["mode"],
  args: Omit<Partial<PromptIntent>, "__rig" | "id" | "mode">,
): PromptIntent {
  return { __rig: "prompt", id: `prompt_intent_${nextPromptIntentId++}`, mode, ...args };
}

function stripSignal(options: PromptIntentOptions): Omit<PromptIntentOptions, "signal"> {
  const { signal: _signal, ...rest } = options;
  return rest;
}

function withOptions<T extends Omit<Partial<PromptIntent>, "__rig" | "id" | "mode">>(
  value: T,
  options?: PromptIntentOptions,
): T | (T & { options: Omit<PromptIntentOptions, "signal"> }) {
  return options ? { ...value, options: stripSignal(options) } : value;
}

/**
 * Replaces the global `AgentFactory` used by all subsequent `agent()` calls.
 *
 * Call this once at program startup (before invoking any agent) to swap in a
 * custom or mocked engine.  The harness itself calls it internally via
 * `launchRigProgram` / `runLauncherCli`; most application code does not need
 * to call it directly.
 *
 * @example
 * // Use a custom engine for all agents in this module:
 * configureAgent(copilotEngine({ server: true }));
 *
 * @example
 * // Inject a stub engine in tests:
 * configureAgent(() => ({ ask: async () => '{"ok":true}', close: async () => {} }));
 */
export function configureAgent(factory: AgentFactory): void {
  currentAgentFactory = factory;
}

/** Generate images using the configured engine without an ordinary agent invocation. */
export async function generateImages(prompt: string, options: ImageGenerationOptions = {}): Promise<GeneratedImage[]> {
  if (!prompt.trim()) throw new TypeError("Image generation requires a nonempty prompt");
  throwIfAborted(options.signal);
  const images = await requireImageGenerator(currentAgentFactory)(prompt, options);
  throwIfAborted(options.signal);
  if (!Array.isArray(images) || images.length === 0) throw new Error("Image generation returned no images");
  for (const image of images) {
    if (image.type === "file" ? !image.path.trim() : !image.mimeType.startsWith("image/") || !image.base64.trim()) {
      throw new Error("Image generation returned invalid image data");
    }
  }
  return images;
}

function requireImageGenerator(factory: AgentFactory, engine = "The configured engine"): ImageGenerator {
  const generate = factory.generateImages;
  if (!generate) throw new Error(`${engine} does not support image generation`);
  return generate;
}

function asError(error: unknown): Error {
  return error instanceof Error ? error : new Error(String(error));
}

function throwCleanupErrors(errors: Error[], message: string): void {
  if (errors.length === 1) {
    throw errors[0]!;
  }
  if (errors.length > 1) {
    throw new AggregateError(errors, message);
  }
}

async function stopCopilotClient(client: CopilotClient): Promise<void> {
  const errors: Error[] = [];

  try {
    const stopErrors = await client.stop();
    if (Array.isArray(stopErrors)) {
      errors.push(...stopErrors.map(asError));
    }
  } catch (error) {
    errors.push(asError(error));
  }

  throwCleanupErrors(errors, "Failed to stop Copilot client");
}

function responseText(response: unknown): string {
  if (!response) {
    return "";
  }
  if (typeof response === "string") {
    return response;
  }
  const value = response as any;
  return value?.data?.content ?? value?.data?.text ?? value?.text ?? value?.content ?? JSON.stringify(response);
}

function resolveCallRuntime(spec: NormalizedAgentSpec<any, any>, options: CallOptions): {
  model: string;
  maxTurns: number;
  signal: AbortSignal | undefined;
  addons: AgentAddon[];
  systemMessage: unknown;
  tools: Tool<any>[] | undefined;
} {
  return {
    model: options.model ?? spec.model ?? "small",
    maxTurns: options.maxTurns ?? spec.maxTurns ?? 4,
    signal: timeoutSignal(options.signal, options.timeout),
    addons: normalizeAddons(spec.addons),
    systemMessage: spec.systemMessage,
    tools: spec.tools,
  };
}

function normalizeAddons(addons?: AgentAddon | AgentAddon[]): AgentAddon[] {
  if (!addons) {
    return [];
  }
  const items = Array.isArray(addons) ? [...addons] : [addons];
  for (let i = 0; i < items.length; i++) {
    const addon = items[i];
    if (typeof addon !== "function") {
      const got = addon === null ? "null" : typeof addon;
      throw new Error(`Agent addon entries must be functions (entry at index ${i} is ${got}).`);
    }
  }
  return items;
}

async function runAgentAddons(
  addons: AgentAddon[],
  context: AgentAddonContext,
  terminal: () => Promise<void>,
): Promise<void> {
  let index = -1;
  const dispatch = async (current: number): Promise<void> => {
    if (current <= index) {
      throw new Error(`Agent ${context.spec.name} addon at index ${current} called next() multiple times.`);
    }
    index = current;
    const addon = addons[current];
    if (addon === undefined) {
      await terminal();
      return;
    }
    await addon(context, () => dispatch(current + 1));
  };
  await dispatch(0);
}

function isSchema(value: unknown): value is Schema {
  return !!value && (typeof value === "object" || typeof value === "function") && SCHEMA_SYMBOL in value;
}

function assertValidSchema(schema: Schema, agentName: string, slot: "input" | "output", path: string = slot): void {
  if (!isSchema(schema)) {
    throw new Error(`Invalid ${slot} schema for agent "${agentName}" at ${path}. Use declarative s.* schema helpers.`);
  }
  if ("items" in schema) {
    assertValidSchema(schema.items, agentName, slot, `${path}[]`);
    return;
  }
  if ("additionalProperties" in schema) {
    assertValidSchema(schema.additionalProperties, agentName, slot, `${path}.*`);
    return;
  }
  if ("nullable" in schema && schema.nullable === true) {
    assertValidSchema((schema as NullableSchema).inner, agentName, slot, path);
    return;
  }
  if ("properties" in schema) {
    for (const [key, value] of Object.entries(schema.properties) as [string, Schema][]) {
      assertValidSchema(value, agentName, slot, `${path}.${key}`);
    }
  }
}

function isPromptIntent(value: unknown): value is PromptIntent {
  return !!value
    && typeof value === "object"
    && (value as { __rig?: unknown }).__rig === "prompt"
    && typeof (value as { mode?: unknown }).mode === "string";
}

function renderPromptIntentValue(intent: PromptIntent): string {
  return renderPromptIntentInstruction(intent);
}

function ok(): ValidationResult {
  return { ok: true };
}

function longestSharedPrefixLength(value: string, candidates: readonly string[]): number {
  let bestPrefixLength = 0;
  for (const candidate of candidates) {
    let prefixLength = 0;
    while (
      prefixLength < candidate.length
      && prefixLength < value.length
      && candidate[prefixLength] === value[prefixLength]
    ) {
      prefixLength += 1;
    }
    if (prefixLength > bestPrefixLength) {
      bestPrefixLength = prefixLength;
    }
  }
  return bestPrefixLength;
}

function previewWithFirstDiff(value: string | undefined, expected: string, maxPreview: number): string | undefined {
  if (value === undefined) return undefined;
  const expectedLiterals = expected.split(" | ");
  let previewStart = 0;
  if (value.length > maxPreview) {
    const bestPrefixLength = longestSharedPrefixLength(value, expectedLiterals);
    previewStart = bestPrefixLength > 0 ? Math.max(0, bestPrefixLength - 20) : 0;
    if (previewStart + maxPreview > value.length) {
      previewStart = value.length - maxPreview;
    }
  }
  const preview = value.slice(previewStart, previewStart + maxPreview);
  const prefixEllipsis = previewStart > 0 ? "…" : "";
  const suffixEllipsis = previewStart + maxPreview < value.length ? "…" : "";
  return `${prefixEllipsis}${preview}${suffixEllipsis}`;
}

function describeSchemaType(schema: Schema): string {
  if ("nullable" in schema && schema.nullable === true) {
    return `${describeSchemaType((schema as NullableSchema).inner)} | null`;
  }
  if ("items" in schema) {
    const itemType = describeSchemaType((schema as ArraySchema).items);
    return `array of ${itemType}`;
  }
  if ("type" in schema) {
    if ((schema as { type: string }).type === "string") {
      const { minLength, format } = schema as StringSchema;
      if (format === "uri") return "URL string";
      if (format === "date") return "date string (YYYY-MM-DD)";
      if (format === "path") return "path string";
      if (minLength !== undefined && minLength > 0) return "non-empty string";
    }
    return (schema as { type: string }).type;
  }
  if ("enum" in schema) {
    return (schema as EnumSchema).enum.map((v: Json) => JSON.stringify(v)).join(" | ");
  }
  if ("properties" in schema || "additionalProperties" in schema) {
    return "object";
  }
  return "any";
}

function bad(path: string, expected: string, actual: unknown): ValidationResult {
  const actualType = actual === null ? "null" : Array.isArray(actual) ? "array" : typeof actual;
  const actualRepr = JSON.stringify(actual);
  const truncated = previewWithFirstDiff(actualRepr, expected, 80);
  const detail = truncated !== undefined ? ` (${truncated})` : "";
  return { ok: false, error: `${path}: expected ${expected}, got ${actualType}${detail}` };
}

function tag(name: string, value: string): string {
  return `<${name}>\n${value}\n</${name}>`;
}

function json(value: unknown): string {
  return JSON.stringify(value, null, 2);
}

function deepEqual(left: unknown, right: unknown): boolean {
  return JSON.stringify(left) === JSON.stringify(right);
}

function escapeAttribute(value: string): string {
  return value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

function throwIfAborted(signal?: AbortSignal): void {
  if (signal?.aborted) {
    throw signal.reason ?? new DOMException("Aborted", "AbortError");
  }
}

function abortable<T>(promise: Promise<T>, signal?: AbortSignal, onAbort?: () => void | Promise<void>): Promise<T> {
  throwIfAborted(signal);
  if (!signal) {
    return promise;
  }
  return new Promise<T>((resolve, reject) => {
    const abort = async () => {
      const reason = signal.reason ?? new DOMException("Aborted", "AbortError");
      try {
        await onAbort?.();
      } catch (error) {
        reject(new AggregateError([reason, error], "Failed to abort agent request"));
        return;
      }
      reject(reason);
    };
    signal.addEventListener("abort", abort, { once: true });
    promise.then(resolve, reject).finally(() => signal.removeEventListener("abort", abort));
  });
}

function timeoutSignal(parent?: AbortSignal, timeout?: number): AbortSignal | undefined {
  if (!timeout) {
    return parent;
  }
  const controller = new AbortController();
  const onAbort = () => controller.abort(parent?.reason);
  parent?.addEventListener("abort", onAbort, { once: true });
  const timer = setTimeout(() => controller.abort(new Error(`Timed out after ${timeout}ms`)), timeout);
  controller.signal.addEventListener("abort", () => clearTimeout(timer), { once: true });
  return controller.signal;
}

const isMain = process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url;
if (isMain) {
  runLauncherCli().catch((error: unknown) => {
    const message = error instanceof Error ? error.message : String(error);
    process.stderr.write(`${message}\n`);
    process.exit(1);
  });
}
