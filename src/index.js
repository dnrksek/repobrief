import { renderJson, renderMarkdown } from "./renderers.js";
import { scanProject } from "./scanner.js";

export { renderJson, renderMarkdown } from "./renderers.js";
export { scanProject } from "./scanner.js";

export async function createBrief(options = {}) {
  const scan = await scanProject(options);
  return options.format === "json" ? renderJson(scan) : renderMarkdown(scan);
}
