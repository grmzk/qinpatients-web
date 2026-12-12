import { FlatCompat } from "@eslint/eslintrc";
import js from "@eslint/js";
import boundaries from "eslint-plugin-boundaries";
import importPlugin from "eslint-plugin-import";

const appFiles = ["src/**/*.ts", "src/**/*.tsx"];
// Ordered from the lowest layer to the highest; slices cannot import other slices of the same layer
const sliceLayers = ["entities", "features", "widgets", "pages"];
const compat = new FlatCompat({
  baseDirectory: import.meta.dirname,
  recommendedConfig: js.configs.recommended,
});
const appCompatConfigs = compat
  .extends(
    "eslint:recommended",
    "plugin:@typescript-eslint/recommended",
    "plugin:react/recommended",
    "plugin:react/jsx-runtime",
    "plugin:react-hooks/recommended-legacy",
    "plugin:prettier/recommended"
  )
  .map((config) => ({ ...config, files: appFiles }));

export default [
  ...appCompatConfigs,
  {
    files: appFiles,
    languageOptions: {
      ecmaVersion: 2024,
      sourceType: "module",
    },
    plugins: {
      boundaries,
      import: importPlugin,
    },
    settings: {
      react: { version: "detect" },
      "boundaries/elements": [
        ...sliceLayers.map((layer) => ({ type: layer, pattern: `src/${layer}/*`, capture: ["slice"] })),
        { type: "shared", pattern: "src/shared" },
        { type: "app", pattern: "src/app" },
      ],
    },
    rules: {
      "boundaries/dependencies": [
        "warn",
        {
          default: "disallow",
          policies: [
            { from: [{ element: { type: "shared" } }], allow: [{ to: { element: { type: "shared" } } }] },
            ...sliceLayers.map((layer, index) => ({
              from: [{ element: { type: layer } }],
              allow: [
                { to: { element: { type: ["shared", ...sliceLayers.slice(0, index)] } } },
                { to: { element: { type: layer, captured: { slice: "{{ from.element.captured.slice }}" } } } },
              ],
            })),
            {
              from: [{ element: { type: "app" } }],
              allow: [{ to: { element: { type: ["shared", ...sliceLayers, "app"] } } }],
            },
          ],
        },
      ],
      "import/order": [
        "warn",
        {
          groups: ["builtin", "external", "internal", "parent", "sibling"],
          pathGroups: [
            {
              pattern: "react",
              group: "external",
              position: "before",
            },
            {
              pattern: "../**/*.module.css",
              group: "sibling",
              position: "after",
            },
            {
              pattern: "./*.module.css",
              group: "sibling",
              position: "after",
            },
          ],
          pathGroupsExcludedImportTypes: ["react"],
          alphabetize: {
            order: "asc",
            caseInsensitive: true,
          },
          "newlines-between": "always",
        },
      ],
      "@typescript-eslint/no-unused-vars": [
        "warn",
        {
          args: "all",
          argsIgnorePattern: "^_",
          caughtErrors: "all",
          caughtErrorsIgnorePattern: "^_",
          destructuredArrayIgnorePattern: "^_",
          varsIgnorePattern: "^_",
          ignoreRestSiblings: true,
        },
      ],
      "react/no-unknown-property": ["error", { ignore: ["onScrollEnd"] }],
      "react/jsx-key": "warn",
      "@typescript-eslint/no-unused-expressions": "off",
      "@typescript-eslint/no-empty-function": "off",
    },
  },
  {
    ignores: [
      "**/eslint.config.cjs",
      "**/node_modules/**",
      "**/build/**",
      "**/dist/**",
      "**/.vscode/**",
      "**/*.test.ts",
      "**/*.test.tsx",
      "**/*.spec.ts",
      "**/*.spec.tsx",
      "**/coverage/**",
      "**/.DS_Store",
    ],
  },
];
