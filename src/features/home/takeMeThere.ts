// "Take me there" (owner request, 2026-11-29): when what is typed in Home's search is one
// person's name, the search offers to open navigation to their place straight away. Pure: it
// reads the search results and decides; opening the maps app is the screen's job. Typed text
// only: there is no voice and no Ask MindPin in v1 (R6.5).
import type { Memory } from '../../db/memories';
import type { SearchResult } from '../../db/search';

// A short choice: more places than this are found in the results below instead.
export const MAX_PLACE_CHOICES = 4;

export type TakeMeThere = { personName: string; places: Memory[] };

// Every typed word must start one of the words of the name: "ahm" and "raza ah" both find
// "Ahmed Raza"; "gate" does not.
function isNameTyped(typed: string[], name: string): boolean {
  const parts = name.toLowerCase().split(/\s+/).filter(Boolean);
  return typed.every((word) => parts.some((part) => part.startsWith(word)));
}

// The person the search is for and the places navigation can be opened to, or null when the
// typed text is not one person's name, or that person has no place with a pin or an address.
export function takeMeThere(text: string, results: SearchResult[] | null): TakeMeThere | null {
  const typed = text.toLowerCase().split(/\s+/).filter(Boolean);
  if (typed.length === 0 || !results) return null;

  const named = results.filter(
    ({ memory, personName }) =>
      memory.personId !== null && personName !== null && isNameTyped(typed, personName),
  );
  const people = new Set(named.map(({ memory }) => memory.personId));
  // Two people with the same name typed so far: the user has to type more, or pick below.
  if (people.size !== 1) return null;

  const places = named
    .map(({ memory }) => memory)
    .filter(
      (memory) =>
        memory.type === 'place' &&
        ((memory.lat !== null && memory.lng !== null) || !!memory.address?.trim()),
    )
    .slice(0, MAX_PLACE_CHOICES);
  if (places.length === 0) return null;
  return { personName: named[0].personName as string, places };
}
