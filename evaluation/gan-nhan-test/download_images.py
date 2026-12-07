"""Download the frozen image list from Roboflow and record each file's checksum."""

from concurrent.futures import ThreadPoolExecutor
from hashlib import sha256
import json
from pathlib import Path
from urllib.parse import urlparse
from urllib.request import urlopen


ROOT = Path(__file__).resolve().parent
MANIFEST = ROOT / "manifest.json"


def extension(data):
    if data.startswith(b"\xff\xd8\xff"):
        return ".jpg"
    if data.startswith(b"\x89PNG\r\n\x1a\n"):
        return ".png"
    if data[:4] == b"RIFF" and data[8:12] == b"WEBP":
        return ".webp"
    raise ValueError("Unexpected image format")


def download(task):
    index, record = task
    url = urlparse(record["url"])
    if url.scheme != "https" or url.hostname != "source.roboflow.com":
        raise ValueError("Unexpected image host")
    with urlopen(record["url"], timeout=30) as response:
        data = response.read()
    checksum = sha256(data).hexdigest()
    if record.get("sha256", checksum) != checksum:
        raise ValueError(f"Image changed on Roboflow: {record['id']}")
    relative = f"images/test-{index:03d}{extension(data)}"
    (ROOT / relative).write_bytes(data)
    return {**record, "file": relative, "sha256": checksum}


if __name__ == "__main__":
    manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
    (ROOT / "images").mkdir(exist_ok=True)
    with ThreadPoolExecutor(max_workers=6) as pool:
        manifest["images"] = list(pool.map(download, enumerate(manifest["images"], 1)))
    MANIFEST.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Saved {len(manifest['images'])} images and SHA-256 checksums.")
