// "Take me there" from a typed name (R6.6).
import type { Memory } from '../../db/memories';
import type { SearchResult } from '../../db/search';
import { MAX_PLACE_CHOICES, takeMeThere } from './takeMeThere';

const memory = (overrides: Partial<Memory>): Memory => ({
  id: 'm',
  type: 'place',
  personId: 'p1',
  placeId: null,
  title: 'Home',
  lat: 31.5,
  lng: 74.3,
  address: null,
  notes: null,
  tags: [],
  pinned: false,
  sourceApp: null,
  sourceRaw: null,
  status: 'resolved',
  payload: null,
  createdAt: 1,
  updatedAt: 1,
  deletedAt: null,
  ...overrides,
});
const result = (personName: string | null, overrides: Partial<Memory> = {}): SearchResult => ({
  memory: memory(overrides),
  personName,
});

describe('takeMeThere', () => {
  it("offers the person's one place when their name is typed, whole or in part", () => {
    const results = [result('Ahmed Raza', { id: 'home' })];
    for (const text of ['Ahmed', 'ahm', 'raza ah', '  AHMED  raza ']) {
      expect(takeMeThere(text, results)).toEqual({
        personName: 'Ahmed Raza',
        places: [results[0].memory],
      });
    }
  });

  it('offers a short choice when the person has several places', () => {
    const results = ['Home', 'Shop', 'Office', 'Farm', 'Clinic', 'Gym'].map((title) =>
      result('Ahmed Raza', { id: title, title }),
    );
    const offer = takeMeThere('ahmed', results);
    expect(offer?.places.map((place) => place.title)).toEqual(['Home', 'Shop', 'Office', 'Farm']);
    expect(offer?.places).toHaveLength(MAX_PLACE_CHOICES);
  });

  it('leaves out notes and places with nowhere to navigate to', () => {
    const results = [
      result('Ahmed Raza', { id: 'note', type: 'note' }),
      result('Ahmed Raza', { id: 'nowhere', lat: null, lng: null, address: '  ' }),
      result('Ahmed Raza', { id: 'address', lat: null, lng: null, address: 'Street 14' }),
    ];
    expect(takeMeThere('ahmed', results)?.places.map((place) => place.id)).toEqual(['address']);
    expect(takeMeThere('ahmed', results.slice(0, 2))).toBeNull();
  });

  it('offers nothing when the words are not a name, or fit more than one person', () => {
    const results = [
      result('Ahmed Raza', { id: 'a' }),
      result('Ahmed Khan', { id: 'b', personId: 'p2' }),
      result(null, { id: 'c', personId: null, title: 'Ahmed bakery' }),
    ];
    expect(takeMeThere('gate', results)).toBeNull();
    expect(takeMeThere('ahmed', results)).toBeNull();
    // Typing more of the name settles it.
    expect(takeMeThere('ahmed k', results)?.personName).toBe('Ahmed Khan');
    expect(takeMeThere('', results)).toBeNull();
    expect(takeMeThere('ahmed', null)).toBeNull();
  });
});
