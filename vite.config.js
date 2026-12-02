import { defineConfig } from 'vite';

// GitHub Pages serves the site from /eminence/ (the repository name), not the domain root.
// `base` prefixes every asset URL with it in the production build; `npm run dev` keeps '/'.
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/eminence/' : '/',
}));
