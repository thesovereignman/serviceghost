#!/bin/sh
# Start a disposable PostgreSQL instance for the private platform test suites.
#
# It listens on a private Unix socket only (no TCP), in a fresh directory under
# /private/tmp, with a throwaway cluster. It never touches customer data and is
# never a development or production database.
#
#   eval "$(scripts/platform-test-db.sh)"            # exports SG_TEST_PG_SOCKET
#   npm run test:platform:integration
#   npm run test:assessment:integration
#   scripts/platform-test-db.sh stop "$SG_TEST_PG_SOCKET"   # removes THIS cluster only
#   scripts/platform-test-db.sh stop --all           # removes every sg-platform-pg cluster
#
# Production runs PostgreSQL 17. The binaries come from PGBIN (default
# ~/.local/pgsql/bin); a major version below 17 is refused unless
# SG_TEST_ALLOW_OLD_PG=1 is set, for example:
#   PGBIN=/opt/homebrew/opt/postgresql@17/bin eval "$(scripts/platform-test-db.sh)"
set -eu

PGBIN="${PGBIN:-$HOME/.local/pgsql/bin}"
PORT=55439
REQUIRED_MAJOR=17

stop_cluster() {
  "$PGBIN/pg_ctl" -D "$1/data" -m immediate stop >/dev/null 2>&1 || true
  rm -rf "$1"
}

if [ "${1:-start}" = "stop" ]; then
  target="${2:-${SG_TEST_PG_SOCKET:-}}"
  if [ "$target" = "--all" ]; then
    # Other sessions on this machine may be using their own clusters.
    for dir in /private/tmp/sg-platform-pg.*; do
      [ -d "$dir/data" ] || continue
      stop_cluster "$dir"
    done
    echo "Every disposable platform test cluster removed." >&2
    exit 0
  fi
  case "$target" in
    /private/tmp/sg-platform-pg.*) ;;
    *) echo "Usage: $0 stop <socket dir from SG_TEST_PG_SOCKET> | stop --all" >&2; exit 2 ;;
  esac
  case "$target" in
    */*/*/*/*) echo "Refusing unexpected path: $target" >&2; exit 2 ;;
  esac
  if [ ! -d "$target/data" ]; then
    echo "No disposable cluster at $target" >&2
    exit 1
  fi
  stop_cluster "$target"
  echo "Disposable platform test cluster $target removed." >&2
  exit 0
fi

version=$("$PGBIN/postgres" --version | sed -E 's/[^0-9]*([0-9]+).*/\1/')
if [ "$version" -lt "$REQUIRED_MAJOR" ] && [ "${SG_TEST_ALLOW_OLD_PG:-}" != "1" ]; then
  echo "PostgreSQL $version at $PGBIN; production runs $REQUIRED_MAJOR. Set PGBIN to PostgreSQL $REQUIRED_MAJOR binaries, or SG_TEST_ALLOW_OLD_PG=1 to accept version $version for local tests (not for the production rehearsal)." >&2
  exit 1
fi

SOCKET=$(mktemp -d /private/tmp/sg-platform-pg.XXXXXX)
chmod 700 "$SOCKET"
"$PGBIN/initdb" -D "$SOCKET/data" -U "$(id -un)" --auth=trust >/dev/null
"$PGBIN/pg_ctl" -D "$SOCKET/data" -l "$SOCKET/server.log" \
  -o "-p $PORT -k $SOCKET -h ''" -w start >/dev/null
echo "Disposable PostgreSQL $version cluster ready at $SOCKET (stop it with scripts/platform-test-db.sh stop $SOCKET)." >&2
echo "export SG_TEST_PG_SOCKET=$SOCKET"
