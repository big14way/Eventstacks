import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    singleThread: true,
    environment: "clarinet",
    environmentOptions: {
      clarinet: {
        manifestPath: "./Clarinet.toml",
      },
    },
  },
});
