const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = process.env.PORT || 3000;
const ROOT = __dirname;
const INQUIRIES_FILE = path.join(ROOT, "data", "inquiries.json");

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".gif": "image/gif",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".glb": "model/gltf-binary",
  ".gltf": "model/gltf+json",
  ".tif": "image/tiff",
  ".tiff": "image/tiff",
  ".pdf": "application/pdf"
};

function ensureDataFile() {
  const dir = path.dirname(INQUIRIES_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(INQUIRIES_FILE)) fs.writeFileSync(INQUIRIES_FILE, "[]", "utf8");
}

const server = http.createServer((req, res) => {
  const urlPath = req.url.split("?")[0];

  if (req.method === "GET" && urlPath === "/api/health") {
    res.writeHead(200, { "Content-Type": "application/json" });
    return res.end(JSON.stringify({ status: "ok", engineer: "Vivek Khanal", location: "Kathmandu, Nepal" }));
  }

  if (req.method === "GET" && urlPath === "/api/geology/files") {
    const geoDir = path.join(ROOT, "assets", "geotiff");
    const files = fs.existsSync(geoDir) ? fs.readdirSync(geoDir).filter((f) => /\.tiff?$/i.test(f)) : [];
    res.writeHead(200, { "Content-Type": "application/json" });
    return res.end(JSON.stringify({ files }));
  }

  if (req.method === "POST" && urlPath === "/api/contact") {
    let body = "";
    req.on("data", (chunk) => (body += chunk));
    req.on("end", () => {
      try {
        ensureDataFile();
        const payload = JSON.parse(body || "{}");
        const list = JSON.parse(fs.readFileSync(INQUIRIES_FILE, "utf8"));
        const id = `VK-${Date.now().toString(36).toUpperCase()}`;
        list.push({ id, ...payload });
        fs.writeFileSync(INQUIRIES_FILE, JSON.stringify(list, null, 2), "utf8");
        res.writeHead(201, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ ok: true, id }));
      } catch (err) {
        res.writeHead(400, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ ok: false, error: err.message }));
      }
    });
    return;
  }

  let safePath = path.normalize(urlPath === "/" ? "/index.html" : urlPath).replace(/^(\.\.[\/\\])+/, "");
  let filePath = path.join(ROOT, safePath);

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { "Content-Type": "text/plain" });
      return res.end("404 Not Found");
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { "Content-Type": MIME_TYPES[ext] || "application/octet-stream" });
    fs.createReadStream(filePath).pipe(res);
  });
});

server.listen(PORT, () => {
  console.log(`Vivek Khanal Portfolio & Nepal Digital Twin running at http://localhost:${PORT}`);
});
