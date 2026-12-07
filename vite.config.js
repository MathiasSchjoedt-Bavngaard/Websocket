import fs from "fs";
import path from "path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import webExtension from "vite-plugin-web-extension";

function copyExtensionStaticAssets() {
  return {
    name: "copy-extension-static-assets",
    closeBundle() {
      const distDir = path.resolve("dist");
      if (!fs.existsSync(distDir)) return;

      // 1. Copy icons/* -> dist/icons/*
      fs.cpSync(path.resolve("icons"), path.join(distDir, "icons"), {
        recursive: true,
        force: true,
      });

      // 2. Copy src/_locales/* -> dist/_locales/*
      fs.cpSync(path.resolve("src/_locales"), path.join(distDir, "_locales"), {
        recursive: true,
        force: true,
      });

      // 3. Copy src/utils/i18n-key-mapping.json -> dist/utils/i18n-key-mapping.json
      const utilsDest = path.join(distDir, "utils");
      fs.mkdirSync(utilsDest, { recursive: true });
      fs.copyFileSync(
        path.resolve("src/utils/i18n-key-mapping.json"),
        path.join(utilsDest, "i18n-key-mapping.json")
      );
    },
  };
}

export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    webExtension({
      manifest: "./src/manifest.json",
      watchFilePaths: ["src/**/*"],
      additionalInputs: [
        "src/content/injected.js",
        "src/devtools/panel.html",
        "src/popup/popup.html",
      ],
    }),
    copyExtensionStaticAssets(),
  ],
  build: {
    minify: mode === "development" ? false : true,
    sourcemap: mode === "development",
    watch:
      mode === "development"
        ? {
            include: ["src/**/*"],
            exclude: ["node_modules/**", "dist/**"],
            buildDelay: 300,
          }
        : null,
  },
}));
