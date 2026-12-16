import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';

export default defineConfig([
  ...nextVitals,
  globalIgnores(['.next/**', 'out/**', 'build/**', 'deploy/**']),
  {
    // The public site uses plain <img> on purpose: uploads are already resized
    // into WebP variants by the backend and served with srcset/sizes.
    files: ['src/components/site/**/*.jsx'],
    rules: { '@next/next/no-img-element': 'off' },
  },
]);
