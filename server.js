import { createServer, request as httpRequest } from "node:http";
import { request as httpsRequest } from "node:https";
import { createBareServer } from "@tomphttp/bare-server-node";
import wisp from "wisp-server-node";

const bare = createBareServer("/bare/");
const PORT = process.env.PORT || 8080;

function setCORSHeaders(req, res) {
  const origin = req.headers.origin;
  // Allow GitHub Pages origin specifically, fallback to wildcard
  if (origin === "https://shreyaspokala.github.io") {
    res.setHeader("Access-Control-Allow-Origin", origin);
  } else {
    res.setHeader("Access-Control-Allow-Origin", "*");
  }
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
}

const server = createServer((req, res) => {
  setCORSHeaders(req, res);

  if (req.method === "OPTIONS") {
    res.writeHead(200);
    res.end();
    return;
  }

  if (bare.shouldRoute(req)) {
    bare.routeRequest(req, res);
    return;
  }

  if (req.url === "/" || req.url === "/health") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ status: "ok", message: "Proxy backend is running" }));
    return;
  }

  // Simple proxy passthrough endpoint
  if (req.url.startsWith("/proxy?url=")) {
    const targetUrl = decodeURIComponent(req.url.replace("/proxy?url=", ""));
    try {
      const url = new URL(targetUrl);
      const doRequest = url.protocol === "https:" ? httpsRequest : httpRequest;

      const proxyReq = doRequest(
        {
          hostname: url.hostname,
          port: url.port || (url.protocol === "https:" ? 443 : 80),
          path: url.pathname + url.search,
          method: req.method,
          headers: {
            "user-agent": req.headers["user-agent"] || "",
            "accept": req.headers["accept"] || "*/*",
            "accept-language": req.headers["accept-language"] || "",
            "host": url.hostname,
          },
        },
        (proxyRes) => {
          const headers = { ...proxyRes.headers };
          // Remove headers that block iframe embedding
          delete headers["x-frame-options"];
          delete headers["content-security-policy"];
          delete headers["content-security-policy-report-only"];
          res.writeHead(proxyRes.statusCode, headers);
          proxyRes.pipe(res);
        }
      );
      proxyReq.on("error", () => {
        res.writeHead(502, { "Content-Type": "text/plain" });
        res.end("Proxy error: could not reach target");
      });
      req.pipe(proxyReq);
    } catch {
      res.writeHead(400, { "Content-Type": "text/plain" });
      res.end("Invalid URL");
    }
    return;
  }

  res.writeHead(404);
  res.end("Not found");
});

server.on("upgrade", (req, socket, head) => {
  if (req.url.endsWith("/wisp/")) {
    wisp.routeRequest(req, socket, head);
  } else if (bare.shouldRoute(req)) {
    bare.routeUpgrade(req, socket, head);
  } else {
    socket.end();
  }
});

server.listen(PORT, () => {
  console.log(`Proxy backend running on port ${PORT}`);
  console.log(`Bare server at /bare/`);
  console.log(`Wisp server at /wisp/`);
});
