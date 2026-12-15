(() => {
  "use strict";

  const REPO = "Mehocha333/olympiad-community";
  const TREE_URL = "https://api.github.com/repos/" + REPO + "/git/trees/main?recursive=1";

  const CATEGORY_NAMES = {
    "aime arabic": {
      label: "AIME",
      subtitle: "American Invitational Mathematics Examination"
    },
    "amc8 arabic": {
      label: "AMC 8",
      subtitle: "American Mathematics Competitions"
    },
    "amc12 arabic": {
      label: "AMC 12",
      subtitle: "American Mathematics Competitions"
    },
    "baltic way math contest arabic": {
      label: "Baltic Way",
      subtitle: "Baltic Way Mathematical Contest"
    },
    "pamo arabic": {
      label: "PAMO",
      subtitle: "Pan African Mathematics Olympiad"
    },
    "usajmo arabic": {
      label: "USAJMO",
      subtitle: "USA Junior Mathematical Olympiad"
    },
    "bmc": {
      label: "BMC",
      subtitle: "Baltic Mathematical Contest"
    },
    "bwmo": {
      label: "BWMO",
      subtitle: "Baltic Way Mathematical Olympiad"
    },
    "imo": {
      label: "IMO",
      subtitle: "International Mathematical Olympiad"
    }
  };

  const library = document.getElementById("papers-library");
  const search = document.getElementById("paper-search");
  const filter = document.getElementById("paper-filter");
  const results = document.getElementById("paper-results");
  const totalCount = document.getElementById("total-count");

  let competitions = [];

  function categoryInfo(folder) {
    const normalized = folder.trim().toLowerCase();
    if (CATEGORY_NAMES[normalized]) return CATEGORY_NAMES[normalized];

    const clean = folder.replace(/\s+ARABIC$/i, "").trim();
    return { label: clean, subtitle: "Practice papers" };
  }

  function prettify(filename) {
    return filename
      .replace(/\.pdf$/i, "")
      .replace(/[_-]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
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

    if (file.subfolder) {
      const meta = document.createElement("span");
      meta.className = "paper-file-meta";
      meta.textContent = file.subfolder;
      info.append(meta);
    }

    const actions = document.createElement("div");
    actions.className = "paper-file-actions";

    const open = document.createElement("a");
    open.href = file.url;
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
        (category.label + " " + category.subtitle + " " + file.name + " " + file.subfolder)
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

      const title = document.createElement("span");
      title.className = "paper-section-title";
      title.textContent = category.label;

      const subtitle = document.createElement("span");
      subtitle.className = "paper-section-subtitle";
      subtitle.textContent = category.subtitle;

      heading.append(title, subtitle);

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

      const encodedPath = entry.path
        .split("/")
        .map(part => encodeURIComponent(part))
        .join("/");

      const githubFile = "https://github.com/" + REPO + "/raw/refs/heads/main/" + encodedPath;

      groups.get(folder).push({
        name: prettify(relative[relative.length - 1]),
        subfolder: relative.length > 1 ? relative.slice(0, -1).join(" / ") : "",
        url: githubFile,
        downloadUrl: githubFile + "?download=1"
      });
    });

    competitions = Array.from(groups.entries())
      .map(([folder, files]) => {
        const info = categoryInfo(folder);
        return {
          folder,
          label: info.label,
          subtitle: info.subtitle,
          files: files.sort((a, b) =>
            a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: "base" })
          )
        };
      })
      .sort((a, b) =>
        a.label.localeCompare(b.label, undefined, { numeric: true, sensitivity: "base" })
      );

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
      const response = await fetch(TREE_URL, {
        headers: { Accept: "application/vnd.github+json" }
      });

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
