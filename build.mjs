import { build } from "esbuild";
import { cp } from "node:fs/promises";
await build({
  entryPoints: ["src/worker.ts", "src/collector.ts", "src/popup.ts"],
  bundle: true,
  outdir: "dist",
  target: "chrome120",
});
await cp("static", "dist", { recursive: true });
