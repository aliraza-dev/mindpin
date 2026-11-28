import { readMapsAvailable } from './buildFlags';

describe('MAPS_AVAILABLE build flag (design.md: Maps)', () => {
  it('is on for Android only when the build was given a maps key', () => {
    expect(readMapsAvailable({ androidMapsKeySet: true }, 'android')).toBe(true);
    expect(readMapsAvailable({ androidMapsKeySet: false }, 'android')).toBe(false);
    expect(readMapsAvailable({}, 'android')).toBe(false);
    expect(readMapsAvailable(undefined, 'android')).toBe(false);
    expect(readMapsAvailable({ androidMapsKeySet: 'true' }, 'android')).toBe(false);
  });

  it('is on for iOS, where Apple Maps needs no key', () => {
    expect(readMapsAvailable(undefined, 'ios')).toBe(true);
  });

  it('is off anywhere else', () => {
    expect(readMapsAvailable({ androidMapsKeySet: true }, 'web')).toBe(false);
  });
});
