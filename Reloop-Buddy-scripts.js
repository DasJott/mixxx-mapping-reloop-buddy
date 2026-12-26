// ****************************************************************************
// * Mixxx mapping script file for the Reloop Buddy.
// * Author: Crocodile Andy
// * Based on the script for the Hercules DJControl Starlight by DJ Phatso
// * (version 1.0, March 2019)
// *
// * The controls behave like in Algoriddim djay as far as Mixxx allows it.
// * Tested with Mixxx 2.5. The version is set in MyController.version below.
// *
// * Touch FX (MODE + pad 3) uses Mixxx' quick effects, not the effects of djay.
// * Not implemented: pad mode Slicer (MODE + pad 5), decks 3 and 4.
// * Not possible in Mixxx: pad modes Neural Mix and Looper (MODE + pad 7, 8).
// ****************************************************************************

const BLUE = 0x6B;
const GREEN = 0x7C;
const WHITE = 0x7F;
const PINK = 0x72;
const VIOLET = 0x73;
const ORANGE = 0x74;
const LIGHTGREEN = 0x78;
const RED = 0x70;


const MODE_NORMAL = 0x01;
const MODE_SAMPLER = 0x02;
const MODE_SETCOLOR = 0x04;
const MODE_AUTOLOOP = 0x05;
const MODE_BOUNCELOOP = 0x06;
const MODE_TOUCHFX = 0x07;

function ReloopBuddy() {}
var MyController = {};
var lMSB = 0;
var lLSB = 0;
var mode;

var STATE_ACTIVE = 0x01;
var STATE_INACTIVE = 0x00;
MyController.previewPlaying = false;
MyController.pitchMsbValue = [0x40, 0x40];
MyController.loopState = [STATE_INACTIVE, STATE_INACTIVE];
MyController.mode = [MODE_NORMAL, MODE_NORMAL];

var previousMode;

MyController.lastDeckLoaded = "";

// The pads have a second set of LEDs that is shown while SHIFT is held.
// Keep both the same, otherwise the pads go dark when SHIFT is pressed.
MyController.padLED = function(status, note, color) {
    midi.sendShortMsg(status, note, color);
    midi.sendShortMsg(status, note + 8, color);
};

// Mixxx ignores setting a control to the value it already has. Buttons must go
// back to 0, otherwise they only work once.
MyController.trigger = function(group, key) {
    engine.setValue(group, key, 1);
    engine.setValue(group, key, 0);
};

MyController.version = "2026-12-26.12";
MyController.init = function() {
    console.log("Reloop Buddy mapping version " + MyController.version);


    //All LEDs off
    var i;
    for (i = 0; i < 8; i++) {
        MyController.padLED(0x94, 0x14 + i, 0x00);    //Pads left
        MyController.padLED(0x95, 0x14 + i, 0x00);    //Pads right
        //MyController.padLED(0x95, 0x14 + i, 0x70);
    }

    midi.sendShortMsg(0x90, 0x1B, 0x00);    // Headphone-cue left
    midi.sendShortMsg(0x91, 0x1B, 0x00);    // Headphone-cue right

    MyController.updateModeLEDs(0);
    MyController.updateModeLEDs(1);

    //----CUE and SYNC LEDs: show the current state
    ["[Channel1]", "[Channel2]"].forEach(function(group) {
        MyController.setLED(engine.getValue(group, "cue_indicator"), 0x01, group);
        MyController.setLED(engine.getValue(group, "sync_enabled"), 0x02, group);
    });

    //----Effects are off until the FX switch is used
    [1, 2].forEach(function(deck) {
        engine.setValue("[QuickEffectRack1_[Channel" + deck + "]_Effect1]", "enabled", 1);
        engine.setValue("[QuickEffectRack1_[Channel" + deck + "]]", "enabled", 0);
    });

    //----Library focussed on the right-side pane
    //engine.setValue("[Library]", "MoveFocusForward", 1);
    //engine.setValue("[Library]", "MoveFocusBackward", 1);

    //----Zum Start das Item mit Playlists aufklappen
    engine.setValue("[Library]", "MoveDown", 1);
    engine.setValue("[Library]", "MoveDown", 1);
    engine.setValue("[Library]", "GoToItem", 1);



};

MyController.shutdown = function() {
    Object.keys(MyController.modeNotes).forEach(function(note) {
        midi.sendShortMsg(0x94, Number(note), 0x00);
        midi.sendShortMsg(0x95, Number(note), 0x00);
    });
    //All LEDs off
    var i;
    for (i = 0; i < 8; i++) {
        MyController.padLED(0x94, 0x14 + i, 0x00);    //Pads left
        MyController.padLED(0x95, 0x14 + i, 0x00);    //Pads right
    }

    midi.sendShortMsg(0x90, 0x1B, 0x00);    // Headphone-cue left
    midi.sendShortMsg(0x91, 0x1B, 0x00);    // Headphone-cue right

    ["[Channel1]", "[Channel2]"].forEach(function(group) {
        MyController.setLED(0, 0x01, group);    // CUE
        MyController.setLED(0, 0x02, group);    // SYNC
    });
};

