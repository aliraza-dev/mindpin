// Text handed to the system share menu (R4.6, R4.8). It holds the label, address, and maps link.
// Notes and tags can hold gate codes, so they are left out unless the user asks for them, one
// place at a time (R4.6).
import { webMapsLink, type Locatable } from '../links/mapsLinks';

type Details = { tags?: string[]; notes?: string | null };

type PlaceShareOptions = {
  // Starts the text with the place's label.
  label?: boolean;
  // Adds the place's tags and notes. Only ever set by the user's own choice.
  details?: boolean;
};

// One place: its address and a maps link, with its label first when asked for, and its tags
// and notes last when the user chose to include them. Null when the place has nothing to share.
export function placeShareText(
  place: Locatable & Details,
  options: PlaceShareOptions = {},
): string | null {
  const link = webMapsLink(place);
  if (!link) return null;
  const lines = [
    options.label ? place.title.trim() : '',
    place.address?.trim() ?? '',
    link,
    options.details ? (place.tags ?? []).join(', ') : '',
    options.details ? (place.notes?.trim() ?? '') : '',
  ];
  return lines.filter(Boolean).join('\n');
}

// All of a person's places: label, address, and maps link for each, separated by a blank line.
// Places with nothing to share are left out. Null when none can be shared.
export function personPlacesShareText(places: Locatable[]): string | null {
  const blocks: string[] = [];
  for (const place of places) {
    const link = webMapsLink(place);
    if (!link) continue;
    const lines = [place.title.trim(), place.address?.trim() ?? '', link].filter(Boolean);
    blocks.push(lines.join('\n'));
  }
  return blocks.length > 0 ? blocks.join('\n\n') : null;
}
