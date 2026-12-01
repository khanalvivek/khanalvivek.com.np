document.addEventListener("DOMContentLoaded", () => {
  const root = document.documentElement;
  const savedTheme = localStorage.getItem("vk-editorial-theme") || "dark";
  root.setAttribute("data-theme", savedTheme);

  const themeBtn = document.getElementById("theme-toggle-btn");
  const updateThemeLabel = (theme) => {
    if (!themeBtn) return;
    themeBtn.textContent = theme === "light" ? "◐ Obsidian" : "☀ Vellum";
  };
  updateThemeLabel(savedTheme);

  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
      root.setAttribute("data-theme", next);
      localStorage.setItem("vk-editorial-theme", next);
      updateThemeLabel(next);
    });
  }

  const toggle = document.getElementById("mobile-nav-toggle");
  const links = document.getElementById("primary-nav-links");
  if (toggle && links) {
    toggle.addEventListener("click", () => links.classList.toggle("open"));
  }

  const progressBar = document.getElementById("reading-progress");
  const updateProgress = () => {
    if (!progressBar) return;
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
    progressBar.style.width = `${pct}%`;
  };
  window.addEventListener("scroll", updateProgress, { passive: true });
  updateProgress();

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const delay = entry.target.dataset.delay || "0";
          entry.target.style.transitionDelay = `${delay}ms`;
          entry.target.classList.add("visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 }
  );
  document.querySelectorAll(".reveal").forEach((el, idx) => {
    if (!el.dataset.delay) el.dataset.delay = String((idx % 4) * 90);
    revealObserver.observe(el);
  });

  const ruleObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("drawn");
          ruleObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );
  document.querySelectorAll(".editorial-rule").forEach((hr) => ruleObserver.observe(hr));

  document.querySelectorAll("[data-counter]").forEach((el) => {
    const target = parseFloat(el.dataset.counter);
    const prefix = el.dataset.prefix || "";
    const suffix = el.dataset.suffix || "";
    const start = performance.now();
    function step(now) {
      const p = Math.min((now - start) / 1300, 1);
      const eased = 1 - Math.pow(1 - p, 4);
      el.textContent = `${prefix}${Math.round(target * eased)}${suffix}`;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  });

  const canvas = document.getElementById("ambient-canvas");
  if (canvas) {
    const ctx = canvas.getContext("2d");
    let w = 0, h = 0, nodes = [];
    let pointer = { x: -999, y: -999 };

    window.addEventListener("pointermove", (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
    }, { passive: true });

    const resize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
      nodes = Array.from({ length: 28 }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.22,
        vy: (Math.random() - 0.5) * 0.22
      }));
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const isLight = root.getAttribute("data-theme") === "light";
      const strokeBase = isLight ? "rgba(3, 105, 161, 0.12)" : "rgba(56, 189, 248, 0.14)";
      const brassBase = isLight ? "rgba(156, 107, 33, 0.28)" : "rgba(212, 163, 89, 0.26)";

      nodes.forEach((n, i) => {
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 0 || n.x > w) n.vx *= -1;
        if (n.y < 0 || n.y > h) n.vy *= -1;

        ctx.strokeStyle = brassBase;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(n.x - 3, n.y);
        ctx.lineTo(n.x + 3, n.y);
        ctx.moveTo(n.x, n.y - 3);
        ctx.lineTo(n.x, n.y + 3);
        ctx.stroke();

        for (let j = i + 1; j < nodes.length; j++) {
          const d = Math.hypot(n.x - nodes[j].x, n.y - nodes[j].y);
          if (d < 150) {
            ctx.strokeStyle = strokeBase;
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(nodes[j].x, nodes[j].y);
            ctx.stroke();
          }
        }
      });

      if (pointer.x > 0 && pointer.y > 0) {
        ctx.strokeStyle = isLight ? "rgba(156, 107, 33, 0.18)" : "rgba(212, 163, 89, 0.16)";
        ctx.setLineDash([4, 6]);
        ctx.beginPath();
        ctx.moveTo(pointer.x - 26, pointer.y);
        ctx.lineTo(pointer.x + 26, pointer.y);
        ctx.moveTo(pointer.x, pointer.y - 26);
        ctx.lineTo(pointer.x, pointer.y + 26);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      requestAnimationFrame(draw);
    };

    window.addEventListener("resize", resize);
    resize();
    draw();
  }
});
