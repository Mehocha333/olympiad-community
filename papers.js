(() => {
  "use strict";

  const REPO = "Mehocha333/olympiad-community";
  const TREE_URL = "https://api.github.com/repos/" + REPO + "/git/trees/main?recursive=1";

  const CATEGORY_NAMES = {
    "aime arabic": {label:"AIME", markers:["us"], subtitle:"American Invitational Mathematics Examination"},
    "amc8 arabic": {label:"AMC 8", markers:["us"], subtitle:"American Mathematics Competitions"},
    "amc12 arabic": {label:"AMC 12", markers:["us"], subtitle:"American Mathematics Competitions"},
    "baltic way math contest arabic": {label:"Baltic Way", markers:["ee","lv","lt"], subtitle:"Baltic Way Mathematical Contest"},
    "pamo arabic": {label:"PAMO", markers:["africa"], subtitle:"Pan-African Mathematics Olympiad"},
    "usajmo arabic": {label:"USAJMO", markers:["us"], subtitle:"USA Junior Mathematical Olympiad"},
    "bmc": {label:"BMC", markers:["ee","lv","lt"], subtitle:"Baltic Mathematical Contest"},
    "bwmo": {label:"BWMO", markers:["ee","lv","lt"], subtitle:"Baltic Way Mathematical Olympiad"},
    "imo": {label:"IMO", markers:["world"], subtitle:"International Mathematical Olympiad"}
  };

  const library = document.getElementById("papers-library");
  const search = document.getElementById("paper-search");
  const filter = document.getElementById("paper-filter");
  const results = document.getElementById("paper-results");
  const totalCount = document.getElementById("total-count");

  let competitions = [];

  function categoryInfo(folder) {
    const key = folder.trim().toLowerCase();
    if (CATEGORY_NAMES[key]) return CATEGORY_NAMES[key];
    return {
      label: folder.replace(/\s+ARABIC$/i, "").trim(),
      markers: ["world"],
      subtitle: "Practice papers"
    };
  }

  function formatPaper(folder, filename) {
    const stem = filename.replace(/\.pdf$/i, "").trim();
    const normalized = stem.replace(/\s+/g, " ").replace(/_/g, " ");
    const folderKey = folder.toLowerCase();
    let name = normalized;
    let subtitle = "";

    let match;

    if (folderKey.includes("amc8") && (match = stem.match(/^amc8[_-]?(\d{4})[_-]?arabic$/i))) {
      name = "AMC 8 · " + match[1];
      subtitle = "النسخة العربية";
    } else if (folderKey.includes("aime") && (match = stem.match(/^aime(\d{4})[_-]([12])$/i))) {
      name = "AIME · " + match[1] + " · Part " + (match[2] === "1" ? "I" : "II");
      subtitle = "النسخة العربية";
    } else if (folderKey.includes("amc12") && /translated/i.test(stem) && (match = stem.match(/(\d{4})[_-](\d{4})/))) {
      name = "AMC 12 · " + match[1] + "–" + match[2];
      subtitle = "نسخة مترجمة";
    } else if (folderKey.includes("amc12") && (match = stem.match(/amc12[_-]?(\d{4})[_-]?([ab])(?:[_-]|$)/i))) {
      name = "AMC 12 · " + match[1] + match[2].toUpperCase();
      subtitle = "النسخة العربية";
    } else if (folderKey.includes("amc12") && (match = stem.match(/^amc12[_-]?(\d{4})$/i))) {
      name = "AMC 12 · " + match[1];
      subtitle = "النسخة العربية";
    } else if (folderKey.includes("baltic") && /geometry/i.test(stem) && (match = stem.match(/(\d{4})-(\d{4})/))) {
      name = "Baltic Way · Geometry";
      subtitle = match[1] + "–" + match[2] + " · النسخة العربية";
    } else if (folderKey.includes("baltic") && /solutions/i.test(stem)) {
      name = "Baltic Way · With Solutions";
      subtitle = "النسخة العربية";
    } else if (folderKey.includes("pamo") && (match = stem.match(/(\d{4})[_-](\d{4})/))) {
      name = "PAMO · " + match[1] + "–" + match[2];
      subtitle = "مجموعة مسائل";
    } else if (folderKey.includes("usajmo") && (match = stem.match(/(\d{4})[_-](\d{4})/))) {
      name = "USAJMO · " + match[1] + "–" + match[2];
      subtitle = /solutions/i.test(stem) ? "مع الحلول" : "أوراق المسابقة";
    } else {
      name = normalized
        .replace(/\barabic\b/ig, "")
        .replace(/\bwith solutions\b/ig, "· With Solutions")
        .replace(/\s+/g, " ")
        .trim();

      if (/solutions/i.test(stem)) subtitle = "مع الحلول";
      else if (/translated/i.test(stem)) subtitle = "نسخة مترجمة";
      else if (folderKey.includes("arabic")) subtitle = "النسخة العربية";
    }

    return {name, subtitle};
  }

  function paperCount(count) {
    if (count === 1) return "ورقة واحدة";
    if (count === 2) return "ورقتان";
    if (count >= 3 && count <= 10) return count + " أوراق";
    return count + " ورقة";
  }

  function fileRow(file) {
    const item = document.createElement("li");
    item.className = "paper-file";

    const info = document.createElement("div");
    info.className = "paper-file-info";

    const title = document.createElement("span");
    title.className = "paper-file-title";
    title.textContent = file.name;
    info.append(title);

    if (file.subtitle) {
      const subtitle = document.createElement("span");
      subtitle.className = "paper-file-subtitle";
      subtitle.textContent = file.subtitle;
      info.append(subtitle);
    }

    if (file.subfolder) {
      const meta = document.createElement("span");
      meta.className = "paper-file-meta";
      meta.textContent = file.subfolder;
      info.append(meta);
    }

    const actions = document.createElement("div");
    actions.className = "paper-file-actions";

    const open = document.createElement("a");
    open.href = file.viewerUrl;
    open.target = "_blank";
    open.rel = "noopener";
    open.textContent = "فتح";

    const download = document.createElement("a");
    download.href = file.downloadUrl;
    download.textContent = "تحميل ↓";
    download.className = "paper-download";

    actions.append(open, download);
    item.append(info, actions);
    return item;
  }

  function render() {
    const term = search.value.trim().toLocaleLowerCase();
    const selected = filter.value;
    library.replaceChildren();
    let visible = 0;

    competitions.forEach(category => {
      if (selected !== "all" && category.folder !== selected) return;

      const files = category.files.filter(file =>
        !term ||
        (category.label + " " + category.subtitle + " " + file.name + " " + file.subtitle + " " + file.subfolder)
          .toLocaleLowerCase()
          .includes(term)
      );

      if (!files.length) return;
      visible += files.length;

      const details = document.createElement("details");
      details.className = "paper-section";
      details.open = Boolean(term) || selected !== "all";

      const summary = document.createElement("summary");
      const heading = document.createElement("span");
      heading.className = "paper-section-heading";

      const titleLine = document.createElement("span");
      titleLine.className = "paper-section-title-line";

      const title = document.createElement("span");
      title.className = "paper-section-title";
      title.textContent = category.label;

      const markers = document.createElement("span");
      markers.className = "paper-section-flags";

      const markerLabels = {
        us: "Flag of the United States",
        ee: "Flag of Estonia",
        lv: "Flag of Latvia",
        lt: "Flag of Lithuania",
        africa: "Africa",
        world: "International"
      };

      (category.markers || ["world"]).forEach(code => {
        const image = document.createElement("img");
        image.className = "paper-section-flag" +
          (code === "africa" || code === "world" ? " paper-section-symbol" : "");
        image.src = "assets/flags/" + code + ".svg";
        image.alt = markerLabels[code] || "Competition region";
        image.title = image.alt;
        image.width = 30;
        image.height = 20;
        image.decoding = "async";
        markers.append(image);
      });

      titleLine.append(title, markers);

      const subtitle = document.createElement("span");
      subtitle.className = "paper-section-subtitle";
      subtitle.textContent = category.subtitle;

      heading.append(titleLine, subtitle);

      const count = document.createElement("span");
      count.className = "paper-count";
      count.textContent = paperCount(files.length);

      summary.append(heading, count);
      details.append(summary);

      const list = document.createElement("ul");
      list.className = "paper-file-list";
      files.forEach(file => list.append(fileRow(file)));

      details.append(list);
      library.append(details);
    });

    results.textContent = term || selected !== "all"
      ? "عدد النتائج: " + visible
      : "اختر مسابقة لعرض أوراقها، أو ابحث باسم الملف أو السنة.";

    if (!visible) {
      const message = document.createElement("p");
      message.className = "paper-no-results";
      message.textContent = "لا توجد أوراق مطابقة لبحثك.";
      library.append(message);
    }
  }

  function buildLibrary(treeEntries) {
    const groups = new Map();

    treeEntries.forEach(entry => {
      if (entry.type !== "blob" || !entry.path.toLowerCase().endsWith(".pdf")) return;
      if (!entry.path.toLowerCase().startsWith("papers/")) return;

      const parts = entry.path.split("/");
      if (parts.length < 3) return;

      const folder = parts[1];
      const relative = parts.slice(2);
      if (!groups.has(folder)) groups.set(folder, []);

      const encodedPath = entry.path.split("/").map(part => encodeURIComponent(part)).join("/");
      const previewUrl = "https://github.com/" + REPO + "/blob/main/" + encodedPath;
      const downloadUrl = "https://github.com/" + REPO + "/raw/refs/heads/main/" + encodedPath + "?download=1";
      const pretty = formatPaper(folder, relative[relative.length - 1]);

      groups.get(folder).push({
        name: pretty.name,
        subtitle: pretty.subtitle,
        subfolder: relative.length > 1 ? relative.slice(0, -1).join(" / ") : "",
        url: previewUrl,
        viewerUrl: "pdf-viewer.html?v=pages-pdf-1&file=" + encodeURIComponent(entry.path),
        downloadUrl
      });
    });

    competitions = Array.from(groups.entries())
      .map(([folder, files]) => {
        const info = categoryInfo(folder);
        return {
          folder,
          label: info.label,
          subtitle: info.subtitle,
          markers: info.markers,
          files: files.sort((a, b) =>
            a.name.localeCompare(b.name, undefined, {numeric:true, sensitivity:"base"})
          )
        };
      })
      .sort((a, b) => a.label.localeCompare(b.label, undefined, {numeric:true, sensitivity:"base"}));

    totalCount.textContent = competitions.reduce((sum, category) => sum + category.files.length, 0);

    filter.replaceChildren();
    const all = document.createElement("option");
    all.value = "all";
    all.textContent = "كل المسابقات";
    filter.append(all);

    competitions.forEach(category => {
      const option = document.createElement("option");
      option.value = category.folder;
      option.textContent = category.label;
      filter.append(option);
    });

    render();
  }

  async function loadPapers() {
    try {
      const response = await fetch(TREE_URL, {headers:{Accept:"application/vnd.github+json"}});
      if (!response.ok) throw new Error("GitHub returned " + response.status);
      const tree = await response.json();
      if (tree.truncated) throw new Error("GitHub returned an incomplete file list.");
      buildLibrary(tree.tree || []);
    } catch (error) {
      totalCount.textContent = "—";
      results.textContent = "تعذر تحميل قائمة الأوراق من GitHub.";
      library.replaceChildren();
      const message = document.createElement("p");
      message.className = "paper-no-results";
      message.textContent = "تحقق من اتصال الإنترنت وحاول تحديث الصفحة. " + error.message;
      library.append(message);
    }
  }

  search.addEventListener("input", render);
  filter.addEventListener("change", render);
  loadPapers();
})();
