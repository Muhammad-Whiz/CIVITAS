#!/usr/bin/env python3
"""Repair double-wrapped Special:FilePath photoUrls in tenure_windows.json.

The stored urls look like:
  https://commons.wikimedia.org/wiki/Special:FilePath/http%3A%2F%2Fcommons.wikimedia.org%2Fwiki%2FSpecial%3AFilePath%2FFarooq%2520Leghari%2520%2528cropped%2529.jpg?width=480
Decode twice, extract the inner filename after Special:FilePath/, rebuild a clean
url, then HEAD-verify against Commons. Failures -> photoUrl = null (monogram
fallback in UI). Never invent.
"""
import json, re, sys, urllib.parse, urllib.request
from pathlib import Path

DATA = Path("/home/z/my-project/public/data/tenure_windows.json")
UA = {"User-Agent": "CIVITAS/1.0 (research platform; contact: civitas@example.org)"}


def repair(url: str):
    """Return (clean_url, inner_filename) or (None, None) if not recoverable."""
    if "Special:FilePath/http" not in url:
        return url, None
    # strip outer wrapper
    m = re.match(r"https://commons\.wikimedia\.org/wiki/Special:FilePath/(.+)$", url)
    if not m:
        return None, None
    inner = urllib.parse.unquote(m.group(1))
    # inner is now e.g. http://commons.wikimedia.org/wiki/Special:FilePath/Farooq%20Leghari%20(cropped).jpg?width=480
    m2 = re.search(r"Special:FilePath/([^?]+)", inner)
    if not m2:
        return None, None
    fname = urllib.parse.unquote(m2.group(1))
    if not fname or "/" in fname:
        return None, None
    clean = "https://commons.wikimedia.org/wiki/Special:FilePath/" + urllib.parse.quote(fname) + "?width=480"
    return clean, fname


def head_ok(url: str) -> bool:
    try:
        req = urllib.request.Request(url, headers=UA, method="GET")
        with urllib.request.urlopen(req, timeout=20) as r:
            return r.status == 200 and len(r.read()) > 500
    except Exception:
        return False


def main():
    d = json.loads(DATA.read_text())
    fixed, nulled, untouched = [], [], 0
    for w in d["windows"]:
        for scope, execs in w.get("tenuresByScope", {}).items():
            for e in execs:
                u = e.get("photoUrl")
                if not u:
                    untouched += 1
                    continue
                if "Special:FilePath/http" not in u:
                    untouched += 1
                    continue
                clean, fname = repair(u)
                if clean and head_ok(clean):
                    e["photoUrl"] = clean
                    e["photoSource"] = "Wikimedia Commons (Special:FilePath), repaired double-encoding, verified HTTP 200 " + fname
                    fixed.append((e["id"], fname))
                else:
                    e["photoUrl"] = None
                    nulled.append((e["id"], e["executive"]))
    DATA.write_text(json.dumps(d, ensure_ascii=False, indent=2) + "\n")
    print(f"repaired+verified: {len(fixed)}")
    for i, f in fixed:
        print("  OK", i, "->", f)
    print(f"nulled (verify failed): {len(nulled)}")
    for i, n in nulled:
        print("  NULL", i, n)
    print(f"untouched: {untouched}")


if __name__ == "__main__":
    sys.exit(main())
