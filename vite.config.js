import { defineConfig } from 'vite';

// GitHub Pages serves the site from /Eminence/ (the repository name, case-sensitive), not the domain root.
// `base` prefixes every asset URL with it in the production build; `npm run dev` keeps '/'.
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/Eminence/' : '/', // must match the repo name exactly (capital E)
}));
