import { FlatCompat } from "@eslint/eslintrc";
import js from "@eslint/js";
import boundaries from "eslint-plugin-boundaries";
import importPlugin from "eslint-plugin-import";

const appFiles = ["src/**/*.ts", "src/**/*.tsx"];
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
        {
          type: "shared",
          pattern: "src/shared/**/*",
          capture: ["elementType", "elementName"],
        },
        {
          type: "entities",
          pattern: "src/entities/**/*",
          capture: ["elementType", "elementName"],
        },
        {
          type: "features",
          pattern: "src/features/**/*",
          capture: ["elementType", "elementName"],
        },
        {
          type: "widgets",
          pattern: "src/widgets/**/*",
          capture: ["elementType", "elementName"],
        },
        {
          type: "pages",
          pattern: "src/pages/**/*",
          capture: ["elementType", "elementName"],
        },
        {
          type: "app",
          pattern: "src/app/**/*",
          capture: ["elementType", "elementName"],
        },
      ],
    },
    rules: {
      "boundaries/dependencies": [
        "warn",
        {
          default: "disallow",
          policies: [
            {
              from: [{ element: { type: "shared" } }],
              allow: [{ to: { element: { type: "shared" } } }],
            },
            {
              from: [{ element: { type: "entities" } }],
              allow: [{ to: { element: { type: "shared" } } }, { to: { element: { type: "entities" } } }],
            },
            {
              from: [{ element: { type: "features" } }],
              allow: [
                { to: { element: { type: "shared" } } },
                { to: { element: { type: "entities" } } },
                { to: { element: { type: "features" } } },
              ],
            },
            {
              from: [{ element: { type: "widgets" } }],
              allow: [
                { to: { element: { type: "shared" } } },
                { to: { element: { type: "entities" } } },
                { to: { element: { type: "features" } } },
                { to: { element: { type: "widgets" } } },
              ],
            },
            {
              from: [{ element: { type: "pages" } }],
              allow: [
                { to: { element: { type: "shared" } } },
                { to: { element: { type: "entities" } } },
                { to: { element: { type: "features" } } },
                { to: { element: { type: "widgets" } } },
                { to: { element: { type: "pages" } } },
              ],
            },
            {
              from: [{ element: { type: "app" } }],
              allow: [
                { to: { element: { type: "shared" } } },
                { to: { element: { type: "entities" } } },
                { to: { element: { type: "features" } } },
                { to: { element: { type: "widgets" } } },
                { to: { element: { type: "pages" } } },
                { to: { element: { type: "app" } } },
              ],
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
