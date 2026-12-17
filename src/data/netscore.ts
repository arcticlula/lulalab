import { ICascadeCategory, IModel, ModelSize } from '../models/media';

// shared board files for all three Netscore pages; each page opens on its own revisions
const PCB_DIR = 'netscore-common/models/pcb';

export type NetscoreGeneration = 1 | 2 | 3;

// the display each generation ended up on - V2 started small and moved to the 0.8in digits, V3 only ever had those
const GENERATION_SIZE: Record<NetscoreGeneration, ModelSize> = { 1: 'small', 2: 'big', 3: 'big' };

type Revision = {
  label: string;
  generation: NetscoreGeneration;
  /** file name without the extension */
  file: string;
  /** a -bare.glb sits next to it */
  bare?: boolean;
  /** a board with revisions in both sizes gets the viewer's Size toggle */
  size?: ModelSize;
  /** the pages that list it - every generation when left out */
  generations?: NetscoreGeneration[];
  /** brings an export on another convention into the frame the rest share */
  placement?: Pick<IModel, 'scale' | 'position'>;
};

type Board = {
  key: string;
  label: string;
  /** the pages that list it - every generation when left out */
  generations?: NetscoreGeneration[];
  /** how the viewer stands the board up and looks at it on opening, see ICascadeCategory */
  view?: Pick<ICascadeCategory, 'orientation' | 'view'>;
  revisions: Revision[];
};

const boards: Board[] = [
  {
    key: 'main-board',
    label: 'Main Board',
    revisions: [
      { label: '1.0', generation: 1, file: 'main-board-v1.0', bare: true },
      { label: '2.0', generation: 2, file: 'main-board-v2.0', bare: true },
      { label: '3.0', generation: 3, file: 'main-board-v3.0', bare: true }
    ]
  },
  {
    key: 'display-board',
    label: 'Display Board',
    // stood up so digits face -Y, reading upright, and viewed from the front
    view: { orientation: { x: 90, y: 0, z: 0 }, view: { x: 0.4, y: -1, z: 0.3 } },
    revisions: [
      // never saved separately from 1.1, so there is no bare export of it
      { label: '1.0', generation: 1, size: 'small', file: 'display-board-small-v1.0' },
      { label: '1.1', generation: 1, size: 'small', file: 'display-board-small-v1.1', bare: true },
      { label: '2.0', generation: 2, size: 'small', file: 'display-board-small-v2.0', bare: true },
      // the one wrl2glb export: inches around the board centre, where the rest are KiCad metres centred at (100, -100)mm
      {
        label: '3.0', generation: 3, size: 'small', file: 'display-board-small-v3.0', bare: true,
        placement: { scale: 0.0254, position: { x: 0.1, y: -0.1, z: 0 } }
      },
      { label: '2.0', generation: 2, size: 'big', generations: [2, 3], file: 'display-board-big-v2.0', bare: true },
      { label: '3.0', generation: 3, size: 'big', generations: [2, 3], file: 'display-board-big-v3.0', bare: true }
    ]
  },
  {
    // fixes the 0.8in digits placed with the 0.2in pinout on the V2 big display
    key: 'display-board-big-adapter',
    label: 'Display Board Big Adapter',
    generations: [2],
    revisions: [
      { label: '2.0', generation: 2, file: 'display-board-big-adapter-v2.0' }
    ]
  },
  {
    // lets a V2 display board plug into the V3 main board
    key: 'old-display-board-adapter',
    label: 'Old Display Board Adapter',
    generations: [3],
    revisions: [
      { label: '3.0', generation: 3, file: 'old-display-board-adapter-v3.0', bare: true }
    ]
  }
];

const listedOn = (generation: NetscoreGeneration) =>
  (item: { generations?: NetscoreGeneration[] }) => !item.generations || item.generations.includes(generation);

// M4-threaded glass suction-cup mount (41mm cup)
export function netscoreSuctionCupMount(key: string): IModel {
  return {
    key,
    label: 'Suction Cup',
    src: 'netscore-common/models/component/suction-cup-mount-41mm-v1.0.glb'
  };
}

