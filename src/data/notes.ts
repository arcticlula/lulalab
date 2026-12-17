/** Local time it was added, 'YYYY-MM-DDTHH:mm' with no zone, so every visitor sees the same clock time */
type NoteDate = string;

export interface Note {
  title: string;
  date: NoteDate;
  /** one string per paragraph */
  body: string[];
}

export interface Idea {
  /** the idea in one short sentence */
  text: string;
  date: NoteDate;
  /** optional longer description, one string per paragraph */
  details?: string[];
  /** routeName of a related project page; the link only shows while that project isn't hidden */
  project?: string;
}

/** shows the links to Rants and Ideas - the pages themselves still work if you know the url */
export const showNotes = false;

export const newestFirst = <T extends { date: NoteDate }>(items: T[]): T[] =>
  [...items].sort((a, b) => b.date.localeCompare(a.date));

export const rants: Note[] = [
  {
    title: 'Two 2s should not cut a triple',
    date: '2026-12-02T03:44',
    body: [
      'In Olho (a.k.a. Presidente) you play cards in order, 3 up to K, then A, then 2, as many of a kind as you want, and the joker cuts anything. First one out is the President, then the Vice, and the last two are the Vice-Olho and the Olho. Next round the Olho hands the President their two best cards and the Vice-Olho hands the Vice one.',
      'My friends play a variant where a single 2 cuts two cards, so a triple or even a quad goes down to just two 2s.',
      'The swap already feeds whoever is on top. Add this rule and a President who got lucky with a joker and a couple of 2s basically has the round handed to them. No planning how to split the hand, no saving cards for later, just wait and cut. A game like this should be won by playing your hand well, not by being lucky twice in a row.',
      'I ran a simulation to check myself. With 4 players the President stays President about 57% of the time with the normal rule and 58% with the variant, and the Olho jumping straight to President drops from 6.3% to 5.3%. So it\'s smaller than it feels at the table, I\'ll give them that. But it pushes the wrong way in a game that\'s already tilted towards the top.',
    ],
  },
];

export const ideas: Idea[] = [
  {
    text: 'A cannon that fires a volleyball at mine when it\'s going out of court, to knock it back in.',
    date: '2026-12-11T05:43',
    details: [
      'Cameras around the court track the ball and work out its trajectory. If it\'s going to land out, the cannon fires its own ball to hit mine back in.',
    ],
  },
  {
    text: 'A to-do list I fill in by talking to an agent that already knows my projects.',
    date: '2026-12-02T19:48',
    details: [
      'I\'m way too disorganized to keep one by hand. Now it\'s a sheet the agent reads before it adds anything, with the context to pick a task up cold.',
    ],
  },
  {
    text: 'The PS1 Soundscope live on my TV, with the TV as the Mac\'s speaker.',
    date: '2026-12-02T21:05',
    details: [
      'I pick the TV as the Mac\'s sound output like any wireless speaker, and an app on the TV plays the audio and draws the Soundscope on top. It\'s a fork of an open source AirPlay receiver for Android TV, with my C port of the effects plugged in.',
      'It already runs on my TV at 50 fps. Still need to check by eye that the picture keeps up with the sound.',
    ],
    project: 'soundscope',
  },
  {
    text: 'A site with the Portuguese card games we actually play, and AI opponents that know the house rules.',
    date: '2026-12-02T03:53',
    details: [
      'Sueca, Bisca, Copas, Olho. Written down the way they\'re played at the table, house rules included, and switchable, since every group of friends has their own.',
      'Then an AI that plays by those rules, so a game of Sueca doesn\'t need three other people in the room.',
      'This one came out of the Olho rant. To settle the argument I had to turn the rules into code, and once the rules are code, the bots that play them come almost for free.',
    ],
  },
  {
    text: 'My own ESP32 board to talk to my Megane over OBD2, starting with tracking down its noises.',
    date: '2026-12-02T00:26',
    details: [
      'The car mixes CAN and K-line, so an ESP32 with a transceiver for each should cover it.',
    ],
  },
  {
    text: 'Get the Soundscope, the PS1\'s CD player visuals, out of my own console and running anywhere.',
    date: '2026-11-30T22:57',
    project: 'soundscope',
  },
  {
    text: 'A SATA drive inside a slim PS2.',
    date: '2026-11-30T06:07',
    details: [
      'The IDE signals are still there on the motherboard. A thin flex soldered to them wraps around the back of the console, up to a small board on top with an IDE to SATA bridge and the connector.',
      'The flex is drawn. Before ordering it I\'ll print it 1:1, cut it out of paper and fold it inside the console to see if it fits with the shields on.',
    ],
  },
  {
    text: 'Light each DualShock 4 and DualSense in its player\'s colour, per game too, to match FIFA\'s coloured player circles for example.',
    date: '2026-11-28T06:13',
    project: 'ps2-multitap',
  },
  {
    text: 'A second Multi-Tappy revision on the RP2350.',
    date: '2026-11-27T04:26',
    details: [
      'More RAM, more PIO, and on the RP2350B enough pins to wire the controller lines to it too. Two virtual memory cards would fit better. Only worth it if a rev 2 happens anyway.',
    ],
    project: 'ps2-multitap',
  },
  {
    text: 'Ability to clone a real memory card to the SD in the Multi-Tappy.',
    date: '2026-11-26T07:14',
    details: [
      'In a next revision: plug a real memory card into a free port on the console and clone it straight to the SD - missing ability to power it with the ps2 off in the current version.',
    ],
    project: 'ps2-multitap',
  },
  {
    text: 'Browse and back up my PS2 saves from the browser.',
    date: '2026-11-26T07:14',
    details: [
      'The Multi-Tappy already keeps the memory cards on an SD card. It turned into a full rewrite of the board\'s web app the next day: it talks to the board over Bluetooth and lists every card and its saves, with the 3D icons animated like in the console\'s own browser.',
      'Next in the same line: plug a real memory card into the board and clone it straight to the SD.',
    ],
    project: 'ps2-multitap',
  },
  {
    text: 'My own faster firmware for the Walkman A30, or at least a patched stock one.',
    date: '2026-11-16T08:23',
    details: [
      'Digging through the firmware is also how I found out what the Walkman checks for before it accepts a remote. Maybe even port the PS1 Soundscope to it.',
    ],
    project: 'walkman-remote',
  },
  {
    text: 'A PS1 Multi-Tappy.',
    date: '2026-11-11T05:57',
    details: [
      'Following up the PS2 Multi-Tappy, on the PS1 the controllers and the memory cards share the same bus, so a single ESP32 should do it all: Bluetooth controllers, the multitap and virtual memory cards. No RP2040 needed like on the PS2.',
      'First for the original PS1 revisions, the PSone later. It runs off the console\'s standby rail, so a controller can turn the PS1 on. The outline and the schematic are drawn.',
    ],
    project: 'ps2-multitap',
  },
  {
    text: 'Emulate Sony\'s RMT-NWS20 Bluetooth remote to control my NW-A30 Walkman.',
    date: '2026-10-15T04:22',
    details: [
      'Web Bluetooth can\'t act as a peripheral, so it started as a Web Serial web page driving an ESP32 that pretends to be the remote. Then came an Android app (has it\'s problems too), and a physical remote board is on the works.',
    ],
    project: 'walkman-remote',
  },
];
