#!/usr/bin/env python3
"""Mirror musclerecovery.com into template2/site with local assets."""
from __future__ import annotations

import json
import os
import re
import shutil
import subprocess
import time
import urllib.parse
from pathlib import Path

ROOT = Path(__file__).resolve().parent
RAW = ROOT / "_raw"
ASSETS = ROOT / "assets"
SITE = ROOT / "site"
ORIGIN = "https://musclerecovery.com"
ORIGIN_HOST = "musclerecovery.com"

SKIP_HOSTS = {
    "www.google-analytics.com",
    "www.googletagmanager.com",
    "connect.facebook.net",
    "www.facebook.com",
    "googleads.g.doubleclick.net",
    "stats.g.doubleclick.net",
    "youtube.com",
    "www.youtube.com",
    "youtu.be",
    "drive.google.com",
    "maps.google.com",
    "www.google.com",
}


def curl_get(url: str, dest: Path, retries: int = 4) -> bool:
    dest.parent.mkdir(parents=True, exist_ok=True)
    for attempt in range(1, retries + 1):
        cmd = [
            "curl.exe",
            "-sL",
            "--fail",
            "--max-time",
            "90",
            "-A",
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
            "-H",
            f"Referer: {ORIGIN}/",
            "-H",
            "Accept: */*",
            "-o",
            str(dest),
            url,
        ]
        proc = subprocess.run(cmd, capture_output=True)
        if proc.returncode == 0 and dest.exists() and dest.stat().st_size > 0:
            return True
        time.sleep(0.6 * attempt)
    if dest.exists() and dest.stat().st_size == 0:
        dest.unlink(missing_ok=True)
    print(f"FAIL {url}")
    return False


def local_path_for(url: str) -> Path:
    parsed = urllib.parse.urlparse(url)
    host = parsed.netloc.replace(".", "-")
    path = urllib.parse.unquote(parsed.path).lstrip("/")
    if not path or path.endswith("/"):
        path = (path + "index.html").lstrip("/")
    return ASSETS / host / Path(path)


def asset_url(path: Path) -> str:
    return "/assets/" + path.relative_to(ASSETS).as_posix()


def should_skip(url: str) -> bool:
    host = urllib.parse.urlparse(url).netloc.lower()
    if host in SKIP_HOSTS:
        return True
    # schema / search templates
    if "{search_term_string}" in url:
        return True
    if host.endswith("youtube.com"):
        return True
    return False


def normalize_candidate(u: str) -> str | None:
    u = u.strip().strip("\\").rstrip("),;")
    u = u.replace("&amp;", "&").split("#")[0]
    if not u or u.startswith("data:") or u.startswith("mailto:") or u.startswith("tel:"):
        return None
    if u.startswith("//"):
        u = "https:" + u
    if u.startswith("/"):
        u = ORIGIN + u
    if not u.startswith("http"):
        return None
    return u


def collect_urls(text: str) -> set[str]:
    urls: set[str] = set()

    def add(raw: str) -> None:
        u = normalize_candidate(raw)
        if u:
            urls.add(u)

    for m in re.finditer(r"""(?:href|src|data-src|content|poster)=["']([^"']+)["']""", text, re.I):
        add(m.group(1))
    for m in re.finditer(r"""srcset=["']([^"']+)["']""", text, re.I):
        for part in m.group(1).split(","):
            add(part.strip().split()[0])
    for m in re.finditer(r"""url\((?:'|")?([^'")\s]+)(?:'|")?\)""", text, re.I):
        add(m.group(1))
    for m in re.finditer(r"""https://musclerecovery\.com[^"'\\\s\)]+""", text):
        add(m.group(0))
    for m in re.finditer(r"""["'](/app/(?:themes|uploads)/[^"']+)["']""", text):
        add(m.group(1))
    return urls


def resolve_relative(css_file: Path, rel: str) -> str | None:
    if not rel or rel.startswith("data:"):
        return None
    try:
        abs_path = (css_file.parent / rel).resolve()
        root = (ASSETS / "musclerecovery-com").resolve()
        rel_path = abs_path.relative_to(root)
        return f"{ORIGIN}/{rel_path.as_posix()}"
    except Exception:
        return None


