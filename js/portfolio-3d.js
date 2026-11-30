let bimScene, bimCamera, bimRenderer, bimControls, activeModelGroup;
let isAutoRotating = true, isWireframe = false, explodeFactor = 0, originalPartPositions = [];

document.addEventListener("DOMContentLoaded", () => {
  if (!window.SITE_CONFIG) return;
  renderProjects("all");
  document.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderProjects(btn.dataset.filter);
    });
  });

  const tl = document.getElementById("cv-timeline");
  if (tl) {
    tl.innerHTML = window.SITE_CONFIG.experience.map((e) => `
      <div class="timeline-item">
        <div style="font-family:var(--font-mono); font-size:0.76rem; color:var(--amber);">${e.period}</div>
        <h3>${e.role} — <span style="color:var(--cyan);">${e.company}</span></h3>
        <div style="font-size:0.82rem; color:var(--text-muted); margin-bottom:0.4rem;">📍 ${e.location}</div>
        <ul style="padding-left:1.1rem; color:var(--text-secondary); font-size:0.9rem;">${e.bullets.map((b) => `<li>${b}</li>`).join("")}</ul>
      </div>`).join("");
  }

  const sk = document.getElementById("cv-skills");
  if (sk) {
    sk.innerHTML = window.SITE_CONFIG.skills.map((s) => `
      <div class="skill-bar-wrap">
        <div class="skill-bar-top"><span>${s.name}</span><span style="font-family:var(--font-mono); font-size:0.75rem; color:var(--cyan);">${s.tag}</span></div>
        <div class="skill-track"><div class="skill-fill" style="width:${s.level}%;"></div></div>
      </div>`).join("");
  }

  const list = document.getElementById("model-selector-list");
  if (list) {
    list.innerHTML = window.SITE_CONFIG.models3d.map((m, i) => `
      <button class="model-select-card ${i === 0 ? "active" : ""}" data-model-id="${m.id}" onclick="selectBimModel('${m.id}')">
        <div style="font-family:var(--font-mono); font-size:0.72rem; color:var(--amber);">${m.lod} • ${m.file.split("/").pop()}</div>
        <div style="font-weight:600;">${m.name}</div>
        <div style="font-size:0.78rem; color:var(--text-secondary);">${m.elements}</div>
      </button>`).join("");
  }

  initThreeBimViewer();
  const modal = document.getElementById("project-modal");
  if (modal) modal.addEventListener("click", (e) => { if (e.target === modal) closeProjectModal(); });
});

function renderProjects(cat) {
  const grid = document.getElementById("projects-grid");
  if (!grid) return;
  const list = cat === "all" ? window.SITE_CONFIG.projects : window.SITE_CONFIG.projects.filter((p) => p.category === cat);
  grid.innerHTML = list.map((p) => `
    <article class="project-card reveal visible">
      <div class="project-thumb-wrap">
        <img src="${p.thumbnail}" alt="${p.title}" />
        <span class="project-code-badge">PRJ // ${p.code}</span>
        <span class="project-lod-badge">${p.lod}</span>
      </div>
      <div class="project-body">
        <div class="project-loc">📍 ${p.location} • ${p.categoryLabel}</div>
        <h3 class="project-title">${p.title}</h3>
        <p class="project-summary">${p.summary}</p>
        <div class="tag-row">${p.tools.map((t) => `<span class="tech-tag">${t}</span>`).join("")}</div>
        <div style="display:flex; gap:0.6rem; margin-top:auto;">
          <button class="btn btn-primary btn-sm" style="flex:1;" onclick="openProjectModal('${p.id}')">Inspect Drawings &amp; Specs</button>
          <button class="btn btn-outline btn-sm" onclick="jumpToModel('${p.modelId}')">3D View</button>
        </div>
      </div>
    </article>`).join("");
}

