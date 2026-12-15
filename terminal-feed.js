(() => {
  "use strict";
  if (document.querySelector(".terminal-feed")) return;

  const streams = [
    [
      "[SYS] olympiad.archive :: boot sequence complete",
      "0x7F3A2B  status: ACTIVE  /  node: 04",
      "[CORE] loading mathematical knowledge base...",
      "01001111 01001100 01011001 01001101",
      "[NET] secure channel established",
      "module.algebra  ............  READY",
      "0x00A41F  checksum: 9D-7C-2A",
      "[CACHE] theorem index synchronized",
      "geometry.vector  [OK]  latency: 04ms",
      ">> scanning archive sectors / 001-128",
      "[SYS] memory allocation: 64.0 MB",
      "prime_table[] :: verified / 100%",
      "0xC0FFEE  packet received  [ACK]",
      "[PROCESS] rendering orbital interface",
      "combinatorics.engine  status=idle",
      "[LOG] no critical errors detected"
    ],
    [
      ">>> INIT / MATH_ARCHIVE_v2.6",
      "10110100 00101101 11001010 01010101",
      "[AUTH] visitor session: READ_ONLY",
      "AMC8  |  AMC12  |  AIME  |  IMO",
      "0x19AF02  route: /knowledge/index",
      "[SYNC] remote repository: ONLINE",
      "theorem.db  entries: 004,281",
      "[WARN] background process throttled",
      "proof.cache  hit-rate: 98.42%",
      "[SYS] orbital coordinates calibrated",
      "0x7F3A2B  status: ACTIVE",
      ">> decrypting data fragment ........",
      "[MODULE] number_theory loaded",
      "network.ping = 004ms  /  stable",
      "integrity.check ............... PASS",
      "[END] waiting for next instruction"
    ],
    [
      "0xA0B1C2D3  7E 4F 91 2A 00 8C",
      "[DAEMON] archive watcher running",
      "01001000 01000101 01001100 01001100",
      "vector.space :: dimension=03",
      "[SYS] indexing /papers/ directory",
      "0x00FF10  access: GRANTED",
      "signal.noise  ............  NOMINAL",
      "[TASK] preparing next data block",
      "modulo.engine  result: VERIFIED",
      "[NET] uplink stable / packet loss 0%",
      ">> await() :: incoming connection",
      "[CORE] all systems operational",
      "0x2F8A11  stream: CONTINUOUS",
      "[LOG] session retained in local cache",
      "matrix.rank  = 03  /  determinant: OK",
      "[SYS] idle cycle initiated"
    ]
  ];

  const feed = document.createElement("div");
  feed.className = "terminal-feed";
  feed.setAttribute("aria-hidden", "true");

  streams.forEach((lines, index) => {
    const column = document.createElement("div");
    column.className = "terminal-column terminal-column-" + (index + 1);
    const track = document.createElement("div");
    track.className = "terminal-track";
    [0, 1].forEach(() => {
      const block = document.createElement("div");
      block.className = "terminal-lines";
      lines.forEach(line => {
        const row = document.createElement("span");
        row.textContent = line;
        block.appendChild(row);
      });
      track.appendChild(block);
    });
    column.appendChild(track);
    feed.appendChild(column);
  });

  document.body.prepend(feed);
})();