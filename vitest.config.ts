import { defineConfig, mergeConfig } from "vitest/config";
import viteConfig from "./vite.config";

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      environment: "jsdom",
      setupFiles: ["./tests/setup.ts"],
      include: ["tests/**/*.test.{ts,tsx}"],
      testTimeout: 15000,
      clearMocks: true,
      restoreMocks: true,
      env: {
        VITE_API_URL: "http://localhost:3000/fin-api/",
        VITE_API_URL_LOGIN: "http://localhost:3000/auth-api/",
        VITE_SYSTEM_NAME: "fin",
        VITE_LOGIN_VISIT: "visitante@fin.test",
        VITE_PASS_VISIT: "Senha@123",
      },
      coverage: {
        provider: "v8",
        include: ["src/**/*.{ts,tsx}"],
        exclude: [
          "src/main.tsx",
          "src/**/*.d.ts",
          "src/**/styles.ts",
          "src/styles/**",
        ],
        reporter: ["text", "html", "lcov"],
      },
    },
  }),
);
