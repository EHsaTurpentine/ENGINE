#!/bin/bash
cd "$(dirname "$0")"
if command -v python3 >/dev/null 2>&1; then exec python3 server.py; fi
echo "Python 3 was not found. On a Mac, running 'xcode-select --install' once will add it."
read -n 1 -s -r -p "Press any key to close."
