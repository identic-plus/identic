import { defineConfig, globalIgnores } from "eslint/config";
import eslintPluginPrettierRecommended from "eslint-plugin-prettier/recommended";
import * as tsParser from "@typescript-eslint/parser";
import eslintPluginTypescript from "@typescript-eslint/eslint-plugin";

export default defineConfig([
  globalIgnores(["lib/"]),
  {
    basePath: "src",
    files: [
      "**/*.js",
      "**/*.cjs",
      "**/*.mjs",
      "**/*.ts",
      "**/*.cts",
      "**/*.mts",
    ],
    languageOptions: {
      ecmaVersion: 2022,
      parser: tsParser,
    },
    // rules: {
    //   "@typescript-eslint/array-type": "warn",
    //   "@typescript-eslint/ban-ts-comment": "warn",
    //   "@typescript-eslint/ban-tslint-comment": "warn",
    //   "@typescript-eslint/class-literal-property-style": "warn",
    //   "@typescript-eslint/class-methods-utilize-this": "warn",
    //   "@typescript-eslint/consistent-type-assertions": "warn",
    //   "@typescript-eslint/consistent-type-definitions": "warn",
    //   "@typescript-eslint/consistent-type-exports": "warn",
    //   "@typescript-eslint/consistent-type-imports": "warn",
    //   "default-param-last": "off",
    //   "@typescript-eslint/default-param-last": "warn",
    // },
    // plugins: {
    //   eslintPluginTypescript,
    // },
  },
  {
    basePath: "lib",
    files: ["**/*.js", "**/*.cjs", "**/*.mjs"],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: "commonjs",
    },
  },
  eslintPluginPrettierRecommended,
]);