MyController.padsOff_Deck = function(deck){
    if(deck == 1){
        for (var i = 0; i < 8; i++) {
            MyController.padLED(0x94, 0x14 + i, 0x00);    //Pads left
        }
    }else if(deck == 2){
        for (var i = 0; i < 8; i++) {
            MyController.padLED(0x95, 0x14 + i, 0x00);    //Pads left
        }
    }
};

MyController.padsOff_Deck1 = function(){
    for (var i = 0; i < 8; i++) {
        MyController.padLED(0x94, 0x14 + i, 0x00);    //Pads left
        //MyController.padLED(0x95, 0x14 + i, 0x00);    //Pads right
        //MyController.padLED(0x95, 0x14 + i, 0x70);
    }
};

MyController.padsOff_Deck2 = function(){
    for (var i = 0; i < 8; i++) {
        //MyController.padLED(0x94, 0x14 + i, 0x00);    //Pads left
        MyController.padLED(0x95, 0x14 + i, 0x00);    //Pads right
        //MyController.padLED(0x95, 0x14 + i, 0x70);
    }
};

//var i;
//for (i = 0; i < 8; i++) {
//    engine.makeConnection("[Channel1]","hotcue_"+ (i+1).toString() +"_enabled", function(value, offset) { MyController.hcue_deck1(value, 0x14 + i); });
//}

engine.makeConnection("[Channel1]","hotcue_1_enabled", function(value, offset) { MyController.hcue_deck1(value, 0x14); });
engine.makeConnection("[Channel1]","hotcue_2_enabled", function(value, offset) { MyController.hcue_deck1(value, 0x15); });
engine.makeConnection("[Channel1]","hotcue_3_enabled", function(value, offset) { MyController.hcue_deck1(value, 0x16); });
engine.makeConnection("[Channel1]","hotcue_4_enabled", function(value, offset) { MyController.hcue_deck1(value, 0x17); });
engine.makeConnection("[Channel1]","hotcue_5_enabled", function(value, offset) { MyController.hcue_deck1(value, 0x18); });
engine.makeConnection("[Channel1]","hotcue_6_enabled", function(value, offset) { MyController.hcue_deck1(value, 0x19); });
engine.makeConnection("[Channel1]","hotcue_7_enabled", function(value, offset) { MyController.hcue_deck1(value, 0x1A); });
engine.makeConnection("[Channel1]","hotcue_8_enabled", function(value, offset) { MyController.hcue_deck1(value, 0x1B); });

engine.makeConnection("[Channel2]","hotcue_1_enabled", function(value, offset) { MyController.hcue_deck2(value, 0x14); });
engine.makeConnection("[Channel2]","hotcue_2_enabled", function(value, offset) { MyController.hcue_deck2(value, 0x15); });
engine.makeConnection("[Channel2]","hotcue_3_enabled", function(value, offset) { MyController.hcue_deck2(value, 0x16); });
engine.makeConnection("[Channel2]","hotcue_4_enabled", function(value, offset) { MyController.hcue_deck2(value, 0x17); });
engine.makeConnection("[Channel2]","hotcue_5_enabled", function(value, offset) { MyController.hcue_deck2(value, 0x18); });
engine.makeConnection("[Channel2]","hotcue_6_enabled", function(value, offset) { MyController.hcue_deck2(value, 0x19); });
engine.makeConnection("[Channel2]","hotcue_7_enabled", function(value, offset) { MyController.hcue_deck2(value, 0x1A); });
engine.makeConnection("[Channel2]","hotcue_8_enabled", function(value, offset) { MyController.hcue_deck2(value, 0x1B); });


engine.makeConnection("[Channel1]","play_latched", function(value, offset, group) { MyController.setLED(value, 0x00, "[Channel1]"); });
engine.makeConnection("[Channel2]","play_latched", function(value, offset, group) { MyController.setLED(value, 0x00, "[Channel2]"); });

engine.makeConnection("[Channel1]","pfl", function(value, offset, group) { MyController.setLED(value, 0x1B, "[Channel1]"); });
engine.makeConnection("[Channel2]","pfl", function(value, offset, group) { MyController.setLED(value, 0x1B, "[Channel2]"); });

engine.makeConnection("[Channel1]","cue_indicator", function(value) { MyController.setLED(value, 0x01, "[Channel1]"); });
engine.makeConnection("[Channel2]","cue_indicator", function(value) { MyController.setLED(value, 0x01, "[Channel2]"); });

engine.makeConnection("[Channel1]","sync_enabled", function(value) { MyController.setLED(value, 0x02, "[Channel1]"); });
engine.makeConnection("[Channel2]","sync_enabled", function(value) { MyController.setLED(value, 0x02, "[Channel2]"); });

/*
engine.makeConnection("[Channel1]","play", function(index, value) { MyController.setPlayState(0, value); });
engine.makeConnection("[Channel2]","play", function(index, value) { MyController.setPlayState(1, value); });
*/
/*
MyController.setPlayState = function(index, value){
    MyController.playState[index] = value;
};
*/

