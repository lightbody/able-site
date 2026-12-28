import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// version.json: the commit this build is (VITE_APP_VERSION, set by
// frontend.yml). Browser tests wait until a deploy serves it before testing.
function versionFile(): Plugin {
  return {
    name: "version-file",
    generateBundle() {
      const version = process.env.VITE_APP_VERSION ?? "dev";
      this.emitFile({ type: "asset", fileName: "version.json", source: `${JSON.stringify({ version })}\n` });
    },
  };
}

export default defineConfig({
  plugins: [react(), versionFile()],
  resolve: {
  },
  // Source maps are written but not linked from the bundle. CI turns them
  // into the telemetry proxy's indexes and deletes them before deploying
  // (observability/fingerprint/build-index.mjs).
  build: {
    sourcemap: "hidden",
  },
});
