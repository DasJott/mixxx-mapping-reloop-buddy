// ****************************************************************************
// * Mixxx mapping script file for the Reloop Buddy.
// * Authors: Crocodile Andy, DasJott
// * Based on the script for the Hercules DJControl Starlight by DJ Phatso
// * (version 1.0, March 2019)
// *
// * The controls behave like in Algoriddim djay as far as Mixxx allows it.
// * Tested with Mixxx 2.5. The version is set in ReloopBuddy.version below.
// *
// * Touch FX (MODE + pad 3) uses Mixxx' quick effects, not the effects of djay.
// * Not implemented: pad mode Slicer (MODE + pad 5), decks 3 and 4.
// * Not possible in Mixxx: pad modes Neural Mix and Looper (MODE + pad 7, 8).
// ****************************************************************************

const BLUE = 0x6B;
const GREEN = 0x7C;
const WHITE = 0x7F;
const PINK = 0x72;
const ORANGE = 0x74;
const RED = 0x70;


const MODE_NORMAL = 0x01;
const MODE_SAMPLER = 0x02;
const MODE_AUTOLOOP = 0x05;
const MODE_BOUNCELOOP = 0x06;
const MODE_TOUCHFX = 0x07;

// Mixxx looks up the function prefix as a property of the global object
// eslint-disable-next-line no-var
var ReloopBuddy = {};

const STATE_ACTIVE = 0x01;
const STATE_INACTIVE = 0x00;
ReloopBuddy.pitchMsbValue = [0x40, 0x40];
ReloopBuddy.loopState = [STATE_INACTIVE, STATE_INACTIVE];
ReloopBuddy.mode = [MODE_NORMAL, MODE_NORMAL];

ReloopBuddy.lastDeckLoaded = "";

// The pads have a second set of LEDs that is shown while SHIFT is held.
// Keep both the same, otherwise the pads go dark when SHIFT is pressed.
ReloopBuddy.padLED = function(status, note, color) {
    midi.sendShortMsg(status, note, color);
    midi.sendShortMsg(status, note + 8, color);
};

// Mixxx ignores setting a control to the value it already has. Buttons must go
// back to 0, otherwise they only work once.
ReloopBuddy.trigger = function(group, key) {
    engine.setValue(group, key, 1);
    engine.setValue(group, key, 0);
};

ReloopBuddy.version = "2026-12-28.3";
ReloopBuddy.init = function() {
    console.log(`Reloop Buddy mapping version ${ReloopBuddy.version}`);


    //All LEDs off
    let i;
    for (i = 0; i < 8; i++) {
        ReloopBuddy.padLED(0x94, 0x14 + i, 0x00);    //Pads left
        ReloopBuddy.padLED(0x95, 0x14 + i, 0x00);    //Pads right
    }

    midi.sendShortMsg(0x90, 0x1B, 0x00);    // Headphone-cue left
    midi.sendShortMsg(0x91, 0x1B, 0x00);    // Headphone-cue right

    ReloopBuddy.updateModeLEDs(0);
    ReloopBuddy.updateModeLEDs(1);

    //----CUE and SYNC LEDs: show the current state
    ["[Channel1]", "[Channel2]"].forEach(function(group) {
        ReloopBuddy.setLED(engine.getValue(group, "cue_indicator"), 0x01, group);
        ReloopBuddy.setLED(engine.getValue(group, "sync_enabled"), 0x02, group);
    });

    //----Effects are off until the FX switch is used
    [1, 2].forEach(function(deck) {
        engine.setValue(`[QuickEffectRack1_[Channel${deck}]_Effect1]`, "enabled", 1);
        engine.setValue(`[QuickEffectRack1_[Channel${deck}]]`, "enabled", 0);
    });

    //----Expand the playlists item on startup
    engine.setValue("[Library]", "MoveDown", 1);
    engine.setValue("[Library]", "MoveDown", 1);
    engine.setValue("[Library]", "GoToItem", 1);



};

ReloopBuddy.shutdown = function() {
    Object.keys(ReloopBuddy.modeNotes).forEach(function(note) {
        midi.sendShortMsg(0x94, Number(note), 0x00);
        midi.sendShortMsg(0x95, Number(note), 0x00);
    });
    //All LEDs off
    let i;
    for (i = 0; i < 8; i++) {
        ReloopBuddy.padLED(0x94, 0x14 + i, 0x00);    //Pads left
        ReloopBuddy.padLED(0x95, 0x14 + i, 0x00);    //Pads right
    }

    midi.sendShortMsg(0x90, 0x1B, 0x00);    // Headphone-cue left
    midi.sendShortMsg(0x91, 0x1B, 0x00);    // Headphone-cue right

    ["[Channel1]", "[Channel2]"].forEach(function(group) {
        ReloopBuddy.setLED(0, 0x01, group);    // CUE
        ReloopBuddy.setLED(0, 0x02, group);    // SYNC
    });
};

