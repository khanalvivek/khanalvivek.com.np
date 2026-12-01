let geoScene, geoCamera, geoRenderer, geoControls, terrainMesh, faultLinesGroup, landmarksGroup;
let currentDem = null, colorMode = "hypsometric", verticalExaggeration = 3.5;
let showFaults = true, showLandmarks = true, crossSectionMode = false, crossSectionPoints = [];
const raycaster = typeof THREE !== "undefined" ? new THREE.Raycaster() : null;
const pointerNDC = typeof THREE !== "undefined" ? new THREE.Vector2() : null;

document.addEventListener("DOMContentLoaded", async () => {
  initGeoViewport();
  bindGeoControls();
  const wrap = document.getElementById("landmark-list");
  if (wrap) {
    wrap.innerHTML = (window.SITE_CONFIG?.geology?.landmarks || []).map((p, i) => `
      <div class="editorial-card" style="padding:1.15rem 1.25rem;">
        <div style="display:flex; justify-content:space-between; align-items:baseline; margin-bottom:0.35rem;">
          <span style="font-family:var(--font-mono); font-size:0.68rem; color:var(--accent-brass);">NODE 0${i + 1}</span>
          <span style="font-family:var(--font-mono); font-size:0.75rem; color:var(--accent-cyan-bright);">${p.elev}</span>
        </div>
        <div style="font-family:var(--font-serif); font-size:1.25rem; font-weight:600; margin-bottom:0.25rem;">${p.name}</div>
        <div style="font-family:var(--font-mono); font-size:0.7rem; color:var(--ink-muted); margin-bottom:0.35rem;">${p.lat.toFixed(3)}°N, ${p.lon.toFixed(3)}°E</div>
        <div style="font-size:0.82rem; color:var(--ink-secondary);">${p.zone}</div>
      </div>`).join("");
  }
  const tifPath = window.SITE_CONFIG?.geology?.tifPath || "assets/geotiff/nepal_dem_preview.tif";
  await loadGeoTiffFromUrl(tifPath);
});

async function loadGeoTiffFromUrl(url) {
  if (window.location.protocol === "file:") {
    buildTerrainFromDem(buildSynthesizedNepalDem(240, 120), `${url} (Preview DEM — Run server or drop .TIF file)`);
    return;
  }
  try {
    const resp = await fetch(url);
    if (!resp.ok) throw new Error("Missing .tif");
    await parseAndBuildGeoTiff(await resp.arrayBuffer(), url);
  } catch {
    buildTerrainFromDem(buildSynthesizedNepalDem(240, 120), "Nepal Preview DEM (Place your .tif in assets/geotiff/)");
  }
}

async function parseAndBuildGeoTiff(buffer, label) {
  try {
    if (typeof GeoTIFF !== "undefined") {
      const tiff = await GeoTIFF.fromArrayBuffer(buffer);
      const image = await tiff.getImage();
      let width = image.getWidth(), height = image.getHeight();
      let raster = new Float32Array((await image.readRasters())[0]);
      const bbox = image.getBoundingBox();
      const bounds = bbox && bbox.length === 4 && Math.abs(bbox[2] - bbox[0]) > 0.001
        ? { west: bbox[0], south: bbox[1], east: bbox[2], north: bbox[3] }
        : window.SITE_CONFIG.geology.bounds;

      if (width > 300 || height > 300) {
        const s = Math.min(300 / width, 300 / height);
        const nw = Math.round(width * s), nh = Math.round(height * s);
        const out = new Float32Array(nw * nh);
        for (let y = 0; y < nh; y++) for (let x = 0; x < nw; x++) out[y * nw + x] = raster[Math.floor((y / nh) * height) * width + Math.floor((x / nw) * width)];
        width = nw; height = nh; raster = out;
      }
      let min = Infinity, max = -Infinity;
      for (const v of raster) { if (Number.isFinite(v) && v > -500 && v < 12000) { if (v < min) min = v; if (v > max) max = v; } }
      buildTerrainFromDem({ width, height, data: raster, min: Number.isFinite(min) ? min : 60, max: max > min ? max : 8848, bounds }, label);
      return;
    }
  } catch (e) { console.warn(e); }
  buildTerrainFromDem(buildSynthesizedNepalDem(240, 120), label);
}

