import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";

const DEFAULT_IGNORES = [
  ".git",
  ".hg",
  ".svn",
  "node_modules",
  "bower_components",
  "vendor",
  "dist",
  "build",
  "out",
  "coverage",
  ".next",
  ".nuxt",
  ".svelte-kit",
  ".turbo",
  ".cache",
  ".parcel-cache",
  ".venv",
  "venv",
  "__pycache__",
  ".pytest_cache",
  ".mypy_cache",
  "target",
  "bin",
  "obj",
  ".gradle"
];

const TEXT_EXTENSIONS = new Set([
  ".c",
  ".cc",
  ".cs",
  ".css",
  ".csv",
  ".go",
  ".h",
  ".hpp",
  ".html",
  ".java",
  ".js",
  ".json",
  ".jsx",
  ".kt",
  ".lua",
  ".mjs",
  ".php",
  ".ps1",
  ".py",
  ".rb",
  ".rs",
  ".scss",
  ".sh",
  ".sql",
  ".swift",
  ".toml",
  ".ts",
  ".tsx",
  ".txt",
  ".vue",
  ".xml",
  ".yaml",
  ".yml"
]);

const ALWAYS_TEXT = new Set([
  ".env.example",
  ".gitignore",
  ".repobriefignore",
  "Dockerfile",
  "Gemfile",
  "LICENSE",
  "Makefile",
  "README",
  "README.md"
]);

const ENTRY_HINTS = [
  "src/index",
  "src/main",
  "src/app",
  "src/server",
  "src/cli",
  "app/",
  "pages/",
  "routes/",
  "bin/",
  "cmd/",
  "main.",
  "server.",
  "cli.",
  "package.json",
  "pyproject.toml",
  "go.mod",
  "Cargo.toml"
];

export async function scanProject(options = {}) {
  const root = path.resolve(options.root ?? process.cwd());
  const maxFiles = options.maxFiles ?? 300;
  const includeHidden = options.includeHidden ?? false;
  const userIgnores = await readIgnoreFile(root);
  const files = [];
  const skipped = [];
  const dirStats = new Map();
  let totalFiles = 0;
  let totalBytes = 0;

  async function walk(current) {
    let entries;
    try {
      entries = await readdir(current, { withFileTypes: true });
    } catch (error) {
      skipped.push({ path: relative(root, current), reason: error.code ?? "unreadable" });
      return;
    }

    entries.sort((left, right) => {
      if (left.isDirectory() !== right.isDirectory()) {
        return left.isDirectory() ? -1 : 1;
      }
      return left.name.localeCompare(right.name);
    });

    for (const entry of entries) {
      const fullPath = path.join(current, entry.name);
      const rel = relative(root, fullPath);

      if (shouldSkip(rel, entry.name, entry.isDirectory(), includeHidden, userIgnores)) {
        continue;
      }

      if (entry.isDirectory()) {
        await walk(fullPath);
        continue;
      }

      if (!entry.isFile()) {
        continue;
      }

      totalFiles += 1;

      let info;
      try {
        info = await stat(fullPath);
      } catch (error) {
        skipped.push({ path: rel, reason: error.code ?? "unreadable" });
        continue;
      }

      totalBytes += info.size;
      const ext = path.extname(entry.name).toLowerCase() || "(none)";
      const topDir = rel.includes("/") ? rel.split("/")[0] : ".";
      const currentDir = dirStats.get(topDir) ?? { files: 0, bytes: 0 };
      currentDir.files += 1;
      currentDir.bytes += info.size;
      dirStats.set(topDir, currentDir);

      if (files.length < maxFiles) {
        files.push({
          path: rel,
          bytes: info.size,
          ext,
          text: isTextFile(entry.name, ext)
        });
      }
    }
  }

  await walk(root);

  const manifests = await readManifestFiles(root, files);
  const languages = summarizeLanguages(files);
  const directories = summarizeDirectories(dirStats);
  const stack = detectStack(manifests, files);
  const commands = detectCommands(manifests, files, stack.packageManager);
  const entryPoints = detectEntryPoints(files);
  const risks = detectRisks(files, manifests);

  return {
    name: detectProjectName(root, manifests),
    root,
    generatedAt: new Date().toISOString(),
    totals: {
      files: totalFiles,
      indexedFiles: files.length,
      bytes: totalBytes,
      skipped: skipped.length
    },
    stack,
    languages,
    directories,
    commands,
    entryPoints,
    risks,
    files,
    skipped
  };
}

async function readIgnoreFile(root) {
  const ignorePath = path.join(root, ".repobriefignore");
  try {
    const content = await readFile(ignorePath, "utf8");
    return content
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line && !line.startsWith("#"));
  } catch (error) {
    if (error?.code === "ENOENT") {
      return [];
    }
    throw error;
  }
}

