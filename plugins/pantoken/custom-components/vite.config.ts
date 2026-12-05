import { extendBase } from "../../../vite.config.base.ts";

export default extendBase({
  run: {
    tasks: {
      build: {
        dependsOn: ["@pantoken/cssdoc-model#build"],
        command: [
          "node scripts/component-styles.ts",
          "vp run generate",
          "node scripts/build-entries.ts",
          "vp pack",
          "node scripts/generate-model.ts",
        ],
      },
      generate: { command: "node scripts/component-styles.ts && node scripts/generate.ts" },
    },
  },
  pack: {
    entry: {
      index: "src/index.ts",
      "custom-components": "generated/custom-components.css",
      card: "generated/card.css",
      "agent-shell": "generated/agent-shell.css",
      banner: "generated/banner.css",
      "button-set": "generated/button-set.css",
      logo: "generated/logo.css",
      "skeleton-loader": "generated/skeleton-loader.css",
      "segmented-control": "generated/segmented-control.css",
    },
    css: { splitting: true, target: false, minify: true, modules: false, inject: false },
    exports: false,
  },
});