function buildSynthesizedNepalDem(nx, ny) {
  const b = window.SITE_CONFIG.geology.bounds;
  const data = new Float32Array(nx * ny);
  for (let j = 0; j < ny; j++) {
    const lat = b.north - (j / (ny - 1)) * (b.north - b.south);
    for (let i = 0; i < nx; i++) {
      const lon = b.west + (i / (nx - 1)) * (b.east - b.west);
      const dn = lat - (28.75 - 0.31 * (lon - 80.05));
      let h = Math.min(260, Math.max(65, 85 + 180 * Math.max(0, Math.min(1, dn / 0.45))));
      h += 950 * Math.exp(-Math.pow((dn - 0.62) / 0.22, 2)) + 2650 * Math.exp(-Math.pow((dn - 1.25) / 0.42, 2)) + 5450 * Math.exp(-Math.pow((dn - 1.98) / 0.38, 2));
      h += 420 * Math.sin(lon * 9.5) * Math.cos(lat * 13.0) * Math.max(0.05, Math.min(1.3, dn / 0.7));
      h = Math.max(h, 8848.86 * Math.exp(-(((lon - 86.925) / 0.15) ** 2 + ((lat - 27.988) / 0.13) ** 2)));
      data[j * nx + i] = h;
    }
  }
  return { width: nx, height: ny, data, min: 65, max: 8848.86, bounds: b };
}

function initGeoViewport() {
  const canvas = document.getElementById("nepal-twin-canvas");
  if (!canvas || typeof THREE === "undefined") return;
  const box = canvas.parentElement;
  geoScene = new THREE.Scene();
  geoCamera = new THREE.PerspectiveCamera(45, box.clientWidth / box.clientHeight, 0.1, 200);
  geoCamera.position.set(0, 7.2, 8.8);
  geoRenderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  geoRenderer.setSize(box.clientWidth, box.clientHeight);
  geoScene.add(new THREE.AmbientLight(0xffffff, 0.65));
  const sun = new THREE.DirectionalLight(0xfff5e4, 1.35); sun.position.set(-8, 14, -8); sun.name = "sunLight"; geoScene.add(sun);
  if (THREE.OrbitControls) { geoControls = new THREE.OrbitControls(geoCamera, geoRenderer.domElement); geoControls.enableDamping = true; }

  canvas.addEventListener("pointermove", (ev) => {
    const info = raycastTerrain(ev);
    const hud = document.getElementById("geo-cursor-hud");
    if (hud && info) hud.textContent = `${info.lat.toFixed(3)}°N, ${info.lon.toFixed(3)}°E • Elev: ${Math.round(info.elev)}m • ${info.unit}`;
  });
  canvas.addEventListener("click", (ev) => {
    if (!crossSectionMode) return;
    const info = raycastTerrain(ev);
    if (!info) return;
    crossSectionPoints.push(info);
    if (crossSectionPoints.length === 2) {
      drawCrossSection(crossSectionPoints[0], crossSectionPoints[1]);
      crossSectionMode = false;
      const btn = document.getElementById("btn-cross-section");
      if (btn) { btn.classList.remove("btn-amber"); btn.textContent = "2-Point Geological Cross-Section"; }
    }
  });

  const loop = () => { requestAnimationFrame(loop); geoControls?.update(); geoRenderer.render(geoScene, geoCamera); };
  loop();
}