ReloopBuddy.padsOff = function(deck) {
    for (let i = 0; i < 8; i++) {
        ReloopBuddy.padLED(0x93 + deck, 0x14 + i, 0x00);
    }
};

engine.makeConnection("[Channel1]", "hotcue_1_enabled", function(value) { ReloopBuddy.hotcueLed1(value, 0x14); });
engine.makeConnection("[Channel1]", "hotcue_2_enabled", function(value) { ReloopBuddy.hotcueLed1(value, 0x15); });
engine.makeConnection("[Channel1]", "hotcue_3_enabled", function(value) { ReloopBuddy.hotcueLed1(value, 0x16); });
engine.makeConnection("[Channel1]", "hotcue_4_enabled", function(value) { ReloopBuddy.hotcueLed1(value, 0x17); });
engine.makeConnection("[Channel1]", "hotcue_5_enabled", function(value) { ReloopBuddy.hotcueLed1(value, 0x18); });
engine.makeConnection("[Channel1]", "hotcue_6_enabled", function(value) { ReloopBuddy.hotcueLed1(value, 0x19); });
engine.makeConnection("[Channel1]", "hotcue_7_enabled", function(value) { ReloopBuddy.hotcueLed1(value, 0x1A); });
engine.makeConnection("[Channel1]", "hotcue_8_enabled", function(value) { ReloopBuddy.hotcueLed1(value, 0x1B); });

engine.makeConnection("[Channel2]", "hotcue_1_enabled", function(value) { ReloopBuddy.hotcueLed2(value, 0x14); });
engine.makeConnection("[Channel2]", "hotcue_2_enabled", function(value) { ReloopBuddy.hotcueLed2(value, 0x15); });
engine.makeConnection("[Channel2]", "hotcue_3_enabled", function(value) { ReloopBuddy.hotcueLed2(value, 0x16); });
engine.makeConnection("[Channel2]", "hotcue_4_enabled", function(value) { ReloopBuddy.hotcueLed2(value, 0x17); });
engine.makeConnection("[Channel2]", "hotcue_5_enabled", function(value) { ReloopBuddy.hotcueLed2(value, 0x18); });
engine.makeConnection("[Channel2]", "hotcue_6_enabled", function(value) { ReloopBuddy.hotcueLed2(value, 0x19); });
engine.makeConnection("[Channel2]", "hotcue_7_enabled", function(value) { ReloopBuddy.hotcueLed2(value, 0x1A); });
engine.makeConnection("[Channel2]", "hotcue_8_enabled", function(value) { ReloopBuddy.hotcueLed2(value, 0x1B); });


engine.makeConnection("[Channel1]", "play_latched", function(value) { ReloopBuddy.setLED(value, 0x00, "[Channel1]"); });
engine.makeConnection("[Channel2]", "play_latched", function(value) { ReloopBuddy.setLED(value, 0x00, "[Channel2]"); });

engine.makeConnection("[Channel1]", "pfl", function(value) { ReloopBuddy.setLED(value, 0x1B, "[Channel1]"); });
engine.makeConnection("[Channel2]", "pfl", function(value) { ReloopBuddy.setLED(value, 0x1B, "[Channel2]"); });

engine.makeConnection("[Channel1]", "cue_indicator", function(value) { ReloopBuddy.setLED(value, 0x01, "[Channel1]"); });
engine.makeConnection("[Channel2]", "cue_indicator", function(value) { ReloopBuddy.setLED(value, 0x01, "[Channel2]"); });

engine.makeConnection("[Channel1]", "sync_enabled", function(value) { ReloopBuddy.setLED(value, 0x02, "[Channel1]"); });
engine.makeConnection("[Channel2]", "sync_enabled", function(value) { ReloopBuddy.setLED(value, 0x02, "[Channel2]"); });

// Headphone volume: the full knob range goes from silent to 100 % (unity gain)
ReloopBuddy.headGain = function(_midichan, _control, value) {
    engine.setValue("[Master]", "headGain", value/127);
};

ReloopBuddy.starsDeck = function(_midichan, _control, value, _status, group) {

    if (value === 1) {
        ReloopBuddy.trigger(group, "stars_up");
    } else if (value===127) {
        ReloopBuddy.trigger(group, "stars_down");
    }
};