MyController.starsDown = function(midichan, control, value, status, group){
    /*engine.setValue("[Library]", "track_color_prev", 1.0);*/
    MyController.trigger(MyController.lastDeckLoaded, "stars_down");
};
MyController.starsUp = function(midichan, control, value, status, group){
    MyController.trigger(MyController.lastDeckLoaded, "stars_up");
};

// Make PFL Control a little less aggressive
MyController.headGain = function(midichan, control, value, status, group){
    engine.setValue("[Master]", "headGain", value/666);
};

MyController.starsDeck = function(midichan, control, value, status, group){

    var deck = script.deckFromGroup(group);
    if (value == 1){
        MyController.trigger(group, "stars_up");
    }else if(value==127){
        MyController.trigger(group, "stars_down");
    }
    //MyController.trigger(MyController.lastDeckLoaded, "stars_up");
};

MyController.resetColor = function(midichan, control, value, status, group){
    //track_color_prev
    //track_color_next
    //engine.setValue(group, "track_color", -1.0);

};

MyController.setColor = function(midichan, control, value, status, group){
    var deck = script.deckFromGroup(group);
    var midiID = 0x94 + parseInt(deck-1);
    for (var i = 0; i < 8; i++) {
        MyController.padLED(midiID, 0x14 + i, 0x00);    //Pads OFF
    }
    if(value == 127){
        previousMode = MyController.mode[deck-1]; //Eine Variable: Hickhack bei gleichzeitiger Verwendung auf beiden Decks
        MyController.mode[deck-1] = MODE_SETCOLOR;
        MyController.padLED(midiID, 0x14 + 0, RED);
        MyController.padLED(midiID, 0x14 + 1, GREEN);
        MyController.padLED(midiID, 0x14 + 2, VIOLET);
        MyController.padLED(midiID, 0x14 + 3, ORANGE);

        MyController.padLED(midiID, 0x14 + 4, BLUE);
        MyController.padLED(midiID, 0x14 + 6, WHITE);
        MyController.padLED(midiID, 0x14 + 7, WHITE);
        /*

        const GREEN = 0x7C;
        const WHITE = 0x7F;
        const PINK = 0x72;
        const VIOLET = 0x73;
        const ORANGE = 0x74;
        const LIGHTGREEN = 0x78;
        const RED = 0x70;
        const BLUE = 0x67 / 0x6B
        */
    }else if(value == 0){
        MyController.mode[deck-1] = previousMode;
        MyController.updateDecksAfterModeChange(group);
    }

};


MyController.setLED = function (value, offset, group){
    var deck = script.deckFromGroup(group);

    var state_full;
    state_full = value ? 0x7F : 0x00;

    //send the commands
    if(deck == 1){
        midi.sendShortMsg(0x90, offset, state_full);
    }else if (deck == 2){
        midi.sendShortMsg(0x91, offset, state_full);
    }
};

MyController.loadTrack = function(midichan, control, value, status, group){
    var deck = script.deckFromGroup(group);
    MyController.padsOff_Deck( deck );
    MyController.mode[deck-1]= MODE_NORMAL;
    MyController.updateModeLEDs(deck - 1);

    engine.setValue(group, "LoadSelectedTrack", 1 );
    MyController.lastDeckLoaded = group;

    // PFL fuer das Deck aktivieren
    midi.sendShortMsg(0x90 + deck-1, 0x1B, 0x7F);    // Headphone-cue left
    // midi.sendShortMsg(0x91 + deck-1, 0x1B, 0x7F);    // Headphone-cue right

    engine.setParameter("[Channel" + deck.toString() +"]", "pfl", 1);

};

MyController.previewLoadAndPlay = function(midichan, control, value, status, group){
    if(value == 127){
        // var isPlaying = engine.getValue(group,"play",1);
        //if(isPlaying==0){
        //    engine.setValue(group, "LoadSelectedTrackAndPlay", 1);
        //}else{
        //    engine.setValue(group, "stop", 1);
        //}
        engine.setValue(group, "LoadSelectedTrackAndPlay", 1);
    }else{
        engine.setValue(group, "stop", 1);
    }

};

MyController.moveVertical = function(midichan, control, value, status, group){
    var iStepSize = 1;
    if(control == 0x78){ // Shift+Twist
        iStepSize = 15;
    }
    if(value == 1){ // Clockwise

    }else{
        iStepSize = iStepSize * (-1);
    }
    engine.setValue("[Library]", "MoveVertical", iStepSize);
};

MyController.toggleMode = function(midichan, control, value, status, group){
    var index = script.deckFromGroup(group) - 1;
    if (!MyController.isPress(status, value)) {
        // Released without having selected a mode: a pad can still be pressed
        if (MyController.modeSelect[index]) {
            MyController.modeTimer[index] = engine.beginTimer(5000, function() {
                MyController.modeTimer[index] = 0;
                MyController.endModeSelect(group);
            }, true);
        }
    } else if (MyController.modeSelect[index]) {
        MyController.endModeSelect(group);
    } else {
        MyController.modeSelect[index] = true;
        MyController.showModes(group);
    }
};

