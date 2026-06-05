import assert from "node:assert/strict";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { createBrief, scanProject } from "../src/index.js";

test("scans package scripts and ignores heavy folders", async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), "repobrief-"));
  try {
    await mkdir(path.join(root, "src"), { recursive: true });
    await mkdir(path.join(root, "node_modules", "left-pad"), { recursive: true });
    await writeFile(
      path.join(root, "package.json"),
      JSON.stringify({
        name: "demo-app",
        scripts: {
          test: "node --test",
          build: "node build.js"
        },
        dependencies: {
          react: "^19.0.0"
        },
        devDependencies: {
          typescript: "^5.0.0"
        }
      }),
      "utf8"
    );
    await writeFile(path.join(root, "src", "index.js"), "console.log('hello');\n", "utf8");
    await writeFile(path.join(root, "node_modules", "left-pad", "index.js"), "module.exports = 1;\n", "utf8");

    const scan = await scanProject({ root });
    assert.equal(scan.name, "demo-app");
    assert.equal(scan.stack.packageManager, "npm");
    assert.ok(scan.stack.frameworks.includes("React"));
    assert.ok(scan.commands.some((command) => command.command === "npm run test"));
    assert.ok(scan.files.some((file) => file.path === "src/index.js"));
    assert.ok(!scan.files.some((file) => file.path.includes("node_modules")));
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("renders a markdown brief", async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), "repobrief-"));
  try {
    await writeFile(path.join(root, "package.json"), JSON.stringify({ name: "brief-me", scripts: { test: "node --test" } }), "utf8");
    const markdown = await createBrief({ root });
    assert.match(markdown, /# RepoBrief: brief-me/);
    assert.match(markdown, /npm run test/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
