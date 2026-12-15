from pathlib import Path
import json
import re

ROOT = Path(__file__).resolve().parent
PAPERS = ROOT / "papers"
OUTPUT = ROOT / "papers-data.js"

LABELS = {
    "aime": "AIME",
    "amc8": "AMC 8",
    "amc12": "AMC 12",
    "bmc": "BMC",
    "bwmo": "BWMO",
    "imo": "IMO",
    "pamo": "PAMO",
    "usajmo": "USAJMO",
}
ORDER = list(LABELS)

def display_name(path: Path) -> str:
    name = path.stem.replace("_", " ").replace("-", " ")
    name = re.sub(r"\s+", " ", name).strip()
    return name

def main():
    competitions = []
    if PAPERS.exists():
        folders = {p.name.lower(): p for p in PAPERS.iterdir() if p.is_dir()}
        for key in ORDER:
            folder = folders.get(key)
            if not folder:
                continue
            files = []
            for pdf in sorted(folder.rglob("*.pdf"), key=lambda p: str(p).lower()):
                rel = pdf.relative_to(ROOT).as_posix()
                subfolder = pdf.parent.relative_to(folder).as_posix()
                files.append({
                    "name": display_name(pdf),
                    "path": rel,
                    "subfolder": "" if subfolder == "." else subfolder,
                    "original": pdf.name,
                })
            competitions.append({"folder": folder.name, "label": LABELS[key], "files": files})
    payload = "window.PAPERS_DATA = " + json.dumps(competitions, ensure_ascii=False, separators=(",", ":")) + ";\n"
    OUTPUT.write_text(payload, encoding="utf-8")
    count = sum(len(item["files"]) for item in competitions)
    print(f"Indexed {count} PDF files across {len(competitions)} competitions.")

if __name__ == "__main__":
    main()
