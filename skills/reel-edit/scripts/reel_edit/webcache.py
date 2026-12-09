"""Fonts and icons for the renderer, from a disk cache instead of the network on every render.

Every graphic loads Google Fonts and lucide / simple-icons from the web. On a slow or filtered
connection a page could reach "network idle" before they arrived, and the PNG was rendered anyway:
a fallback font (wider text) and empty icon tiles, with no error (3 Dec 2026, one chunk of a reel).
Now each URL is fetched once with retries, kept in ~/.cache/reel-edit/web/, and served to the browser
from there through a Playwright route. A URL that cannot be fetched stops the render instead of
shipping a broken graphic.
"""
import hashlib, json, os, re, time, urllib.request

CACHE = os.path.join(os.path.expanduser("~"), ".cache", "reel-edit", "web")
HOSTS = re.compile(r"^https://(fonts\.googleapis\.com|fonts\.gstatic\.com|cdn\.jsdelivr\.net)/")
# Google Fonts answers with the formats the browser asks for: ask as Edge does, so it serves woff2
UA = ("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) "
      "Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0")

try:   # networks that re-sign TLS (antivirus HTTPS scanning) need the system's certificate store
    import truststore
    truststore.inject_into_ssl()
except Exception:
    pass


def fetch(url, tries=5):
    """(body, content type) of url, from the cache or the network. Raises after `tries` failures."""
    os.makedirs(CACHE, exist_ok=True)
    key = hashlib.sha1(url.encode()).hexdigest()
    body_path, meta_path = os.path.join(CACHE, key), os.path.join(CACHE, key + ".json")
    if os.path.exists(body_path) and os.path.exists(meta_path):
        return open(body_path, "rb").read(), json.load(open(meta_path))["type"]
    last = None
    for i in range(tries):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=30) as r:
                body, ctype = r.read(), r.headers.get("Content-Type", "application/octet-stream")
            if not body:
                raise IOError("empty response")
            open(body_path, "wb").write(body)
            json.dump({"url": url, "type": ctype}, open(meta_path, "w"))
            return body, ctype
        except Exception as e:   # retried with a growing wait, then reported
            last = e
            time.sleep(1.5 * (i + 1))
    raise SystemExit(f"could not fetch {url} after {tries} tries ({last}). Check the connection and render again.")


def serve(page):
    """Answer the page's font and icon requests from the cache (CORS open, so CSS masks can use them)."""
    def handle(route):
        body, ctype = fetch(route.request.url)
        route.fulfill(status=200, body=body, headers={"Content-Type": ctype, "Access-Control-Allow-Origin": "*",
                                                      "Cache-Control": "max-age=31536000"})
    page.route(HOSTS, handle)


def fonts_ready(page, families):
    """True when every family has loaded font faces in the page. document.fonts.check() alone is not
    enough: it also says true when the font CSS never arrived and there are no faces to check."""
    js = """(fams) => fams.every(f => {
        const faces = [...document.fonts].filter(x => x.family.replace(/["']/g, '') === f);
        return faces.length > 0 && faces.some(x => x.status === 'loaded') && !faces.some(x => x.status === 'loading');
    })"""
    return page.evaluate(js, list(families))


def families_for(text, latin, arabic):
    """The fonts a piece of text really needs: an Arabic-only caption never loads the Latin font."""
    plain = re.sub(r"<[^>]+>", " ", text)
    out = []
    if re.search(r"[A-Za-z0-9]", plain):
        out.append(latin)
    if re.search(r"[؀-ۿ]", plain):
        out.append(arabic)
    return out
