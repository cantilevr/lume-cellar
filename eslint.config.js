import path from "node:path";
import js from "@eslint/js";
import nextPlugin from "@next/eslint-plugin-next";
import boundaries from "eslint-plugin-boundaries";
import importX from "eslint-plugin-import-x";
import promise from "eslint-plugin-promise";
import react from "eslint-plugin-react";
import simpleImportSort from "eslint-plugin-simple-import-sort";
import tseslint from "typescript-eslint";

const views = ["src/app/**/*.tsx", "src/features/**/*.tsx"];
const clientUsers = ["src/features/*/api/**", "src/platform/**"];
const nextDefaultExports = [
  "src/app/**/{page,layout,not-found,error,global-error,opengraph-image}.tsx",
  "src/app/robots.ts",
  "src/app/i18n.ts",
];

const noEnum = {
  selector: "TSEnumDeclaration",
  message: "Use a union of strings, not an enum.",
};

const noClientImportExpression = {
  selector: "ImportExpression[source.value=/^@cantilevr\\/lume-api-client/]",
  message: "Only a feature's api/ and platform/ import the client.",
};

const noHtmlElements = [
  "JSXOpeningElement[name.name=/^[a-z]/]",
  "JSXOpeningElement JSXMemberExpression[object.type='JSXIdentifier'][object.name=/^[a-z]/]",
  "JSXOpeningElement > JSXNamespacedName.name",
].map((selector) => ({
  selector,
  message: "Pages and feature components are made of components, not HTML elements.",
}));

const noParentImports = {
  group: ["..", "../*"],
  message: "Import across folders with @/ or @test/.",
};

const noParentImportExpression = {
  selector: ":matches(ImportExpression, TSImportType)[source.value=/^\\.\\.(\\/|$)/]",
  message: noParentImports.message,
};

const noClient = {
  group: ["@cantilevr/lume-api-client", "@cantilevr/lume-api-client/*"],
  message: "Only a feature's api/ and platform/ import the client.",
};

const noAliasWithinFolder = {
  meta: { type: "suggestion", schema: [] },
  create(context) {
    const folder = path.dirname(path.relative(context.cwd, context.filename));

    const check = (node) => {
      const source = node.source?.value;
      if (typeof source !== "string" || !source.startsWith("@/")) return;
      if (path.dirname(path.join("src", source.slice(2))) === folder) {
        context.report({ node: node.source, message: "Import within one folder with ./." });
      }
    };

    return {
      ImportDeclaration: check,
      ExportNamedDeclaration: check,
      ExportAllDeclaration: check,
      ImportExpression: check,
    };
  },
};

const sameFeature = (...parts) => ({
  to: {
    element: {
      types: parts,
      captured: { feature: "{{ from.element.captured.feature }}" },
    },
  },
});

const aFeaturesIndex = {
  to: { element: { type: "feature", fileInternalPath: "index.ts" } },
};

const anotherFeaturesIndex = {
  to: {
    element: {
      type: "feature",
      fileInternalPath: "index.ts",
      captured: { feature: "!{{ from.element.captured.feature }}" },
    },
  },
};

