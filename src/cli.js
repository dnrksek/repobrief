import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createBrief } from "./index.js";

const DEFAULT_IGNORE = `# repobrief ignore file
# One pattern per line. Directory names ignore the full subtree.
node_modules
.git
dist
build
coverage
.next
.turbo
`;

export async function runCli(argv) {
  const options = parseArgs(argv);

  if (options.help) {
    console.log(helpText());
    return;
  }

  if (options.version) {
    console.log(await readVersion());
    return;
  }

  if (options.init) {
    await writeIgnoreTemplate(options.root);
    return;
  }

  const content = await createBrief(options);

  if (options.output) {
    const outputPath = path.resolve(options.root, options.output);
    await mkdir(path.dirname(outputPath), { recursive: true });
    await writeFile(outputPath, content, "utf8");
    console.log(`Wrote ${path.relative(process.cwd(), outputPath) || outputPath}`);
    return;
  }

  console.log(content);
}

export function parseArgs(argv) {
  const parsed = {
    root: process.cwd(),
    output: null,
    format: "markdown",
    maxFiles: 300,
    includeHidden: false,
    init: false,
    help: false,
    version: false
  };

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--help" || arg === "-h") {
      parsed.help = true;
    } else if (arg === "--version" || arg === "-v") {
      parsed.version = true;
    } else if (arg === "--init") {
      parsed.init = true;
    } else if (arg === "--include-hidden") {
      parsed.includeHidden = true;
    } else if (arg === "--root") {
      parsed.root = requireValue(argv, index, arg);
      index += 1;
    } else if (arg === "--output" || arg === "-o") {
      parsed.output = requireValue(argv, index, arg);
      index += 1;
    } else if (arg === "--format" || arg === "-f") {
      parsed.format = normalizeFormat(requireValue(argv, index, arg));
      index += 1;
    } else if (arg === "--max-files") {
      parsed.maxFiles = normalizePositiveInteger(requireValue(argv, index, arg), "--max-files");
      index += 1;
    } else if (arg.startsWith("-")) {
      throw new Error(`unknown option: ${arg}`);
    } else {
      parsed.root = arg;
    }
  }

  parsed.root = path.resolve(parsed.root);
  return parsed;
}

function requireValue(argv, index, flag) {
  const value = argv[index + 1];
  if (!value || value.startsWith("-")) {
    throw new Error(`${flag} requires a value`);
  }
  return value;
}

function normalizeFormat(value) {
  if (value === "md" || value === "markdown") {
    return "markdown";
  }
  if (value === "json") {
    return "json";
  }
  throw new Error("--format must be markdown or json");
}

function normalizePositiveInteger(value, flag) {
  const number = Number(value);
  if (!Number.isInteger(number) || number < 1) {
    throw new Error(`${flag} must be a positive integer`);
  }
  return number;
}

async function writeIgnoreTemplate(root) {
  const ignorePath = path.join(root, ".repobriefignore");
  try {
    await writeFile(ignorePath, DEFAULT_IGNORE, { encoding: "utf8", flag: "wx" });
    console.log(`Created ${path.relative(process.cwd(), ignorePath) || ignorePath}`);
  } catch (error) {
    if (error?.code === "EEXIST") {
      console.log(`${path.relative(process.cwd(), ignorePath) || ignorePath} already exists`);
      return;
    }
    throw error;
  }
}

async function readVersion() {
  const here = path.dirname(fileURLToPath(import.meta.url));
  const packagePath = path.join(here, "..", "package.json");
  const json = JSON.parse(await readFile(packagePath, "utf8"));
  return json.version;
}

function helpText() {
  return `repobrief

Generate a compact, agent-ready briefing for any repository.

Usage:
  repobrief [path] [options]

Options:
  -o, --output <file>       Write the brief to a file instead of stdout
  -f, --format <type>       markdown or json (default: markdown)
      --root <path>         Repository root to scan
      --max-files <number>  Maximum file records to include (default: 300)
      --include-hidden      Include hidden files and folders
      --init                Create a .repobriefignore template
  -v, --version             Print the version
  -h, --help                Show this help

Examples:
  repobrief --output CONTEXT.md
  repobrief ~/code/app --format json --output repobrief.json
`;
}
