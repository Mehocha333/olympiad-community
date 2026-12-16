(() => {
  const NS = "http://www.w3.org/2000/svg";
  const source = "assets/olympiad-logo-hq.png?v=transparent-20261215";

  function makeSvg(index) {
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "brand-draw-logo");
    svg.setAttribute("viewBox", "0 0 2048 1309");
    svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");

    const defs = document.createElementNS(NS, "defs");
    const shapes = [
      {id:"red", d:"M 440 1245 C 315 1070 265 850 292 640 C 322 390 468 166 680 75 C 914 -24 1138 155 1234 550", w:210},
      {id:"blue-outer", d:"M 280 390 C 155 475 78 625 70 785 C 62 972 160 1125 310 1190", w:132},
      {id:"yellow", d:"M 1240 930 C 1390 1070 1575 1140 1740 1100 C 1910 1060 1990 900 1940 730 C 1900 570 1770 440 1640 400", w:154},
      {id:"blue-inner", d:"M 465 440 C 555 480 650 530 730 570", w:104}
    ];

    shapes.forEach((shape) => {
      const mask = document.createElementNS(NS, "mask");
      mask.setAttribute("id", "logo-mask-" + index + "-" + shape.id);
      mask.setAttribute("maskUnits", "userSpaceOnUse");
      mask.setAttribute("maskContentUnits", "userSpaceOnUse");
      mask.setAttribute("x", "0"); mask.setAttribute("y", "0");
      mask.setAttribute("width", "2048"); mask.setAttribute("height", "1309");
      mask.setAttribute("style", "mask-type:luminance");
      const bg = document.createElementNS(NS, "rect");
      bg.setAttribute("width", "2048"); bg.setAttribute("height", "1309");
      bg.setAttribute("fill", "black");
      const path = document.createElementNS(NS, "path");
      path.setAttribute("class", "draw-pen draw-" + shape.id);
      path.setAttribute("d", shape.d);
      path.setAttribute("pathLength", "1");
      path.setAttribute("fill", "none");
      path.setAttribute("stroke", "white");
      path.setAttribute("stroke-width", String(shape.w));
      path.setAttribute("stroke-linecap", "round");
      path.setAttribute("stroke-linejoin", "round");
      path.setAttribute("stroke-dasharray", "1");
      path.setAttribute("stroke-dashoffset", "1");
      mask.append(bg, path);
      defs.appendChild(mask);
    });

    const starClip = document.createElementNS(NS, "clipPath");
    starClip.setAttribute("id", "logo-star-clip-" + index);
    const star = document.createElementNS(NS, "path");
    star.setAttribute("d", "M 812 485 L 824 620 L 958 660 L 835 720 L 840 850 L 746 740 L 620 800 L 690 680 L 610 570 L 744 600 Z");
    starClip.appendChild(star);
    defs.appendChild(starClip);
    svg.appendChild(defs);

    shapes.forEach((shape) => {
      const img = document.createElementNS(NS, "image");
      img.setAttribute("href", source);
      img.setAttribute("width", "2048");
      img.setAttribute("height", "1309");
      img.setAttribute("mask", "url(#logo-mask-" + index + "-" + shape.id + ")");
      svg.appendChild(img);
    });

    const starImage = document.createElementNS(NS, "image");
    starImage.setAttribute("class", "star-piece");
    starImage.setAttribute("href", source);
    starImage.setAttribute("width", "2048");
    starImage.setAttribute("height", "1309");
    starImage.setAttribute("clip-path", "url(#logo-star-clip-" + index + ")");
    svg.appendChild(starImage);
    return svg;
  }

  document.querySelectorAll(".brand.brand-image").forEach((brand, index) => {
    const img = brand.querySelector("img");
    if (!img || brand.querySelector(".brand-draw-logo")) return;
    img.classList.add("brand-static-logo");
    brand.appendChild(makeSvg(index));
  });
})();