function shouldSkip(rel, name, directory, includeHidden, userIgnores) {
  if (!includeHidden && name.startsWith(".") && name !== ".github") {
    return true;
  }

  const defaults = directory ? DEFAULT_IGNORES : [];
  if (defaults.includes(name)) {
    return true;
  }

  return userIgnores.some((pattern) => matchesPattern(rel, pattern));
}

function matchesPattern(rel, pattern) {
  const normalized = pattern.replaceAll("\\", "/").replace(/^\/+/, "");
  if (normalized.endsWith("/")) {
    const folder = normalized.slice(0, -1);
    return rel === folder || rel.startsWith(`${folder}/`);
  }
  if (!normalized.includes("*")) {
    return rel === normalized || rel.startsWith(`${normalized}/`) || rel.endsWith(`/${normalized}`);
  }

  const regex = new RegExp(`^${escapeRegex(normalized).replaceAll("\\*", ".*")}$`);
  return regex.test(rel);
}

function escapeRegex(value) {
  return value.replace(/[|\\{}()[\]^$+?.]/g, "\\$&");
}

function isTextFile(name, ext) {
  return TEXT_EXTENSIONS.has(ext) || ALWAYS_TEXT.has(name);
}

async function readManifestFiles(root, files) {
  const interesting = new Set([
    "package.json",
    "pyproject.toml",
    "requirements.txt",
    "Cargo.toml",
    "go.mod",
    "pom.xml",
    "build.gradle",
    "composer.json",
    "Gemfile",
    "deno.json",
    "Dockerfile",
    "docker-compose.yml",
    "compose.yml",
    "Makefile"
  ]);

  const manifests = {};
  await Promise.all(
    files
      .filter((file) => interesting.has(path.basename(file.path)))
      .map(async (file) => {
        try {
          manifests[file.path] = await readFile(path.join(root, file.path), "utf8");
        } catch {
          manifests[file.path] = "";
        }
      })
  );
  return manifests;
}

function summarizeLanguages(files) {
  const counts = new Map();
  for (const file of files) {
    const key = normalizeLanguage(file.ext);
    const current = counts.get(key) ?? { files: 0, bytes: 0 };
    current.files += 1;
    current.bytes += file.bytes;
    counts.set(key, current);
  }

  return [...counts.entries()]
    .map(([language, data]) => ({ language, ...data }))
    .sort((left, right) => right.files - left.files || right.bytes - left.bytes)
    .slice(0, 12);
}

function normalizeLanguage(ext) {
  if (ext === "(none)") {
    return "Plain text / config";
  }

  const names = {
    ".c": "C",
    ".cc": "C++",
    ".cs": "C#",
    ".css": "CSS",
    ".go": "Go",
    ".html": "HTML",
    ".java": "Java",
    ".js": "JavaScript",
    ".jsx": "React JSX",
    ".kt": "Kotlin",
    ".php": "PHP",
    ".py": "Python",
    ".rb": "Ruby",
    ".rs": "Rust",
    ".sh": "Shell",
    ".swift": "Swift",
    ".ts": "TypeScript",
    ".tsx": "React TSX",
    ".vue": "Vue",
    ".yaml": "YAML",
    ".yml": "YAML"
  };
  return names[ext] ?? ext.replace(".", "").toUpperCase();
}

function summarizeDirectories(dirStats) {
  return [...dirStats.entries()]
    .map(([pathName, data]) => ({ path: pathName, ...data }))
    .sort((left, right) => right.files - left.files || right.bytes - left.bytes)
    .slice(0, 16);
}

function detectProjectName(root, manifests) {
  const packageJson = parseJson(manifests["package.json"]);
  if (packageJson?.name) {
    return packageJson.name;
  }

  const pyproject = manifests["pyproject.toml"];
  const pyName = pyproject?.match(/^name\s*=\s*["']([^"']+)["']/m)?.[1];
  if (pyName) {
    return pyName;
  }

  const cargo = manifests["Cargo.toml"];
  const cargoName = cargo?.match(/^name\s*=\s*["']([^"']+)["']/m)?.[1];
  if (cargoName) {
    return cargoName;
  }

  return path.basename(root);
}

