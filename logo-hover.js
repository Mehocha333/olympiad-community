(() => {
  const svgNS = "http://www.w3.org/2000/svg";
  const source = "assets/olympiad-logo-hq.png?v=transparent-20261215";
  const markup = (id) => [
    '<defs>',
    '<clipPath id="logo-red-region-' + id + '"><path d="M588 1278 C470 1182 375 1056 320 899 C242 679 247 451 355 260 C470 55 690 -28 878 24 C1090 82 1215 258 1234 554 C1170 430 1087 342 987 289 C880 233 744 241 630 310 C490 394 421 539 421 708 C421 925 485 1124 588 1278Z"/></clipPath>',
    '<clipPath id="logo-blue-region-' + id + '"><path d="M282 510 C152 566 73 700 76 854 C78 1037 185 1171 426 1234 L360 1082 C249 1046 190 949 190 820 C190 698 223 586 282 510Z"/></clipPath>',
    '<clipPath id="logo-yellow-region-' + id + '"><path d="M1647 486 C1878 517 2027 685 2038 880 C2049 1062 1902 1210 1710 1232 C1492 1258 1281 1157 1155 1000 C1136 975 1131 941 1147 913 L1258 951 C1373 1080 1560 1132 1717 1080 C1853 1034 1923 916 1887 777 C1853 646 1761 552 1647 486Z"/></clipPath>',
    '<clipPath id="logo-slash-region-' + id + '"><path d="M580 540 L650 554 L976 740 L972 760 L745 704 L585 625Z"/></clipPath>',
    '<clipPath id="logo-star-region-' + id + '"><path d="M1087 647 L1100 820 L1279 880 L1122 935 L1130 1122 L1010 1000 L833 1053 L925 900 L812 760 L987 807Z"/></clipPath>',
    '<mask id="logo-red-mask-' + id + '" maskUnits="userSpaceOnUse" mask-type="luminance"><rect width="2048" height="1309" fill="black"/><path class="draw-pen draw-red" d="M588 1278 C375 1065 290 821 330 589 C370 295 560 74 790 55 C1015 38 1187 205 1234 554" pathLength="1" fill="none" stroke="white" stroke-width="270" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1" stroke-dashoffset="1"/></mask>',
    '<mask id="logo-blue-mask-' + id + '" maskUnits="userSpaceOnUse" mask-type="luminance"><rect width="2048" height="1309" fill="black"/><path class="draw-pen draw-blue" d="M282 510 C137 620 100 756 133 903 C165 1050 264 1145 392 1164" pathLength="1" fill="none" stroke="white" stroke-width="150" stroke-linecap="round" stroke-dasharray="1" stroke-dashoffset="1"/></mask>',
    '<mask id="logo-yellow-mask-' + id + '" maskUnits="userSpaceOnUse" mask-type="luminance"><rect width="2048" height="1309" fill="black"/><path class="draw-pen draw-yellow" d="M1157 950 C1315 1115 1520 1192 1705 1150 C1900 1105 1998 952 1953 781 C1920 650 1808 535 1647 486" pathLength="1" fill="none" stroke="white" stroke-width="164" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1" stroke-dashoffset="1"/></mask>',
    '<mask id="logo-slash-mask-' + id + '" maskUnits="userSpaceOnUse" mask-type="luminance"><rect width="2048" height="1309" fill="black"/><path class="draw-pen draw-slash" d="M620 588 L958 742" pathLength="1" fill="none" stroke="white" stroke-width="88" stroke-linecap="round" stroke-dasharray="1" stroke-dashoffset="1"/></mask>',
    '</defs>',
    '<image href="' + source + '" width="2048" height="1309" clip-path="url(#logo-red-region-' + id + ')" mask="url(#logo-red-mask-' + id + ')"/>',
    '<image href="' + source + '" width="2048" height="1309" clip-path="url(#logo-blue-region-' + id + ')" mask="url(#logo-blue-mask-' + id + ')"/>',
    '<image href="' + source + '" width="2048" height="1309" clip-path="url(#logo-yellow-region-' + id + ')" mask="url(#logo-yellow-mask-' + id + ')"/>',
    '<image href="' + source + '" width="2048" height="1309" clip-path="url(#logo-slash-region-' + id + ')" mask="url(#logo-slash-mask-' + id + ')"/>',
    '<image class="star-piece" href="' + source + '" width="2048" height="1309" clip-path="url(#logo-star-region-' + id + ')"/>',
  ].join("");
  document.querySelectorAll(".brand.brand-image").forEach((brand, index) => {
    const image = brand.querySelector("img");
    if (!image || brand.querySelector(".brand-draw-logo")) return;
    image.classList.add("brand-static-logo");
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("class", "brand-draw-logo");
    svg.setAttribute("viewBox", "0 0 2048 1309");
    svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    svg.innerHTML = markup(index);
    brand.appendChild(svg);
  });
})();