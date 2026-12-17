export interface IMedia {
  type: 'image' | 'video';
  src: string;
  description?: string;
  linkTo?: string;
  linkLabel?: string;
}

export type ModelSize = 'small' | 'big';

/** a box in the frame the parts are placed into (assembly mm), before any
 * orientation - every surface inside it is tinted, whichever part it belongs to,
 * so a clash lights up on both sides at once */
export interface IHighlight {
  min: { x: number; y: number; z: number };
  max: { x: number; y: number; z: number };
  colorHex?: string;
}

export interface IModel {
  label: string;
  key: string;
  src: string;
  /** same model with no components on it - enables the "Bare board" toggle */
  bareSrc?: string;
  /** mirrored halves of a part that exists twice in the unit - both present
   * enables the "Side" toggle, which falls back to src wherever one is missing */
  leftSrc?: string;
  rightSrc?: string;
  /** the version its category opens on - without one the last version is picked */
  isDefault?: boolean;
  /** which size of the part this version belongs to - a category holding both
   * sizes gets a "Size" toggle that narrows its versions to one */
  size?: ModelSize;
  /** as an assembly child: starts unchecked in the part list - still there to
   * toggle on, just not part of the view the assembly opens on */
  defaultHidden?: boolean;
  /** as an assembly child: only loads in this variant of the assembly - parts
   * without one are in every variant. An assembly naming more than one gets a
   * "Variant" radio, listed and opening in the order they first appear */
  variant?: string;
  /** as an assembly child: merges with every sibling sharing this string into
   * one row in the Parts list, under it as the label, toggling all of them together */
  partGroup?: string;
  colorHex?: string;
  opacity?: number;
  /** placement into a shared assembly frame - applied before the explode offsets */
  scale?: number | { x: number; y: number; z: number };
  position?: { x: number; y: number; z: number };
  /** degrees, applied around the model's own origin */
  rotation?: { x: number; y: number; z: number };
  explodeOffset?: { x: number; y: number; z: number };
  explodeRotation?: { x: number; y: number; z: number };
  rotationPivot?: { x: number; y: number; z: number };
  /** regions to tint on this version, see IHighlight */
  highlights?: IHighlight[];
}

export interface ICascadeCategory {
  label: string;
  key: string;
  children?: Array<ICascadeCategory | IModel>;
  isGroup?: boolean;
  /** the version its category opens on - without one the last version is picked */
  isDefault?: boolean;
  /** which size of the part this version belongs to, see IModel */
  size?: ModelSize;
  /** as an assembly child: starts unchecked in the part list, see IModel */
  defaultHidden?: boolean;
  /** as an assembly child: the variant it belongs to, see IModel */
  variant?: string;
  src?: string;
  bareSrc?: string;
  leftSrc?: string;
  rightSrc?: string;
  mtl?: string;
  colorHex?: string;
  opacity?: number;
  /** placement into a shared assembly frame - applied before the explode offsets */
  scale?: number | { x: number; y: number; z: number };
  position?: { x: number; y: number; z: number };
  /** degrees, applied around the model's own origin */
  rotation?: { x: number; y: number; z: number };
  explodeOffset?: { x: number; y: number; z: number };
  explodeRotation?: { x: number; y: number; z: number };
  rotationPivot?: { x: number; y: number; z: number };
  /** regions to tint, see IHighlight - on a category, every version without its own uses them */
  highlights?: IHighlight[];
  /** degrees - turns the whole model around the world origin once loaded, so
   * every version under it turns alike and they keep the frame they share */
  orientation?: { x: number; y: number; z: number };
  /** where the camera opens, as a direction from the model's centre - (1, 1, 1)
   * when left out. Switching version, size or bare keeps the user's view */
  view?: { x: number; y: number; z: number };
}