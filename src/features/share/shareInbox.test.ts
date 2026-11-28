// T047: what other apps share into MindPin (R1.1 to R1.3).
import { ShareInboxNative } from '../../../modules/share-inbox';
import {
  cleanShare,
  collectShare,
  MAX_SHARED_TEXT,
  returnToSender,
  takeWaitingShare,
  watchShares,
} from './shareInbox';

jest.mock('../../../modules/share-inbox', () => ({
  ShareInboxNative: {
    takeShare: jest.fn(),
    returnToSender: jest.fn(),
    addListener: jest.fn(),
  },
}));

const native = ShareInboxNative as unknown as {
  takeShare: jest.Mock;
  returnToSender: jest.Mock;
  addListener: jest.Mock;
};

describe('cleanShare', () => {
  it('keeps the text and the name of the app it came from', () => {
    expect(
      cleanShare({ text: 'https://maps.google.com/?q=1,2', sourceApp: 'com.whatsapp' }),
    ).toEqual({
      text: 'https://maps.google.com/?q=1,2',
      sourceApp: 'com.whatsapp',
    });
  });

  it('cuts text that is too long', () => {
    const share = cleanShare({ text: 'a'.repeat(MAX_SHARED_TEXT + 500), sourceApp: null });
    expect(share?.text).toHaveLength(MAX_SHARED_TEXT);
  });

  it('drops a sender that is not an app package name', () => {
    for (const sourceApp of ['<script>', 'com.whatsapp; DROP', 'x'.repeat(200), 42, 'whatsapp']) {
      expect(cleanShare({ text: 'hello', sourceApp })?.sourceApp).toBeNull();
    }
  });

  it('is nothing when there is no usable text', () => {
    expect(cleanShare(null)).toBeNull();
    expect(cleanShare('text')).toBeNull();
    expect(cleanShare({ text: '   ' })).toBeNull();
    expect(cleanShare({ text: 42 })).toBeNull();
  });
});

describe('collecting a share', () => {
  beforeEach(() => jest.clearAllMocks());

  it('holds the share for the share screen, which takes it once', () => {
    native.takeShare.mockReturnValue({ text: 'geo:1,2', sourceApp: 'com.whatsapp' });
    expect(collectShare()).toBe(true);
    expect(takeWaitingShare()).toEqual({ text: 'geo:1,2', sourceApp: 'com.whatsapp' });
    expect(takeWaitingShare()).toBeNull();
  });

  it('says there is none when nothing was shared, or the phone fails to answer', () => {
    native.takeShare.mockReturnValue(null);
    expect(collectShare()).toBe(false);
    native.takeShare.mockImplementation(() => {
      throw new Error('gone');
    });
    expect(collectShare()).toBe(false);
    expect(takeWaitingShare()).toBeNull();
  });

  it('listens for later shares and can stop', () => {
    const remove = jest.fn();
    native.addListener.mockReturnValue({ remove });
    const onShare = jest.fn();
    const stop = watchShares(onShare);
    expect(native.addListener).toHaveBeenCalledWith('onShare', onShare);
    stop();
    expect(remove).toHaveBeenCalledTimes(1);
  });

  it('goes back to the sending app, and reports failure without throwing', () => {
    native.returnToSender.mockReturnValue(true);
    expect(returnToSender()).toBe(true);
    native.returnToSender.mockImplementation(() => {
      throw new Error('gone');
    });
    expect(returnToSender()).toBe(false);
  });
});
