import { ShareScreen } from '../src/features/share/ShareScreen';

// Opened by MindPin itself when another app shares text into it. This address can also be
// opened from outside the app; it then has no shared text and only shows a message.
// Expo Router requires a default export for route files.
export default function ShareRoute() {
  return <ShareScreen />;
}