function revisionModel(board: Board, r: Revision): IModel {
  return {
    key: `ns-pcb-${board.key}${r.size ? `-${r.size}` : ''}-v${r.label}`,
    label: r.label,
    src: `${PCB_DIR}/${r.file}.glb`,
    bareSrc: r.bare ? `${PCB_DIR}/${r.file}-bare.glb` : undefined,
    size: r.size,
    ...r.placement
  };
}

// every revision of one board, optionally in one size, as a viewer item for pages outside the Netscore family
export function netscoreBoardModel(boardKey: string, label: string, size?: ModelSize): ICascadeCategory {
  const board = boards.find(b => b.key === boardKey);
  if (!board) throw new Error(`no Netscore board ${boardKey}`);
  return {
    key: `ns-pcb-${board.key}`,
    label,
    ...board.view,
    children: board.revisions.filter(r => !size || r.size === size).map(r => revisionModel(board, r))
  };
}

export function netscorePcbModels(generation: NetscoreGeneration): ICascadeCategory {
  return {
    key: 'ns-pcb',
    label: 'PCB',
    children: boards
      .filter(listedOn(generation))
      .map(board => {
        const revisions = board.revisions.filter(listedOn(generation));

        // each size opens on the newest revision this generation shipped with
        const defaults = new Set([...new Set(revisions.map(r => r.size))].map(size => {
          const own = revisions.filter(r => r.size === size);
          return own.filter(r => r.generation <= generation).pop() ?? own[0];
        }));

        // the viewer opens the first flagged version, so this generation's size goes first
        const own = GENERATION_SIZE[generation];
        const ordered = [...revisions].sort((a, b) => Number(b.size === own) - Number(a.size === own));

        return {
          key: `ns-pcb-${board.key}`,
          label: board.label,
          ...board.view,
          children: ordered.map(r => ({ ...revisionModel(board, r), isDefault: defaults.has(r) }))
        };
      })
  };
}