def rewrite_html(html: str, url_map: dict[str, str]) -> str:
    """Replace only full absolute http(s) URLs and same-origin absolute paths."""

    def repl_attr(match: re.Match[str]) -> str:
        attr, quote, value = match.group(1), match.group(2), match.group(3)
        if value.startswith("/assets/"):
            return match.group(0)
        mapped = url_map.get(value)
        if mapped:
            return f"{attr}={quote}{mapped}{quote}"
        if value.startswith("/"):
            mapped = url_map.get(ORIGIN + value.split("?")[0]) or url_map.get(ORIGIN + value)
            if mapped:
                return f"{attr}={quote}{mapped}{quote}"
        # protocol-relative //musclerecovery.com/...
        if value.startswith("//musclerecovery.com"):
            mapped = url_map.get("https:" + value)
            if mapped:
                return f"{attr}={quote}{mapped}{quote}"
        return match.group(0)

    html = re.sub(
        r"""(href|src|data-src|content|poster)=(["'])([^"']+)\2""",
        repl_attr,
        html,
        flags=re.I,
    )

    def repl_srcset(match: re.Match[str]) -> str:
        quote = match.group(1)
        parts = []
        for part in match.group(2).split(","):
            bit = part.strip()
            if not bit:
                continue
            toks = bit.split()
            url = toks[0]
            rest = " ".join(toks[1:])
            mapped = url_map.get(url)
            if not mapped and url.startswith("/"):
                mapped = url_map.get(ORIGIN + url.split("?")[0])
            if mapped:
                url = mapped
            parts.append((url + (" " + rest if rest else "")).strip())
        return f'srcset={quote}{", ".join(parts)}{quote}'

    html = re.sub(r"""srcset=(["'])([^"']+)\1""", repl_srcset, html, flags=re.I)

    # Absolute leftover musclerecovery.com URLs in inline CSS / JS blobs
    for remote, local in sorted(url_map.items(), key=lambda kv: len(kv[0]), reverse=True):
        if not remote.startswith("http"):
            continue
        html = html.replace(remote, local)

    return html


def rewrite_css(text: str, css_file: Path, url_map: dict[str, str]) -> str:
    def repl(match: re.Match[str]) -> str:
        raw = match.group(1)
        if raw.startswith("data:"):
            return match.group(0)
        if raw.startswith("http"):
            mapped = url_map.get(raw) or url_map.get(raw.split("?")[0])
            if mapped:
                return f"url({mapped})"
            return match.group(0)
        if raw.startswith("/"):
            mapped = url_map.get(ORIGIN + raw.split("?")[0])
            if mapped:
                return f"url({mapped})"
            return match.group(0)
        # relative
        abs_url = resolve_relative(css_file, raw)
        if abs_url and abs_url in url_map:
            return f"url({url_map[abs_url]})"
        return match.group(0)

    return re.sub(r"""url\((?:'|")?([^'")\s]+)(?:'|")?\)""", repl, text)