window.openProjectModal = function (id) {
  const p = window.SITE_CONFIG.projects.find((x) => x.id === id);
  const modal = document.getElementById("project-modal");
  const body = document.getElementById("modal-body-content");
  if (!p || !modal || !body) return;
  const img0 = p.gallery[0] || { src: p.thumbnail, caption: p.title };
  const thumbs = p.gallery.length > 1
    ? `<div style="display:flex; gap:0.6rem; overflow-x:auto; margin-bottom:1rem;">` +
      p.gallery.map((g) => `<img src="${g.src}" alt="${g.caption}" onclick="document.getElementById('modal-main-img').src='${g.src}'; document.getElementById('modal-main-cap').textContent='${g.caption.replace(/'/g, "\\'")}';" style="width:110px; height:68px; object-fit:cover; border-radius:6px; cursor:pointer; border:1px solid var(--border-bright);" />`).join("") +
      `</div>`
    : "";
  body.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:1rem;">
      <div>
        <span class="eyebrow-tag">PROJECT ${p.code} • ${p.lod}</span>
        <h2>${p.title}</h2>
        <p style="font-family:var(--font-mono); font-size:0.82rem; color:var(--amber);">📍 ${p.location}</p>
      </div>
      <button class="btn btn-outline btn-sm" onclick="closeProjectModal()">✕ Close</button>
    </div>
    <img id="modal-main-img" src="${img0.src}" alt="${p.title}" style="width:100%; max-height:400px; object-fit:contain; border-radius:10px; background:#070B13; margin-bottom:0.45rem;" />
    <div id="modal-main-cap" style="font-family:var(--font-mono); font-size:0.78rem; color:var(--cyan); margin-bottom:0.85rem;">${img0.caption}</div>
    ${thumbs}
    <p style="color:var(--text-secondary); margin-bottom:1rem;">${p.summary}</p>
    <ul style="padding-left:1.2rem; display:flex; flex-direction:column; gap:0.45rem; margin-bottom:1.25rem;">
      ${p.highlights.map((h) => `<li>${h}</li>`).join("")}
    </ul>
    <button class="btn btn-amber btn-sm" onclick="closeProjectModal(); jumpToModel('${p.modelId}');">Inspect 3D BIM Assembly →</button>`;
  modal.classList.add("open");
};

window.closeProjectModal = () => document.getElementById("project-modal")?.classList.remove("open");
window.jumpToModel = (id) => { document.getElementById("interactive-3d-section")?.scrollIntoView({ behavior: "smooth" }); selectBimModel(id); };

window.selectBimModel = function (modelId) {
  document.querySelectorAll(".model-select-card").forEach((c) => c.classList.toggle("active", c.dataset.modelId === modelId));
  const meta = window.SITE_CONFIG.models3d.find((m) => m.id === modelId);
  if (!meta) return;
  if (window.location.protocol === "file:" || !THREE.GLTFLoader) {
    setActive3DGroup(buildProceduralModel(meta.id), `${meta.name} (${meta.lod})`);
    return;
  }
  new THREE.GLTFLoader().load(
    meta.file,
    (gltf) => {
      gltf.scene.traverse((c) => {
        if (c.isMesh) {
          c.material = new THREE.MeshStandardMaterial({
            vertexColors: !!c.geometry.attributes.color,
            color: c.geometry.attributes.color ? 0xffffff : 0x38bdf8,
            metalness: 0.35,
            roughness: 0.45
          });
        }
      });
      setActive3DGroup(gltf.scene, `${meta.name} • ${meta.file}`);
    },
    undefined,
    () => setActive3DGroup(buildProceduralModel(meta.id), `${meta.name} (${meta.lod})`)
  );
};

function initThreeBimViewer() {
  const canvas = document.getElementById("bim-3d-canvas");
  if (!canvas || typeof THREE === "undefined") return;
  const box = canvas.parentElement;
  bimScene = new THREE.Scene();
  bimCamera = new THREE.PerspectiveCamera(45, box.clientWidth / box.clientHeight, 0.1, 100);
  bimCamera.position.set(5.2, 3.8, 5.8);
  bimRenderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  bimRenderer.setSize(box.clientWidth, box.clientHeight);
  bimScene.add(new THREE.AmbientLight(0xffffff, 0.75));
  const l1 = new THREE.DirectionalLight(0x38bdf8, 1.3); l1.position.set(8, 12, 7); bimScene.add(l1);
  const l2 = new THREE.DirectionalLight(0xf59e0b, 0.8); l2.position.set(-8, 6, -6); bimScene.add(l2);
  const grid = new THREE.GridHelper(12, 24, 0x38bdf8, 0x1e293b); grid.position.y = -1.85; bimScene.add(grid);
  if (THREE.OrbitControls) { bimControls = new THREE.OrbitControls(bimCamera, bimRenderer.domElement); bimControls.enableDamping = true; }

  selectBimModel(window.SITE_CONFIG.models3d[0].id);

  document.getElementById("btn-toggle-wireframe")?.addEventListener("click", (e) => {
    isWireframe = !isWireframe;
    e.target.textContent = isWireframe ? "Solid Shaded" : "Wireframe Mode";
    activeModelGroup?.traverse((c) => { if (c.isMesh && c.material) c.material.wireframe = isWireframe; });
  });
  document.getElementById("btn-toggle-rotate")?.addEventListener("click", (e) => {
    isAutoRotating = !isAutoRotating;
    e.target.textContent = isAutoRotating ? "Pause Spin" : "Auto Spin";
  });
  document.getElementById("btn-reset-cam")?.addEventListener("click", () => { bimCamera.position.set(5.2, 3.8, 5.8); bimControls?.target.set(0, 0, 0); });
  document.getElementById("slider-explode")?.addEventListener("input", (e) => {
    explodeFactor = parseFloat(e.target.value);
    originalPartPositions.forEach(({ mesh, pos }) => mesh.position.set(pos.x * (1 + explodeFactor * 0.45), pos.y * (1 + explodeFactor * 0.55), pos.z * (1 + explodeFactor * 0.45)));
  });
  document.getElementById("custom-glb-input")?.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    new THREE.GLTFLoader().load(URL.createObjectURL(file), (gltf) => setActive3DGroup(gltf.scene, `Custom Model: ${file.name}`));
  });

  const loop = () => {
    requestAnimationFrame(loop);
    if (activeModelGroup && isAutoRotating) activeModelGroup.rotation.y += 0.005;
    bimControls?.update();
    bimRenderer.render(bimScene, bimCamera);
  };
  loop();
}

function setActive3DGroup(group, label) {
  if (activeModelGroup) bimScene.remove(activeModelGroup);
  activeModelGroup = group;
  bimScene.add(group);
  originalPartPositions = [];
  group.traverse((c) => { if (c.isMesh) originalPartPositions.push({ mesh: c, pos: c.position.clone() }); });
  const hud = document.getElementById("viewer-status-hud");
  if (hud) hud.textContent = label;
}

function buildProceduralModel(id) {
  const g = new THREE.Group();
  const steel = new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.5, roughness: 0.35 });
  const conc = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.7 });
  const gold = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.6, roughness: 0.3 });
  if (id === "steel-joint") {
    const f = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.5, 1.8), conc); f.position.y = -1.4;
    const bp = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.1, 1.1), gold); bp.position.y = -1.1;
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.45, 2.5, 0.45), steel); col.position.y = 0.2;
    const bm = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.42, 0.36), steel); bm.position.set(0.95, 0.45, 0);
    g.add(f, bp, col, bm);
  } else if (id === "truss-frame") {
    [-1.2, 0, 1.2].forEach((z) => {
      const c1 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.9, 0.18), steel); c1.position.set(-2, -0.3, z);
      const c2 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.9, 0.18), steel); c2.position.set(2, -0.3, z);
      const tie = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.1, 0.12), gold); tie.position.set(0, 0.65, z);
      g.add(c1, c2, tie);
    });
  } else {
    const pod = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.45, 2.8), conc); pod.position.y = -1.45; g.add(pod);
    for (let fl = 0; fl < 8; fl++) {
      const y = -1.0 + fl * 0.38;
      const slab = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.08, 2.0), conc); slab.position.y = y;
      const core = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.3, 0.65), gold); core.position.y = y + 0.18;
      const glass = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.28, 1.85), steel); glass.position.y = y + 0.18;
      g.add(slab, core, glass);
    }
  }
  return g;
}
