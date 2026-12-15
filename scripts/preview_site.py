"""Build and verify the guide, then serve it on localhost."""

import argparse
from pathlib import Path
import subprocess
import sys


ROOT = Path(__file__).resolve().parents[1]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--build-only", action="store_true")
    parser.add_argument("--port", type=int, default=8000)
    args = parser.parse_args()

    for command in (
        ("scripts/prepare_site.py",),
        ("-m", "zensical", "build", "--clean"),
        ("scripts/add_legacy_redirects.py",),
        ("scripts/check_site.py",),
    ):
        status = subprocess.run((sys.executable, *command), cwd=ROOT).returncode
        if status:
            return status

    if args.build_only:
        return 0

    print(f"Open http://127.0.0.1:{args.port}/ (Ctrl+C to stop).", flush=True)
    try:
        return subprocess.run(
            (sys.executable, "-m", "http.server", str(args.port), "--bind", "127.0.0.1", "--directory", "dist/site"),
            cwd=ROOT,
        ).returncode
    except KeyboardInterrupt:
        return 0


if __name__ == "__main__":
    sys.exit(main())