MyController.endModeSelect = function(group) {
    var index = script.deckFromGroup(group) - 1;
    if (MyController.modeTimer[index]) {
        engine.stopTimer(MyController.modeTimer[index]);
        MyController.modeTimer[index] = 0;
    }
    MyController.modeSelect[index] = false;
    MyController.updateModeLEDs(index);
    MyController.updateDecksAfterModeChange(group);
};

MyController.updateDecksAfterModeChange = function(group){
    //----Decks updaten
    var deck = script.deckFromGroup(group);
    var mode = MyController.mode[deck-1];
    if (mode === MODE_AUTOLOOP || mode === MODE_BOUNCELOOP) {
        MyController.updateLoopPads(group);
        return;
    }
    if (mode === MODE_TOUCHFX) {
        MyController.updateTouchPads(deck - 1);
        return;
    }
    var midiID = 0x94 + parseInt(deck-1);
    var color = GREEN;
    if(mode == MODE_NORMAL){
        color = WHITE;
    }else if(mode == MODE_SAMPLER){
        color = RED;
    }


    for (var i = 0; i < 8; i++) {
        if (MyController.mode[deck-1]==MODE_NORMAL){
            var x = engine.getValue(group, "hotcue_" + (i+1).toString() + "_enabled");
            if(x){
                MyController.padLED(midiID, 0x14 + i, color);
            }else{
                MyController.padLED(midiID, 0x14 + i, 0x00);
            }
        }else if(MyController.mode[deck-1]==MODE_SAMPLER){
            var x = engine.getValue("[Sampler"+ (i+1).toString()+"]", "track_loaded");
            if(x==1){
                var tmpCol = engine.getValue("[Sampler"+ (i+1).toString()+"]", "track_color");
                if(tmpCol==-1){
                    MyController.padLED(midiID, 0x14 + i, color);
                }else{
                    MyController.padLED(midiID, 0x14 + i, GREEN);
                }

            }else{
                MyController.padLED(midiID, 0x14 + i, 0x00);
            }
        }
    }
}

//Control the hot cue leds for deck 1
MyController.hcue_deck1 = function (value, offset) {
    var state_full;

    // The pads show something else in the other modes
    if (MyController.mode[0] !== MODE_NORMAL || MyController.modeSelect[0]) {
        return;
    }
    var col = WHITE;
    //Check if we want them illuminated or not and set the
    //relative brightness
    state_full = value ? /*0x7F*/ col : 0x00;

    //send the commands
    MyController.padLED(0x94, offset, state_full);
};



//Control the hot cue leds for deck 2
MyController.hcue_deck2 = function (value, offset) {
    var state_full;

    // The pads show something else in the other modes
    if (MyController.mode[1] !== MODE_NORMAL || MyController.modeSelect[1]) {
        return;
    }
    var col = WHITE;
    //Check if we want them illuminated or not and set the
    //relative brightness
    state_full = value ? /*0x7F*/ col : 0x00;

    //send the commands
    MyController.padLED(0x95, offset, state_full);
};

MyController.storeMSB_Left = function(midichan, control, value, status, group) {
    lMSB = value;
};

MyController.leftRate = function(midichan, control, value, status, group) {
    tmp = script.midiPitch(value,lMSB, status);
    tmp = lMSB*127 + value;
    engine.setValue(group, "rate", (lMSB*127 + value)/1016);
};

// "[QuickEffectRack1_[Channel2]]" -> 1
MyController.filterIndex = function(group) {
    return script.deckFromGroup(group.slice(18, -1)) - 1;
};

// FX switch (ON/HOLD): effect of the deck on/off. While it is off, the FILTER
// and FX PARAM knobs are not audible.
MyController.fxSwitch = function(midichan, control, value, status, group){
    var enabled = MyController.isPress(status, value) ? 1 : 0;
    var saved = MyController.touchSaved[MyController.filterIndex(group)];
    if (saved) {
        saved.enabled = enabled; // applied when the Touch FX pad is released
    } else {
        engine.setValue(group, "enabled", enabled);
    }
};

MyController.moveToLibraryPane = function(midichan, control, value, status, group){
    if(value == 127){
        //----Left pane
        engine.setValue("[Library]", "MoveFocusBackward", 1);
        //engine.setValue("[Library]", "MoveFocus", -1);
    }else if(value == 0){
        //----Right pane
        //engine.setValue("[Library]", "MoveFocusForward", 1);
        //engine.setValue("[Library]", "MoveFocus", 1);
    }

};

MyController.isPress = function(status, value) {
    return (status & 0xF0) === 0x90 && value > 0;
};

// CUE like in djay:
// - playing: stop and return to the cue point
// - paused somewhere else: set the cue point here
// - paused at the cue point: play while held, return on release
// - PLAY while CUE is held: keep playing after CUE is released (see playpause)
// cue_cdj does this regardless of the cue mode chosen in Mixxx' preferences.
MyController.cueButton = function(midichan, control, value, status, group) {
    engine.setValue(group, "cue_cdj", MyController.isPress(status, value) ? 1 : 0);
};

