import { extendBase } from "../../vite.config.base.ts";

export default extendBase({
  run: { tasks: { build: { command: ["vp run generate", "vp pack"] } } },
  pack: {
    entry: {
      index: "src/index.tsx",
      "scaffold-preset": "src/scaffold-preset.ts",
      components: "generated/components.css",
    },
    css: { splitting: true, target: false, minify: true, modules: false, inject: false },
    // Exports are hand-managed so the static ./components.css export survives.
    exports: false,
  },
}) as ReturnType<typeof extendBase>;