export default tseslint.config(
  { ignores: [".next", "next-env.d.ts"] },
  js.configs.recommended,
  tseslint.configs.recommended,
  nextPlugin.configs["core-web-vitals"],
  {
    rules: {
      "no-restricted-imports": ["error", { patterns: [noParentImports] }],
      "no-restricted-syntax": ["error", noParentImportExpression],
    },
  },
  {
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    plugins: {
      "import-x": importX,
      promise,
      react,
      "simple-import-sort": simpleImportSort,
    },
    settings: { react: { version: "19.3" } },
    rules: {
      "@typescript-eslint/consistent-type-definitions": ["error", "type"],
      "@typescript-eslint/no-deprecated": "error",
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/no-non-null-assertion": "error",
      "@typescript-eslint/switch-exhaustiveness-check": [
        "error",
        { considerDefaultExhaustiveForUnions: false },
      ],
      "import-x/no-default-export": "error",
      "promise/prefer-await-to-then": "error",
      "react/function-component-definition": [
        "error",
        { namedComponents: "function-declaration", unnamedComponents: "arrow-function" },
      ],
      "simple-import-sort/imports": ["error", { groups: [["^\\u0000", "^node:", "^@?\\w", "^"]] }],
      "simple-import-sort/exports": "error",
      "no-restricted-syntax": ["error", noEnum, noParentImportExpression],
    },
  },
  {
    files: ["*.config.ts", ...nextDefaultExports],
    rules: { "import-x/no-default-export": "off" },
  },
  {
    files: ["src/**"],
    plugins: { boundaries, lume: { rules: { "no-alias-within-folder": noAliasWithinFolder } } },
    settings: {
      "import/resolver": { typescript: { project: "./tsconfig.json" } },
      "boundaries/elements": [
        { type: "app", pattern: "src/app", partialMatch: false },
        {
          type: "feature-model",
          pattern: "src/features/*/model",
          partialMatch: false,
          capture: ["feature"],
        },
        {
          type: "feature-api",
          pattern: "src/features/*/api",
          partialMatch: false,
          capture: ["feature"],
        },
        {
          type: "feature-components",
          pattern: "src/features/*/components",
          partialMatch: false,
          capture: ["feature"],
        },
        { type: "feature", pattern: "src/features/*", partialMatch: false, capture: ["feature"] },
        { type: "platform", pattern: "src/platform", partialMatch: false },
        { type: "ui", pattern: "src/ui", partialMatch: false },
      ],
      "boundaries/files": [{ pattern: "src/{proxy,instrumentation}.ts", category: "entry" }],
    },
    rules: {
      "boundaries/dependencies": [
        "error",
        {
          default: "disallow",
          policies: [
            { allow: { to: { module: { origin: ["external", "core"] } } } },
            {
              from: { file: { categories: "entry" } },
              allow: { to: { element: { type: "platform" } } },
            },
            {
              from: { element: { type: "app" } },
              allow: [{ to: { element: { types: ["app", "platform", "ui"] } } }, aFeaturesIndex],
            },
            {
              from: { element: { type: "feature" } },
              allow: [
                sameFeature("feature", "feature-model", "feature-api", "feature-components"),
                anotherFeaturesIndex,
                { to: { element: { types: ["platform", "ui"] } } },
              ],
            },
            {
              from: { element: { type: "feature-model" } },
              allow: [sameFeature("feature-model"), anotherFeaturesIndex],
            },
            {
              from: { element: { type: "feature-api" } },
              allow: [
                sameFeature("feature-api", "feature-model"),
                anotherFeaturesIndex,
                { to: { element: { type: "platform" } } },
              ],
            },
            {
              from: { element: { type: "feature-components" } },
              allow: [
                sameFeature("feature-components", "feature-model"),
                anotherFeaturesIndex,
                { to: { element: { types: ["platform", "ui"] } } },
              ],
            },
            {
              from: { element: { type: "platform" } },
              allow: { to: { element: { types: ["platform", "ui"] } } },
            },
            {
              from: { element: { type: "ui" } },
              allow: { to: { element: { type: "ui" } } },
            },
          ],
        },
      ],
      "boundaries/no-unknown-dependencies": "error",
      "boundaries/no-unknown-files": "error",
      "lume/no-alias-within-folder": "error",
      "no-restricted-imports": ["error", { patterns: [noParentImports, noClient] }],
      "no-restricted-syntax": ["error", noEnum, noParentImportExpression, noClientImportExpression],
    },
  },
  {
    files: ["src/ui/**"],
    rules: { "lume/no-alias-within-folder": "off" },
  },
  {
    files: clientUsers,
    rules: {
      "no-restricted-imports": ["error", { patterns: [noParentImports] }],
      "no-restricted-syntax": ["error", noEnum, noParentImportExpression],
    },
  },
  {
    files: views,
    rules: {
      "no-restricted-syntax": [
        "error",
        noEnum,
        noParentImportExpression,
        noClientImportExpression,
        ...noHtmlElements,
      ],
      "react/forbid-component-props": ["error", { forbid: ["className", "style"] }],
    },
  },
);