function detectStack(manifests, files) {
  const packageJson = parseJson(manifests["package.json"]);
  const deps = {
    ...(packageJson?.dependencies ?? {}),
    ...(packageJson?.devDependencies ?? {})
  };
  const filePaths = new Set(files.map((file) => file.path));
  const frameworks = [];

  addIf(frameworks, packageJson, "Node.js");
  addIf(frameworks, packageJson?.bin, "CLI");
  addIf(frameworks, deps.next, "Next.js");
  addIf(frameworks, deps.react, "React");
  addIf(frameworks, deps.vue, "Vue");
  addIf(frameworks, deps.svelte || deps["@sveltejs/kit"], "Svelte");
  addIf(frameworks, deps.vite, "Vite");
  addIf(frameworks, deps.express, "Express");
  addIf(frameworks, deps.fastify, "Fastify");
  addIf(frameworks, deps.typescript, "TypeScript");
  addIf(frameworks, deps.tailwindcss, "Tailwind CSS");
  addIf(frameworks, deps.prisma, "Prisma");
  addIf(frameworks, deps.vitest, "Vitest");
  addIf(frameworks, deps.jest, "Jest");
  addIf(frameworks, deps.playwright, "Playwright");
  addIf(frameworks, manifests["pyproject.toml"] || manifests["requirements.txt"], "Python");
  addIf(frameworks, manifests["Cargo.toml"], "Rust");
  addIf(frameworks, manifests["go.mod"], "Go");
  addIf(frameworks, manifests["pom.xml"] || manifests["build.gradle"], "Java");
  addIf(frameworks, manifests["Dockerfile"], "Docker");

  return {
    packageManager: detectPackageManager(filePaths),
    frameworks,
    manifests: Object.keys(manifests).sort()
  };
}

function detectPackageManager(filePaths) {
  if (filePaths.has("pnpm-lock.yaml")) return "pnpm";
  if (filePaths.has("yarn.lock")) return "yarn";
  if (filePaths.has("bun.lockb") || filePaths.has("bun.lock")) return "bun";
  if (filePaths.has("package-lock.json") || filePaths.has("package.json")) return "npm";
  return null;
}

function detectCommands(manifests, files, packageManager) {
  const commands = [];
  const packageJson = parseJson(manifests["package.json"]);
  const scripts = packageJson?.scripts ?? {};
  const runner = packageManager ?? "npm";

  for (const [name, command] of Object.entries(scripts)) {
    commands.push({
      label: name,
      command: `${runner} run ${name}`,
      source: command
    });
  }

  const filePaths = new Set(files.map((file) => file.path));
  if (filePaths.has("pyproject.toml") || filePaths.has("requirements.txt")) {
    commands.push({ label: "python tests", command: "python -m pytest", source: "common Python test command" });
  }
  if (filePaths.has("go.mod")) {
    commands.push({ label: "go tests", command: "go test ./...", source: "go.mod" });
  }
  if (filePaths.has("Cargo.toml")) {
    commands.push({ label: "rust tests", command: "cargo test", source: "Cargo.toml" });
  }
  if (filePaths.has("Makefile")) {
    commands.push({ label: "make", command: "make", source: "Makefile" });
  }
  if (filePaths.has("Dockerfile")) {
    commands.push({ label: "docker build", command: "docker build .", source: "Dockerfile" });
  }

  return commands;
}

function detectEntryPoints(files) {
  return files
    .filter((file) => ENTRY_HINTS.some((hint) => file.path.includes(hint)))
    .slice(0, 20)
    .map((file) => file.path);
}

function detectRisks(files, manifests) {
  const filePaths = new Set(files.map((file) => file.path));
  const risks = [];
  if (![...filePaths].some((file) => path.basename(file).toLowerCase().startsWith("readme"))) {
    risks.push("No README was indexed. First-time contributors may not know how to run the project.");
  }
  if (![...filePaths].some((file) => file.toLowerCase().includes("license"))) {
    risks.push("No license file was indexed. Reuse terms are unclear.");
  }
  if (![...filePaths].some((file) => file.startsWith(".github/workflows/"))) {
    risks.push("No GitHub Actions workflow was indexed. CI status may be invisible to contributors.");
  }
  if (![...filePaths].some((file) => file.includes("test") || file.includes("spec"))) {
    risks.push("No tests were indexed. Agent changes should be reviewed manually before merging.");
  }

  const packageJson = parseJson(manifests["package.json"]);
  if (packageJson && !packageJson.scripts?.test) {
    risks.push("package.json has no test script.");
  }

  return risks;
}

function parseJson(content) {
  if (!content) {
    return null;
  }
  try {
    return JSON.parse(content);
  } catch {
    return null;
  }
}

function addIf(list, condition, label) {
  if (condition && !list.includes(label)) {
    list.push(label);
  }
}

function relative(root, fullPath) {
  const rel = path.relative(root, fullPath).replaceAll("\\", "/");
  return rel || ".";
}
