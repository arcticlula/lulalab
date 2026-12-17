export type Category = 'hardware' | 'software' | 'printing';

export interface Project {
  name: string;
  date: string;
  keywords: string[];
  description: string;
  status: 'Permanently Ongoing' | 'Ongoing' | 'Proof of Concept' | 'Prototype' | 'Completed' | 'Deprecated';
  src: string;
  srcType: 'image' | 'video';
  routeName: string;
  /** internal 1-5 rating of how much of the project is each kind of work, never shown on the site.
   *  The project lists under every listing filter it has a score for, and the grid orders by the scores of the picked filters, after favourites. */
  scores: Partial<Record<Category, number>>;
  /** keeps the entry out of the listings and the home page - the page itself still works if you know the url */
  hidden?: boolean;
  /** favourite level, 1 and up: any level gives the project a faint gold background and a gold name in the tree sidebar, and the grid view lists higher levels first */
  favourite?: number;
  /** projects sharing a family are versions of each other: they get a version timeline and share one card in the grid view */
  family?: string;
  /** label on the version timeline and the grid card's version picker - falls back to the name */
  version?: string;
  /** shares a grid card with this family without joining its version timeline, for a related project that isn't a version of it */
  group?: string;
}

export const projectData: Project[] = [
  {
    name: 'Space Impact',
    date: '2026-12-12',
    keywords: ['Hardware', 'Software', 'Embedded C', 'RP2040', 'Web App', 'Retro Gaming', 'Reverse Engineering'],
    description: "The Nokia 3310's Space Impact on a little RP2040 handheld - built from the phone's own firmware, with the real sprites, waves and terrain of all eight levels, bosses included.",
    status: 'Ongoing',
    src: 'space-impact/videos/gameplay.mp4',
    srcType: 'video',
    routeName: 'space-impact',
    scores: { hardware: 2, software: 3, printing: 2 },
    hidden: true,
  },
  {
    name: 'PS1 Soundscope',
    date: '2026-11-30',
    keywords: ['Software', 'Web App', 'Android', 'Reverse Engineering', 'Retro Gaming', 'Audio'],
    description: "The PS1 CD player's SoundScope visualizer rebuilt for the browser and my TV from my own console's BIOS - all 24 effects, the original controls (except record) and even the original code quirks, like the 32-bit overflow.",
    status: 'Completed',
    src: 'soundscope/videos/effects-tour.mp4',
    srcType: 'video',
    routeName: 'soundscope',
    scores: { software: 3 },
  },
  {
    name: 'Walkman Remote',
    date: '2026-10-15',
    keywords: ['Hardware', 'Software', 'Embedded C++', 'ESP32', 'BLE', 'Web App', 'Reverse Engineering'],
    description: "An ESP32-C3 that passes as Sony's long-gone RMT-NWS20 Bluetooth remote for my NW-A35 - figured out by pulling the Walkman's firmware apart to find what it actually checks.",
    status: 'Completed',
    src: 'walkman-remote/images/web-ui.png',
    srcType: 'image',
    routeName: 'walkman-remote',
    scores: { hardware: 3, software: 4, printing: 3 },
    hidden: true
  },
  {
    name: 'PS2 Multi-Tappy',
    date: '2026-10-08',
    keywords: ['Hardware', 'Software', 'Embedded C', 'ESP32', 'RP2040', 'Bluetooth', 'Retro Gaming', 'Reverse Engineering'],
    description: 'An internal board for the PS2 slim (for now...) that connects to Bluetooth controllers and can act as a multitap on both ports - up to 8̶ 7 players - also has the ability to emulate a memory card as well as load PS2 Executables/Games.',
    status: 'Ongoing',
    src: 'ps2-multitap/images/PXL_20261122_052457285.jpg',
    srcType: 'image',
    routeName: 'ps2-multitap',
    scores: { hardware: 5, software: 5 },
    favourite: 3,
  },
  {
    name: 'Mood Light',
    date: '2025-09-08',
    keywords: ['Hardware', 'Software', 'Web App', 'BLE', 'Upcycling', 'Lighting', '3D Modeling'],
    description: 'A diffused ambient light built from repurposed materials, controlled directly from any modern web browser using the Web Bluetooth API.',
    status: 'Ongoing',
    src: 'mood-light/videos/PXL_20250911_232403363.mp4',
    srcType: 'video',
    routeName: 'mood-light',
    scores: { hardware: 2, software: 3, printing: 3 },
  },
  {
    name: 'Netscore',
    date: '2024-10-01',
    keywords: ['Hardware', 'Software', 'Embedded C++', 'ESP32', 'BLE', 'Lighting', 'Sports'],
    description: "A real-time, dual-sided scoreboard system that uses external Bluetooth buttons for control and score updates.",
    status: 'Completed',
    src: 'netscore/images/PXL_20250301_000104064.jpg',
    srcType: 'image',
    routeName: 'netscore',
    scores: { hardware: 5, software: 4, printing: 4 },
    family: 'netscore',
    version: 'V1'
  },
  {
    name: 'Netscore V2',
    date: '2025-05-05',
    keywords: ['Hardware', 'Software', 'Embedded C++', 'ESP32', 'BLE', 'Lighting', 'Sports'],
    description: "Revision of the original Netscore scoreboard, featuring a clock display, extra leds and some other improvements.",
    status: 'Completed',
    src: 'netscore-v2/images/logo.jpg',
    srcType: 'image',
    routeName: 'netscore-v2',
    scores: { hardware: 5, software: 4, printing: 4 },
    family: 'netscore',
    version: 'V2'
  },
  {
    name: 'Netscore V3',
    date: '2026-04-01',
    keywords: ['Hardware', 'Software', 'Embedded C++', 'ESP32', 'BLE', 'Sports'],
    description: "Third revision of the Netscore scoreboard, rebuilt around a proper piezo driver, a beefier power rail and FPC display slots.",
    status: 'Ongoing',
    src: 'netscore-v3/images/IMG-20261008-WA0024.jpg',
    srcType: 'image',
    routeName: 'netscore-v3',
    scores: { hardware: 5, software: 5, printing: 5 },
    favourite: 3,
    family: 'netscore',
    version: 'V3'
  },
  {
    name: 'Lulalab',
    date: '2025-11-09',
    keywords: ['Software', 'Web App', 'Vue', 'Three.js', 'WebGL', 'Performance', 'Responsive Design'],
    description: 'This website - a Vue app with a custom WebGL model viewer, tons of interactive bits and serves AVIF to save bandwidth whenever the browser takes it.',
    status: 'Permanently Ongoing',
    src: 'lulalab/images/projects-grid.jpg',
    srcType: 'image',
    routeName: 'lulalab',
    scores: { software: 5 },
    hidden: false
  },
  {
    name: 'Plant Sniffer',
    date: '2023-08-30',
    keywords: ['Hardware', 'Software', '3D Modeling', 'Sensors', 'Nature', 'Embedded C++'],
    description: 'A portable soil moisture monitor with calibration and multiple visualization modes, built in one week for an Erasmus+ nature program.',
    status: 'Proof of Concept',
    src: 'plant-sniffer/videos/PXL_20230904_143511372.mp4',
    srcType: 'video',
    routeName: 'plant-sniffer',
    scores: { hardware: 3, software: 3, printing: 4 }
  },
  {
    name: 'Home OpenSCAD',
    date: '2020-04-28',
    keywords: ['3D Modeling', 'Parametric Design', 'OpenSCAD', 'Furniture'],
    description: "A collection of real-world furniture pieces from my parents' house, modeled from scratch with parametric dimensions using OpenSCAD.",
    status: 'Completed',
    src: 'home-scad/images/IMG-20200428-WA0016.jpg',
    srcType: 'image',
    routeName: 'home-openscad',
    scores: { printing: 4 }
  },
  {
    name: 'FM Transmitter',
    date: '2013-06-01',
    keywords: ['Hardware', 'Analog Electronics', 'RF Design', 'Deadbug Soldering', 'Audio'],
    description: 'A simple, battery-powered monophonic FM transmitter built "deadbug-style" with discrete components, designed to broadcast audio from a device like a mp3 player to any standard FM radio receiver.',
    srcType: 'image',
    status: 'Completed',
    src: 'fm-transmitter/images/IMG_3963.jpg',
    routeName: 'fm-transmitter',
    scores: { hardware: 3 }
  },
  {
    name: 'Goalie Rotation Timer',
    date: '2023-12-19',
    keywords: ['Hardware', 'Software', 'Embedded Systems', 'ESP32', 'Sports'],
    description: "A portable, ESP32-based timer with a display and buzzer, prototyped to automate goalie rotation intervals during football games.",
    srcType: 'video',
    status: 'Proof of Concept',
    src: 'goalie-rotation-timer/videos/cover.mp4',
    routeName: 'goalie-rotation-timer',
    scores: { hardware: 4, software: 2 }
  },
  {
    name: 'Foosball Goal Counter',
    date: '2021-04-08',
    keywords: ['Hardware', 'Software', 'Sensors', 'Sports', '3D Modeling'],
    description: 'An automated foosball goal counter that detects and logs goals using a physical ramp with a sensor assembly, displaying scores in real time.',
    status: 'Proof of Concept',
    src: 'foosball-goal-counter/videos/cover.mp4',
    srcType: 'video',
    routeName: 'foosball-goal-counter',
    scores: { hardware: 4, software: 2, printing: 4 }
  },
  {
    name: "Rita's Garage Door Remote",
    date: '2024-06-29',
    keywords: ['Hardware', '3D Modeling', 'Power Management'],
    description: 'A custom 3D-printed enclosure with integrated Li-ion battery and charging module to convert a coin cell powered garage remote into a rechargeable device.',
    status: 'Completed',
    srcType: 'image',
    src: 'comando-rita/images/PXL_20240818_233012353.jpg',
    routeName: 'comando-rita',
    scores: { hardware: 2, printing: 4 }
  },
  {
    name: 'Battery Charger',
    date: '2024-09-11',
    keywords: ['Hardware', 'PCB Design', 'Power Management'],
    description: 'A compact Li-ion charging module designed as a reusable power block for battery powered projects, with integrated charging, protection, and safe USB bypass.',
    status: 'Completed',
    srcType: 'image',
    src: 'bat-charger/images/cover.jpg',
    routeName: 'bat-charger',
    scores: { hardware: 2 }
  },
  {
    name: 'Dumbledoor',
    date: '2024-09-12',
    keywords: ['Hardware', 'Software', 'Reverse Engineering', 'Intercom', 'Smart Home'],
    description: "A not-too-invasive hardware hack that adds smart capabilities, like keyless entry, to a traditional apartment intercom system.",
    status: 'Ongoing',
    srcType: 'video',
    src: 'dumb-le-door/videos/PXL_20250902_143514640.mp4',
    routeName: 'dumb-le-door',
    scores: { hardware: 4, software: 4 },
    favourite: 1
  },
  {
    name: 'Better Courts',
    date: '2022-04-30',
    keywords: ['Software', 'Web App', 'API Integration', 'Reverse Engineering', 'Sports'],
    description: 'A faster, simplified alternative interface for booking football and padel courts, built on top of the AirCourts API.',
    status: 'Deprecated',
    srcType: 'image',
    src: 'better-courts/images/cover.jpg',
    routeName: 'better-courts',
    scores: { software: 4 }
  },
  {
    name: 'What The Fuzz!',
    date: '2015-12-22',
    keywords: ['Hardware', 'Audio', 'Guitar Effects'],
    description: 'A handmade fuzz/distortion guitar pedal built from scratch on a custom PCB, featuring switchable diode clipping options for a wide range of tones.',
    status: 'Completed',
    srcType: 'image',
    src: 'wtf/images/cover.jpg',
    routeName: 'wtf',
    scores: { hardware: 4 }
  },
  {
    name: 'Mondays',
    date: '2020-03-12',
    keywords: ['Software', 'Web App', 'Data Tracking', 'Sports'],
    description: 'An app to record and analyze stats for our weekly soccer games, including goals, assists, wins, and personalized user results.',
    status: 'Completed',
    src: 'mondays/videos/cover.mp4',
    srcType: 'video',
    routeName: 'mondays',
    scores: { software: 4 }
  },
  {
    name: 'Things',
    date: '2024-03-20',
    keywords: ['Software', 'Web App', 'Inventory Management', 'Organization'],
    description: 'A web app to create a personal digital inventory of items/parts in storage boxes, drawers, and cabinets, making it easy to find where things are.',
    status: 'Ongoing',
    srcType: 'video',
    src: 'things/videos/cover.mp4',
    routeName: 'things',
    scores: { software: 5 },
    favourite: 2
  }
];

export function getProjectByRouteName(routeName: string): Project | undefined {
  return projectData.find(project => project.routeName === routeName);
}

/** every visible version in the project's family, oldest first - just the project itself when it has no family */
export function getProjectVersions(routeName: string): Project[] {
  const project = getProjectByRouteName(routeName);
  if (!project) return [];
  if (!project.family) return [project];
  return projectData
    .filter(p => p.family === project.family && (!p.hidden || p === project))
    .sort((a, b) => a.date.localeCompare(b.date));
}
