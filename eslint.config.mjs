import { FlatCompat } from "@eslint/eslintrc";
import { dirname } from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const eslintConfig = [
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  {
    rules: {
      // Allow explicit 'any' types
      "@typescript-eslint/no-explicit-any": "warn",
      // Allow unused variables
      "@typescript-eslint/no-unused-vars": "warn",
      // Allow unescaped entities like apostrophes
      "react/no-unescaped-entities": "warn",
      // allow empty object type
      "@typescript-eslint/no-empty-object-type": "warn",
      // Disable the problematic rules
      "@next/next/no-assign-module-variable": "off",
      "@next/next/no-html-link-for-pages": "off",
    },
  },
];

export default eslintConfig;
