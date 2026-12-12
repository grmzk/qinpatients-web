#!/bin/sh
# Prints the app version as "<last tag>.<commits since that tag>", e.g. "0.1.5".
# Usage: APP_VERSION=$(./app-version.sh) docker compose up --build
tag=$(git describe --tags --abbrev=0 2>/dev/null) || exit 0
echo "${tag#v}.$(git rev-list --count "$tag"..HEAD)"