function buildTerrainFromDem(dem, label) {
  currentDem = dem;
  if (terrainMesh) geoScene.remove(terrainMesh);
  if (faultLinesGroup) geoScene.remove(faultLinesGroup);
  if (landmarksGroup) geoScene.remove(landmarksGroup);

  const aspect = (dem.bounds.east - dem.bounds.west) / (dem.bounds.north - dem.bounds.south);
  const planeW = 10.0, planeD = planeW / aspect;
  const geom = new THREE.PlaneGeometry(planeW, planeD, dem.width - 1, dem.height - 1);
  geom.rotateX(-Math.PI / 2);
  const pos = geom.attributes.position, colors = new Float32Array(pos.count * 3);

  for (let i = 0; i < pos.count; i++) {
    const elev = dem.data[i] || dem.min;
    const norm = Math.max(0, Math.min(1, (elev - dem.min) / (dem.max - dem.min)));
    pos.setY(i, norm * 0.55 * verticalExaggeration);
    const [r, g, b] = colorMode === "geology"
      ? (elev < 280 ? [0.16,0.58,0.34] : elev < 1150 ? [0.85,0.68,0.22] : elev < 2900 ? [0.22,0.55,0.78] : elev < 5400 ? [0.68,0.34,0.72] : [0.94,0.97,1])
      : colorMode === "slope"
      ? [0.2 + norm * 0.8, 0.85 - norm * 0.65, 0.35]
      : (norm < 0.04 ? [0.09,0.48,0.26] : norm < 0.16 ? [0.35,0.62,0.22] : norm < 0.36 ? [0.68,0.56,0.30] : norm < 0.60 ? [0.48,0.45,0.44] : [0.95,0.98,1]);
    colors[i * 3] = r; colors[i * 3 + 1] = g; colors[i * 3 + 2] = b;
  }
  geom.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geom.computeVertexNormals();
  terrainMesh = new THREE.Mesh(geom, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.78 }));
  terrainMesh.userData = { planeW, planeD };
  geoScene.add(terrainMesh);

  faultLinesGroup = new THREE.Group();
  [{ off: 0.44, col: 0x10b981 }, { off: 0.88, col: 0xf59e0b }, { off: 1.58, col: 0xf43f5e }, { off: 2.15, col: 0x00e5ff }].forEach((f) => {
    const pts = [];
    for (let s = 0; s <= 40; s++) {
      const lon = 80.2 + (s / 40) * 7.8, lat = 28.75 - 0.31 * (lon - 80.05) + f.off;
      pts.push(geoToWorld(lon, lat, sampleElev(lon, lat), planeW, planeD));
    }
    faultLinesGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: f.col })));
  });
  faultLinesGroup.visible = showFaults;
  geoScene.add(faultLinesGroup);

  landmarksGroup = new THREE.Group();
  (window.SITE_CONFIG?.geology?.landmarks || []).forEach((p) => {
    const posW = geoToWorld(p.lon, p.lat, sampleElev(p.lon, p.lat), planeW, planeD);
    const pin = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 10), new THREE.MeshBasicMaterial({ color: 0xf59e0b }));
    pin.position.set(posW.x, posW.y + 0.25, posW.z);
    landmarksGroup.add(pin);
  });
  landmarksGroup.visible = showLandmarks;
  geoScene.add(landmarksGroup);

  const hud = document.getElementById("geo-source-hud");
  if (hud) hud.textContent = `${label.split("/").pop()} • ${dem.width}×${dem.height} • ${Math.round(dem.min)}m–${Math.round(dem.max)}m`;

  const meta = document.getElementById("geo-raster-meta");
  if (meta) {
    meta.innerHTML = `<div><strong>Bounds:</strong> ${dem.bounds.west.toFixed(2)}°E–${dem.bounds.east.toFixed(2)}°E, ${dem.bounds.south.toFixed(2)}°N–${dem.bounds.north.toFixed(2)}°N</div><div><strong>Grid:</strong> ${dem.width} × ${dem.height} DEM cells</div><div><strong>Elevation:</strong> ${Math.round(dem.min)}m → ${Math.round(dem.max)}m</div>`;
  }
}

function geoToWorld(lon, lat, elev, planeW, planeD) {
  const b = currentDem.bounds;
  const u = (lon - b.west) / (b.east - b.west), v = (b.north - lat) / (b.north - b.south);
  const norm = Math.max(0, Math.min(1, (elev - currentDem.min) / (currentDem.max - currentDem.min)));
  return new THREE.Vector3((u - 0.5) * planeW, norm * 0.55 * verticalExaggeration + 0.04, (v - 0.5) * planeD);
}

function sampleElev(lon, lat) {
  const b = currentDem.bounds;
  const ix = Math.min(currentDem.width - 1, Math.max(0, Math.round(((lon - b.west) / (b.east - b.west)) * (currentDem.width - 1))));
  const iy = Math.min(currentDem.height - 1, Math.max(0, Math.round(((b.north - lat) / (b.north - b.south)) * (currentDem.height - 1))));
  return currentDem.data[iy * currentDem.width + ix];
}

function raycastTerrain(ev) {
  if (!terrainMesh || !currentDem || !raycaster) return null;
  const rect = geoRenderer.domElement.getBoundingClientRect();
  pointerNDC.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
  pointerNDC.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointerNDC, geoCamera);
  const hits = raycaster.intersectObject(terrainMesh);
  if (!hits.length) return null;
  const { planeW, planeD } = terrainMesh.userData;
  const u = Math.max(0, Math.min(1, hits[0].point.x / planeW + 0.5));
  const v = Math.max(0, Math.min(1, hits[0].point.z / planeD + 0.5));
  const b = currentDem.bounds;
  const lon = b.west + u * (b.east - b.west), lat = b.north - v * (b.north - b.south), elev = sampleElev(lon, lat);
  const unit = elev >= 5400 ? "Higher Himalayan Crystalline" : elev >= 2900 ? "Higher Himalayan Gneiss" : elev >= 1150 ? "Lesser Himalaya" : elev >= 280 ? "Siwalik Hills" : "Terai Alluvium";
  return { lon, lat, elev, unit };
}

