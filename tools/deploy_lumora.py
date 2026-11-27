"""Deploy ~/workspace/lumora-stack to the lumora Pages project.

Runs wrangler as a child process with CLOUDFLARE_API_TOKEN set to the
hsurr: surrogate only (never the real credential, never printed). The egress
proxy swaps the surrogate for the real token on the way to api.cloudflare.com.

Account: dennussio's Cloudflare account (ACCOUNT_ID below) — the same account
that hosts the blackxcheez (MUSEBAG) Pages project and whose token this
environment holds. Cuppa's Pages project lives in the separate Nijellyies
account, whose login is not available here, so Lumora follows the MUSEBAG
route, not Cuppa's.
"""

import os
import subprocess
import sys

sys.path.insert(0, "/opt/muse/skills/custom-connector-setup/bin")
from dynamic_credentials import dynamic_credential_entry

ACCOUNT_ID = "477fc1a988b7e4e9c66190fe55dee7bc"
SITE_DIR = os.path.expanduser("~/workspace/lumora-stack")
PROJECT = "lumora"


def main():
    entry = dynamic_credential_entry("custom.cloudflare", "access_token")
    surrogate = entry["surrogate"]
    env = dict(os.environ)
    env["CLOUDFLARE_API_TOKEN"] = surrogate
    env["CLOUDFLARE_ACCOUNT_ID"] = ACCOUNT_ID
    env["CI"] = "true"
    # Run from INSIDE the site dir (deploy '.'): wrangler only bundles the
    # functions/ directory when run from the site root. Deploying the absolute
    # path from elsewhere silently drops the Functions.
    cmd = [
        os.path.expanduser("~/workspace/tools/wrangler/node_modules/.bin/wrangler"),
        "pages", "deploy", ".",
        "--project-name", PROJECT,
        "--branch", "main",
    ]
    proc = subprocess.run(cmd, env=env, stdin=subprocess.DEVNULL,
                          capture_output=True, text=True, timeout=600, cwd=SITE_DIR)
    print(proc.stdout[-6000:])
    print(proc.stderr[-3000:], file=sys.stderr)
    return proc.returncode


if __name__ == "__main__":
    raise SystemExit(main())