ReloopBuddy.setLED = function(value, offset, group) {
    const deck = script.deckFromGroup(group);

    const ledValue = value ? 0x7F : 0x00;

    //send the commands
    if (deck === 1) {
        midi.sendShortMsg(0x90, offset, ledValue);
    } else if (deck === 2) {
        midi.sendShortMsg(0x91, offset, ledValue);
    }
};

ReloopBuddy.loadTrack = function(_midichan, _control, _value, _status, group) {
    const deck = script.deckFromGroup(group);
    ReloopBuddy.padsOff(deck);
    ReloopBuddy.mode[deck-1]= MODE_NORMAL;
    ReloopBuddy.updateModeLEDs(deck - 1);

    engine.setValue(group, "LoadSelectedTrack", 1);
    ReloopBuddy.lastDeckLoaded = group;

    // Enable PFL for the deck
    midi.sendShortMsg(0x90 + deck-1, 0x1B, 0x7F);    // Headphone-cue left

    engine.setParameter(`[Channel${deck.toString()}]`, "pfl", 1);

};

ReloopBuddy.moveVertical = function(_midichan, control, value) {
    let iStepSize = 1;
    if (control === 0x78) { // Shift+Twist
        iStepSize = 15;
    }
    if (value === 1) { // Clockwise

    } else {
        iStepSize = iStepSize * (-1);
    }
    engine.setValue("[Library]", "MoveVertical", iStepSize);
};

ReloopBuddy.toggleMode = function(_midichan, _control, value, status, group) {
    const index = script.deckFromGroup(group) - 1;
    if (!ReloopBuddy.isPress(status, value)) {
        // Released without having selected a mode: a pad can still be pressed
        if (ReloopBuddy.modeSelect[index]) {
            ReloopBuddy.modeTimer[index] = engine.beginTimer(5000, function() {
                ReloopBuddy.modeTimer[index] = 0;
                ReloopBuddy.endModeSelect(group);
            }, true);
        }
    } else if (ReloopBuddy.modeSelect[index]) {
        ReloopBuddy.endModeSelect(group);
    } else {
        ReloopBuddy.modeSelect[index] = true;
        ReloopBuddy.showModes(group);
    }
};

ReloopBuddy.endModeSelect = function(group) {
    const index = script.deckFromGroup(group) - 1;
    if (ReloopBuddy.modeTimer[index]) {
        engine.stopTimer(ReloopBuddy.modeTimer[index]);
        ReloopBuddy.modeTimer[index] = 0;
    }
    ReloopBuddy.modeSelect[index] = false;
    ReloopBuddy.updateModeLEDs(index);
    ReloopBuddy.updateDecksAfterModeChange(group);
};

ReloopBuddy.updateDecksAfterModeChange = function(group) {
    //----Update decks
    const deck = script.deckFromGroup(group);
    const mode = ReloopBuddy.mode[deck-1];
    if (mode === MODE_AUTOLOOP || mode === MODE_BOUNCELOOP) {
        ReloopBuddy.updateLoopPads(group);
        return;
    }
    if (mode === MODE_TOUCHFX) {
        ReloopBuddy.updateTouchPads(deck - 1);
        return;
    }
    const midiID = 0x94 + parseInt(deck-1);
    let color = GREEN;
    if (mode === MODE_NORMAL) {
        color = WHITE;
    } else if (mode === MODE_SAMPLER) {
        color = RED;
    }


    for (let i = 0; i < 8; i++) {
        if (ReloopBuddy.mode[deck-1]===MODE_NORMAL) {
            const x = engine.getValue(group, `hotcue_${(i+1).toString()}_enabled`);
            if (x) {
                ReloopBuddy.padLED(midiID, 0x14 + i, color);
            } else {
                ReloopBuddy.padLED(midiID, 0x14 + i, 0x00);
            }
        } else if (ReloopBuddy.mode[deck-1]===MODE_SAMPLER) {
            const loaded = engine.getValue(`[Sampler${(i+1).toString()}]`, "track_loaded");
            if (loaded === 1) {
                const tmpCol = engine.getValue(`[Sampler${(i+1).toString()}]`, "track_color");
                if (tmpCol===-1) {
                    ReloopBuddy.padLED(midiID, 0x14 + i, color);
                } else {
                    ReloopBuddy.padLED(midiID, 0x14 + i, GREEN);
                }

            } else {
                ReloopBuddy.padLED(midiID, 0x14 + i, 0x00);
            }
        }
    }
};

//Control the hot cue leds for deck 1
ReloopBuddy.hotcueLed1 = function(value, offset) {
    // The pads show something else in the other modes
    if (ReloopBuddy.mode[0] !== MODE_NORMAL || ReloopBuddy.modeSelect[0]) {
        return;
    }
    const ledValue = value ? WHITE : 0x00;

    //send the commands
    ReloopBuddy.padLED(0x94, offset, ledValue);
};