def main() -> None:
    RAW.mkdir(parents=True, exist_ok=True)
    if ASSETS.exists():
        shutil.rmtree(ASSETS)
    ASSETS.mkdir(parents=True, exist_ok=True)
    if SITE.exists():
        shutil.rmtree(SITE)
    SITE.mkdir(parents=True, exist_ok=True)

    print("Fetching homepage…")
    home = RAW / "index.html"
    if not curl_get(ORIGIN + "/", home):
        raise SystemExit("homepage download failed")
    html = home.read_text(encoding="utf-8", errors="replace")

    pending = collect_urls(html)
    pending.update(
        {
            f"{ORIGIN}/app/themes/muscle-recovery/public/app.2b7accfd.css",
            f"{ORIGIN}/app/themes/muscle-recovery/public/app.463700b3.js",
            f"{ORIGIN}/app/themes/muscle-recovery/resources/scripts/hubspot-form.js",
            f"{ORIGIN}/wp/wp-includes/js/jquery/jquery.min.js",
            f"{ORIGIN}/wp/wp-includes/js/jquery/jquery-migrate.min.js",
        }
    )

    downloaded: dict[str, Path] = {}
    seen: set[str] = set()

    while pending:
        url = pending.pop()
        # canonical key without query for storage
        parsed = urllib.parse.urlparse(url)
        key = urllib.parse.urlunparse(parsed._replace(query="", fragment=""))
        if key in seen:
            continue
        seen.add(key)
        if should_skip(key):
            continue
        # only mirror first-party + fonts used by CSS if any
        host = parsed.netloc.lower()
        if host not in {ORIGIN_HOST, "www.musclerecovery.com"} and not host.endswith(
            ("fonts.googleapis.com", "fonts.gstatic.com")
        ):
            # skip third-party trackers; keep site working offline
            continue

        dest = local_path_for(key)
        print(f"GET {key}")
        ok = curl_get(key, dest)
        if not ok:
            continue
        downloaded[key] = dest

        suffix = dest.suffix.lower()
        if suffix in {".css", ".js", ".webmanifest", ".json"}:
            text = dest.read_text(encoding="utf-8", errors="replace")
            for u in collect_urls(text):
                p = urllib.parse.urlparse(u)
                k = urllib.parse.urlunparse(p._replace(query="", fragment=""))
                if k not in seen:
                    pending.add(k)
            if suffix == ".css":
                for m in re.finditer(r"""url\((?:'|")?(\.\.?/[^'")\s]+)(?:'|")?\)""", text):
                    abs_u = resolve_relative(dest, m.group(1))
                    if abs_u and abs_u not in seen:
                        pending.add(abs_u)

    # Build map (absolute URL -> /assets/...)
    url_map: dict[str, str] = {}
    for remote, path in downloaded.items():
        local = asset_url(path)
        url_map[remote] = local
        # also map path-only for same origin
        path_only = urllib.parse.urlparse(remote).path
        if path_only:
            url_map[path_only] = local

    # Rewrite CSS files
    for css in ASSETS.rglob("*.css"):
        text = css.read_text(encoding="utf-8", errors="replace")
        new = rewrite_css(text, css, url_map)
        if new != text:
            css.write_text(new, encoding="utf-8")
            print(f"rewrote css {css.relative_to(ASSETS)}")

    # Rewrite JS absolute origin URLs
    for js in ASSETS.rglob("*.js"):
        text = js.read_text(encoding="utf-8", errors="replace")
        new = text
        for remote, local in sorted(url_map.items(), key=lambda kv: len(kv[0]), reverse=True):
            if remote.startswith("http"):
                new = new.replace(remote, local)
        if new != text:
            js.write_text(new, encoding="utf-8")
            print(f"rewrote js {js.relative_to(ASSETS)}")

    site_html = rewrite_html(html, url_map)

    # Remove remote trackers that aren't mirrored
    site_html = re.sub(
        r'<script[^>]+src="https://cdn\.tolt\.io/[^"]+"[^>]*>\s*</script>',
        "<!-- tolt omitted in local mirror -->",
        site_html,
    )
    site_html = re.sub(
        r'<script[^>]+src="https://app\.getterms\.io/[^"]+"[^>]*>\s*</script>',
        "<!-- getterms omitted in local mirror -->",
        site_html,
    )
    # Cloudflare email decode - optional
    site_html = re.sub(
        r'<script[^>]+src="/cdn-cgi/scripts/[^"]+"[^>]*>\s*</script>',
        "<!-- cloudflare email-decode omitted -->",
        site_html,
    )

    inject = (
        '<script src="/js/local-forms.js"></script>'
        '<script src="/js/local-runtime.js"></script>'
        "</body>"
    )
    if "</body>" in site_html:
        site_html = site_html.replace("</body>", inject)
    else:
        site_html += inject

    (SITE / "index.html").write_text(site_html, encoding="utf-8")

    # Junction assets
    site_assets = SITE / "assets"
    if site_assets.exists():
        shutil.rmtree(site_assets, ignore_errors=True)
        try:
            site_assets.unlink()
        except Exception:
            pass
    os.system(f'cmd /c mklink /J "{site_assets}" "{ASSETS}" >NUL')

    (ROOT / "mirror-map.json").write_text(
        json.dumps({k: v for k, v in sorted(url_map.items()) if k.startswith("http")}, indent=2),
        encoding="utf-8",
    )

    failed_note = ROOT / "download-failures.txt"
    # Re-check expected images from original html
    missing = []
    for u in sorted(collect_urls(html)):
        p = urllib.parse.urlparse(u)
        if p.netloc and ORIGIN_HOST not in p.netloc:
            continue
        key = urllib.parse.urlunparse(p._replace(query="", fragment=""))
        if should_skip(key):
            continue
        if key not in downloaded:
            missing.append(key)
    failed_note.write_text("\n".join(missing) + ("\n" if missing else ""), encoding="utf-8")

    print(f"Done. files={sum(1 for _ in ASSETS.rglob('*') if _.is_file())} mapped={len(downloaded)} missing={len(missing)}")


if __name__ == "__main__":
    main()