// SYNC like in djay: match tempo and beats with the other deck, press again to
// switch it off. Mixxx only aligns the beats while quantize is on, so quantize
// is switched on together with sync and restored afterwards.
MyController.quantizeBeforeSync = [null, null];
MyController.syncButton = function(midichan, control, value, status, group) {
    if (!MyController.isPress(status, value)) {
        return;
    }
    var index = script.deckFromGroup(group) - 1;
    if (engine.getValue(group, "sync_enabled")) {
        engine.setValue(group, "sync_enabled", 0);
        if (MyController.quantizeBeforeSync[index] !== null) {
            engine.setValue(group, "quantize", MyController.quantizeBeforeSync[index]);
            MyController.quantizeBeforeSync[index] = null;
        }
    } else {
        if (MyController.quantizeBeforeSync[index] === null) {
            MyController.quantizeBeforeSync[index] = engine.getValue(group, "quantize");
        }
        engine.setValue(group, "quantize", 1);
        // The tempo no longer matches the fader position after syncing: do not
        // jump when the fader is touched, wait until it reaches the tempo.
        engine.softTakeover(group, "rate", true);
        engine.setValue(group, "sync_enabled", 1);
    }
};

MyController.playpause = function(midichan, control, value, status, group) {
    if (!MyController.isPress(status, value)) {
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
MyController.seekSecondsPerTick = 0.1;
MyController.jogSeek = function(midichan, control, value, status, group) {
    var duration = engine.getValue(group, "duration");
    if (!(duration > 0)) {
        return;
    }
    var ticks = value < 64 ? value : value - 128;
    var position = engine.getValue(group, "playposition") + ticks * MyController.seekSecondsPerTick / duration;
    engine.setValue(group, "playposition", Math.max(0, Math.min(1, position)));
};

// FX SELECT: previous/next filter (quick effect preset) on both decks. The list
// is the one from Mixxx' preferences (Effects, quick effect presets).
MyController.fxSelect = function(group, status, value, change) {
    if (!MyController.isPress(status, value)) {
        return;
    }
    var count = engine.getValue(group, "num_chain_presets");
    if (!(count > 0)) {
        return;
    }
    var own = MyController.touchSaved[MyController.filterIndex(group)];
    var current = own ? own.preset : engine.getValue(group, "loaded_chain_preset");
    var number = (current + change + count) % count;
    [1, 2].forEach(function(deck) {
        var saved = MyController.touchSaved[deck - 1];
        if (saved) {
            saved.preset = number; // applied when the Touch FX pad is released
        } else {
            engine.setValue("[QuickEffectRack1_[Channel" + deck + "]]", "loaded_chain_preset", number);
        }
    });
};
MyController.fxSelectPrev = function(midichan, control, value, status, group) {
    MyController.fxSelect(group, status, value, -1);
};
MyController.fxSelectNext = function(midichan, control, value, status, group) {
    MyController.fxSelect(group, status, value, 1);
};

// FX PARAM knob: strength of the effect on both decks. The FILTER knobs do the
// same for a single deck.
MyController.fxParam = function(midichan, control, value, status, group) {
    // 64 is the exact center, where the filter is off
    var strength = value <= 64 ? value / 128 : 0.5 + (value - 64) / 126;
    [1, 2].forEach(function(deck) {
        engine.setValue("[QuickEffectRack1_[Channel" + deck + "]]", "super1", strength);
    });
};

// Touch FX: pad 1-8 plays quick effect preset 1-8 of the deck while it is held.
// The order is the one from Mixxx' preferences, preset 0 is always "---" (none).
// Afterwards the previous effect, its strength and the FX switch are restored.
MyController.touchStrength = 0.7;
MyController.touchSaved = [null, null];
MyController.touchPad = [0, 0];

// Mixxx ignores jumps of this knob (soft takeover) unless they pass the current
// value. Going to both ends first makes sure that the new value is always used.
MyController.forceStrength = function(filter, strength) {
    [0, 1, 0, 1, strength].forEach(function(value) {
        engine.setValue(filter, "super1", value);
    });
};

MyController.touchStart = function(index, pad) {
    var filter = "[QuickEffectRack1_[Channel" + (index + 1) + "]]";
    if (pad >= engine.getValue(filter, "num_chain_presets")) {
        return;
    }
    if (!MyController.touchSaved[index]) {
        MyController.touchSaved[index] = {
            // -1: the effect is not in the list and cannot be restored
            preset: Math.max(0, engine.getValue(filter, "loaded_chain_preset")),
            strength: engine.getValue(filter, "super1"),
            enabled: engine.getValue(filter, "enabled")
        };
    }
    MyController.touchPad[index] = pad;
    engine.setValue(filter, "loaded_chain_preset", pad);
    MyController.forceStrength(filter, MyController.touchStrength);
    engine.setValue(filter, "enabled", 1);
    MyController.updateTouchPads(index);
};

MyController.touchEnd = function(index, pad) {
    var saved = MyController.touchSaved[index];
    // Another pad may have taken over in the meantime
    if (!saved || MyController.touchPad[index] !== pad) {
        return;
    }
    var filter = "[QuickEffectRack1_[Channel" + (index + 1) + "]]";
    MyController.touchSaved[index] = null;
    MyController.touchPad[index] = 0;
    engine.setValue(filter, "enabled", saved.enabled);
    engine.setValue(filter, "loaded_chain_preset", saved.preset);
    MyController.forceStrength(filter, saved.strength);
    MyController.updateTouchPads(index);
};

// Pads with an effect are pink, the active one is green
MyController.updateTouchPads = function(index) {
    if (MyController.modeSelect[index] || MyController.mode[index] !== MODE_TOUCHFX) {
        return;
    }
    var count = engine.getValue("[QuickEffectRack1_[Channel" + (index + 1) + "]]", "num_chain_presets");
    for (var pad = 1; pad <= 8; pad++) {
        var color = pad === MyController.touchPad[index] ? GREEN : (pad < count ? PINK : 0x00);
        MyController.padLED(0x94 + index, 0x13 + pad, color);
    }
};

// Pad modes like in djay: hold MODE and press a pad, or press MODE and then a pad.
// Pressing MODE again or waiting 5 seconds after its release cancels it.
// Not implemented: 5 Slicer. Not possible in Mixxx: 7 Neural Mix, 8 Looper
MyController.padModes = {1: MODE_NORMAL, 2: MODE_AUTOLOOP, 3: MODE_TOUCHFX, 4: MODE_SAMPLER, 6: MODE_BOUNCELOOP};
MyController.loopSizes = [0.0625, 0.125, 0.25, 0.5, 1, 2, 4, 8];
MyController.loopSizesShift = [0.25, 0.5, 1, 2, 4, 8, 16, 32];
// While MODE is held the pads send (and light up with) other notes: note -> pad.
// Pads 2-8 were read from a MIDI log, pad 1 is taken from the related Reloop Ready.
MyController.modeNotes = {0x00: 1, 0x11: 2, 0x02: 3, 0x0B: 4, 0x0F: 5, 0x09: 6, 0x08: 7, 0x12: 8};
MyController.modePad = function(midichan, control, value, status, group) {
    if (!MyController.isPress(status, value)) {
        return;
    }
    var pad = MyController.modeNotes[control];
    console.log("MODE + pad: note " + control + " is pad " + (pad || "unknown"));
    if (MyController.padModes[pad]) {
        MyController.mode[script.deckFromGroup(group) - 1] = MyController.padModes[pad];
        MyController.endModeSelect(group);
    }
};
MyController.modeSelect = [false, false];
MyController.modeTimer = [0, 0];
MyController.padRelease = [{}, {}]; // what to do when a held pad is released

// Returns true if the event is completely handled here
MyController.padEvent = function(group, pad, shifted, pressed) {
    var index = script.deckFromGroup(group) - 1;
    if (!pressed) {
        // SHIFT or the mode may have changed since the pad was pressed
        var release = MyController.padRelease[index][pad];
        delete MyController.padRelease[index][pad];
        if (release) {
            release();
            return true;
        }
        return false;
    }
    if (MyController.modeSelect[index]) {
        if (MyController.padModes[pad]) {
            MyController.mode[index] = MyController.padModes[pad];
            MyController.endModeSelect(group);
        }
        MyController.padRelease[index][pad] = function() {};
        return true;
    }
    var size = (shifted ? MyController.loopSizesShift : MyController.loopSizes)[pad - 1];
    if (MyController.mode[index] === MODE_AUTOLOOP) {
        MyController.trigger(group, "beatloop_" + size + "_toggle");
        MyController.padRelease[index][pad] = function() {};
        return true;
    }
    if (MyController.mode[index] === MODE_BOUNCELOOP) {
        var key = "beatlooproll_" + size + "_activate";
        engine.setValue(group, key, 1);
        MyController.padRelease[index][pad] = function() {
            engine.setValue(group, key, 0);
        };
        return true;
    }
    if (MyController.mode[index] === MODE_TOUCHFX) {
        MyController.touchStart(index, pad);
        MyController.padRelease[index][pad] = function() {
            MyController.touchEnd(index, pad);
        };
        return true;
    }
    if (MyController.mode[index] === MODE_SAMPLER && shifted) {
        MyController.trigger("[Sampler" + pad + "]", "stop");
        MyController.padRelease[index][pad] = function() {};
        return true;
    }
    return false;
};

// Selectable modes are white, the active one is green
MyController.modeColor = function(index, pad) {
    var mode = MyController.padModes[pad];
    return !mode ? 0x00 : (mode === MyController.mode[index] ? GREEN : WHITE);
};

// The LEDs that the Buddy shows by itself while MODE is held
MyController.updateModeLEDs = function(index) {
    Object.keys(MyController.modeNotes).forEach(function(note) {
        midi.sendShortMsg(0x94 + index, Number(note), MyController.modeColor(index, MyController.modeNotes[note]));
    });
};

// After pressing MODE: show the selectable modes on the normal pads, too
MyController.showModes = function(group) {
    var index = script.deckFromGroup(group) - 1;
    for (var pad = 1; pad <= 8; pad++) {
        MyController.padLED(0x94 + index, 0x13 + pad, MyController.modeColor(index, pad));
    }
    MyController.updateModeLEDs(index);
};

// Loop pads light up while a loop of their size is active
MyController.updateLoopPads = function(group) {
    var index = script.deckFromGroup(group) - 1;
    var mode = MyController.mode[index];
    if (MyController.modeSelect[index] || (mode !== MODE_AUTOLOOP && mode !== MODE_BOUNCELOOP)) {
        return;
    }
    var show = function(size, note) {
        var active = engine.getValue(group, "beatloop_" + size + "_enabled");
        midi.sendShortMsg(0x94 + index, note, active ? GREEN : (mode === MODE_AUTOLOOP ? BLUE : ORANGE));
    };
    for (var i = 0; i < 8; i++) {
        show(MyController.loopSizes[i], 0x14 + i);
        show(MyController.loopSizesShift[i], 0x1C + i);
    }
};
["[Channel1]", "[Channel2]"].forEach(function(group) {
    MyController.loopSizes.concat([16, 32]).forEach(function(size) {
        engine.makeConnection(group, "beatloop_" + size + "_enabled", function() {
            MyController.updateLoopPads(group);
        });
    });
});

/* Empty pad: set the hot cue. Otherwise jump there and keep playing, a short press is enough */
MyController.hotcue_1 = function(midichan, control, value, status, group) {
   this._hotcue_playstop(midichan, value, group, 1);
};

MyController.hotcue_2 = function(midichan, control, value, status, group) {
    this._hotcue_playstop(midichan, value, group, 2);
 };

 MyController.hotcue_3 = function(midichan, control, value, status, group) {
    this._hotcue_playstop(midichan, value, group, 3);
 };

 MyController.hotcue_4 = function(midichan, control, value, status, group) {
    this._hotcue_playstop(midichan, value, group, 4);
 };

 MyController.hotcue_5 = function(midichan, control, value, status, group) {
    this._hotcue_playstop(midichan, value, group, 5);
 };

 MyController.hotcue_6 = function(midichan, control, value, status, group) {
    this._hotcue_playstop(midichan, value, group, 6);
 };

 MyController.hotcue_7 = function(midichan, control, value, status, group) {
    this._hotcue_playstop(midichan, value, group, 7);
 };

 MyController.hotcue_8 = function(midichan, control, value, status, group) {
    this._hotcue_playstop(midichan, value, group, 8);
 };

 /* SHIFT + pad: clear the hot cue */
 MyController.hotcue_setclear_1 = function(midichan, control, value, status, group) {
    this._hotcue_setclear(value, group, 1);
 };

 MyController.hotcue_setclear_2 = function(midichan, control, value, status, group) {
    this._hotcue_setclear(value, group, 2);
 };

 MyController.hotcue_setclear_3 = function(midichan, control, value, status, group) {
    this._hotcue_setclear(value, group, 3);
 };

 MyController.hotcue_setclear_4 = function(midichan, control, value, status, group) {
    this._hotcue_setclear(value, group, 4);
 };

 MyController.hotcue_setclear_5 = function(midichan, control, value, status, group) {
    this._hotcue_setclear(value, group, 5);
 };

 MyController.hotcue_setclear_6 = function(midichan, control, value, status, group) {
    this._hotcue_setclear(value, group, 6);
 };

 MyController.hotcue_setclear_7 = function(midichan, control, value, status, group) {
    this._hotcue_setclear(value, group, 7);
 };

 MyController.hotcue_setclear_8 = function(midichan, control, value, status, group) {
    this._hotcue_setclear(value, group, 8);
 };

 MyController._hotcue_setclear = function(value, group, hotcue){
    if (MyController.padEvent(group, hotcue, true, value == 127)) {
        return;
    }
    if(value == 127){
        MyController.trigger(group, "hotcue_" + hotcue + "_clear");
    }
 };


MyController._hotcue_playstop = function(midichan, value, group, hotcue){
    if (MyController.padEvent(group, hotcue, false, value == 127)) {
        return;
    }
    var tmpOrientation;
    var tmpVolume;

    var deck = script.deckFromGroup(group);
    var tmpMode = MyController.mode[deck-1];

    if(midichan == 4){
        // Links
        tmpOrientation = 0;
        tmpVolume = engine.getParameter("[Channel1]","volume");
    }else if(midichan == 5){
        // Rechts
        tmpOrientation = 2;
        tmpVolume = engine.getParameter("[Channel2]","volume");
    }


    if(tmpMode == MODE_NORMAL){
        if (value == 127) {
            var exists = engine.getValue(group, "hotcue_" + hotcue + "_enabled");
            MyController.trigger(group, "hotcue_" + hotcue + (exists ? "_gotoandplay" : "_set"));
        }
    }else if(tmpMode == MODE_SAMPLER){
        // Both Decks can play samples. When played the sampler's volume is
        // set according to the deck's volume and the sampler's orientation is adjusted
        // to the left or to the right.
        if(value == 127){
            engine.setParameter("[Sampler"+ hotcue +"]", "orientation", tmpOrientation);
            engine.setParameter("[Sampler"+ hotcue +"]", "volume", tmpVolume);
            MyController.trigger("[Sampler" + hotcue + "]", "start_play");
        }

    }else if(tmpMode == MODE_SETCOLOR){
        if(value ==127){
            if(hotcue == 1){
                //RED
                engine.setParameter(group, "track_color", 0xFF0000);
            }else if(hotcue == 2){
                //GREEN
                engine.setParameter(group, "track_color", 0x00FF00);
            }else if(hotcue == 3){
                //PINK
                engine.setParameter(group, "track_color", 0xFF00FF);
            }else if(hotcue == 4){
                //ORA
                engine.setParameter(group, "track_color", 0xFF9900);
            }else if(hotcue == 5){
                //Col DOWN
                //engine.setParameter(group, "track_color_prev", 1.0);

                //BLUE
                engine.setParameter(group, "track_color", 0x0000FF);
            }else if(hotcue == 6){
                //Col UP
                //engine.setParameter(group, "track_color_next", 1.0);

                //Col OFF
                engine.setParameter(group, "track_color", -1);
            }else if(hotcue == 7){
                //Col OFF
                engine.setParameter("[Library]", "track_color_prev", 1);
            }else if(hotcue == 8){
                //Col OFF
                engine.setParameter("[Library]", "track_color_next", 1);
            }


        }
    }

};





// Pitch slider rate change, MSB (Most significant bits in 14bit mode, or directly the value in 7bit)
MyController.deckRateMsb = function(midichan, control, value, status, group) {

    //var invertval = 127-value;
    var deck = script.deckFromGroup(group);
    //Calculating this always, or else the first time will not work
    //(which is precisely when the controller reports the initial positions)
    MyController.pitchMsbValue[deck - 1] = value;
    //if (MyController.pitch14bitMode === false) {
    //    engine.setValue(group, "rate", script.midiPitch(0,invertval, status));
    //}
};

// Pitch slider rate change, LSB (Least significant bits in 14bit mode, not called in 7bit)
MyController.deckRateLsb = function(midichan, control, value, status, group) {
        var invertval = 127-value;
        var deck = script.deckFromGroup(group);
        var msbval = MyController.pitchMsbValue[deck - 1];
        //MyController.pitch14bitMode = true;
        // engine.setValue(group, "rate", script.midiPitch(invertval,msbval,/*0xE0*/ status));
        var xvalue = (msbval << 7) | value;// invertval;
        var xrate = (512-xvalue) / 512;
        engine.setValue(group, "rate", xrate);
};

MyController.toggleLoop = function(midichan, control, value, status, group){
    // beatloop_activate
    var deck = script.deckFromGroup(group);

    var loopActive = engine.getValue(group, "loop_enabled");

    //---Maybe 'someone' cvhanged 'something' via the GUI
    MyController.loopState[deck -1]= loopActive;

   if(value == 127){
        if(MyController.loopState[deck -1]==STATE_INACTIVE){
            MyController.loopState[deck -1] = STATE_ACTIVE;
            MyController.trigger(group, "beatloop_activate");
        }else if(MyController.loopState[deck -1]==STATE_ACTIVE){
            MyController.loopState[deck -1] = STATE_INACTIVE;
            MyController.trigger(group, "loop_exit");
        }
    }
};

MyController.setLoopsize = function(midichan, control, value, status, group){
    // [Channel1],loop_double
    var deck = script.deckFromGroup(group);

    if(value == 127){ //CounterClockWise
        MyController.trigger(group, "loop_halve");
    }else{
        MyController.trigger(group, "loop_double");
    }
};

MyController.wheelTouchA = function (midichan, control, value, status, group) {
    var deck = script.deckFromGroup(group);
    if(value > 0){
        var alpha = 1.0/8;
        var beta = alpha/32;
        engine.scratchEnable(deck, 360, 33+1/3, alpha, beta);
    }else{
        engine.scratchDisable(deck);
    }
};

MyController.scratchWheelA = function (midichan, control, value, status, group) {
    var deck = script.deckFromGroup(group);

    var newValue;
    if (value < 64) {
        newValue = value;
    } else {
        newValue = value - 128;
    }

    if (engine.isScratching(deck)) {
        engine.scratchTick(deck, newValue); // Scratch!
    }else{
        engine.setValue(group, 'jog', newValue); // Pitch bend
    }
};


MyController.wheelTouchB = function (midichan, control, value, status, group) {
    var deck = script.deckFromGroup(group);
    if(value > 0){
        var alpha = 1.0/8;
        var beta = alpha/32;
        engine.scratchEnable(deck, 360, 33+1/3, alpha, beta);
    }else{
        engine.scratchDisable(deck);
    }
};

MyController.scratchWheelB = function (midichan, control, value, status, group) {
    var deck = script.deckFromGroup(group);

    var newValue;
    if (value < 64) {
        newValue = value;
    } else {
        newValue = value - 128;
    }

    if (engine.isScratching(deck)) {
        engine.scratchTick(deck, newValue); // Scratch!
    }else{
        engine.setValue(group, 'jog', newValue); // Pitch bend
    }
};

MyController.addAutoDJ = function (midichan, control, value, status, group) {
    if (value > 64) {
        engine.setValue("[Library]", "AutoDjAddBottom", 1);
    } else {
        //NOP
    }
};
