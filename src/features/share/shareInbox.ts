// What other apps share into MindPin (R1.1 to R1.3). Everything from outside is untrusted:
// the text is cut to a fixed length, and the name of the sending app is kept only when it
// looks like an app's package name. The text is held in memory, never in a screen address,
// and never logged.
import { ShareInboxNative } from '../../../modules/share-inbox';

// Shared text is read up to this length (design.md).
export const MAX_SHARED_TEXT = 4000;

export type IncomingShare = { text: string; sourceApp: string | null };

const PACKAGE_NAME = /^[A-Za-z][A-Za-z0-9_]*(\.[A-Za-z0-9_]+)+$/;

// Checks what the native side handed over. Null when there is nothing usable in it.
export function cleanShare(raw: unknown): IncomingShare | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const { text, sourceApp } = raw as { text?: unknown; sourceApp?: unknown };
  if (typeof text !== 'string' || text.trim() === '') return null;
  const sender =
    typeof sourceApp === 'string' && sourceApp.length <= 100 && PACKAGE_NAME.test(sourceApp)
      ? sourceApp
      : null;
  return { text: text.slice(0, MAX_SHARED_TEXT), sourceApp: sender };
}

// The share the Save sheet is about to show. Kept here, not in the screen's address, so the
// shared text never appears in a link and a link from outside cannot supply it.
let waiting: IncomingShare | null = null;

// Asks the phone for a share that has arrived, and holds it for the share screen. True when
// there is one.
export function collectShare(): boolean {
  let raw: unknown = null;
  try {
    raw = ShareInboxNative?.takeShare() ?? null;
  } catch {
    raw = null;
  }
  const share = cleanShare(raw);
  if (share) waiting = share;
  return share !== null;
}

// Hands the held share to the share screen, once.
export function takeWaitingShare(): IncomingShare | null {
  const share = waiting;
  waiting = null;
  return share;
}

// Calls back when a share arrives while the app is open. Returns how to stop listening.
export function watchShares(onShare: () => void): () => void {
  const subscription = ShareInboxNative?.addListener('onShare', onShare);
  return () => subscription?.remove();
}

// Goes back to the app the share came from (R1.3). False when the phone could not do it.
export function returnToSender(): boolean {
  try {
    return ShareInboxNative?.returnToSender() ?? false;
  } catch {
    return false;
  }
}
