export type ScopeChannelId = 'CH1' | 'CH2';

/** one channel of a capture - a min/max pair per screen column, null where nothing was drawn */
export interface IScopeChannel {
  id: ScopeChannelId;
  voltsPerDiv: number;
  /** one ADC code, in volts */
  step: number;
  min: (number | null)[];
  max: (number | null)[];
  /** [start, end) column ranges filled in rather than read off the screen */
  estimated: [number, number][];
}

/** a scope screenshot digitized by tools/scope2json */
export interface IScopeCapture {
  id: string;
  source: string;
  timePerDiv: number;
  delay: number;
  /** column i is at t0 + i * dt seconds, the trigger at t = 0 */
  t0: number;
  dt: number;
  trigger?: { source: ScopeChannelId; slope: 'rising' | 'falling'; level: number };
  channels: IScopeChannel[];
  readouts?: Record<string, number | string>;
}

export interface IScopeView {
  key: string;
  label: string;
  /** json paths - several only when they are the same acquisition at different timebases, the finest is drawn on top */
  captures: string[];
  /** probe names shown in place of CH1/CH2 */
  channels?: Partial<Record<ScopeChannelId, string>>;
}
