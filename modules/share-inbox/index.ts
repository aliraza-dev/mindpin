// Text another app shared into MindPin through Android's share menu (R1.1). The native side
// holds the text until the app takes it; nothing is logged.
import { requireOptionalNativeModule } from 'expo';

export type NativeShare = { text?: string | null; sourceApp?: string | null };

export type ShareInboxNativeModule = {
  // The share waiting to be saved, or null. Each share is handed over once.
  takeShare(): NativeShare | null;
  // Puts MindPin behind the app the share came from. False when that could not be done.
  returnToSender(): boolean;
  // "onShare" fires when a share arrives while the app is open. It carries nothing.
  addListener(event: 'onShare', listener: () => void): { remove(): void };
};

// Null where the native code is not in the build: an older build, Expo Go, tests, iOS, web.
export const ShareInboxNative = requireOptionalNativeModule<ShareInboxNativeModule>('ShareInbox');
