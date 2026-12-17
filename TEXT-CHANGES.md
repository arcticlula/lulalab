# Text changes to review

Every change Claude makes to the site's wording: your prose, captions, alt text, headings, references, and new text written in your voice. Newest first. The line numbers are from when the change was made. If a line has moved, search for the "after" text. Delete an entry once you've reviewed it.

**Marks:** *fix* is a typo or casing fix in your text. *rewrite* changes your wording. *new* is text Claude wrote.

## 2026-12-17

### [Home.vue](src/views/Home.vue)

- *reverted* [page heading (line 24)](src/views/Home.vue#L24): briefly "Lulalab", now back to your own "Welcome!". Nothing to review here.
- *reverted* [intro, second sentence (line 27)](src/views/Home.vue#L27): briefly "Lately that means taking old consoles and phones apart…", now back to your own "This website is a showcase of my personal projects, from hardware tinkering to full-stack web applications." Nothing to review here.
- *removed* [intro, coffee sentence (line 32)](src/views/Home.vue#L32): "If something here helped you out or you want to see more content, you can always buy me a coffee ☕" left the intro. The paragraph now ends at "…or check out my CV."
- *rewrite* [footer, coffee line (line 77)](src/views/Home.vue#L77): the same sentence, moved to the footer, ending "buy me a coffee." with a cup icon in front of the link instead of the ☕ after it.
- *new* [footer, contact line (line 73)](src/views/Home.vue#L73): "Say hi at lula.sousa@gmail.com, or find my code on GitHub." The email is the one you chose for the footer; GitHub links to github.com/arcticlula.
- *rewrite* [favourites heading (line 40)](src/views/Home.vue#L40): "Favourite Projects" → "Some of My Favourite Projects", as you asked on the call. Also renamed in CLAUDE.md.
- *rewrite* [recent heading (line 47)](src/views/Home.vue#L47): "Recent Projects" → "Most Recent Projects", as you asked on the call. Also renamed in CLAUDE.md.
- *removed* [link under the shelves (line 51)](src/views/Home.vue#L51): "View all →" (briefly "View all projects") is gone, as you asked on the call: the intro's "projects" link already goes to the list. "Pick a Random Project" is now alone under the shelves, centred.
- *reverted* [random button (line 53)](src/views/Home.vue#L53): briefly had a shuffle icon instead of the dice, now back to your own "Pick a Random Project 🎲". Nothing to review here.

### [projects.ts](src/data/projects.ts)

- *rewrite* [Plant Sniffer, status (line 144)](src/data/projects.ts#L144): "Completed" → "Proof of Concept", as you asked on the call.
- *rewrite* [Goalie Rotation Timer, status (line 178)](src/data/projects.ts#L178): "Prototype" → "Proof of Concept", a new status, as you asked on the call.
- *rewrite* [Foosball Goal Counter, status (line 188)](src/data/projects.ts#L188): "Prototype" → "Proof of Concept", as you asked on the call.

### [DumbLeDoor.vue](src/views/projects/DumbLeDoor.vue)

- *new* [Links, GitHub link (line 32)](src/views/projects/DumbLeDoor.vue#L32): "[GitHub Repository]", linking to github.com/arcticlula/dumbledoor, as you asked on the call.

### [App.vue](src/App.vue)

- *new* [colour button, screen-reader label and tooltip (line 40)](src/App.vue#L40): "Change the accent colour". The button was an unlabeled icon.

### [ColorPickerModal.vue](src/components/ColorPickerModal.vue)

- *new* [colour squares, screen-reader labels (line 9)](src/components/ColorPickerModal.vue#L9): "Use #FF6B6B as the accent colour", with each square's own colour code.

### [index.html](index.html)

- *new* [page description, also the link preview text (line 11)](index.html#L11): "Luis's hardware and software projects: console boards, embedded firmware, 3D printing and web apps, with build logs and a CV."
- *new* [link preview image description (line 20)](index.html#L20): "Luis's electronics workbench". The preview image is the bench photo from the home page.

## 2026-12-16

### [Projects.vue](src/views/Projects.vue)

- *new* [version picker on grouped grid cards, screen-reader label (line 131)](src/views/Projects.vue#L131): "Version". The buttons show each project's `version`, or its name when it has none.

### [SpaceImpact.vue](src/views/projects/SpaceImpact.vue)

- *new* [gameplay clip caption, carousel (line 115)](src/views/projects/SpaceImpact.vue#L115): "me playing a bit of every level on the browser build - a few bosses go down, a few lives too, and the final boss wins"

## 2026-12-07

### [Soundscope.vue](src/views/projects/Soundscope.vue)

- *new* [Links (line 143)](src/views/projects/Soundscope.vue#L143): "[GitHub Repository]", pointing to https://github.com/arcticlula/PS1-Soundscope

## 2026-12-03

### TV clip in the gallery: [Soundscope.vue](src/views/projects/Soundscope.vue)

- *new* [TV clip caption, carousel (line 166)](src/views/projects/Soundscope.vue#L166): "the TV again, recorded through adb - quiet parts stay small and detailed and it grows as the music gets louder"

### Player display (embed, built from ps1-soundscope/web/src)

#### [soundscope/component/index.html](public/soundscope/component/index.html)

- *removed* the display's effect line, "Thin wave, 8 of 24"
- *rewrite* [line 2725](public/soundscope/component/index.html#L2725): the selected effect's name now shows after the "Effects" heading. With a mono song on a stereo effect it was "This song is mono, so there’s little to see"; now it's "Stereo line (this song is mono)", the same wording as the message over the picture

### Effect renames (your new names)

#### [Soundscope.vue](src/views/projects/Soundscope.vue)

- *rewrite* [line 43](src/views/projects/Soundscope.vue#L43): "Wave disc" → "Flower disc", "Wave over blocks" → "Chunky", "Vertical glow" → "Dancing thunder", "Soft blocks" → "Low res wave"
- *rewrite* [line 45](src/views/projects/Soundscope.vue#L45): "Stereo band" → "Stereo squiggly", "Stereo rays" → "Stereo bow", "Stereo fan" → "Stereo butterfly"
- *rewrite* [line 47](src/views/projects/Soundscope.vue#L47): "Triangle rows" → "Triangles", "Six bars" → "Cylinders"
- *rewrite* [line 48](src/views/projects/Soundscope.vue#L48): "Triangle rows" → "Triangles", "Six bars" → "Cylinders"
- *rewrite* [line 49](src/views/projects/Soundscope.vue#L49): "Echo rings" → "Rings", "Wandering pen" → "Pipes"
- *rewrite* [line 112](src/views/projects/Soundscope.vue#L112): "Echo rings" → "Rings"

#### [PS1SoundscopeTv.vue](src/views/logs/PS1SoundscopeTv.vue)

- *rewrite* [line 43](src/views/logs/PS1SoundscopeTv.vue#L43): "Echo rings" → "Rings"
- *rewrite* [line 80](src/views/logs/PS1SoundscopeTv.vue#L80): "Echo rings" → "Rings"

#### [PS1SoundscopeAnalysis.vue](src/views/logs/PS1SoundscopeAnalysis.vue)

- *rewrite* [line 101](src/views/logs/PS1SoundscopeAnalysis.vue#L101): "Stereo fan" → "Stereo butterfly"
- *rewrite* [line 153](src/views/logs/PS1SoundscopeAnalysis.vue#L153): "Echo rings" → "Rings"
- *rewrite* [line 172](src/views/logs/PS1SoundscopeAnalysis.vue#L172): "Echo rings" → "Rings"


### Project page: [PS2Multitap.vue](src/views/projects/PS2Multitap.vue)

- *rewrite* [Web Config, Tech Stack (line 122)](src/views/projects/PS2Multitap.vue#L122)
  - before: "BlueRetroWebCfg fork over Web Bluetooth - added PS3 pad pairing with the web serial API, multitap per port, RP2040 updates and more (toDo add a reference here and list all new functions like the ds4 and 5 pad light control, the save manager etc)."
  - after: "my rewrite of BlueRetroWebCfg, over Web Bluetooth [5]"
  - "fork" became "rewrite" because the multitappy-web README says it replaced the fork. "web serial" became WebHID because both versions call `navigator.hid`. The feature list moved to [5].
- *new* [Reference [5] (lines 164–179)](src/views/projects/PS2Multitap.vue#L164): "MultiTappy web config, my rewrite of darthcloud's BlueRetroWebCfg (not published yet). On top of the controller mapping, presets and ESP32 updates it already had:" followed by 8 items, each with its own line:
  - [PS3 pad pairing (line 170)](src/views/projects/PS2Multitap.vue#L170)
  - [Game list (line 171)](src/views/projects/PS2Multitap.vue#L171)
  - [DS4 and DualSense light bars (line 172)](src/views/projects/PS2Multitap.vue#L172)
  - [Live pads (line 173)](src/views/projects/PS2Multitap.vue#L173)
  - [Save manager (line 174)](src/views/projects/PS2Multitap.vue#L174)
  - [Card manager (line 175)](src/views/projects/PS2Multitap.vue#L175)
  - [RP2040 updates (line 176)](src/views/projects/PS2Multitap.vue#L176)
  - [Demo mode (line 177)](src/views/projects/PS2Multitap.vue#L177)
  - Taken from the multitappy-web README's pages table, minus what upstream already has. The fork has no public link yet.
- *new* [The Status Screen heading (line 105)](src/views/projects/PS2Multitap.vue#L105) and [intro (line 107)](src/views/projects/PS2Multitap.vue#L107): "I built the screen's code on my Mac to try out the layouts, so these are the firmware's own frames. Outlines are what the board emulates (the virtual card, the bluetooth pads), filled shapes the real thing plugged into the front (a real card, a wired pad)."
- *new* the status screen frames' alt text, one per line. These were captions under each frame until you asked to drop them to shrink the section, so they're only read out by screen readers now:
  - [power on (line 209)](src/views/projects/PS2Multitap.vue#L209): "power on - the boot card in slot 1 and one bluetooth pad"
  - [card loading (line 210)](src/views/projects/PS2Multitap.vue#L210): "a game boots and its own card loads - the name types itself in with the progress"
  - [multitap on port 1 (line 211)](src/views/projects/PS2Multitap.vue#L211): "TimeSplitters 2 - a multitap on port 1 with four bluetooth pads"
  - [multitap on port 2 (line 212)](src/views/projects/PS2Multitap.vue#L212): "FIFA Street 2 - a wired pad on port 1 and three bluetooth pads on the port 2 multitap"
  - [eight players (line 213)](src/views/projects/PS2Multitap.vue#L213): "a multitap on each port for up to 8 players, a card shared through Game2Folder.ini - long names scroll"
  - [card saving (line 214)](src/views/projects/PS2Multitap.vue#L214): "a save - the spinner takes the virtual card's place while it's written, a real card sits in slot 2"
  - [real cards (line 215)](src/views/projects/PS2Multitap.vue#L215): "real cards in both slots so no virtual card, and a wired pad on port 2"
  - [no microSD (line 216)](src/views/projects/PS2Multitap.vue#L216): "no microSD - the multitap comes from BlueRetro's saved setting"
- *new* [flex caption, carousel (line 201)](src/views/projects/PS2Multitap.vue#L201): "the HDD kit's flex soldered to the motherboard - before and after the green resin"
- *fix* [ports-off caption, carousel (line 197)](src/views/projects/PS2Multitap.vue#L197): "dessoldering pump" became "desoldering pump". The "front and back with the ports off -" prefix I'd added is gone: you removed it.
- *fix* [HDD kit caption, carousel (line 200)](src/views/projects/PS2Multitap.vue#L200): "test against Games being loaded" became "test against games being loaded".
- *fix* [The Story (line 9)](src/views/projects/PS2Multitap.vue#L9): "With blueretro" became "With BlueRetro".
- *fix* [Challenges & Lessons Learned (line 130)](src/views/projects/PS2Multitap.vue#L130): "the current mirrors i saw" became "the current mirrors I saw".

### Proof of concept log: [PS2MultitapPoc.vue](src/views/logs/PS2MultitapPoc.vue)

- *rewrite* [sd2psx photo caption (line 12)](src/views/logs/PS2MultitapPoc.vue#L12)
  - before: "a sd2psx in a PS2's memory card port - photo from Critical Hits (toDo replace this with reference)"
  - after: "a sd2psx in a PS2's memory card port [1]"
- *rewrite* [BlueRetro photo caption (line 15)](src/views/logs/PS2MultitapPoc.vue#L15)
  - before: "a BlueRetro PS1/2 receiver in a controller port - photo from Instructables (toDo replace this with reference)"
  - after: "a BlueRetro PS1/2 receiver in a controller port [2]"
- *new* [References (lines 100–108)](src/views/logs/PS2MultitapPoc.vue#L100)
  - [1] "Critical Hits, Nova atualização do SD2PSX adiciona suporte a jogos e homebrew de PS2 pelo Memory Card - the sd2psx photo"
  - [2] "Instructables, How to Make a PS2 Bluetooth Adapter Use Any Bluetooth Controller on PlayStation 1 and 2 - the BlueRetro receiver photo"
- *fix* [intro (line 4)](src/views/logs/PS2MultitapPoc.vue#L4): "a blueretro receiver" became "a BlueRetro receiver".
- *fix* [It Works! (line 67)](src/views/logs/PS2MultitapPoc.vue#L67): "fifa street 2" became "FIFA Street 2", and "didnt" became "didn't".

### Build Log #1: [PS2MultitapFirstTests.vue](src/views/logs/PS2MultitapFirstTests.vue)

- *rewrite* [front/back caption (line 6)](src/views/logs/PS2MultitapFirstTests.vue#L6)
  - It merges two captions, from the photos now joined into one image.
  - before: "underside of the motherboard with the controller and memory card ports off" and "top side the other way around, a GH-032-31 - two holes on each port are missing their pads"
  - after: "top and underside of the motherboard with the controller and memory card ports off - a GH-032-31, two holes on each port are missing their pads"
- *rewrite* [top side caption (line 7)](src/views/logs/PS2MultitapFirstTests.vue#L7): "the same holes from the top side" became "the same holes from the top side, the other way around".
- *removed* two entries whose JPEGs you'd deleted (were lines 7 and 12, before the change):
  - "the same row of holes, second shot" (`PXL_20261122_001827750`)
  - "closer - the ESP32 at the top and the RP2040 right between the two ports" (`PXL_20261122_052450815`)

### Outside this repo

- *new* [oled_sim README](/Users/luis_f/Documents/Projects/ps2/firmware/tools/oled_sim/README.md#L8): a line on `sim site` and `site.py`, plus the two commands at the end.