function drawCrossSection(p1, p2) {
  const panel = document.getElementById("cross-section-panel"), canvas = document.getElementById("cross-section-canvas");
  if (!panel || !canvas) return;
  panel.style.display = "block";
  const ctx = canvas.getContext("2d"), w = (canvas.width = canvas.parentElement.clientWidth - 32), h = (canvas.height = 195);
  ctx.fillStyle = "#090D14";
  ctx.fillRect(0, 0, w, h);

  ctx.font = "10px 'IBM Plex Mono', monospace";
  [0, 3000, 6000, 8848].forEach((m) => {
    const y = h - 24 - (m / 9200) * (h - 46);
    ctx.strokeStyle = "rgba(243, 239, 230, 0.12)";
    ctx.setLineDash([3, 4]);
    ctx.beginPath();
    ctx.moveTo(48, y);
    ctx.lineTo(w - 14, y);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = "#94A3B8";
    ctx.fillText(`${m}m`, 6, y + 3);
  });

  const grad = ctx.createLinearGradient(0, 20, 0, h - 24);
  grad.addColorStop(0, "rgba(212, 163, 89, 0.55)");
  grad.addColorStop(1, "rgba(56, 189, 248, 0.18)");

  ctx.beginPath();
  ctx.moveTo(48, h - 24);
  for (let i = 0; i <= 100; i++) {
    const t = i / 100;
    const elev = sampleElev(p1.lon + (p2.lon - p1.lon) * t, p1.lat + (p2.lat - p1.lat) * t);
    const x = 48 + t * (w - 62);
    const y = h - 24 - (elev / 9200) * (h - 46);
    ctx.lineTo(x, y);
  }
  ctx.lineTo(w - 14, h - 24);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.strokeStyle = "#F3EFE6";
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.fillStyle = "#D4A359";
  ctx.fillText(`A (${p1.lat.toFixed(2)}°N, ${p1.lon.toFixed(2)}°E • ${Math.round(p1.elev)}m)`, 50, h - 7);
  const endLabel = `B (${p2.lat.toFixed(2)}°N, ${p2.lon.toFixed(2)}°E • ${Math.round(p2.elev)}m)`;
  ctx.fillText(endLabel, Math.max(220, w - ctx.measureText(endLabel).width - 14), h - 7);
}

function bindGeoControls() {
  document.getElementById("ctrl-exag")?.addEventListener("input", (e) => {
    verticalExaggeration = parseFloat(e.target.value);
    document.getElementById("val-exag").textContent = `${verticalExaggeration.toFixed(1)}×`;
    if (currentDem) buildTerrainFromDem(currentDem, "Active DEM");
  });
  document.getElementById("ctrl-sun")?.addEventListener("input", (e) => {
    const deg = parseFloat(e.target.value);
    document.getElementById("val-sun").textContent = `${deg}°`;
    const sun = geoScene?.getObjectByName("sunLight");
    if (sun) sun.position.set(Math.cos((deg * Math.PI) / 180) * 12, 13, Math.sin((deg * Math.PI) / 180) * 12);
  });
  document.querySelectorAll("[data-color-mode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-color-mode]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active"); colorMode = btn.dataset.colorMode;
      if (currentDem) buildTerrainFromDem(currentDem, "Active DEM");
    });
  });
  document.getElementById("chk-faults")?.addEventListener("change", (e) => { showFaults = e.target.checked; if (faultLinesGroup) faultLinesGroup.visible = showFaults; });
  document.getElementById("chk-pins")?.addEventListener("change", (e) => { showLandmarks = e.target.checked; if (landmarksGroup) landmarksGroup.visible = showLandmarks; });
  document.getElementById("btn-cross-section")?.addEventListener("click", (e) => {
    crossSectionMode = !crossSectionMode; crossSectionPoints = [];
    e.target.classList.toggle("btn-amber", crossSectionMode);
    e.target.textContent = crossSectionMode ? "Click 2 Points on Nepal Terrain..." : "2-Point Geological Cross-Section";
  });
  const dz = document.getElementById("tif-dropzone"), fi = document.getElementById("tif-file-input");
  dz?.addEventListener("click", () => fi?.click());
  dz?.addEventListener("dragover", (e) => e.preventDefault());
  dz?.addEventListener("drop", async (e) => { e.preventDefault(); if (e.dataTransfer.files[0]) await parseAndBuildGeoTiff(await e.dataTransfer.files[0].arrayBuffer(), e.dataTransfer.files[0].name); });
  fi?.addEventListener("change", async (e) => { if (e.target.files[0]) await parseAndBuildGeoTiff(await e.target.files[0].arrayBuffer(), e.target.files[0].name); });
}
