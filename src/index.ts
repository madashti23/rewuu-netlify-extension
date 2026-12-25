import { NetlifyExtension } from "@netlify/sdk";
import { writeFile, mkdir } from "node:fs/promises";
import path from "node:path";

import { buildSnippet, validateFormUrl } from "./snippet.ts";

export interface RewuuConfig {
  /** Feedback form link, e.g. https://rewuu.com/f/your-form */
  formUrl?: string;
  /** Visible label for the link. */
  label?: string;
  /** Open the form in a new tab. */
  newTab?: boolean;
  /** File name written into the publish directory. */
  outputPath?: string;
}

const DEFAULT_OUTPUT = "rewuu-feedback.html";
const DEFAULT_LABEL = "Share feedback";

const extension = new NetlifyExtension();

/**
 * Validates the configured form link and writes a finished, script-free
 * feedback link/button fragment into the publish directory. No client-side
 * tracking code is added by this extension.
 */
extension.addBuildEventHandler("onPreBuild", async ({ buildConfig, netlifyConfig, utils }) => {
  const config = (buildConfig ?? {}) as RewuuConfig;
  const result = validateFormUrl(config.formUrl);

  if (!result.ok) {
    utils.status.show({
      title: "Rewuu Feedback Forms: check the form URL",
      summary: result.error,
    });
    return;
  }

  const snippet = buildSnippet({
    formUrl: result.url,
    label: config.label || DEFAULT_LABEL,
    newTab: config.newTab !== false,
  });

  const publishDir = netlifyConfig?.build?.publish ?? "public";
  const relative = sanitizeOutputPath(config.outputPath) || DEFAULT_OUTPUT;
  const target = path.join(publishDir, relative);

  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, `${snippet}\n`, "utf8");

  utils.status.show({
    title: "Rewuu Feedback Forms: link ready",
    summary: `Wrote ${relative} with a script-free feedback link to your Rewuu form.`,
  });
});

/**
 * Keeps the configured output path inside the publish directory.
 */
export function sanitizeOutputPath(value: string | undefined): string | null {
  if (!value) return null;
  const cleaned = value.replace(/^[/\\]+/, "").replace(/\\/g, "/");
  if (!cleaned || cleaned.split("/").some((part) => part === "..")) return null;
  return cleaned;
}

export { extension };
export default extension;
export { buildSnippet, validateFormUrl };
