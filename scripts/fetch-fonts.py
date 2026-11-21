"""Copy the site's three Google fonts (latin subset, woff2) into src/fonts/ so builds never depend on Google.
Run once: python3 scripts/fetch-fonts.py  (uses curl; Python SSL is refused on some networks)."""
import re, subprocess, pathlib
UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
FAMILIES = {
    "cormorant-garamond": "Cormorant+Garamond:wght@500;600;700",
    "ibm-plex-sans": "IBM+Plex+Sans:wght@300;400;500;600",
    "ibm-plex-mono": "IBM+Plex+Mono:wght@400;500",
}
out = pathlib.Path(__file__).resolve().parent.parent / "src" / "fonts"
out.mkdir(exist_ok=True)
for slug, q in FAMILIES.items():
    css = subprocess.run(["curl", "-s", "-A", UA, f"https://fonts.googleapis.com/css2?family={q}&display=swap"], capture_output=True, text=True, check=True).stdout
    for block in re.findall(r"/\* latin \*/\s*@font-face\s*{(.*?)}", css, re.S):
        w = re.search(r"font-weight:\s*(\d+)", block).group(1)
        url = re.search(r"url\((.*?)\)", block).group(1)
        dest = out / f"{slug}-{w}.woff2"
        subprocess.run(["curl", "-s", "-o", str(dest), url], check=True)
        print(dest.name, dest.stat().st_size)
