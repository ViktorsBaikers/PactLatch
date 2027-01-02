#!/usr/bin/env bash
# The browser and its system packages. The packages are kept in $PACKAGES between runs and installed from there without the network.
set -euo pipefail
cd "$(dirname "$0")"
timeout --kill-after=10 180 npx playwright install chromium
ARCHIVES=/var/cache/apt/archives
if compgen -G "$PACKAGES/*.deb" > /dev/null; then
  # apt takes a package without the network only from its own folder.
  sudo cp "$PACKAGES"/*.deb "$ARCHIVES"/
  files=("$PACKAGES"/*.deb)
  # The runner lives for one job: no manual pages to index, no services to restart, no disk to outlive.
  sudo rm -f /var/lib/man-db/auto-update
  if sudo env NEEDRESTART_SUSPEND=1 apt-get install -y -qq -o Dpkg::Options::=--force-unsafe-io --no-install-recommends --no-download "${files[@]/#$PACKAGES/$ARCHIVES}" > /dev/null; then
    echo "system packages: from the cache"
    exit 0
  fi
  sudo rm -f "$ARCHIVES"/*.deb
fi
# The limit runs as root over the whole group, so a slow apt ends with its try and leaves no lock; the next try resumes the download.
for try in 1 2 3; do
  if sudo timeout --kill-after=10 200 env "PATH=$PATH" npx playwright install-deps chromium; then
    mkdir -p "$PACKAGES"
    rm -f "$PACKAGES"/*.deb
    cp "$ARCHIVES"/*.deb "$PACKAGES"/ 2> /dev/null || echo "apt kept no packages, so the next run downloads them again"
    echo "system packages: downloaded on try $try"
    exit 0
  fi
  echo "try $try did not finish"
  sudo dpkg --configure -a
done
exit 1
