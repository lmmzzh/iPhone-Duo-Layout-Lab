"""Permitted public destinations for documentation and the offline reader."""
from urllib.parse import urlsplit

REPOSITORY = "/lmmzzh/iPhone-Duo-Layout-Lab"

def approved(url):
    target = urlsplit(url)
    if target.scheme != "https":
        return False
    if target.netloc == "developer.apple.com":
        return True
    if target.netloc == "lmmzzh.github.io":
        return target.path == "/iPhone-Duo-Layout-Lab/" and target.query in ("", "lang=en")
    if target.netloc == "github.com":
        return target.path in {
            REPOSITORY,
            REPOSITORY + "/releases",
            REPOSITORY + "/releases/tag/v1.0.0",
            REPOSITORY + "/releases/latest/download/iPhone-Duo-Layout-Lab.html",
        } and not target.query
    return url == "https://creativecommons.org/licenses/by/4.0/"