//Control the hot cue leds for deck 2
ReloopBuddy.hotcueLed2 = function(value, offset) {
    // The pads show something else in the other modes
    if (ReloopBuddy.mode[1] !== MODE_NORMAL || ReloopBuddy.modeSelect[1]) {
        return;
    }
    const ledValue = value ? WHITE : 0x00;

    //send the commands
    ReloopBuddy.padLED(0x95, offset, ledValue);
};

// "[QuickEffectRack1_[Channel2]]" -> 1
ReloopBuddy.filterIndex = function(group) {
    return script.deckFromGroup(group.slice(18, -1)) - 1;
};

// FX switch (ON/HOLD): effect of the deck on/off. While it is off, the FILTER
// and FX PARAM knobs are not audible.
ReloopBuddy.fxSwitch = function(_midichan, _control, value, status, group) {
    const enabled = ReloopBuddy.isPress(status, value) ? 1 : 0;
    const saved = ReloopBuddy.touchSaved[ReloopBuddy.filterIndex(group)];
    if (saved) {
        saved.enabled = enabled; // applied when the Touch FX pad is released
    } else {
        engine.setValue(group, "enabled", enabled);
    }
};

ReloopBuddy.moveToLibraryPane = function(_midichan, _control, value) {
    if (value === 127) {
        //----Left pane
        engine.setValue("[Library]", "MoveFocusBackward", 1);
    }
};

ReloopBuddy.isPress = function(status, value) {
    return (status & 0xF0) === 0x90 && value > 0;
};

// CUE like in djay:
// - playing: stop and return to the cue point
// - paused somewhere else: set the cue point here
// - paused at the cue point: play while held, return on release
// - PLAY while CUE is held: keep playing after CUE is released (see playpause)
// cue_cdj does this regardless of the cue mode chosen in Mixxx' preferences.
ReloopBuddy.cueButton = function(_midichan, _control, value, status, group) {
    engine.setValue(group, "cue_cdj", ReloopBuddy.isPress(status, value) ? 1 : 0);
};

// SYNC like in djay: match tempo and beats with the other deck, press again to
// switch it off. Mixxx only aligns the beats while quantize is on, so quantize
// is switched on together with sync and restored afterwards.
ReloopBuddy.quantizeBeforeSync = [null, null];
ReloopBuddy.syncButton = function(_midichan, _control, value, status, group) {
    if (!ReloopBuddy.isPress(status, value)) {
        return;
    }
    const index = script.deckFromGroup(group) - 1;
    if (engine.getValue(group, "sync_enabled")) {
        engine.setValue(group, "sync_enabled", 0);
        if (ReloopBuddy.quantizeBeforeSync[index] !== null) {
            engine.setValue(group, "quantize", ReloopBuddy.quantizeBeforeSync[index]);
            ReloopBuddy.quantizeBeforeSync[index] = null;
        }
    } else {
        if (ReloopBuddy.quantizeBeforeSync[index] === null) {
            ReloopBuddy.quantizeBeforeSync[index] = engine.getValue(group, "quantize");
        }
        engine.setValue(group, "quantize", 1);
        // The tempo no longer matches the fader position after syncing: do not
        // jump when the fader is touched, wait until it reaches the tempo.
        engine.softTakeover(group, "rate", true);
        engine.setValue(group, "sync_enabled", 1);
    }
};

ReloopBuddy.playpause = function(_midichan, _control, value, status, group) {
    if (!ReloopBuddy.isPress(status, value)) {
        return;
    }
    if (!engine.getValue(group, "play")) {
        engine.setValue(group, "play", 1);
    } else if (engine.getValue(group, "play_latched")) {
        engine.setValue(group, "stop", 1);
    } else {
        // CUE is held down (preview): Mixxx takes play=0 as
        // the request to keep playing after that button is released.
        engine.setValue(group, "play", 0);
    }
};

// SHIFT + jog wheel: move through the track
ReloopBuddy.seekSecondsPerTick = 0.1;
ReloopBuddy.jogSeek = function(_midichan, _control, value, _status, group) {
    const duration = engine.getValue(group, "duration");
    if (!(duration > 0)) {
        return;
    }
    const ticks = value < 64 ? value : value - 128;
    const position = engine.getValue(group, "playposition") + ticks * ReloopBuddy.seekSecondsPerTick / duration;
    engine.setValue(group, "playposition", Math.max(0, Math.min(1, position)));
};

