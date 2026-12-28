#!/bin/sh
# Copies the mapping into every Mixxx settings folder found for this user.
set -eu
cd "$(dirname "$0")"

found=0
install_to() {
	mkdir -p "$1/controllers"
	cp Reloop-Buddy.midi.xml Reloop-Buddy.scripts.js "$1/controllers/"
	echo "Installed to $1/controllers"
	found=1
}

# Native package, or Flatpak with access to the home folder
if [ -d "$HOME/.mixxx" ]; then
	install_to "$HOME/.mixxx"
fi

# Flatpak without access to the home folder
if [ -d "$HOME/.var/app/org.mixxx.Mixxx" ]; then
	install_to "$HOME/.var/app/org.mixxx.Mixxx/.mixxx"
fi

if [ "$found" -eq 0 ]; then
	echo "No Mixxx folder found. Start Mixxx once, then try again." >&2
	exit 1
fi
