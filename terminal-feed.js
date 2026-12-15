(() => {
  "use strict";
  if (document.querySelector(".terminal-feed")) return;

  const messages = [
    "[OK] module_7a.sys loaded","[SYS] kernel handshake accepted",
    ">> decrypting payload... 94%","0xFF2C1A :: ACCESS_GRANTED",
    "01001111 01001100 01011001 01001101","[NET] uplink node_04 stable",
    "[PROC] theorem_index.exe / RUNNING","0x7F3A2B status: ACTIVE",
    ">> compiling proof_matrix [██████░░]","[WARN] cache fragment repaired",
    "[OK] geometry_core.dll initialized","0x00A41F : checksum 9D-7C-2A",
    "[AUTH] session token validated","[SYS] scanning archive sectors...",
    "10110100 00101101 11001010 01010101","[OK] number_theory module mounted",
    ">> routing packet via 0x19AF02","[DATA] 7E 4F 91 2A 00 8C 3D",
    "[CORE] memory integrity: PASS","[TASK] rendering interface layer",
    ">> bypassing dead node... DONE","[OK] combinatorics.engine online",
    "0xC0FFEE packet received [ACK]","[SYNC] repository mirror: 100%",
    "[SYS] process_04 heartbeat nominal",">> injecting data stream...",
    "matrix.rank = 03 / determinant: OK","[NET] latency 004ms / packet loss 0%",
    "[OK] olympiad.archive mounted","01001000 01000101 01001100 01001100",
    ">> resolving hash 8f2a...c91e","[DAEMON] watcher thread spawned",
    "[SYS] access level: READ_ONLY","0xA0B1C2D3 :: STREAM_OPEN",
    "[OK] pdf_indexer.sys loaded",">> executing sequence 0x04F2",
    "[CACHE] theorem.db hit-rate 98.42%","[ALERT] anomaly detected... cleared",
    ">> loading module_9c.sys","[OK] all systems operational",
    "[PROC] matrix_solver.exe / THREAD_04","0xE91B7A :: BUFFER_SYNC",
    "[NET] relay_12 handshake complete","[SYS] entropy pool refreshed",
    ">> indexing theorem nodes... 128/256","[OK] proof_stack integrity verified",
    "01010100 01000101 01010010 01001101","[CORE] scheduler tick 0x002A"
  ];

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const mobile = window.matchMedia("(max-width: 600px)");
  const tablet = window.matchMedia("(max-width: 900px)");
  const feed = document.createElement("div");
  feed.className = "terminal-feed";
  feed.setAttribute("aria-hidden", "true");
  document.body.prepend(feed);

  const layers = [
    {
      name: "far",
      columns: { desktop: 3, tablet: 2, mobile: 1 },
      rows: { desktop: 9, tablet: 7, mobile: 5 },
      delay: [1450, 2500],
      calmDelay: [2500, 3600],
      stagger: 125
    },
    {
      name: "mid",
      columns: { desktop: 4, tablet: 3, mobile: 2 },
      rows: { desktop: 11, tablet: 8, mobile: 6 },
      delay: [900, 1800],
      calmDelay: [2300, 3200],
      stagger: 95
    },
    {
      name: "near",
      columns: { desktop: 5, tablet: 4, mobile: 2 },
      rows: { desktop: 13, tablet: 9, mobile: 7 },
      delay: [520, 1380],
      calmDelay: [2100, 2900],
      stagger: 70
    }
  ];

  const pickMessage = () => messages[(Math.random() * messages.length) | 0];

  function createRow(parent, layer, columnIndex, rowIndex) {
    const row = document.createElement("span");
    row.className = "terminal-row";
    row.textContent = pickMessage();
    parent.appendChild(row);

    const refresh = () => {
      if (!row.isConnected) return;

      row.className = "terminal-row";
      row.textContent = pickMessage();

      window.requestAnimationFrame(() => {
        if (!row.isConnected) return;
        row.classList.add("is-live");
        const roll = Math.random();
        if (!reduced.matches && roll < 0.055) {
          row.classList.add("is-glitch");
        } else if (roll < (reduced.matches ? 0.12 : 0.29)) {
          row.classList.add("is-flash");
        }
      });

      const range = reduced.matches ? layer.calmDelay : layer.delay;
      const wait = range[0] + Math.random() * (range[1] - range[0]) +
        columnIndex * layer.stagger + Math.random() * 180;
      window.setTimeout(refresh, wait);
    };

    window.setTimeout(refresh, Math.random() * (reduced.matches ? 1800 : 950) + rowIndex * 65);
  }

  function buildFeed() {
    feed.replaceChildren();

    const density = mobile.matches ? "mobile" : tablet.matches ? "tablet" : "desktop";
    layers.forEach(layer => {
      const layerNode = document.createElement("div");
      layerNode.className = "terminal-layer terminal-layer-" + layer.name;

      const columnCount = layer.columns[density];
      const rowCount = layer.rows[density];

      for (let c = 0; c < columnCount; c++) {
        const column = document.createElement("div");
        column.className = "terminal-column";
        const lines = document.createElement("div");
        lines.className = "terminal-lines";

        for (let r = 0; r < rowCount; r++) {
          createRow(lines, layer, c, r);
        }

        column.appendChild(lines);
        layerNode.appendChild(column);
      }

      feed.appendChild(layerNode);
    });
  }

  buildFeed();
  const rebuild = () => buildFeed();
  mobile.addEventListener?.("change", rebuild);
  tablet.addEventListener?.("change", rebuild);
  reduced.addEventListener?.("change", rebuild);
  if (!mobile.addEventListener) mobile.addListener?.(rebuild);
  if (!tablet.addEventListener) tablet.addListener?.(rebuild);
  if (!reduced.addEventListener) reduced.addListener?.(rebuild);
})();