// FX SELECT: previous/next filter (quick effect preset) on both decks. The list
// is the one from Mixxx' preferences (Effects, quick effect presets).
ReloopBuddy.fxSelect = function(group, status, value, change) {
    if (!ReloopBuddy.isPress(status, value)) {
        return;
    }
    const count = engine.getValue(group, "num_chain_presets");
    if (!(count > 0)) {
        return;
    }
    const own = ReloopBuddy.touchSaved[ReloopBuddy.filterIndex(group)];
    const current = own ? own.preset : engine.getValue(group, "loaded_chain_preset");
    const number = (current + change + count) % count;
    [1, 2].forEach(function(deck) {
        const saved = ReloopBuddy.touchSaved[deck - 1];
        if (saved) {
            saved.preset = number; // applied when the Touch FX pad is released
        } else {
            engine.setValue(`[QuickEffectRack1_[Channel${deck}]]`, "loaded_chain_preset", number);
        }
    });
};
ReloopBuddy.fxSelectPrev = function(_midichan, _control, value, status, group) {
    ReloopBuddy.fxSelect(group, status, value, -1);
};
ReloopBuddy.fxSelectNext = function(_midichan, _control, value, status, group) {
    ReloopBuddy.fxSelect(group, status, value, 1);
};

// FX PARAM knob: strength of the effect on both decks. The FILTER knobs do the
// same for a single deck.
ReloopBuddy.fxParam = function(_midichan, _control, value) {
    // 64 is the exact center, where the filter is off
    const strength = value <= 64 ? value / 128 : 0.5 + (value - 64) / 126;
    [1, 2].forEach(function(deck) {
        engine.setValue(`[QuickEffectRack1_[Channel${deck}]]`, "super1", strength);
    });
};

// Touch FX: pad 1-8 plays quick effect preset 1-8 of the deck while it is held.
// The order is the one from Mixxx' preferences, preset 0 is always "---" (none).
// Afterwards the previous effect, its strength and the FX switch are restored.
ReloopBuddy.touchStrength = 0.7;
ReloopBuddy.touchSaved = [null, null];
ReloopBuddy.touchPad = [0, 0];

// Mixxx ignores jumps of this knob (soft takeover) unless they pass the current
// value. Going to both ends first makes sure that the new value is always used.
ReloopBuddy.forceStrength = function(filter, strength) {
    [0, 1, 0, 1, strength].forEach(function(value) {
        engine.setValue(filter, "super1", value);
    });
};

ReloopBuddy.touchStart = function(index, pad) {
    const filter = `[QuickEffectRack1_[Channel${index + 1}]]`;
    if (pad >= engine.getValue(filter, "num_chain_presets")) {
        return;
    }
    if (!ReloopBuddy.touchSaved[index]) {
        ReloopBuddy.touchSaved[index] = {
            // -1: the effect is not in the list and cannot be restored
            preset: Math.max(0, engine.getValue(filter, "loaded_chain_preset")),
            strength: engine.getValue(filter, "super1"),
            enabled: engine.getValue(filter, "enabled")
        };
    }
    ReloopBuddy.touchPad[index] = pad;
    engine.setValue(filter, "loaded_chain_preset", pad);
    ReloopBuddy.forceStrength(filter, ReloopBuddy.touchStrength);
    engine.setValue(filter, "enabled", 1);
    ReloopBuddy.updateTouchPads(index);
};

ReloopBuddy.touchEnd = function(index, pad) {
    const saved = ReloopBuddy.touchSaved[index];
    // Another pad may have taken over in the meantime
    if (!saved || ReloopBuddy.touchPad[index] !== pad) {
        return;
    }
    const filter = `[QuickEffectRack1_[Channel${index + 1}]]`;
    ReloopBuddy.touchSaved[index] = null;
    ReloopBuddy.touchPad[index] = 0;
    engine.setValue(filter, "enabled", saved.enabled);
    engine.setValue(filter, "loaded_chain_preset", saved.preset);
    ReloopBuddy.forceStrength(filter, saved.strength);
    ReloopBuddy.updateTouchPads(index);
};

// Pads with an effect are pink, the active one is green
ReloopBuddy.updateTouchPads = function(index) {
    if (ReloopBuddy.modeSelect[index] || ReloopBuddy.mode[index] !== MODE_TOUCHFX) {
        return;
    }
    const count = engine.getValue(`[QuickEffectRack1_[Channel${index + 1}]]`, "num_chain_presets");
    for (let pad = 1; pad <= 8; pad++) {
        const color = pad === ReloopBuddy.touchPad[index] ? GREEN : (pad < count ? PINK : 0x00);
        ReloopBuddy.padLED(0x94 + index, 0x13 + pad, color);
    }
};

