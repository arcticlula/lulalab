import { IScopeCapture } from '../models/scope';

// shared by every viewer, so a log scrolled back into view doesn't fetch again
const captures = new Map<string, Promise<IScopeCapture>>();

export function loadCapture(src: string): Promise<IScopeCapture> {
  let capture = captures.get(src);
  if (!capture) {
    capture = fetch(src).then((res) => {
      if (!res.ok) throw new Error(`${src}: ${res.status}`);
      return res.json() as Promise<IScopeCapture>;
    });
    // a failed request is retried next time instead of staying cached
    capture.catch(() => captures.delete(src));
    captures.set(src, capture);
  }
  return capture;
}

/** 1, 2 or 5 times a power of ten, whichever is nearest to raw */
export function niceStep(raw: number): number {
  const pow = Math.pow(10, Math.floor(Math.log10(raw)));
  const f = raw / pow;
  return (f < 1.5 ? 1 : f < 3.5 ? 2 : f < 7.5 ? 5 : 10) * pow;
}

/** decimals needed to tell apart values one step apart */
export function decimalsFor(step: number): number {
  return Math.max(0, Math.ceil(-Math.log10(step) - 1e-9));
}
