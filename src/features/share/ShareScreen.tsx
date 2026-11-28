// Shown when another app shares text into MindPin (R1.1 to R1.4): the Save sheet with the
// location filled in. After Save or Cancel the user goes back to the app they came from, and
// MindPin is left on Home for the next time it is opened. Opening this screen's address with
// nothing shared only shows a message: a link from outside cannot supply the text.
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ScreenMessage } from '../../ui/ScreenMessage';
import { SaveSheet } from '../save/SaveSheet';
import { returnToSender, takeWaitingShare, watchShares, collectShare } from './shareInbox';

export function ShareScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  // Taken once when the screen opens; a second share while it is open replaces it.
  const [share, setShare] = useState(takeWaitingShare);
  const [round, setRound] = useState(0);

  useEffect(
    () =>
      watchShares(() => {
        if (!collectShare()) return;
        setShare(takeWaitingShare());
        setRound((value) => value + 1);
      }),
    [],
  );

  const leave = () => {
    // Home first, so that is what MindPin shows when it is opened again.
    router.dismissTo('/');
    returnToSender();
  };

  if (!share) {
    return (
      <ScreenMessage
        message={t('save:share.nothing')}
        backLabel={t('save:share.back')}
        onBack={() => router.dismissTo('/')}
        topInset={insets.top}
      />
    );
  }
  return (
    <SaveSheet key={round} sharedText={share.text} sourceApp={share.sourceApp} onClose={leave} />
  );
}
