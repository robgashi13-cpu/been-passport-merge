#!/usr/bin/env bash
# Copies the newest CEO Live Board JSON to the HQ VPS so the private edge function `hq-liveboard` can serve it.
# Run from cron (see README in the commit message / PR). No AI, no secrets in this file: SSH key only.
set -euo pipefail
SRC="${LB_SRC:-/workspace/jobs/live-board}"
HOST="${LB_HOST:-root@13.140.222.22}"
KEY="${LB_KEY:-$HOME/.ssh/korauto_contabo_ed25519}"
DEST="/opt/wanderpass/volumes/functions/hq-liveboard"

f=$(ls "$SRC"/20??-??-??.json 2>/dev/null | sort | tail -1 || true)
[ -n "$f" ] || { echo "no live-board json in $SRC" >&2; exit 1; }
node -e 'const d=JSON.parse(require("fs").readFileSync(process.argv[1],"utf8")); if(!d.date||!d.updated||!Array.isArray(d.metrics)) process.exit(2)' "$f" \
  || { echo "invalid live-board json: $f" >&2; exit 2; }

name=$(basename "$f")
SSH="ssh -i $KEY -o BatchMode=yes -o ConnectTimeout=15"
$SSH "$HOST" "mkdir -p $DEST/days"
scp -q -i "$KEY" -o BatchMode=yes "$f" "$HOST:$DEST/.$name.tmp"
$SSH "$HOST" "cd $DEST && chmod 644 .$name.tmp && cp -f .$name.tmp .latest.tmp && mv .$name.tmp days/$name && mv .latest.tmp latest.json"
echo "$(date -Is) synced $name"
