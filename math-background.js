(() => {
  "use strict";

  const katex = window.katex;
  if (!katex || document.querySelector(".math-field")) return;

  const formulas = [
    "\\int_0^\\infty e^{-x^2}\\,dx=\\frac{\\sqrt{\\pi}}{2}",
    "\\sum_{n=1}^{\\infty}\\frac{1}{n^2}=\\frac{\\pi^2}{6}",
    "a^2+b^2=c^2",
    "\\lim_{x\\to0}\\frac{\\sin x}{x}=1",
    "\\forall\\varepsilon>0,\\;\\exists\\delta>0",
    "\\binom{n}{k}=\\frac{n!}{k!(n-k)!}",
    "e^{i\\pi}+1=0",
    "\\gcd(a,b)=1",
    "\\prod_{k=1}^{n}k=n!",
    "1+2+\\cdots+n=\\frac{n(n+1)}{2}",
    "\\sum_{k=0}^{n}\\binom{n}{k}=2^n",
    "a\\equiv b\\pmod m",
    "\\angle A+\\angle B+\\angle C=\\pi",
    "x^p\\equiv x\\pmod p",
    "\\lim_{n\\to\\infty}\\left(1+\\frac1n\\right)^n=e",
    "P(A\\mid B)=\\frac{P(A\\cap B)}{P(B)}",
    "\\forall x\\in\\mathbb R,\\;x^2\\ge0",
    "\\sum_{d\\mid n}\\varphi(d)=n",
    "(a+b)^2=a^2+2ab+b^2",
    "f'(x)=\\lim_{h\\to0}\\frac{f(x+h)-f(x)}{h}",
    "\\triangle ABC\\sim\\triangle DEF",
    "|A\\cup B|=|A|+|B|-|A\\cap B|",
    "\\sqrt{2+\\sqrt{2+\\sqrt{2+\\cdots}}}=2",
    "\\mathbb Z/n\\mathbb Z\\cong\\mathbb Z_n",
    "\\forall n\\ge2,\\;n=\\prod_i p_i^{a_i}",
    "x^2+y^2+z^2\\ge xy+yz+zx",
    "\\neg(P\\land Q)\\equiv\\neg P\\lor\\neg Q",
    "\\left|\\sum_{k=1}^{n}a_k\\right|\\le\\sum_{k=1}^{n}|a_k|",
    "\\exists n\\in\\mathbb N:\\;n^2>2026",
    "\\frac{a}{b}+\\frac{b}{a}\\ge2\\quad(a,b>0)",
    "\\sum_{k=1}^{n}(2k-1)=n^2",
    "\\binom{n}{0}+\\binom{n}{1}+\\cdots+\\binom{n}{n}=2^n",
    "\\lim_{x\\to\\infty}\\frac{\\ln x}{x}=0",
    "a^3+b^3+c^3-3abc=(a+b+c)(a^2+b^2+c^2-ab-bc-ca)",
    "\\sum_{k=1}^{n}k^3=\\left(\\frac{n(n+1)}2\\right)^2",
    "\\frac{1}{1-x}=\\sum_{n=0}^{\\infty}x^n,\\quad |x|<1",
    "\\mathrm{lcm}(a,b)\\,\\gcd(a,b)=|ab|",
    "\\mathbb P(A\\mid B)=\\frac{\\mathbb P(A\\cap B)}{\\mathbb P(B)}",
    "\\sum_{k=1}^{n}\\frac{1}{k(k+1)}=\\frac{n}{n+1}"
  ];

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const mobile = window.matchMedia("(max-width: 600px)");
  const tablet = window.matchMedia("(max-width: 900px)");

  const renderOptions = {
    delimiters: [
      {left: "$$", right: "$$", display: true},
      {left: "\\[", right: "\\]", display: true},
      {left: "\\(", right: "\\)", display: false},
      {left: "$", right: "$", display: false}
    ],
    throwOnError: false,
    ignoredTags: ["script", "noscript", "style", "textarea", "pre", "code"]
  };

  const contentRoot = document.querySelector(".site-shell") || document.body;
  if (typeof window.renderMathInElement === "function") {
    window.renderMathInElement(contentRoot, renderOptions);
  }

  const random = (min, max) => min + Math.random() * (max - min);
  const measurementHost = document.createElement("div");
  measurementHost.className = "math-measure";
  document.body.appendChild(measurementHost);

  const formulaPool = formulas.map((source) => {
    const template = document.createElement("span");
    template.className = "math-formula";
    template.innerHTML = katex.renderToString(source, {
      throwOnError: false,
      strict: "ignore",
      output: "htmlAndMathml"
    });
    measurementHost.appendChild(template);
    return {template, width: 0, height: 0};
  });

  formulaPool.forEach((formula) => {
    const bounds = formula.template.getBoundingClientRect();
    formula.width = bounds.width;
    formula.height = bounds.height;
  });
  measurementHost.remove();

  const depthSpecs = [
    {name: "far", min: 10, max: 14, weight: 0.24},
    {name: "mid", min: 13, max: 18, weight: 0.39},
    {name: "near", min: 16, max: 22, weight: 0.37}
  ];

  function getHostConfig(host) {
    if (host.classList.contains("hero")) {
      return {
        desktop: [300, 850], mobile: [760, 1250], calm: [1100, 1650],
        max: 10, mobileMax: 5, calmMax: 4, initial: 5
      };
    }
    if (host.classList.contains("site-header")) {
      return {
        desktop: [480, 1000], mobile: [900, 1450], calm: [1300, 1850],
        max: 3, mobileMax: 2, calmMax: 2, initial: 2
      };
    }
    if (host.classList.contains("page-intro")) {
      return {
        desktop: [380, 950], mobile: [850, 1350], calm: [1200, 1750],
        max: 5, mobileMax: 3, calmMax: 2, initial: 3
      };
    }
    return {
      desktop: [450, 1000], mobile: [900, 1450], calm: [1250, 1800],
      max: 4, mobileMax: 2, calmMax: 2, initial: 2
    };
  }

  function intervalFor(config) {
    if (reduced.matches) return config.calm;
    if (mobile.matches) return config.mobile;
    return config.desktop;
  }

  function activeLimit(config) {
    if (reduced.matches) return config.calmMax;
    if (mobile.matches) return config.mobileMax;
    return config.max;
  }

  function pickDepth() {
    const roll = Math.random();
    if (roll < depthSpecs[0].weight) return depthSpecs[0];
    if (roll < depthSpecs[0].weight + depthSpecs[1].weight) return depthSpecs[1];
    return depthSpecs[2];
  }

  function chooseFormula(state) {
    let index = (Math.random() * formulaPool.length) | 0;
    if (index === state.lastFormula) {
      index = (index + 1 + ((Math.random() * (formulaPool.length - 1)) | 0)) % formulaPool.length;
    }
    state.lastFormula = index;
    return formulaPool[index];
  }

  function overlaps(candidate, occupied, gap) {
    return !(
      candidate.x + candidate.width + gap <= occupied.x ||
      occupied.x + occupied.width + gap <= candidate.x ||
      candidate.y + candidate.height + gap <= occupied.y ||
      occupied.y + occupied.height + gap <= candidate.y
    );
  }

  function placementIsFree(candidate, active, gap) {
    return active.every((entry) => !overlaps(candidate, entry, gap));
  }

  function findPlacement(state, formula, depth) {
    const isMobile = mobile.matches;
    const base = random(depth.min, depth.max) * (isMobile ? 0.86 : 1);
    const maxWidth = Math.max(48, Math.min(state.width - 18, state.width * (state.host.classList.contains("hero") ? 0.62 : 0.54)));
    const maxHeight = Math.max(24, state.height - 14);
    let size = base;
    const scaleLimit = Math.min(
      maxWidth / Math.max(1, formula.width * base / 20),
      maxHeight / Math.max(1, formula.height * base / 20)
    );
    size *= Math.min(1, scaleLimit);

    const width = formula.width * size / 20;
    const height = formula.height * size / 20;
    const margin = isMobile ? 7 : 10;
    const gap = isMobile ? 9 : 13;
    const availableX = state.width - width - margin * 2;
    const availableY = state.height - height - margin * 2;
    if (availableX < 0 || availableY < 0) return null;

    for (let attempt = 0; attempt < 36; attempt++) {
      const candidate = {
        x: margin + Math.random() * availableX,
        y: margin + Math.random() * availableY,
        width,
        height
      };
      if (placementIsFree(candidate, state.active, gap)) {
        candidate.size = size;
        candidate.gap = gap;
        return candidate;
      }
    }

    const columns = Math.max(2, Math.min(7, Math.floor(state.width / 150)));
    const rows = Math.max(1, Math.min(5, Math.floor(state.height / 76)));
    const candidates = [];

    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < columns; col++) {
        const cellX = margin + ((col + 0.5) * availableX / columns);
        const cellY = margin + ((row + 0.5) * availableY / rows);
        const candidate = {
          x: Math.max(margin, Math.min(state.width - width - margin, cellX - width / 2 + random(-8, 8))),
          y: Math.max(margin, Math.min(state.height - height - margin, cellY - height / 2 + random(-5, 5))),
          width,
          height
        };
        if (!placementIsFree(candidate, state.active, gap)) continue;

        let nearest = Infinity;
        state.active.forEach((entry) => {
          const dx = candidate.x + width / 2 - (entry.x + entry.width / 2);
          const dy = candidate.y + height / 2 - (entry.y + entry.height / 2);
          nearest = Math.min(nearest, Math.hypot(dx, dy));
        });
        candidate.score = nearest;
        candidate.size = size;
        candidate.gap = gap;
        candidates.push(candidate);
      }
    }

    candidates.sort((a, b) => b.score - a.score);
    return candidates[0] || null;
  }

  function spawn(state) {
    if (state.active.length >= activeLimit(state.config)) return;

    for (let attempt = 0; attempt < 5; attempt++) {
      const formula = chooseFormula(state);
      const depth = pickDepth();
      const placement = findPlacement(state, formula, depth);
      if (!placement) continue;

      const node = document.createElement("span");
      node.className = "math-float math-depth-item";
      node.style.left = placement.x + "px";
      node.style.top = placement.y + "px";
      node.style.fontSize = placement.size + "px";
      node.style.setProperty("--math-life",
        random(reduced.matches ? 1650 : mobile.matches ? 1320 : 1060,
               reduced.matches ? 1900 : mobile.matches ? 1580 : 1320).toFixed(0) + "ms");
      if (Math.random() < (reduced.matches ? 0.07 : 0.15)) {
        node.classList.add("is-focus");
      }
      node.appendChild(formula.template.cloneNode(true));

      const layer = state.layers[depth.name];
      layer.appendChild(node);

      const life = parseFloat(node.style.getPropertyValue("--math-life"));
      const entry = {
        node,
        x: placement.x,
        y: placement.y,
        width: placement.width,
        height: placement.height,
        expiresAt: Date.now() + life + 40
      };
      state.active.push(entry);
      window.setTimeout(() => {
        node.remove();
        const index = state.active.indexOf(entry);
        if (index !== -1) state.active.splice(index, 1);
      }, life + 40);
      return;
    }
  }

  function schedule(state, delay) {
    const range = intervalFor(state.config);
    window.setTimeout(() => {
      try {
        spawn(state);
      } finally {
        schedule(state);
      }
    }, delay == null ? random(range[0], range[1]) : delay);
  }

  function mount(host) {
    if (host.querySelector(":scope > .math-field")) return;

    host.classList.add("math-host");
    const field = document.createElement("div");
    field.className = "math-field";
    field.setAttribute("aria-hidden", "true");

    const layers = {};
    depthSpecs.forEach((depth) => {
      const layer = document.createElement("div");
      layer.className = "math-depth math-depth-" + depth.name;
      field.appendChild(layer);
      layers[depth.name] = layer;
    });
    host.prepend(field);

    const config = getHostConfig(host);
    const state = {
      host,
      field,
      layers,
      config,
      active: [],
      width: host.clientWidth,
      height: host.clientHeight,
      lastFormula: -1
    };

    const refreshBounds = () => {
      const width = host.clientWidth;
      const height = host.clientHeight;
      if (Math.abs(width - state.width) < 2 && Math.abs(height - state.height) < 2) return;
      state.width = width;
      state.height = height;
      state.active.forEach((entry) => entry.node.remove());
      state.active.length = 0;
    };

    if ("ResizeObserver" in window) {
      state.resizeObserver = new ResizeObserver(refreshBounds);
      state.resizeObserver.observe(host);
    } else {
      window.addEventListener("resize", refreshBounds, {passive: true});
    }

    const initialCount = mobile.matches ? Math.max(1, config.initial - 2) : config.initial;
    for (let i = 0; i < initialCount; i++) {
      window.setTimeout(() => spawn(state), random(80, 720) + i * 125);
    }
    schedule(state, random(280, 850));
  }

  const hosts = document.querySelectorAll(".site-header, .hero, .page-intro, .pdf-viewer-heading");
  hosts.forEach(mount);
})();