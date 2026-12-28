#!/bin/bash
# SessionStart hook for Claude Code cloud sessions: gets the container ready
# to build and test the app. Idempotent.
set -euo pipefail

if [ "${CLAUDE_CODE_REMOTE:-}" != "true" ]; then
  exit 0
fi

cd "$CLAUDE_PROJECT_DIR"

# Run the Node CI runs (the workflows' node-version) and the app's
# Dockerfile, if it has one, and keep this line in step with them. The
# containers default to Node 22, but ship Node 24 in /opt/node24: put it
# first on PATH, for this script and (through CLAUDE_ENV_FILE) every later
# command. It brings npm 11 with it.
NODE_DIR=/opt/node24
if [ "$(node -p 'process.versions.node.split(".")[0]')" != "${NODE_DIR##*node}" ]; then
  if [ -x "$NODE_DIR/bin/node" ]; then
    export PATH="$NODE_DIR/bin:$PATH"
    if [ -n "${CLAUDE_ENV_FILE:-}" ]; then
      echo "export PATH=\"$NODE_DIR/bin:\$PATH\"" >> "$CLAUDE_ENV_FILE"
    fi
  else
    echo "session-start: no $NODE_DIR; staying on Node $(node -v), unlike CI and Production" >&2
  fi
fi

# npm 10's resolver crashes on some dependency trees ("Cannot read
# properties of null (reading 'edgesOut')", on vitest 4's peer
# dependencies). Node 24 brings npm 11; a container that stayed on an older
# Node gets npm 11 here. Pinned to major 11, so it never jumps further.
if [ "$(npm -v | cut -d. -f1)" -lt 11 ]; then
  npm install -g npm@11 --no-audit --no-fund >/dev/null ||
    echo "session-start: couldn't upgrade npm $(npm -v) to 11; npm install may crash on some dependency trees" >&2
fi

npm install --no-audit --no-fund
