MAPPING := Reloop-Buddy.midi.xml
SCRIPT := Reloop-Buddy-scripts.js
ARCHIVE := reloop_mixxx_mapping.7z

.SILENT:
.PHONY: help install pack clean
.DEFAULT_GOAL := help

help:
	echo "Targets:"
	echo "  install  Installs the Mapping into the Mixxx user folder"
	echo "  pack     Packs the Mapping into $(ARCHIVE)"
	echo "  clean    Deletes $(ARCHIVE)"

install:
	sh install.sh

pack: clean
	7z a -bso0 -bsp0 "$(ARCHIVE)" "$(MAPPING)" "$(SCRIPT)"

clean:
	rm -f "$(ARCHIVE)"
