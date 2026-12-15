(() => {
  "use strict";

  const katex = window.katex;
  if (!katex || document.querySelector(".math-background")) return;

  const formulas = [
    String.raw`\int_0^\infty e^{-x^2}\,dx=\frac{\sqrt{\pi}}{2}`,
    String.raw`\sum_{n=1}^{\infty}\frac{1}{n^2}=\frac{\pi^2}{6}`,
    String.raw`a^2+b^2=c^2`,
    String.raw`\lim_{x\to0}\frac{\sin x}{x}=1`,
    String.raw`\forall\varepsilon>0,\;\exists\delta>0`,
    String.raw`\binom{n}{k}=\frac{n!}{k!(n-k)!}`,
    String.raw`e^{i\pi}+1=0`,
    String.raw`\gcd(a,b)=1`,
    String.raw`\prod_{k=1}^{n}k=n!`,
    String.raw`1+2+\cdots+n=\frac{n(n+1)}{2}`,
    String.raw`\sum_{k=0}^{n}\binom{n}{k}=2^n`,
    String.raw`a\equiv b\pmod m`,
    String.raw`\angle A+\angle B+\angle C=\pi`,
    String.raw`x^p\equiv x\pmod p`,
    String.raw`\lim_{n\to\infty}\left(1+\frac1n\right)^n=e`,
    String.raw`P(A\mid B)=\frac{P(A\cap B)}{P(B)}`,
    String.raw`\forall x\in\mathbb R,\;x^2\ge0`,
    String.raw`\sum_{d\mid n}\varphi(d)=n`,
    String.raw`(a+b)^2=a^2+2ab+b^2`,
    String.raw`f'(x)=\lim_{h\to0}\frac{f(x+h)-f(x)}{h}`,
    String.raw`\triangle ABC\sim\triangle DEF`,
    String.raw`|A\cup B|=|A|+|B|-|A\cap B|`,
    String.raw`\sqrt{2+\sqrt{2+\sqrt{2+\cdots}}}=2`,
    String.raw`\mathbb Z/n\mathbb Z\cong\mathbb Z_n`,
    String.raw`\forall n\ge2,\;n=\prod_i p_i^{a_i}`,
    String.raw`x^2+y^2+z^2\ge xy+yz+zx`,
    String.raw`\neg(P\land Q)\equiv\neg P\lor\neg Q`,
    String.raw`\mathbb P(A\cup B)=\mathbb P(A)+\mathbb P(B)-\mathbb P(A\cap B)`,
    String.raw`\left|\sum_{k=1}^{n}a_k\right|\le\sum_{k=1}^{n}|a_k|`,
    String.raw`\exists n\in\mathbb N:\;n^2>2026`,
    String.raw`\frac{a}{b}+\frac{b}{a}\ge2\quad(a,b>0)`,
    String.raw`\sum_{k=1}^{n}(2k-1)=n^2`,
    String.raw`\binom{n}{0}+\binom{n}{1}+\cdots+\binom{n}{n}=2^n`,
    String.raw`\lim_{x\to\infty}\frac{\ln x}{x}=0`,
    String.raw`a^3+b^3+c^3-3abc=(a+b+c)(a^2+b^2+c^2-ab-bc-ca)`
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
    ignoredTags: ["script", "noscript", "style", "textarea", "pre", "code"],
    ignoredClasses: ["math-background"]
  };

  const contentRoot = document.querySelector(".site-shell") || document.body;
  if (typeof window.renderMathInElement === "function") {
    window.renderMathInElement(contentRoot, renderOptions);
  }

  const background = document.createElement("div");
  background.className = "math-background";
  background.setAttribute("aria-hidden", "true");
  document.body.prepend(background);

  const layerSpecs = [
    {name:"far", desktop:[1350,1950], mobile:[1900,2700], calm:[2600,3500], max:5, mobileMax:2, calmMax:2, size:[13,18], initial:3, life:[6500,8000]},
    {name:"mid", desktop:[850,1450], mobile:[1350,2050], calm:[2350,3200], max:7, mobileMax:3, calmMax:3, size:[16,23], initial:3, life:[5900,7400]},
    {name:"near", desktop:[550,1150], mobile:[1050,1750], calm:[2100,2900], max:7, mobileMax:3, calmMax:3, size:[19,29], initial:3, life:[5300,6800]}
  ];

  const random = (min, max) => min + Math.random() * (max - min);
  let previousFormula = -1;

  function pickFormula() {
    let index = (Math.random() * formulas.length) | 0;
    if (index === previousFormula) index = (index + 1 + ((Math.random() * (formulas.length - 1)) | 0)) % formulas.length;
    previousFormula = index;
    return formulas[index];
  }

  function activeLimit(spec) {
    if (reduced.matches) return spec.calmMax;
    if (mobile.matches) return spec.mobileMax;
    return spec.max;
  }

  function getInterval(spec) {
    if (reduced.matches) return spec.calm;
    if (mobile.matches) return spec.mobile;
    return spec.desktop;
  }

  function spawn(layer, spec) {
    if (layer.childElementCount >= activeLimit(spec)) return;

    const item = document.createElement("div");
    item.className = "math-float";
    const focusChance = reduced.matches ? .07 : .16;
    if (Math.random() < focusChance) item.classList.add("is-focus");

    const maxLeft = mobile.matches ? 37 : 46;
    const left = random(2, maxLeft);
    const upperZone = Math.random() < .66;
    const top = upperZone ? random(4, 53) : random(38, 88);
    const sizeScale = mobile.matches ? .82 : 1;
    const fontSize = random(spec.size[0], spec.size[1]) * sizeScale;
    const duration = random(spec.life[0], spec.life[1]) * (reduced.matches ? 1.18 : 1);

    item.style.left = left.toFixed(2) + "%";
    item.style.top = top.toFixed(2) + "%";
    item.style.fontSize = fontSize.toFixed(1) + "px";
    item.style.setProperty("--math-duration", duration.toFixed(0) + "ms");
    item.style.setProperty("--math-tilt", random(-5, 5).toFixed(1) + "deg");
    item.style.setProperty("--math-drift", random(-18, 18).toFixed(1) + "px");
    item.innerHTML = katex.renderToString(pickFormula(), {
      throwOnError: false,
      strict: "ignore",
      output: "htmlAndMathml"
    });

    layer.appendChild(item);
    window.setTimeout(() => item.remove(), duration + 180);
  }

  function schedule(layer, spec) {
    const range = getInterval(spec);
    window.setTimeout(() => {
      spawn(layer, spec);
      schedule(layer, spec);
    }, random(range[0], range[1]));
  }

  layerSpecs.forEach((spec, index) => {
    const layer = document.createElement("div");
    layer.className = "math-layer math-layer-" + spec.name;
    background.appendChild(layer);

    for (let i = 0; i < spec.initial; i++) {
      window.setTimeout(() => spawn(layer, spec), index * 210 + i * 280);
    }
    schedule(layer, spec);
  });
})();
