// T047: the screen a share opens (R1.2 to R1.4).
import { render, screen, fireEvent } from '@testing-library/react-native';
import { Text } from 'react-native';

import { initI18n } from '../../i18n';
import { ShareScreen } from './ShareScreen';
import { returnToSender, takeWaitingShare } from './shareInbox';

const mockRouter = { back: jest.fn(), push: jest.fn(), dismissTo: jest.fn() };
jest.mock('expo-router', () => ({ useRouter: () => mockRouter }));
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));
jest.mock('./shareInbox', () => ({
  takeWaitingShare: jest.fn(),
  collectShare: jest.fn(),
  watchShares: jest.fn(() => () => {}),
  returnToSender: jest.fn(),
}));
// The Save sheet has its own tests; here it shows what it was given and can be closed.
jest.mock('../save/SaveSheet', () => {
  const { Pressable, Text: MockText } =
    jest.requireActual<typeof import('react-native')>('react-native');
  return {
    SaveSheet: (props: {
      sharedText: string;
      sourceApp: string | null;
      onClose: (r: string) => void;
    }) => (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="close"
        onPress={() => props.onClose('saved')}
      >
        <MockText>{`${props.sharedText} from ${props.sourceApp}`}</MockText>
      </Pressable>
    ),
  };
});

describe('ShareScreen', () => {
  beforeAll(async () => {
    await initI18n('en');
  });
  beforeEach(() => jest.clearAllMocks());

  it('opens the Save sheet with what was shared, then returns to the other app', async () => {
    (takeWaitingShare as jest.Mock).mockReturnValue({ text: 'geo:1,2', sourceApp: 'com.whatsapp' });
    await render(<ShareScreen />);
    expect(screen.getByText('geo:1,2 from com.whatsapp')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'close' }));
    // MindPin is left on Home, and the user is back in the app they shared from (R1.3).
    expect(mockRouter.dismissTo).toHaveBeenCalledWith('/');
    expect(returnToSender).toHaveBeenCalledTimes(1);
  });

  it('only shows a message when the address is opened with nothing shared', async () => {
    (takeWaitingShare as jest.Mock).mockReturnValue(null);
    await render(
      <>
        <ShareScreen />
        <Text>end</Text>
      </>,
    );
    expect(screen.getByText(/Nothing was shared/)).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Go to Home' }));
    expect(mockRouter.dismissTo).toHaveBeenCalledWith('/');
    expect(returnToSender).not.toHaveBeenCalled();
  });
});
