(function () {
  // 1. Theme & Language state
  const root = document.documentElement;
  const langBtn = document.getElementById("lang-toggle");
  const themeBtn = document.getElementById("theme-toggle");
  const toastEl = document.getElementById("toast");

  let currentLang = localStorage.getItem("sxq_lang") || "zh";
  let currentTheme = localStorage.getItem("sxq_theme") || "dark";

  function applyTheme(theme) {
    currentTheme = theme;
    root.setAttribute("data-theme", theme);
    localStorage.setItem("sxq_theme", theme);
    if (themeBtn) {
      themeBtn.textContent = theme === "dark" ? "☀️ Light" : "🌙 Dark";
    }
  }

  function applyLang(lang) {
    currentLang = lang;
    root.setAttribute("lang", lang === "zh" ? "zh-CN" : "en");
    localStorage.setItem("sxq_lang", lang);
    document.querySelectorAll("[data-zh][data-en]").forEach((el) => {
      el.innerHTML = lang === "zh" ? el.getAttribute("data-zh") : el.getAttribute("data-en");
    });
    if (langBtn) {
      langBtn.textContent = lang === "zh" ? "EN / 中文" : "中文 / EN";
    }
    document.title =
      lang === "zh"
        ? "施晓强 · Xiaoqiang Shi | 3D AIGC · 三维视觉 · 空间智能"
        : "Xiaoqiang Shi (施晓强) | 3D AIGC · 3D Vision · Spatial AI";
  }

  if (langBtn) {
    langBtn.addEventListener("click", () => applyLang(currentLang === "zh" ? "en" : "zh"));
  }
  if (themeBtn) {
    themeBtn.addEventListener("click", () => applyTheme(currentTheme === "dark" ? "light" : "dark"));
  }

  applyTheme(currentTheme);
  applyLang(currentLang);

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => toastEl.classList.remove("show"), 2200);
  }

  // Copy Email & BibTeX
  const emailBtn = document.getElementById("copy-email-btn");
  if (emailBtn) {
    emailBtn.addEventListener("click", () => {
      navigator.clipboard.writeText("shixiaoqiang21@mails.ucas.ac.cn").then(() => {
        showToast(currentLang === "zh" ? "已复制邮箱地址" : "Email copied to clipboard");
      });
    });
  }

  const bibtexMap = {
    hifiavatar: `@inproceedings{shi2026hifiavatar,
  title={HiFiAvatar: Prior-Guided Gaussian Appearance Learning for High-Fidelity Animatable Head Avatars from Monocular Video},
  author={Shi, Xiaoqiang and Yin, Zhenyu},
  booktitle={Proceedings of the ACM International Conference on Multimedia (ACM MM)},
  year={2026}
}`,
    body3dga: `@article{yin20263dga,
  title={3DGA: 3D Avatar Animation from Monocular Video via Deformable Gaussian Splatting},
  author={Yin, Zhenyu and Shi, Xiaoqiang and Zhang, Feiqing and Li, Dong and Nie, Lin and Qin, Li},
  journal={Pattern Recognition},
  year={2026}
}`,
    bssnet: `@article{shi2024bssnet,
  title={BSSNet: A Real-Time Semantic Segmentation Network for Road Scenes Inspired From AutoEncoder},
  author={Shi, Xiaoqiang and Yin, Zhenyu and Han, Guangjie and Liu, Wenzhuo and Qin, Li and Bi, Yuanguo and Li, Shurui},
  journal={IEEE Transactions on Circuits and Systems for Video Technology},
  year={2024}
}`,
    canvas: `@article{shi2026canvas,
  title={CANVAS: Any-Shot Animatable 3D Gaussian Head Avatars from 1--K Monocular Portrait Frames},
  author={Shi, Xiaoqiang and Yin, Zhenyu},
  journal={Submitted to IEEE Transactions on Image Processing},
  year={2026}
}`,
    head3dga: `@article{shi2026head3dga,
  title={3DGA: Topology-Aware 3D Gaussian Head Avatars with Barycentric Parameterization and Hierarchical Densification},
  author={Shi, Xiaoqiang and Yin, Zhenyu},
  journal={Submitted to IEEE Transactions on Multimedia},
  year={2026}
}`
  };

  document.querySelectorAll("[data-bib]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-bib");
      if (bibtexMap[key]) {
        navigator.clipboard.writeText(bibtexMap[key]).then(() => {
          showToast(currentLang === "zh" ? "已复制 BibTeX 引用" : "BibTeX copied to clipboard");
        });
      }
    });
  });

  // Image switcher inside cards
  document.querySelectorAll(".switch-pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      const targetId = pill.getAttribute("data-target");
      const src = pill.getAttribute("data-src");
      const img = document.getElementById(targetId);
      if (img && src) {
        img.src = src;
        pill.parentElement.querySelectorAll(".switch-pill").forEach((p) => p.classList.remove("active"));
        pill.classList.add("active");
      }
    });
  });

  // Publication filter
  document.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const cat = btn.getAttribute("data-filter");
      document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      document.querySelectorAll(".pub-item").forEach((item) => {
        const itemCat = item.getAttribute("data-cat");
        item.classList.toggle("hidden", cat !== "all" && itemCat !== cat);
      });
    });
  });

  // Lightbox
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  document.querySelectorAll("[data-zoom]").forEach((img) => {
    img.addEventListener("click", () => {
      lightboxImg.src = img.src;
      lightbox.classList.add("open");
    });
  });
  if (lightbox) {
    lightbox.addEventListener("click", () => lightbox.classList.remove("open"));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") lightbox.classList.remove("open");
    });
  }

  // Interactive 3D Manifold Mesh / Sparse Octree / Gaussian Splats Stage
  const canvas = document.getElementById("mesh-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  let stageMode = "mesh"; // "mesh" | "octree" | "splats"
  document.querySelectorAll(".mode-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      stageMode = tab.getAttribute("data-mode");
      document.querySelectorAll(".mode-tab").forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
    });
  });

  // Build subdivided icosahedron deformed into a clean manifold torus/organic surface
  function createSubdividedIcosahedron() {
    const t = (1 + Math.sqrt(5)) / 2;
    let verts = [
      [-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0],
      [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t],
      [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]
    ].map((v) => {
      const len = Math.hypot(v[0], v[1], v[2]);
      return [v[0] / len, v[1] / len, v[2] / len];
    });

    let faces = [
      [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11],
      [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
      [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9],
      [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]
    ];

    // 1 level of midpoint subdivision -> 80 crisp triangles, 42 vertices
    const midCache = new Map();
    function midpoint(i1, i2) {
      const key = i1 < i2 ? `${i1}_${i2}` : `${i2}_${i1}`;
      if (midCache.has(key)) return midCache.get(key);
      const a = verts[i1], b = verts[i2];
      const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
      const len = Math.hypot(m[0], m[1], m[2]);
      const idx = verts.length;
      verts.push([m[0] / len, m[1] / len, m[2] / len]);
      midCache.set(key, idx);
      return idx;
    }

    for (let s = 0; s < 2; s++) {
      const nextFaces = [];
      for (const [a, b, c] of faces) {
        const ab = midpoint(a, b);
        const bc = midpoint(b, c);
        const ca = midpoint(c, a);
        nextFaces.push([a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]);
      }
      faces = nextFaces;
    }

    // Apply smooth harmonic crease modulation to showcase sharp geometric features
    verts = verts.map(([x, y, z]) => {
      const r = 1 + 0.16 * Math.cos(3 * Math.atan2(z, x)) * (1 - y * y);
      return [x * r, y * (0.94 + 0.08 * Math.cos(4 * y)), z * r];
    });

    // Sparse octree occupied cells quantized at coarse R4 grid
    const cellMap = new Map();
    const step = 0.42;
    for (const [x, y, z] of verts) {
      const gx = Math.round(x / step) * step;
      const gy = Math.round(y / step) * step;
      const gz = Math.round(z / step) * step;
      const k = `${gx.toFixed(2)}_${gy.toFixed(2)}_${gz.toFixed(2)}`;
      if (!cellMap.has(k)) cellMap.set(k, [gx, gy, gz]);
    }
    return { verts, faces, cells: Array.from(cellMap.values()), step: step * 0.46 };
  }

  const geom = createSubdividedIcosahedron();
  let rotY = 0.55;
  let rotX = 0.32;
  let velY = 0.0045;
  let dragging = false;
  let lastX = 0, lastY = 0;

  canvas.addEventListener("pointerdown", (e) => {
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    rotY += dx * 0.009;
    rotX = Math.max(-1.2, Math.min(1.2, rotX + dy * 0.009));
    velY = dx * 0.0012;
    lastX = e.clientX;
    lastY = e.clientY;
  });
  canvas.addEventListener("pointerup", () => { dragging = false; });

  function project([x, y, z], w, h, scale) {
    const cy = Math.cos(rotY), sy = Math.sin(rotY);
    const cx = Math.cos(rotX), sx = Math.sin(rotX);
    const x1 = x * cy + z * sy;
    const z1 = -x * sy + z * cy;
    const y2 = y * cx - z1 * sx;
    const z2 = y * sx + z1 * cx;
    const fov = 3.6 / (3.6 - z2);
    return [w / 2 + x1 * scale * fov, h / 2 - y2 * scale * fov, z2, fov];
  }

  function render() {
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    if (canvas.width !== Math.round(rect.width * dpr) || canvas.height !== Math.round(rect.height * dpr)) {
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const w = rect.width;
    const h = rect.height;
    ctx.clearRect(0, 0, w, h);

    if (!dragging) {
      rotY += velY;
      velY += (0.0042 - velY) * 0.03;
    }

    const isLight = currentTheme === "light";
    const scale = Math.min(w, h) * 0.34;
    const proj = geom.verts.map((v) => project(v, w, h, scale));

    if (stageMode === "mesh") {
      // Painter's sort triangles + outward normal shading
      const sorted = geom.faces
        .map(([i, j, k]) => {
          const A = proj[i], B = proj[j], C = proj[k];
          const cross = (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]);
          return { i, j, k, z: (A[2] + B[2] + C[2]) / 3, front: cross < 0, cross };
        })
        .sort((a, b) => a.z - b.z);

      for (const f of sorted) {
        const A = proj[f.i], B = proj[f.j], C = proj[f.k];
        ctx.beginPath();
        ctx.moveTo(A[0], A[1]);
        ctx.lineTo(B[0], B[1]);
        ctx.lineTo(C[0], C[1]);
        ctx.closePath();
        const shade = Math.max(0.08, Math.min(0.42, 0.22 + f.z * 0.16));
        ctx.fillStyle = f.front
          ? isLight
            ? `rgba(2, 132, 199, ${shade * 0.65})`
            : `rgba(56, 189, 248, ${shade * 0.55})`
          : isLight
            ? "rgba(148, 163, 184, 0.08)"
            : "rgba(30, 41, 59, 0.22)";
        ctx.fill();
        ctx.strokeStyle = f.front
          ? isLight
            ? "rgba(2, 132, 199, 0.62)"
            : "rgba(125, 211, 252, 0.65)"
          : isLight
            ? "rgba(148, 163, 184, 0.18)"
            : "rgba(100, 116, 139, 0.18)";
        ctx.lineWidth = f.front ? 1.05 : 0.6;
        ctx.stroke();
      }
    } else if (stageMode === "octree") {
      // Sparse voxel support cubes
      const cubeEdges = [
        [0, 1], [1, 2], [2, 3], [3, 0],
        [4, 5], [5, 6], [6, 7], [7, 4],
        [0, 4], [1, 5], [2, 6], [3, 7]
      ];
      const s = geom.step;
      const sortedCells = geom.cells
        .map(([cx, cy, cz]) => {
          const center = project([cx, cy, cz], w, h, scale);
          return { cx, cy, cz, z: center[2] };
        })
        .sort((a, b) => a.z - b.z);

      for (const cell of sortedCells) {
        const { cx, cy, cz } = cell;
        const corners = [
          [cx - s, cy - s, cz - s], [cx + s, cy - s, cz - s],
          [cx + s, cy + s, cz - s], [cx - s, cy + s, cz - s],
          [cx - s, cy - s, cz + s], [cx + s, cy - s, cz + s],
          [cx + s, cy + s, cz + s], [cx - s, cy + s, cz + s]
        ].map((c) => project(c, w, h, scale));
        const alpha = Math.max(0.14, Math.min(0.78, 0.42 + cell.z * 0.28));
        ctx.strokeStyle = isLight
          ? `rgba(79, 70, 229, ${alpha})`
          : `rgba(129, 140, 248, ${alpha})`;
        ctx.lineWidth = 1.0;
        ctx.beginPath();
        for (const [u, v] of cubeEdges) {
          ctx.moveTo(corners[u][0], corners[u][1]);
          ctx.lineTo(corners[v][0], corners[v][1]);
        }
        ctx.stroke();
      }
    } else {
      // Anisotropic 3D Gaussian Splats
      const ordered = proj
        .map((p, idx) => ({ p, idx }))
        .sort((a, b) => a.p[2] - b.p[2]);
      for (const { p, idx } of ordered) {
        const alpha = Math.max(0.18, Math.min(0.88, 0.48 + p[2] * 0.32));
        const rx = (5.8 + (idx % 3) * 1.8) * p[3];
        const ry = (3.4 + ((idx + 1) % 2) * 1.4) * p[3];
        const angle = (idx * 0.67 + rotY) % Math.PI;
        const grad = ctx.createRadialGradient(p[0], p[1], 0.5, p[0], p[1], rx * 1.4);
        grad.addColorStop(0, isLight ? `rgba(5, 150, 105, ${alpha})` : `rgba(52, 211, 153, ${alpha})`);
        grad.addColorStop(1, "rgba(52, 211, 153, 0)");
        ctx.save();
        ctx.translate(p[0], p[1]);
        ctx.rotate(angle);
        ctx.scale(1, ry / rx);
        ctx.beginPath();
        ctx.arc(0, 0, rx * 1.35, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.restore();
      }
    }

    requestAnimationFrame(render);
  }
  requestAnimationFrame(render);
})();
