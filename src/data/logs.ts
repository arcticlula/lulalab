export interface Log {
  name: string;
  date: string;
  keywords: string[];
  description: string;
  src: string;
  srcType: 'image' | 'video';
  routeName: string;
  componentName: string;
  /** keeps the entry out of the /logs feed and its tree */
  hidden?: boolean;
  /** routeName of the project version this log belongs to */
  project?: string;
}

export const logData: Log[] = [
  {
    name: 'PS1 Soundscope on the TV',
    date: '2026-12-03',
    keywords: ['Software', 'Android', 'Audio', 'Retro Gaming'],
    description: 'Making my TV an AirPlay speaker that draws SoundScope from whatever the Mac plays - a fork of an open source receiver, the C effects at the PS1\'s full size, and what went wrong on the way.',
    src: '',
    srcType: 'image',
    routeName: 'ps1-soundscope-tv',
    componentName: 'PS1SoundscopeTv',
    project: 'soundscope',
  },
  {
    name: 'PS1 Soundscope Analysis',
    date: '2026-12-01',
    keywords: ['Software', 'Reverse Engineering', 'MIPS', 'Emulation', 'Retro Gaming', 'Audio'],
    description: 'Dumping my PS1\'s BIOS through a memory card exploit, reading the CD player\'s visualizer out of it and checking every frame - plus the MIPS quirks and the 32-bit overflow that came along.',
    src: '',
    srcType: 'image',
    routeName: 'ps1-soundscope-analysis',
    componentName: 'PS1SoundscopeAnalysis',
    project: 'soundscope',
  },
  {
    name: 'PS2 Multi-Tappy - Build Log #1',
    date: '2026-11-24',
    keywords: ['Hardware', 'PCB', 'Assembly', 'Debugging', 'Retro Gaming'],
    description: 'The Multi-Tappy boards arrived - first power-up and first tests.',
    src: '',
    srcType: 'image',
    routeName: 'ps2-multitap-first-tests',
    componentName: 'PS2MultitapFirstTests',
    project: 'ps2-multitap',
    hidden: true,
  },
  {
    name: 'PS2 Multi-Tappy - Proof of Concept',
    date: '2026-10-22',
    keywords: ['Software', 'Embedded C', 'Reverse Engineering', 'Retro Gaming'],
    description: 'An sd2psx and a BlueRetro receiver splitting a PS2 multitap between them, with no wire in between - the test that started the Multi-Tappy board.',
    src: '',
    srcType: 'image',
    routeName: 'ps2-multitap-poc',
    componentName: 'PS2MultitapPoc',
    project: 'ps2-multitap',
  },
  {
    name: 'Netscore V3 - Build Log #2',
    date: '2026-09-27',
    keywords: ['Hardware', 'Power', 'Debugging', 'Oscilloscope'],
    description: 'Probing the battery and the power rails with the scope - the screenshots turned back into data you can zoom through.',
    src: '',
    srcType: 'image',
    routeName: 'netscore-v3-power',
    componentName: 'NetscoreV3Power',
    project: 'netscore-v3',
    hidden: true,
  },
  {
    name: 'Netscore V3 - Build Log #1',
    date: '2026-08-22',
    keywords: ['Hardware', 'PCB', 'Assembly', 'Soldering', 'Debugging'],
    description: 'First assembly of the Netscore V3 boards - there is always something to fix in a new version, let\'s hope the fixes are minor.',
    src: '',
    srcType: 'image',
    routeName: 'netscore-v3-assembly',
    componentName: 'NetscoreV3Assembly',
    project: 'netscore-v3',
  },
  {
    name: 'Walkman Battery Replacement',
    date: '2025-12-17',
    keywords: ['Hardware', 'Software', 'Web App', 'BLE', 'Upcycling', 'Lighting', '3D Modeling'],
    description: 'A diffused ambient light built from repurposed materials, controlled directly from any modern web browser using the Web Bluetooth API.',
    src: 'mood-light/videos/PXL_20250911_232403363.mp4',
    srcType: 'video',
    routeName: 'walkman-battery-replacement',
    componentName: 'Walkman',
    hidden: true,
  },
  {
    name: 'Dumbledoor - Build Log #1',
    date: '2025-09-02',
    keywords: ['Hardware', 'Reverse Engineering', 'Intercom', 'Oscilloscope'],
    description: 'Working out what each wire on the intercom\'s screw terminal carries, one trip downstairs at a time - the scope captures turned back into data you can zoom through.',
    src: '',
    srcType: 'image',
    routeName: 'dumb-le-door-pinout',
    componentName: 'DumbLeDoorPinout',
    project: 'dumb-le-door',
  }
];

export function getLogByRouteName(routeName: string): Log | undefined {
  return logData.find(log => log.routeName === routeName);
}

/** visible logs for a project - hidden ones have no anchor in the feed */
export function getLogsByProject(routeName: string): Log[] {
  return logData.filter(log => log.project === routeName && !log.hidden);
}
