#!/bin/sh
# Start a disposable PostgreSQL instance for the private platform test suites.
#
# It listens on a private Unix socket only (no TCP), in a fresh directory under
# /private/tmp, with a throwaway cluster. It never touches customer data and is
# never a development or production database.
#
#   eval "$(scripts/platform-test-db.sh)"   # exports SG_TEST_PG_SOCKET
#   npm run test:platform:integration
#   npm run test:assessment:integration
#   scripts/platform-test-db.sh stop        # removes the cluster entirely
set -eu

PGBIN="${PGBIN:-$HOME/.local/pgsql/bin}"
PORT=55439

if [ "${1:-start}" = "stop" ]; then
  for dir in /private/tmp/sg-platform-pg.*; do
    [ -d "$dir/data" ] || continue
    "$PGBIN/pg_ctl" -D "$dir/data" -m immediate stop >/dev/null 2>&1 || true
    rm -rf "$dir"
  done
  echo "Disposable platform test clusters removed." >&2
  exit 0
fi

SOCKET=$(mktemp -d /private/tmp/sg-platform-pg.XXXXXX)
chmod 700 "$SOCKET"
"$PGBIN/initdb" -D "$SOCKET/data" -U "$(id -un)" --auth=trust >/dev/null
"$PGBIN/pg_ctl" -D "$SOCKET/data" -l "$SOCKET/server.log" \
  -o "-p $PORT -k $SOCKET -h ''" -w start >/dev/null
echo "Disposable cluster ready at $SOCKET (stop it with scripts/platform-test-db.sh stop)." >&2
echo "export SG_TEST_PG_SOCKET=$SOCKET"
