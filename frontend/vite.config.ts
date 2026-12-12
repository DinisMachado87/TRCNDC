/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import svgr from "vite-plugin-svgr";

// https://vite.dev/config/
export default defineConfig({
	plugins: [react(), tailwindcss(), svgr()],
	server: {
		host: '0.0.0.0',
		port: 5173,
		strictPort: true,
		hmr: {
			clientPort: 443,        // the port the BROWSER dials -- nginx, not Vite
			protocol: 'wss',        // ...over TLS, since the page itself is https
		},
		allowedHosts: ['localhost'],   // Vite 6 rejects Host headers it wasn't told about
	},
	test: {
		environment: 'jsdom',          // gives a location, so relative /api URLs resolve
		setupFiles: ['./src/test/setup.ts'],
	},
})

