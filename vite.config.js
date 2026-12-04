
import { defineConfig } from 'vite';

export default defineConfig({
    base: '/graf-threejs3dScenario/',

    server: {
        host: '0.0.0.0',
        port: 5173,
        strictPort: true,
        allowedHosts: [
            '.trycloudflare.com'
        ]
    }
});