// Pad modes like in djay: hold MODE and press a pad, or press MODE and then a pad.
// Pressing MODE again or waiting 5 seconds after its release cancels it.
// Not implemented: 5 Slicer. Not possible in Mixxx: 7 Neural Mix, 8 Looper
ReloopBuddy.padModes = {1: MODE_NORMAL, 2: MODE_AUTOLOOP, 3: MODE_TOUCHFX, 4: MODE_SAMPLER, 6: MODE_BOUNCELOOP};
ReloopBuddy.loopSizes = [0.0625, 0.125, 0.25, 0.5, 1, 2, 4, 8];
ReloopBuddy.loopSizesShift = [0.25, 0.5, 1, 2, 4, 8, 16, 32];
// While MODE is held the pads send (and light up with) other notes: note -> pad.
// Pads 2-8 were read from a MIDI log, pad 1 is taken from the related Reloop Ready.
ReloopBuddy.modeNotes = {0x00: 1, 0x11: 2, 0x02: 3, 0x0B: 4, 0x0F: 5, 0x09: 6, 0x08: 7, 0x12: 8};
ReloopBuddy.modePad = function(_midichan, control, value, status, group) {
    if (!ReloopBuddy.isPress(status, value)) {
        return;
    }
    const pad = ReloopBuddy.modeNotes[control];
    if (ReloopBuddy.padModes[pad]) {
        ReloopBuddy.mode[script.deckFromGroup(group) - 1] = ReloopBuddy.padModes[pad];
        ReloopBuddy.endModeSelect(group);
    }
};
ReloopBuddy.modeSelect = [false, false];
ReloopBuddy.modeTimer = [0, 0];
ReloopBuddy.padRelease = [{}, {}]; // what to do when a held pad is released

// Returns true if the event is completely handled here
ReloopBuddy.padEvent = function(group, pad, shifted, pressed) {
    const index = script.deckFromGroup(group) - 1;
    if (!pressed) {
        // SHIFT or the mode may have changed since the pad was pressed
        const release = ReloopBuddy.padRelease[index][pad];
        delete ReloopBuddy.padRelease[index][pad];
        if (release) {
            release();
            return true;
        }
        return false;
    }
    if (ReloopBuddy.modeSelect[index]) {
        if (ReloopBuddy.padModes[pad]) {
            ReloopBuddy.mode[index] = ReloopBuddy.padModes[pad];
            ReloopBuddy.endModeSelect(group);
        }
        ReloopBuddy.padRelease[index][pad] = function() {};
        return true;
    }
    const size = (shifted ? ReloopBuddy.loopSizesShift : ReloopBuddy.loopSizes)[pad - 1];
    if (ReloopBuddy.mode[index] === MODE_AUTOLOOP) {
        ReloopBuddy.trigger(group, `beatloop_${size}_toggle`);
        ReloopBuddy.padRelease[index][pad] = function() {};
        return true;
    }
    if (ReloopBuddy.mode[index] === MODE_BOUNCELOOP) {
        const key = `beatlooproll_${size}_activate`;
        engine.setValue(group, key, 1);
        ReloopBuddy.padRelease[index][pad] = function() {
            engine.setValue(group, key, 0);
        };
        return true;
    }
    if (ReloopBuddy.mode[index] === MODE_TOUCHFX) {
        ReloopBuddy.touchStart(index, pad);
        ReloopBuddy.padRelease[index][pad] = function() {
            ReloopBuddy.touchEnd(index, pad);
        };
        return true;
    }
    if (ReloopBuddy.mode[index] === MODE_SAMPLER && shifted) {
        ReloopBuddy.trigger(`[Sampler${pad}]`, "stop");
        ReloopBuddy.padRelease[index][pad] = function() {};
        return true;
    }
    return false;
};

// Selectable modes are white, the active one is green
ReloopBuddy.modeColor = function(index, pad) {
    const mode = ReloopBuddy.padModes[pad];
    return !mode ? 0x00 : (mode === ReloopBuddy.mode[index] ? GREEN : WHITE);
};

// The LEDs that the Buddy shows by itself while MODE is held
ReloopBuddy.updateModeLEDs = function(index) {
    Object.keys(ReloopBuddy.modeNotes).forEach(function(note) {
        midi.sendShortMsg(0x94 + index, Number(note), ReloopBuddy.modeColor(index, ReloopBuddy.modeNotes[note]));
    });
};

// After pressing MODE: show the selectable modes on the normal pads, too
ReloopBuddy.showModes = function(group) {
    const index = script.deckFromGroup(group) - 1;
    for (let pad = 1; pad <= 8; pad++) {
        ReloopBuddy.padLED(0x94 + index, 0x13 + pad, ReloopBuddy.modeColor(index, pad));
    }
    ReloopBuddy.updateModeLEDs(index);
};