// the V3 Main Unit with both enclosure versions - also shown on the Lulalab page
export function netscoreV3Assembly(): ICascadeCategory {
  return {
    key: 'ns3-assembly-big',
    label: 'Main Unit',
    // the front display faces -Y, so open on that side rather than the back
    view: { x: 0.5, y: -1, z: 0.6 },
    children: [
      {
        key: 'ns3-full-v1.0',
        label: 'v1.0',
        isGroup: true,
        children: [
          {
            key: 'ns3-asm-addon-volley-v1.0', label: 'Attachment', src: 'netscore-v3/models/assembly/v1.0/addon-volley-v1.0.stl',
            colorHex: '0xFAB601', explodeOffset: { x: 0, y: 0, z: 105 }
          },
          {
            key: 'ns3-asm-outer-top-v1.0', label: 'Top', partGroup: 'Top', src: 'netscore-v3/models/assembly/v1.0/outer-top-v1.0.stl',
            colorHex: '0x3AA65A', explodeOffset: { x: 0, y: 0, z: 75 }
          },
          {
            key: 'ns3-asm-top-anchors-out-v1.0', label: 'Top Anchors Out', partGroup: 'Top', src: 'netscore-v3/models/assembly/v1.0/outer-top-anchors-out-v1.0.stl',
            colorHex: '0xd6e5bd', explodeOffset: { x: 0, y: 0, z: 85 }
          },
          {
            key: 'ns3-asm-top-anchors-in-v1.0', label: 'Top Anchors In', partGroup: 'Top', src: 'netscore-v3/models/assembly/v1.0/outer-top-anchors-in-v1.0.stl',
            colorHex: '0xd6e5bd', explodeOffset: { x: 0, y: 0, z: 65 }
          },
          {
            key: 'ns3-asm-button-spacer-v1.1', label: 'Spacer', src: 'netscore-v3/models/assembly/v1.0/inner-button-spacer-v1.1.stl',
            colorHex: '0xf9e1a8', position: { x: 13.25, y: 0, z: 1.95 }, explodeOffset: { x: 0, y: 0, z: 38 }
          },
          {
            key: 'ns3-asm-main-board-v3.0', label: 'Main Board', src: 'netscore-common/models/pcb/main-board-v3.0.glb',
            scale: 1000, position: { x: -100, y: 100, z: 0.875 }, explodeOffset: { x: 0, y: 0, z: 25 }
          },
          {
            key: 'ns3-asm-display-front-v3.0', label: 'Display Front', src: 'netscore-common/models/pcb/display-board-big-v3.0.glb',
            scale: 1000, rotation: { x: 90, y: 0, z: 0 }, position: { x: -100, y: -20.255, z: 88 }, explodeOffset: { x: 0, y: -45, z: 0 }
          },
          {
            key: 'ns3-asm-display-back-v3.0', label: 'Display Back', src: 'netscore-common/models/pcb/display-board-big-v3.0.glb',
            scale: 1000, rotation: { x: 90, y: 180, z: 0 }, position: { x: 100, y: 20.255, z: 88 }, explodeOffset: { x: 0, y: 45, z: 0 }
          },
          {
            key: 'ns3-asm-speaker-scroll-left-v1.1', label: 'Speaker L.', src: 'netscore-v3/models/assembly/v1.0/inner-speaker-left-scroll-v1.1.stl',
            colorHex: '0xFAB601', explodeOffset: { x: -45, y: 0, z: 0 }
          },
          {
            key: 'ns3-asm-speaker-scroll-right-v1.1', label: 'Speaker R.', src: 'netscore-v3/models/assembly/v1.0/inner-speaker-right-scroll-v1.1.stl',
            colorHex: '0xFAB601', explodeOffset: { x: 45, y: 0, z: 0 }
          },
          {
            key: 'ns3-asm-inner-body-big-v2.0', label: 'Body', src: 'netscore-v3/models/assembly/v1.0/inner-body-big-v2.0.stl',
            colorHex: '0xff7f00', explodeOffset: { x: 0, y: 0, z: 0 }
          },
          {
            key: 'ns3-asm-cell-holder-v1.0', label: 'Cell Holder', src: 'netscore-v3/models/assembly/v1.0/inner-body-cell-holder-v1.0.stl',
            colorHex: '0x83BC68', position: { x: 0, y: 0, z: 10 }, explodeOffset: { x: 0, y: 0, z: 10 }
          },
          {
            key: 'ns3-asm-outer-bottom-v1.0', label: 'Bottom', src: 'netscore-v3/models/assembly/v1.0/outer-bottom-v1.0.stl',
            colorHex: '0x3AA65A', explodeOffset: { x: 0, y: 0, z: -55 }
          }
        ]
      },
      {
        key: 'ns3-full-v2.0',
        label: 'v2.0',
        isGroup: true,
        children: [
          {
            key: 'ns3-asm-addon-volley-left-v2.0', label: 'Attachment L.', partGroup: 'Attachment', src: 'netscore-v3/models/assembly/v2.0/addon-volley-left-v1.1.stl',
            colorHex: '0xFAB601', explodeOffset: { x: 0, y: 0, z: 105 }
          },
          {
            key: 'ns3-asm-addon-volley-right-v2.0', label: 'Attachment R.', partGroup: 'Attachment', src: 'netscore-v3/models/assembly/v2.0/addon-volley-right-v1.1.stl',
            colorHex: '0xFAB601', explodeOffset: { x: 0, y: 0, z: 105 }
          },
          {
            key: 'ns3-asm-outer-top-dual-v2.0', label: 'Top', partGroup: 'Top', variant: 'Dual', src: 'netscore-v3/models/assembly/v2.0/dual/outer-top-v1.2.stl',
            colorHex: '0x3AA65A', explodeOffset: { x: 0, y: 0, z: 75 }
          },
          {
            key: 'ns3-asm-outer-top-single-v2.0', label: 'Top', partGroup: 'Top', variant: 'Single', src: 'netscore-v3/models/assembly/v2.0/single/outer-top-single-v1.2.stl',
            colorHex: '0x3AA65A', explodeOffset: { x: 0, y: 0, z: 75 }
          },
          {
            key: 'ns3-asm-top-anchors-out-v2.0', label: 'Top Anchors Out', partGroup: 'Top', src: 'netscore-v3/models/assembly/v2.0/outer-top-anchors-out-v1.0.stl',
            colorHex: '0xd6e5bd', explodeOffset: { x: 0, y: 0, z: 85 }
          },
          {
            key: 'ns3-asm-top-anchors-in-v2.0', label: 'Top Anchors In', partGroup: 'Top', src: 'netscore-v3/models/assembly/v2.0/outer-top-anchors-in-v1.0.stl',
            colorHex: '0xd6e5bd', explodeOffset: { x: 0, y: 0, z: 65 }
          },
          {
            key: 'ns3-asm-button-spacer-v2.0', label: 'Spacer', src: 'netscore-v3/models/assembly/v2.0/inner-button-spacer-v1.1.1.stl',
            colorHex: '0xf9e1a8', position: { x: 13.25, y: 0, z: 1.95 }, explodeOffset: { x: 0, y: 0, z: 38 }
          },
          {
            key: 'ns3-asm-main-board-v2.0', label: 'Main Board', src: 'netscore-common/models/pcb/main-board-v3.0.glb',
            scale: 1000, position: { x: -100, y: 100, z: 0.875 }, explodeOffset: { x: 0, y: 0, z: 25 }
          },
          {
            key: 'ns3-asm-display-front-v2.0', label: 'Display Front', src: 'netscore-common/models/pcb/display-board-big-v3.0.glb',
            scale: 1000, rotation: { x: 90, y: 0, z: 0 }, position: { x: -100, y: -20.255, z: 88 }, explodeOffset: { x: 0, y: -45, z: 0 }
          },
          {
            key: 'ns3-asm-display-back-v2.0', label: 'Display Back', variant: 'Dual', src: 'netscore-common/models/pcb/display-board-big-v3.0.glb',
            scale: 1000, rotation: { x: 90, y: 180, z: 0 }, position: { x: 100, y: 20.255, z: 88 }, explodeOffset: { x: 0, y: 45, z: 0 }
          },
          {
            key: 'ns3-asm-back-plate-v2.0', label: 'Back Plate', variant: 'Single', src: 'netscore-v3/models/assembly/v2.0/single/back-plate-v1.1.stl',
            colorHex: '0xFAB601', explodeOffset: { x: 0, y: 45, z: 0 }
          },
          {
            key: 'ns3-asm-speaker-scroll-left-dual-v2.0', label: 'Speaker L', variant: 'Dual', src: 'netscore-v3/models/assembly/v2.0/dual/inner-speaker-left-scroll-v1.21.stl',
            colorHex: '0xFAB601', explodeOffset: { x: -45, y: 0, z: 0 }
          },
          {
            key: 'ns3-asm-speaker-left-single-v2.0', label: 'Speaker L', variant: 'Single', src: 'netscore-v3/models/assembly/v2.0/single/inner-speaker-left-v1.21.stl',
            colorHex: '0xFAB601', explodeOffset: { x: -45, y: 0, z: 0 }
          },
          {
            key: 'ns3-asm-speaker-scroll-right-dual-v2.0', label: 'Speaker R', variant: 'Dual', src: 'netscore-v3/models/assembly/v2.0/dual/inner-speaker-right-scroll-v1.21.stl',
            colorHex: '0xFAB601', explodeOffset: { x: 45, y: 0, z: 0 }
          },
          {
            key: 'ns3-asm-speaker-scroll-right-single-v2.0', label: 'Speaker R', variant: 'Single', src: 'netscore-v3/models/assembly/v2.0/single/inner-speaker-right-scroll-v1.21.stl',
            colorHex: '0xFAB601', explodeOffset: { x: 45, y: 0, z: 0 }
          },
          {
            key: 'ns3-asm-inner-body-v2.4', label: 'Body', src: 'netscore-v3/models/assembly/v2.0/inner-body-v2.4.stl',
            colorHex: '0xff7f00', explodeOffset: { x: 0, y: 0, z: 0 }
          },
          {
            key: 'ns3-asm-outer-bottom-dual-v2.0', label: 'Bottom', variant: 'Dual', src: 'netscore-v3/models/assembly/v2.0/dual/outer-bottom-v1.1.stl',
            colorHex: '0x3AA65A', explodeOffset: { x: 0, y: 0, z: -55 }
          },
          {
            key: 'ns3-asm-outer-bottom-single-v2.0', label: 'Bottom', variant: 'Single', src: 'netscore-v3/models/assembly/v2.0/single/outer-bottom-single-v1.1.stl',
            colorHex: '0x3AA65A', explodeOffset: { x: 0, y: 0, z: -55 }
          }
        ]
      }
    ]
  };
}
