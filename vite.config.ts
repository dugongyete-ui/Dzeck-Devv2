import { vitePlugin as remixVitePlugin } from '@remix-run/dev';
import UnoCSS from 'unocss/vite';
import { defineConfig, type ViteDevServer } from 'vite';
import { nodePolyfills } from 'vite-plugin-node-polyfills';
import { optimizeCssModules } from 'vite-plugin-optimize-css-modules';
import tsconfigPaths from 'vite-tsconfig-paths';

export default defineConfig((config) => {
  return {
    server: {
      allowedHosts: true,
      hmr: {
        clientPort: 443,
      },
    } as any,
    build: {
      target: 'esnext',
    },
    optimizeDeps: {
      include: [
        'react', 'react-dom', 'react-dom/client',
        '@remix-run/react', '@remix-run/node',
        '@nanostores/react', 'nanostores',
        'framer-motion', 'react-toastify',
        'react-markdown', 'react-resizable-panels',
        'ai/react', 'date-fns', 'diff', 'jszip',
        'remix-utils/client-only',
        '@radix-ui/react-dialog', '@radix-ui/react-dropdown-menu',
        '@codemirror/autocomplete', '@codemirror/commands',
        '@codemirror/language', '@codemirror/search',
        '@codemirror/state', '@codemirror/view',
        '@uiw/codemirror-theme-vscode',
        '@xterm/xterm', '@xterm/addon-fit', '@xterm/addon-web-links',
        '@webcontainer/api',
        'rehype-raw', 'rehype-sanitize', 'remark-gfm', 'unist-util-visit',
        'shiki', 'istextorbinary',
      ],
    },
    plugins: [
      nodePolyfills({
        include: ['path', 'buffer'],
      }),
      remixVitePlugin({
        future: {
          v3_fetcherPersist: true,
          v3_relativeSplatPath: true,
          v3_throwAbortReason: true,
        },
      }),
      UnoCSS(),
      tsconfigPaths(),
      chrome129IssuePlugin(),
      config.mode === 'production' && optimizeCssModules({ apply: 'build' }),
    ],
  };
});

function chrome129IssuePlugin() {
  return {
    name: 'chrome129IssuePlugin',
    configureServer(server: ViteDevServer) {
      server.middlewares.use((req, res, next) => {
        const raw = req.headers['user-agent']?.match(/Chrom(e|ium)\/([0-9]+)\./);

        if (raw) {
          const version = parseInt(raw[2], 10);

          if (version === 129) {
            res.setHeader('content-type', 'text/html');
            res.end(
              '<body><h1>Please use Chrome Canary for testing.</h1><p>Chrome 129 has an issue with JavaScript modules & Vite local development, see <a href="https://github.com/stackblitz/bolt.new/issues/86#issuecomment-2395519258">for more information.</a></p><p><b>Note:</b> This only impacts <u>local development</u>. `pnpm run build` and `pnpm run start` will work fine in this browser.</p></body>',
            );

            return;
          }
        }

        next();
      });
    },
  };
}