// Loop pads light up while a loop of their size is active
ReloopBuddy.updateLoopPads = function(group) {
    const index = script.deckFromGroup(group) - 1;
    const mode = ReloopBuddy.mode[index];
    if (ReloopBuddy.modeSelect[index] || (mode !== MODE_AUTOLOOP && mode !== MODE_BOUNCELOOP)) {
        return;
    }
    const show = function(size, note) {
        const active = engine.getValue(group, `beatloop_${size}_enabled`);
        midi.sendShortMsg(0x94 + index, note, active ? GREEN : (mode === MODE_AUTOLOOP ? BLUE : ORANGE));
    };
    for (let i = 0; i < 8; i++) {
        show(ReloopBuddy.loopSizes[i], 0x14 + i);
        show(ReloopBuddy.loopSizesShift[i], 0x1C + i);
    }
};
["[Channel1]", "[Channel2]"].forEach(function(group) {
    ReloopBuddy.loopSizes.concat([16, 32]).forEach(function(size) {
        engine.makeConnection(group, `beatloop_${size}_enabled`, function() {
            ReloopBuddy.updateLoopPads(group);
        });
    });
});

/* Empty pad: set the hot cue. Otherwise jump there and keep playing, a short press is enough */
ReloopBuddy.hotcue1 = function(midichan, _control, value, _status, group) {
    this.handleHotcue(midichan, value, group, 1);
};

ReloopBuddy.hotcue2 = function(midichan, _control, value, _status, group) {
    this.handleHotcue(midichan, value, group, 2);
};

ReloopBuddy.hotcue3 = function(midichan, _control, value, _status, group) {
    this.handleHotcue(midichan, value, group, 3);
};

ReloopBuddy.hotcue4 = function(midichan, _control, value, _status, group) {
    this.handleHotcue(midichan, value, group, 4);
};

ReloopBuddy.hotcue5 = function(midichan, _control, value, _status, group) {
    this.handleHotcue(midichan, value, group, 5);
};

ReloopBuddy.hotcue6 = function(midichan, _control, value, _status, group) {
    this.handleHotcue(midichan, value, group, 6);
};

ReloopBuddy.hotcue7 = function(midichan, _control, value, _status, group) {
    this.handleHotcue(midichan, value, group, 7);
};

ReloopBuddy.hotcue8 = function(midichan, _control, value, _status, group) {
    this.handleHotcue(midichan, value, group, 8);
};

/* SHIFT + pad: clear the hot cue */
ReloopBuddy.hotcueClear1 = function(_midichan, _control, value, _status, group) {
    this.handleHotcueClear(value, group, 1);
};

ReloopBuddy.hotcueClear2 = function(_midichan, _control, value, _status, group) {
    this.handleHotcueClear(value, group, 2);
};

ReloopBuddy.hotcueClear3 = function(_midichan, _control, value, _status, group) {
    this.handleHotcueClear(value, group, 3);
};

ReloopBuddy.hotcueClear4 = function(_midichan, _control, value, _status, group) {
    this.handleHotcueClear(value, group, 4);
};

ReloopBuddy.hotcueClear5 = function(_midichan, _control, value, _status, group) {
    this.handleHotcueClear(value, group, 5);
};

ReloopBuddy.hotcueClear6 = function(_midichan, _control, value, _status, group) {
    this.handleHotcueClear(value, group, 6);
};

ReloopBuddy.hotcueClear7 = function(_midichan, _control, value, _status, group) {
    this.handleHotcueClear(value, group, 7);
};

ReloopBuddy.hotcueClear8 = function(_midichan, _control, value, _status, group) {
    this.handleHotcueClear(value, group, 8);
};

ReloopBuddy.handleHotcueClear = function(value, group, hotcue) {
    if (ReloopBuddy.padEvent(group, hotcue, true, value === 127)) {
        return;
    }
    if (value === 127) {
        ReloopBuddy.trigger(group, `hotcue_${hotcue}_clear`);
    }
};


