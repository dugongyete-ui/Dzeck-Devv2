import express from "express";
import { createRequestHandler } from "@remix-run/express";
import { setupAuth, registerAuthRoutes } from "./replit_integrations/auth";

const app = express();

async function startServer() {
  await setupAuth(app);
  registerAuthRoutes(app);

  app.get("/auth", (_req, res) => res.redirect("/api/login"));
  app.get("/login", (_req, res) => res.redirect("/api/login"));

  const viteDevServer = await import("vite").then((vite) =>
    vite.createServer({
      server: {
        middlewareMode: true,
        hmr: true,
        watch: {
          usePolling: false,
          ignored: ['**/node_modules/**', '**/.git/**', '**/.cache/**'],
        },
      },
      appType: "custom",
      optimizeDeps: {
        holdUntilCrawlEnd: false,
      },
    })
  );

  app.use(viteDevServer.middlewares);

  const build = () =>
    viteDevServer.ssrLoadModule("virtual:remix/server-build") as any;

  app.all(
    "/{*path}",
    createRequestHandler({
      build,
      mode: "development",
      getLoadContext: (req: any) => ({
        user: req.user || null,
        isAuthenticated: req.isAuthenticated?.() || false,
      }),
    })
  );

  const port = 5000;
  app.listen(port, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${port}`);
  });
}

startServer().catch(console.error);
