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
    ">> loading module_9c.sys","[OK] all systems operational"
  ];

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const mobile = window.matchMedia("(max-width: 600px)");
  const feed = document.createElement("div");
  feed.className = "terminal-feed";
  feed.setAttribute("aria-hidden", "true");

  const columns = [];
  const makeRow = (parent, colIndex, rowIndex) => {
    const row = document.createElement("span");
    row.textContent = messages[(Math.random() * messages.length) | 0];
    parent.appendChild(row);
    const refresh = () => {
      const calm = reduced.matches;
      row.classList.remove("is-live","is-flash","is-glitch");
      row.textContent = messages[(Math.random() * messages.length) | 0];
      window.requestAnimationFrame(() => row.classList.add("is-live"));
      if (Math.random() < (calm ? .012 : .075)) {
        row.classList.add("is-glitch");
      } else if (Math.random() < .22) {
        row.classList.add("is-flash");
      }
      const min = calm ? 1800 : 500;
      const max = calm ? 3000 : 1900;
      window.setTimeout(refresh, min + Math.random() * (max - min) + colIndex * 75);
    };
    window.setTimeout(refresh, Math.random() * (reduced.matches ? 1600 : 800) + rowIndex * 90);
  };

  for (let c = 0; c < 4; c++) {
    const column = document.createElement("div");
    column.className = "terminal-column terminal-column-" + (c + 1);
    const lines = document.createElement("div");
    lines.className = "terminal-lines";
    const count = mobile.matches ? 7 : 12;
    for (let r = 0; r < count; r++) makeRow(lines, c, r);
    column.appendChild(lines);
    feed.appendChild(column);
    columns.push(column);
  }
  const updateDensity = () => {
    columns.forEach((column, index) => {
      column.style.display = mobile.matches ? (index < 2 ? "" : "none") :
        (window.matchMedia("(max-width: 900px)").matches && index === 3 ? "none" : "");
    });
  };
  updateDensity();
  mobile.addEventListener?.("change", updateDensity);
  document.body.prepend(feed);
})();