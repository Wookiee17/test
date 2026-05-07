import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

/**
 * Dev-only CORS proxy — forwards GCS signed-URL fetches through the Vite
 * dev server so the browser never sees a cross-origin request.
 * Usage: GET /api/cors-proxy?url=<encodeURIComponent(signedUrl)>
 */
function corsProxyPlugin(): Plugin {
  return {
    name: "cors-proxy",
    configureServer(server) {
      server.middlewares.use("/api/cors-proxy", async (req, res) => {
        const parsed = new URL(req.url ?? "", "http://localhost");
        const target = parsed.searchParams.get("url");
        if (!target) {
          res.statusCode = 400;
          res.end("Missing url parameter");
          return;
        }
        try {
          const upstream = await fetch(target);
          if (!upstream.ok) {
            res.statusCode = upstream.status;
            res.end(await upstream.text());
            return;
          }
          const body = await upstream.text();
          res.setHeader(
            "Content-Type",
            upstream.headers.get("Content-Type") || "text/plain"
          );
          res.setHeader("Access-Control-Allow-Origin", "*");
          res.end(body);
        } catch (err) {
          res.statusCode = 502;
          res.end(String(err));
        }
      });
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 3000,
  },
  plugins: [
    react(),
    corsProxyPlugin(),
    mode === 'development' &&
    componentTagger(),
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
