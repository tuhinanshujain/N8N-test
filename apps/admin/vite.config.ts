import path from 'path';
import { createRequire } from 'node:module';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite'

const require = createRequire(import.meta.url);
const resolvePackageRoot = (pkg: string) => path.dirname(require.resolve(`${pkg}/package.json`));

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  const resolveProxyTarget = () => {
    const rawTarget = env.VITE_DEV_PROXY_TARGET || env.VITE_API_BASE_URL || '';
    if (!/^https?:\/\//i.test(rawTarget)) {
      return undefined;
    }

    try {
      return new URL(rawTarget).origin;
    } catch {
      return undefined;
    }
  };

  const proxyTarget = resolveProxyTarget();

  return {
    server: {
      port: 3000,
      host: '0.0.0.0',
      ...(proxyTarget
        ? {
            proxy: {
              '/v1/api': {
                target: proxyTarget,
                changeOrigin: true,
                secure: false,
              },
            },
          }
        : {}),
    },
    plugins: [react(),tailwindcss()],
    define: {
      'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY),
      'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY)
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
        // Point to the UI package root so Vite uses its package.json (including exports)
        '@travnet/ui': path.resolve(__dirname, '../../packages/ui'),
        // Ensure class-variance-authority resolves for files outside the app root (e.g. packages/ui)
        'class-variance-authority': path.resolve(__dirname, 'node_modules/class-variance-authority'),
        // Ensure clsx also resolves from the admin app for UI package components
        'clsx': path.resolve(__dirname, 'node_modules/clsx'),
        // Ensure lucide-react resolves for UI package components
        'lucide-react': resolvePackageRoot('lucide-react'),
        // Ensure react resolves correctly for UI package source files
        'react': path.resolve(__dirname, 'node_modules/react'),
        // Ensure react/jsx-runtime resolves correctly for UI package source files
        'react/jsx-runtime': path.resolve(__dirname, 'node_modules/react/jsx-runtime.js'),
      },
    },
    optimizeDeps: {
      // Let Vite load this package directly instead of trying to prebundle it
      exclude: ['class-variance-authority'],
    },
  };
});