ReloopBuddy.handleHotcue = function(midichan, value, group, hotcue) {
    if (ReloopBuddy.padEvent(group, hotcue, false, value === 127)) {
        return;
    }
    let tmpOrientation;
    let tmpVolume;

    const deck = script.deckFromGroup(group);
    const tmpMode = ReloopBuddy.mode[deck-1];

    if (midichan === 4) {
        // Left
        tmpOrientation = 0;
        tmpVolume = engine.getParameter("[Channel1]", "volume");
    } else if (midichan === 5) {
        // Right
        tmpOrientation = 2;
        tmpVolume = engine.getParameter("[Channel2]", "volume");
    }


    if (tmpMode === MODE_NORMAL) {
        if (value === 127) {
            const exists = engine.getValue(group, `hotcue_${hotcue}_enabled`);
            ReloopBuddy.trigger(group, `hotcue_${hotcue}${exists ? "_gotoandplay" : "_set"}`);
        }
    } else if (tmpMode === MODE_SAMPLER) {
        // Both Decks can play samples. When played the sampler's volume is
        // set according to the deck's volume and the sampler's orientation is adjusted
        // to the left or to the right.
        if (value === 127) {
            engine.setParameter(`[Sampler${hotcue}]`, "orientation", tmpOrientation);
            engine.setParameter(`[Sampler${hotcue}]`, "volume", tmpVolume);
            ReloopBuddy.trigger(`[Sampler${hotcue}]`, "start_play");
        }
    }

};





// Pitch slider rate change, MSB (Most significant bits in 14bit mode, or directly the value in 7bit)
ReloopBuddy.deckRateMsb = function(_midichan, _control, value, _status, group) {

    const deck = script.deckFromGroup(group);
    //Calculating this always, or else the first time will not work
    //(which is precisely when the controller reports the initial positions)
    ReloopBuddy.pitchMsbValue[deck - 1] = value;
};

// Pitch slider rate change, LSB (Least significant bits in 14bit mode, not called in 7bit)
ReloopBuddy.deckRateLsb = function(_midichan, _control, value, _status, group) {
    const deck = script.deckFromGroup(group);
    const msbval = ReloopBuddy.pitchMsbValue[deck - 1];
    const xvalue = (msbval << 7) | value;
    const xrate = (512-xvalue) / 512;
    engine.setValue(group, "rate", xrate);
};

ReloopBuddy.toggleLoop = function(_midichan, _control, value, _status, group) {
    const deck = script.deckFromGroup(group);

    const loopActive = engine.getValue(group, "loop_enabled");

    //---Maybe 'someone' changed 'something' via the GUI
    ReloopBuddy.loopState[deck -1]= loopActive;

    if (value === 127) {
        if (ReloopBuddy.loopState[deck -1]===STATE_INACTIVE) {
            ReloopBuddy.loopState[deck -1] = STATE_ACTIVE;
            ReloopBuddy.trigger(group, "beatloop_activate");
        } else if (ReloopBuddy.loopState[deck -1]===STATE_ACTIVE) {
            ReloopBuddy.loopState[deck -1] = STATE_INACTIVE;
            ReloopBuddy.trigger(group, "loop_exit");
        }
    }
};

ReloopBuddy.setLoopsize = function(_midichan, _control, value, _status, group) {

    if (value === 127) { //CounterClockWise
        ReloopBuddy.trigger(group, "loop_halve");
    } else {
        ReloopBuddy.trigger(group, "loop_double");
    }
};

ReloopBuddy.wheelTouchA = function(_midichan, _control, value, _status, group) {
    const deck = script.deckFromGroup(group);
    if (value > 0) {
        const alpha = 1.0/8;
        const beta = alpha/32;
        engine.scratchEnable(deck, 360, 33+1/3, alpha, beta);
    } else {
        engine.scratchDisable(deck);
    }
};

ReloopBuddy.scratchWheelA = function(_midichan, _control, value, _status, group) {
    const deck = script.deckFromGroup(group);

    let newValue;
    if (value < 64) {
        newValue = value;
    } else {
        newValue = value - 128;
    }

    if (engine.isScratching(deck)) {
        engine.scratchTick(deck, newValue); // Scratch!
    } else {
        engine.setValue(group, "jog", newValue); // Pitch bend
    }
};


ReloopBuddy.wheelTouchB = function(_midichan, _control, value, _status, group) {
    const deck = script.deckFromGroup(group);
    if (value > 0) {
        const alpha = 1.0/8;
        const beta = alpha/32;
        engine.scratchEnable(deck, 360, 33+1/3, alpha, beta);
    } else {
        engine.scratchDisable(deck);
    }
};

ReloopBuddy.scratchWheelB = function(_midichan, _control, value, _status, group) {
    const deck = script.deckFromGroup(group);

    let newValue;
    if (value < 64) {
        newValue = value;
    } else {
        newValue = value - 128;
    }

    if (engine.isScratching(deck)) {
        engine.scratchTick(deck, newValue); // Scratch!
    } else {
        engine.setValue(group, "jog", newValue); // Pitch bend
    }
};

ReloopBuddy.addAutoDJ = function(_midichan, _control, value) {
    if (value > 64) {
        engine.setValue("[Library]", "AutoDjAddBottom", 1);
    }
};
