import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// base './' lets the build work from any sub-folder (GitHub Pages, etc.)
export default defineConfig({ base: './', plugins: [react(), tailwindcss()] });
