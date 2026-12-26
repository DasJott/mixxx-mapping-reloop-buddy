MAPPING := Reloop-Buddy.midi.xml
SCRIPT := Reloop-Buddy-scripts.js
ARCHIVE := reloop_mixxx_mapping.7z
CONTROLLER_DIR := $(HOME)/.mixxx/controllers

.SILENT:
.PHONY: help install pack clean
.DEFAULT_GOAL := help

help:
	echo "Targets:"
	echo "  install  Installs the Mapping to ~/.mixxx/controllers"
	echo "  pack     Packs the Mapping into $(ARCHIVE)"
	echo "  clean    Deletes $(ARCHIVE)"

install:
	mkdir -p "$(CONTROLLER_DIR)"
	cp "$(MAPPING)" "$(SCRIPT)" "$(CONTROLLER_DIR)/"

pack: clean
	7z a -bso0 -bsp0 "$(ARCHIVE)" "$(MAPPING)" "$(SCRIPT)"

clean:
	rm -f "$(ARCHIVE)"
