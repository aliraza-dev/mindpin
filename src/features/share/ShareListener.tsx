// Watches for text shared into MindPin and opens the share screen for it (R1.2): once when
// the app starts, for the share that opened it, and again for any share that arrives while
// the app is open. It draws nothing.
import { usePathname, useRouter } from 'expo-router';
import { useEffect, useRef } from 'react';

import { collectShare, watchShares } from './shareInbox';

export function ShareListener() {
  const router = useRouter();
  const pathname = usePathname();
  const onShareScreen = useRef(false);

  useEffect(() => {
    onShareScreen.current = pathname === '/share';
  }, [pathname]);

  useEffect(() => {
    const open = () => {
      // The share screen takes a new share itself while it is open.
      if (onShareScreen.current) return;
      if (collectShare()) router.push('/share');
    };
    open();
    return watchShares(open);
  }, [router]);

  return null;
}
