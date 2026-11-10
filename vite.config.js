import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages project-site path. Change this if the repository has another name.
export default defineConfig({
  plugins: [react()],
  base: process.env.GITHUB_ACTIONS ? `/${process.env.GITHUB_REPOSITORY?.split('/')[1] || 'indian-art-story'}/` : '/',
});
