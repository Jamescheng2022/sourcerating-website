import nextCoreWebVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

const eslintConfig = [
  ...nextCoreWebVitals,
  ...nextTypescript,
  {
    ignores: [
      "node_modules/**",
      ".next/**",
      "out/**",
      "build/**",
      // Generated Studio staging/preview export (minified bundles), rebuilt by
      // scripts/studio/build-worker.mjs; never hand-edited.
      "cloudflare/staging/out/**",
      "cloudflare/staging/.wrangler/**",
      "cloudflare/site-preview/out/**",
      "cloudflare/site-preview/.wrangler/**",
      "cloudflare/site-prod/out/**",
      "cloudflare/site-prod/.wrangler/**",
      "next-env.d.ts",
    ],
  },
  {
    // CommonJS scripts use require() by design.
    files: ["**/*.cjs"],
    languageOptions: { sourceType: "commonjs" },
    rules: { "@typescript-eslint/no-require-imports": "off" },
  },
];

export default eslintConfig;
