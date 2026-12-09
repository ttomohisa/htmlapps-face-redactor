"""Package the verified standalone build in the same formats as previous releases."""
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import zipfile


def semver(value):
    if not re.fullmatch(r"(?:0|[1-9][0-9]*)(?:\.(?:0|[1-9][0-9]*)){2}", value):
        raise ValueError(f"Expected a stable MAJOR.MINOR.PATCH version, got {value!r}")
    return tuple(map(int, value.split(".")))


def version_increased(current, before):
    version = semver(current)
    if not before or before == "0" * 40:
        return False
    previous_config = subprocess.check_output(["git", "show", f"{before}:app.config.json"])
    previous = semver(json.loads(previous_config)["version"])
    if version < previous:
        raise ValueError("app.config.json version went backwards")
    return version > previous


def checksum(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def main():
    config = json.loads(Path("app.config.json").read_text(encoding="utf-8"))
    version = config["version"]
    changed = version_increased(version, os.environ.get("BEFORE_SHA", ""))
    tag = f"v{version}"
    repo = config["repository"]["name"]
    stem = f"{repo}-{tag}"
    dist = Path("dist")
    output = dist / "release"
    output.mkdir(exist_ok=True)

    changelog = Path("CHANGELOG.md").read_text(encoding="utf-8")
    heading = re.search(rf"^## {re.escape(version)}(?: - [^\n]+)?$", changelog, re.M)
    if not heading:
        raise ValueError(f"Missing CHANGELOG.md section for {tag}")
    notes = changelog[heading.end():].split("\n## ", 1)[0].strip()
    if not notes:
        raise ValueError(f"Missing release notes for {tag}")
    (output / "release-notes.md").write_text(notes + "\n", encoding="utf-8")

    commit = subprocess.check_output(["git", "rev-parse", "HEAD"], text=True).strip()
    metadata = {"repository": f"{config['repository']['owner']}/{repo}",
                "tag": tag, "version": version, "commit": commit}
    if os.environ.get("GITHUB_RUN_ID"):
        metadata["ci"] = f"{os.environ['GITHUB_SERVER_URL']}/{os.environ['GITHUB_REPOSITORY']}/actions/runs/{os.environ['GITHUB_RUN_ID']}"

    html = output / f"{stem}.html"
    wrapper = output / f"{stem}.self-extract.html"
    archive = output / f"{stem}.zip"
    shutil.copyfile(dist / "index.html", html)
    shutil.copyfile(dist / "index.self-extract.html", wrapper)
    metadata["htmlSha256"] = checksum(html)
    with zipfile.ZipFile(archive, "w", zipfile.ZIP_DEFLATED) as bundle:
        for name in ("index.html", "index.self-extract.html", "self-extract-manifest.json"):
            bundle.write(dist / name, name)
        for name in ("README.md", "README.ja.md", "LICENSE", "THIRD_PARTY_NOTICES.md", "CHANGELOG.md", "dependencies.json"):
            bundle.write(name, name)
        bundle.writestr("RELEASE.json", json.dumps(metadata, indent=2) + "\n")

    checksums = "".join(f"{checksum(asset)}  {asset.name}\n" for asset in (html, wrapper, archive))
    (output / "SHA256SUMS.txt").write_bytes(checksums.encode("ascii"))
    if os.environ.get("GITHUB_OUTPUT"):
        with open(os.environ["GITHUB_OUTPUT"], "a", encoding="utf-8") as outputs:
            print(f"version={version}", f"version_changed={str(changed).lower()}", sep="\n", file=outputs)
    print(f"Packaged {tag} from {commit} in {output}")


if __name__ == "__main__":
    main()
