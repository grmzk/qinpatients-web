import { execSync } from "node:child_process";

import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

function git(args: string): string {
  return execSync(`git ${args}`, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
}

// Version is "<last tag>.<commits since that tag>", e.g. tag "0.1" + 5 commits -> "0.1.5".
// APP_VERSION overrides it where git is unavailable (e.g. Docker build).
function getAppVersion(): string {
  if (process.env.APP_VERSION) return process.env.APP_VERSION;
  try {
    const tag = git("describe --tags --abbrev=0");
    return `${tag.replace(/^v/, "")}.${git(`rev-list --count ${tag}..HEAD`)}`;
  } catch {
    return "dev";
  }
}

export default defineConfig({
  define: {
    __APP_VERSION__: JSON.stringify(getAppVersion()),
  },
  plugins: [react()],
  server: {
    host: "0.0.0.0",
    port: 3000,
    strictPort: true,
  },
  build: {
    outDir: "build",
  },
  test: {
    environment: "jsdom",
  },
});
