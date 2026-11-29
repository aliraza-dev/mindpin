# MindPin v1: Requirements

MindPin is a mobile app that saves the things people share with you, starting with locations and notes, and lets you find them again by person, by place, or by asking. Tagline: "Pin it once. Ask for it anytime."

**The problem.** Locations shared in chat apps get buried within days, so people ask for them again. Google Maps can save places, but saving takes several steps and nothing is organized by person.

**Who it is for.** Everyday smartphone users who receive locations over WhatsApp or SMS, with heavier use expected from people who visit many addresses (salespeople, tutors, home-service workers).

## Clarifications

### Session 2026-11-25

- Q: Should people be able to use MindPin without creating an account, signing in only when they want backup? → A: No. Sign-in is required at first launch before anything else.
- Q: Should backup to the server be turned on automatically once the user signs in? → A: Yes. Backup turns on at sign-in; users can turn it off in Settings.
- Q: When someone restores a backup on a new phone, where does the key that unlocks the encrypted backup come from? → A: The platform's synced keychain (iCloud Keychain on iOS, Google Block Store on Android), with a one-time recovery code for switching platforms. The server never holds the key.
- Q: How soon after a change should it be backed up to the server? → A: 5 minutes after the last change, on any connection, batching all changes since the previous upload.
- Q: When the user saves a place for someone who may already be in MindPin, how should the app decide it's the same person? → A: By device contact ID; a typed name that matches an existing person is suggested, never merged automatically. After a restore, people are re-linked to contacts by phone number.

Decisions from the Figma review (2026-11-25):

- Welcome screen: shows only v1 features (places and notes) and says backup is on; no Receipts or Voice notes.
- Sign-in methods: phone, Google, email sign-in link (no password), and Sign in with Apple on iOS. Facebook is dropped for v1.
- Home: the top bar is plain search with no microphone; Ask MindPin and its tab are hidden until phase 2.
- User name: asked once after first sign-in, optional, pre-filled from Google; used only for the greeting.
- Navigation: bottom bar with Home, Map, and Settings, and a floating + button on Home for a new note or a new place (changed 2026-11-28; it was a + in the middle of the bar).
- Person screen: Call, Message, and Share places are in v1.
- Verify code: the SMS code fills in automatically; "Call me" is dropped.
- Tester build: the 10 to 15 person test after User Story 2 (tasks phase 1.4) uses an internal build that skips sign-in.

Decisions from the spec analysis (2026-11-25):

- Speed budgets apply to every save after first-time setup; first sign-in, the first contacts prompt, the recovery code, and the unlock screen are exempt but must never lose the share (constitution 2.1.0).
- A share held before sign-in opens in the save sheet right after sign-in, before the name prompt and recovery code. On iOS the share extension stores it and asks the user to open MindPin.
- Offline exceptions now include map tiles, purchases, and account deletion; offline maps show the address instead.
- No-location shares offer one pair of choices: Save as note, or Enter address (R1.4 and R10.9 merged).
- A person is suggested but not required to save a place.
- Addresses waiting for lookup while offline get the status `pending_geocode`; an address-only place may have no coordinates.

Decisions during the build (2026-11-26):

- Address lookup uses the phone's built-in service through a small native module, so MindPin does not ask for the location permission. `expo-location` was rejected because it requires that permission on Android and adds location permissions to the app.
- MindPin only reads contacts; the permission to edit contacts is blocked in the app config.
- Navigate (R4.5) opens the phone's default maps app on Android (or its app chooser) and Apple Maps on iOS, falling back to a Google Maps web link. Choosing a different maps app on iOS is not in v1.
- Message (R3.10) opens WhatsApp for numbers saved with a country code. WhatsApp rejects local-format numbers, so a local mobile number is first converted using the phone's region, for the launch market only (Pakistan: `03…` becomes `+92 3…`). Any other local number opens SMS.
- Shared text (R4.6, R4.8) contains the label, address, and maps link. Notes and tags can hold gate codes, so they are never in the text for all of a person's places (R4.8), and for one place (R4.6) only when the user chooses to include them (changed 2026-11-29).
- Checklists (R10.5): unticking an item moves it back above the ticked items, as in Apple Notes. An item's indented sub-items move with it.
- Notes list (R10.7): groups use calendar days in the phone's time zone. Today is the current day, Previous 7 days is 1 to 7 days ago, Previous 30 days is 8 to 30 days ago, and older notes are grouped by month and year.
- Visits: a visit note is kept as one line (R5.4). The home card (R5.5) uses 6 calendar months and also counts a place that was saved over 6 months ago and never visited.
- Deleting a note (R10.10, owner decision 2026-11-27): a deleted note is gone for good. Recently Deleted and the 30-day wait are removed; an Undo button for 5 seconds on the same screen replaces them. If the app is closed while Undo is showing, the note is removed at the next start.
- After Navigate (R5.2): only the latest Navigate is remembered. The question appears the first time the app is opened at least 15 minutes later, so going back to check a gate code does not trigger it. Yes records the visit at the time of Navigate; No drops it.

Decisions during the build (2026-11-28):

- Adding things (R4.7, R6.5, owner request): the + in the middle of the bottom bar looked out of place and only made notes. It is now a floating button at the bottom right of Home. Tapping it turns the + into a x and shows two choices, New note and Add place, so the app can be used before any share arrives.
- Home lists (owner request): sliding a person or a place sideways uncovers Edit and Delete. Delete asks the same question as on the edit screens before anything is removed (R3.13, R4.4). Notes keep their Undo instead of a question (R10.10).
- Note editor look (owner request): it follows the phone's own notes app. The date sits above the note, the first line is large, every row of writing has a faint rule under it and the rules run on down the page, and there is more room at the top.
- App name on Home (owner request): a small pin in the accent color sits before "MindPin". It is drawn in code until a logo is chosen from the brand frames; the app icon is still the default one.
- Settings: the screen now exists with the theme choice only. Backup, export, sign-out, and account deletion are added by T122.
- People and Places on Home (R6.3, owner request): a sideways swipe on Home moves between the People and Places lists; it does nothing while searching, and a row that slides for its own actions keeps its gesture once it has it, and a closed row takes only a drag towards its actions, so a drag the other way on a row still changes lists. A closed row's actions are not drawn at all, so they cannot show through while a list fades in. The new list slides in from the side it was swiped from and clears from behind a pane of frosted glass.
- Glass tabs (R6.3, R6.5, owner request and example): the bottom bar is a capsule filled with the theme color, with the open tab named under its icon; People, Places, and Notes on Home are a capsule with a wash of the theme color. Over the open tab sits a clear lens of glass, larger than the capsule, with a thick bright rim, after the bars of iOS 26. The lens can be dragged: it follows the finger, swells and stretches while held, and settles on the nearest tab with a soft bounce. Tapping a tab still works, and each tab stays at least 44 px high. The screens of the bottom bar slide and fade into each other. The bottom bar floats over the screens and its capsule is frosted glass: the screen behind it shows through blurred, under the theme color (owner go-ahead, 2026-11-28). The blur is the native package `expo-blur`, so it needs a build made after the package was added; an older build, and Android before version 12, show the capsule without blur. Each tab screen leaves room at its bottom edge for the floating bar. The thin line of light along the top of the lens is drawn in the light theme only: on the dark theme it showed as a stray white line (owner report, 2026-11-28). The lens itself is clear and does not bend what is under it.
- Person colors (R3.12, owner request 2026-11-28): the edit-person form offers a color for the person: none, the theme color, Claude orange (`#D97757`), and eleven sticky-note colors (coral, peach, sand, mint, sage, fog, storm, dusk, blossom, clay, chalk). The choice is stored with the person and fills the person's whole row in Home's People list; the circle with their initials keeps its own tint. The name and details on every color meet 4.5:1. Only the known color names are stored.
- Notes header (R10.6, owner request 2026-11-28): the Notes title has a note mark before it, in the theme color.
- Notes list loading (R10.6, owner request 2026-11-28): the list draws its first 30 notes and adds 30 more each time the user scrolls near the end. All notes are still read from the phone's database in one query; only the drawing is gradual.
- Share target on Android (R1.1 to R1.3, owner request 2026-11-28): MindPin is in Android's share menu for any text or link, from any app. A share opens MindPin on the Save sheet, full screen, rather than as a sheet drawn over the other app; after Save or Cancel the user is taken back to the app they shared from, and MindPin is left on Home. The shared text is held in memory only: it is never put in a screen address, and opening the share screen's address from outside shows a message and nothing else. One share target serves every app; what each app sends is read by the link parser, and a format is added to the parser table only from a recorded sample.
- Tags field (R4.2, owner request 2026-11-28): typing a comma, or Done on the keyboard, turns the tag being typed into a pill with a cross. A pill is removed with its cross, or with Backspace when nothing has been typed after it. Saved tags open as pills. The limits on tags (10 tags, 40 characters each) are unchanged.
- Rows on a person's screen (R4.4, R10.10, owner report 2026-11-28): a place or a note listed on a person's screen slides aside for Edit and Delete, like the rows on Home. Delete asks first; for a note the question says it is deleted for good, since this screen has no Undo bar.
- Settings for now (R8.1, R8.5, R11.6, owner request 2026-11-28): until sign-in and backup exist, Settings holds a row that opens the profile, the theme choice, a short statement of what happens to the user's data (stored on the phone, address book never uploaded, no location tracking), and the app's version.
- Native note editor (R10.4, R10.5, owner request 2026-11-28: notes should feel like the notes apps people know): see design.md. R10.5 is met on closing the note rather than at the moment of ticking.
- Profile (R7.8, owner request 2026-11-28): the circle at the top of Home is always shown and opens a profile screen. For now the profile holds the user's first name (up to 50 characters; emptying it removes the name from Home's greeting) and the number of people, places, and notes saved. It is kept on the phone only. Sign-in, backup, and account deletion are added to it by their own tasks.
- Note toolbar shape (R10.4, owner request 2026-11-28): the toolbar is a floating rounded bar, clear of the screen's edges.
- Enter and Backspace in a note (R10.4, owner report 2026-11-28): Enter starts exactly one new line at the cursor; the editor takes it from the keyboard's Enter key, not from a line break in the text. Backspace on an empty line removes the line; Backspace at the very start of a line with writing joins it to the line above.
- Leaving a note (R10.3, owner report 2026-11-28): Back, on the screen or on the phone, closes the note at once; what was typed finishes saving behind it, and a note left empty is still removed. The ruled lines are drawn by each row of writing, so they stay under the text.
- Place rows (R6.3, owner request 2026-11-28): a place whose label is not Home or Shop shows a map-pin mark on the theme color, instead of the label's first letter. Every place icon is a circle, like the circle of a person, so the two lists match. Labels that mean home (home, house) or shop (shop, store, market) show those icons.
- Clearing the search (R6.1, owner request 2026-11-28): while something is typed in Home's search, a cross at the end of the field empties it, and so does the phone's Back button, which then does not leave the app. Both also close the keyboard.
- Bold and italic in a note (R10.4, owner report 2026-11-28): no Markdown marks are shown. With text selected, Bold or Italic styles that text, or removes the style when all of it already has it. With only a cursor, the button switches the style on or off for what is typed next. New writing otherwise takes the style of the writing before it. The Bold and Italic buttons are highlighted for the style at the cursor or of the whole selection, not for the whole line.
- Note toolbar (R10.4, owner request): its seven buttons share the width evenly, the list buttons are drawn rather than typed so they line up, and the button of every style the current line has is highlighted.
- Notes list (R10.11): swiping a note sideways uncovers Pin, Link, and Delete; press and hold opens a menu with the same three. Only one deleted note waits for Undo at a time: deleting a second one finishes the first.
- Linking a note (R10.8): the link screen lists every person and every place, each with a None choice. It opens from the Notes list and from the editor.
- Map (R6.3): a pin shows its label when tapped, and tapping the label opens the place. With no maps key, no connection, or no pinned place, the screen says why instead of drawing a map. The user's own position is never shown.
- Did you visit (R5.2): the question is a sheet over whatever screen is open, also when the app returns from the background.
- The Notes and Note editor frames could not be read from Figma on this date (the plan's tool-call limit was reached), so those screens follow the styles of the other frames and must be compared with the frames later.

Decisions during the build (2026-11-27):

- Place screen (R4.4, owner decision): Edit and Delete sit behind a "⋯" button at the top right, opposite the back button. This button is not in the Figma frame.
- Editing a place (R4.10): the label, address, notes, and tags can be changed. Changing the address changes the text only: the pin stays where it was shared, and only a place with no pin has its location looked up again. Moving a place to another person waits for the contact picker.
- Deleting a place (R4.9): the app asks first. The place's visits go with it. Notes linked to the place are kept and lose only that link.
- Editing a person (R3.12, owner decision): the Person screen's edit button changes the name and phone number kept in MindPin. The phone's own address book is never changed.
- Deleting a person (R3.13, owner decision): only the person is removed, after a confirmation. Their places and notes are kept, under no person. The Delete button sits at the bottom of the edit form; it is not in a Figma frame. The phone's own address book is never changed.
- Map key (owner decision): the map on Android needs a Google Maps key, which the owner will supply later. A dummy key cannot draw a map, because Google sends map images only for a valid key. So the map is built and stays off until the key is set: the Place screen then shows its plain header, with the address below as before. The same happens offline and for a place with no pin. iOS uses Apple Maps and needs no key.
- Screens with no Figma frame (owner decision): they are built now from the styles of the existing frames instead of waiting for a frame, and listed in `tasks.md` so a frame can replace them later.
- Save sheet (R1.2 to R1.4, R3.1 to R3.5, R4.1, R4.2):
  - Save never waits for a lookup. The sheet shows the address as soon as it is found; a short link or address that is still being looked up is saved as it is and finished afterwards (R1.5).
  - The label starts on Home, so a save needs no extra tap; the user can change it.
  - Tags are typed in one field, separated by commas, as in the edit form. The Figma frame has no tags field.
  - Contacts permission (R3.1) is asked from inside the "Whose place is this?" field: a one-line reason with an Allow button, shown once the user uses the field. The system prompt appears only after Allow. A typed name always works without it (R3.4).
  - A typed name that is not picked from the list becomes a new person (R3.8).
  - Duplicate (R3.5): when the chosen person has a place within 100 m, the sheet offers "Update" or "Save as new"; it saves as new unless Update is chosen.
  - No location (R1.4): the sheet says so and offers Save as note and Enter address.
  - Add place by hand (R4.7): one field for a pasted link or a typed address, then the same sheet.

## v1 goals

- Save a shared location in under 10 seconds without leaving the chat app.
- Link saved places to a person (suggested, not required), with notes such as gate code or floor.
- Show when each place was last visited.
- Jot down a standalone note as fast as in a phone's notes app, and optionally link it to a person or place.
- Find any saved place or note by typing a person, label, or any words in it.
- Keep all data on the device, with no account; backup is the phone's own.
- Find a location someone sent, again, under their name: this is the one thing v1 is built around (owner decision, 2026-11-28).

## v1 non-goals

- Receipts, voice notes, and photos as memory types (phase 3).
- A photo attached to a place. Considered and dropped (owner decision, 2026-11-29): Android's app backup allows 25 MB, so photos would either be left out of the backup or risk stopping it.
- A home-screen widget. Not built in v1 (2026-11-29): it needs native widget code that cannot be tested without a phone, and "Take me there" (R6.6) covers the same need.
- AI question answering (phase 2).
- Automatic background visit detection.
- Turn-by-turn navigation; MindPin hands off to the user's maps app.
- Web or desktop versions.

## Assumptions and open decisions

| Decision | Assumed for this spec | Alternative |
| --- | --- | --- |
| Framework | React Native with Expo and TypeScript | Flutter, or native Swift and Kotlin |
| Platforms | Android and iOS from one codebase, Android first to test | iOS first |
| Local storage | SQLite on the device | Realm, WatermelonDB |
| Backend | None in v1 (decided 2026-11-28) | Supabase for sign-in and encrypted backup (was assumed until 2026-11-28) |
| Sign-in | None: the app works fully with no account (decided 2026-11-28) | Required at first launch (decided 2026-11-25, withdrawn 2026-11-28) |
| Backup | The phone's own backup (Android backup, iCloud); no MindPin backup service (decided 2026-11-28) | MindPin's own encrypted backup to the user's account (withdrawn 2026-11-28) |
| Free limit | 25 saved places, then a one-time unlock | Subscription |
| Launch market | Pakistan and nearby WhatsApp-heavy markets | Global English launch |

Open questions:

- [ ] Is the name MindPin free on the App Store, Google Play, and as a trademark in the launch market?
- [x] Should sign-in be optional as assumed, or required? Neither: there is no sign-in in v1 (2026-11-28; it was required from 2026-11-25 until then).
- [x] Is Facebook login worth the extra review and maintenance work for v1? No, dropped for v1.
- [ ] What is the unlock price?

## Requirements

Criteria use the form "WHEN something happens, the app SHALL do something" so each one can become a test.

### R1. Save from the share menu

As a user, I want to share a location from any app into MindPin so that I can save it without leaving the conversation.

1. WHEN the user shares text or a link from another app, MindPin SHALL appear in the system share menu on Android and iOS.
2. WHEN MindPin receives a share, it SHALL open a save sheet over the current app within 2 seconds.
3. WHEN the user taps Save, the place SHALL be stored and the sheet SHALL close, returning the user to the original app.
4. WHEN the shared content contains no recognizable location, the sheet SHALL say so and offer two choices: Save as note (R10.9), or Enter address, which saves a place at the address the user types and keeps the shared text.
5. WHEN the device is offline, the share SHALL still be saved, and any link that needs the network to resolve SHALL be resolved on the next connection.

### R2. Read locations from shared content

As a user, I want MindPin to understand whatever format the location arrives in so that I never have to retype it.

1. The app SHALL extract coordinates from Google Maps links (full and short), Apple Maps links, WhatsApp location shares, `geo:` links, and plain latitude and longitude text.
2. WHEN a short link is shared, the app SHALL follow its redirect to get coordinates.
3. WHEN coordinates are found, the app SHALL look up a readable address and show it with a map preview.
4. WHEN only an address is shared with no coordinates, the app SHALL save the text and try to look up coordinates.
5. WHEN a live location is shared, the app SHALL save the position at that moment and label it as a snapshot. The save sheet SHALL say plainly that a live location stops updating and that the pin may not be the person's address, and SHALL offer to send them a request for a fixed pin (added 2026-11-28). WhatsApp offers no Share on a location message, so a WhatsApp location reaches MindPin by opening it in the maps app and sharing from there (owner, 2026-11-29); the app can only tell a live location apart if what arrives by that route differs from a fixed pin.

### R3. Link a place to a person

As a user, I want to attach each place to a contact so that I can find places by who they belong to.

1. WHEN the user first tries to pick a contact, the app SHALL ask for contacts permission with a one-line reason.
2. WHEN permission is granted, typing in the "Whose place is this?" field SHALL show matching contacts with name and photo within 300 ms.
3. Before the user types, the field SHALL suggest the 3 most recently used people.
4. WHEN permission is denied or partial, the user SHALL still be able to type a name and save.
5. WHEN a person already has a saved place within 100 m of the new pin, the app SHALL offer to update that place instead of adding a duplicate.
6. The app SHALL store the contact's name, phone number, and photo reference, and SHALL NOT upload the address book.
7. WHEN the user picks a device contact that is already linked to a person in MindPin (same contact ID), the app SHALL use that person instead of creating a new one.
8. WHEN the user types a name that exactly matches an existing person (ignoring case), the app SHALL show that person first and let the user pick them or create a new person; the app SHALL NOT merge people automatically.
9. WHEN a backup is restored on a new phone and contacts permission is granted, the app SHALL re-link people to device contacts by matching phone number; people with no match SHALL keep their saved name, phone, and places.
10. WHEN a person has a saved phone number, the person screen SHALL offer Call, which opens the phone dialer, and Message, which opens WhatsApp if installed and SMS otherwise.
11. A place SHALL be savable without a person; it then appears in the Places view and in search, but under no person.
12. The user SHALL be able to edit a person's name and phone number from the person screen. The name SHALL be required, and a phone number, when given, SHALL be a valid number. The app SHALL NOT change the phone's address book.
13. The user SHALL be able to delete a person, with a confirmation before deleting. The person's places and notes SHALL be kept and SHALL lose only their link to the person. The app SHALL NOT change the phone's address book.

### R4. Places, labels, and notes

As a user, I want to label places and keep practical notes so that I have what I need on arrival.

1. Each place SHALL have a label chosen from Home, Office, Shop, or a custom label.
2. Each place SHALL accept free-text notes and quick tags (for example gate code, floor, parking).
3. A person SHALL be able to have any number of places.
4. The user SHALL be able to edit or delete a place, with a confirmation before deleting.
5. WHEN the user taps Navigate, the app SHALL open the place in the user's preferred maps app.
6. WHEN the user taps Share, the app SHALL produce the place's label, its address, and a maps link as text for the system share menu. WHEN the place has notes or tags, the app SHALL first ask whether to include them, with leaving them out as the first choice (changed 2026-11-29).
7. The user SHALL be able to add a place without a share, from the person screen or the Places view, by typing an address or pasting a link; the same save sheet SHALL open.
8. WHEN the user taps Share places on a person screen, the app SHALL produce one text listing each of that person's places with its label, address, and maps link.
9. WHEN a place is deleted, it SHALL disappear from every list, the map, and search, together with its visits. Notes linked to it SHALL be kept and SHALL lose only their link to the place.
10. Editing a place SHALL allow changing its label, address, notes, and tags. WHEN the address of a place with a pin is changed, the pin SHALL stay where it is. WHEN the address of a place with no pin is changed, the app SHALL look up its location again. A place with no pin SHALL keep an address.
11. WHEN a place that has tags or notes is opened, its screen SHALL show them in a large "When you get there" card, with tags that hold a code set apart. The card SHALL be shown on opening the place; the app SHALL NOT detect arrival (added 2026-11-29).

### R5. Visits

As a user, I want to see when I last visited a place so that I know how long it has been.

1. WHEN the user taps "I'm here" on a place, the app SHALL record a visit with the current date and time.
2. WHEN the user taps Navigate, the app SHALL ask on next open whether the visit happened, and record it if confirmed.
3. Each place SHALL show "Last visited" as relative time, or "Not visited yet".
4. The place screen SHALL list past visits, newest first, each with an optional one-line note.
5. The home screen SHALL show up to 3 places not visited in over 6 months.

### R6. Find things

As a user, I want to search everything I saved so that I can find a place in seconds.

1. The search bar SHALL match person names, labels, addresses, place notes, tags, and the full text of standalone notes.
2. Results SHALL appear as the user types, within 300 ms for up to 5,000 saved places.
3. The home screen SHALL offer People, Places, and Notes views, plus a map view showing all pins.
4. Search SHALL work fully offline.
5. The app SHALL have a bottom bar with Home, Map, and Settings. The home screen SHALL have a floating + button that offers New note and Add place. The home screen search bar SHALL be plain text search with no microphone; Ask MindPin SHALL NOT appear in v1.
6. WHEN the text typed in the home search is the name of one person, whole or in part, the results SHALL begin with a "Take me there" offer: one button that opens navigation to that person's place, or a choice of up to four places when they have several. The offer SHALL be typed only: no microphone (added 2026-11-29). It SHALL NOT appear when the typed words fit more than one person, or when the person has no place with a pin or an address.

### R7. No account

As a user, I want MindPin to work the moment I open it so that nothing stands between me and saving a place.

Changed 2026-11-28 (owner decision): MindPin has no sign-in and no account in v1. The earlier R7 required sign-in at first launch; its criteria 2 to 7 and 9 are withdrawn, and their numbers are not reused.

1. The app SHALL work fully with no account. First launch SHALL open Home; there SHALL be no sign-in, welcome, or sign-up screen.
2. Withdrawn (sign-in methods).
3. Withdrawn (SMS code attempts).
4. Withdrawn (resending the SMS code).
5. Withdrawn (sign-out and account deletion: there is no account). The user SHALL still be able to remove their data by deleting people, places, and notes, and by uninstalling the app.
6. Withdrawn (a share arriving before sign-in). A share SHALL open the save sheet on the very first use of the app.
7. Withdrawn (SMS code auto-fill).
8. The user MAY give a first name in the profile; the home greeting SHALL use it, and SHALL omit the name when none is given. The app SHALL NOT ask for it at first launch.
9. Withdrawn (welcome screen).
10. The app SHALL NOT send people, places, notes, or visits to any MindPin server in v1: there is none.

### R8. Privacy and backup

As a user, I want my contacts' addresses kept private so that I can trust the app with them.

Changed 2026-11-28 (owner decision): MindPin runs no backup of its own in v1 and relies on the phone's own backup. The earlier criteria 6 to 8 (backup key, recovery code, upload schedule) are withdrawn, and their numbers are not reused.

1. All places, notes, and visits SHALL be stored on the device.
2. The app SHALL leave backup to the phone: Android's backup to the user's Google account, and the iPhone's iCloud or computer backup. The database SHALL be included in that backup. On Android the app SHALL allow the backup only where the phone encrypts it with the user's screen lock before upload, so the copy cannot be read by anyone else. Settings SHALL say that backup is the phone's own and where to turn it on.
3. WHEN the user sets up a new phone from the old phone's backup, the saved people, places, and notes SHALL come back with the app. Moving between Android and iPhone is not covered by the phone's backup; the export (R8.4) is the way across.
4. The app SHALL offer an export of all data as a file.
5. The app SHALL NOT track location in the background in v1.
6. Withdrawn (backup key).
7. Withdrawn (recovery code).
8. Withdrawn (upload schedule).

### R9. Free limit and unlock

As the owner, I want a free tier with a paid unlock so that the app earns revenue.

1. The free tier SHALL allow 25 saved places.
2. WHEN the user tries to save place number 26, the app SHALL show the unlock screen and SHALL keep the pending place until the user decides.
3. WHEN the purchase succeeds, the limit SHALL be removed immediately, and on another phone using the same store account once the user restores purchases there.
4. Existing places SHALL stay readable and editable at the limit.

### R10. Notes

As a user, I want to jot down a note as quickly as in my phone's notes app, and optionally link it to a person or place, so that small things I am told are not lost.

The behavior is modeled on Apple Notes; the look stays MindPin's own.

1. WHEN the user taps the new-note button, a blank note SHALL open with the keyboard up within 1 second.
2. The first line of a note SHALL become its title, and the following text SHALL show as the preview in lists.
3. Notes SHALL save automatically as the user types; there SHALL be no Save button.
4. The editor SHALL support headings, bold, italic, bulleted lists, numbered lists, and checklists with tappable circles.
5. WHEN a checklist item is ticked, it SHALL move to the bottom of its checklist.
6. The user SHALL be able to pin a note, and pinned notes SHALL appear in a Pinned section above all others.
7. The Notes list SHALL sort by last edited and group notes under Today, Previous 7 days, Previous 30 days, then by month.
8. The user SHALL be able to link a note to a person, a place, or both, and linked notes SHALL appear on that person's and that place's screens.
9. WHEN text with no location is shared into MindPin from another app, the save sheet SHALL offer "Save as note" (the same choice as R1.4).
10. WHEN a note is deleted, it SHALL disappear at once and an Undo button SHALL be shown for 5 seconds while the user stays on the same screen. WHEN the user taps Undo, the note SHALL return unchanged. WHEN the 5 seconds pass or the user leaves the screen, the note SHALL be removed permanently. There SHALL be no Recently Deleted list.
11. Swiping a note in the list SHALL offer pin, link, and delete, and the same actions SHALL be available from a long-press menu.
12. Standalone notes SHALL NOT count toward the 25-place free limit.

Folders, locked notes, drawings, and attachments are left out of v1; people, places, pins, and search do the organizing.

### R11. Appearance

Added on 2026-11-28 at the owner's request.

1. The app SHALL follow the phone's light or dark setting, and SHALL change with it while the app is open, unless the user has chosen a theme (R11.6).
2. The dark theme SHALL use warm dark backgrounds with an orange accent (`#D97757`); the light theme SHALL stay as designed in Figma.
3. In both themes, text SHALL have a contrast of at least 4.5:1 against its background.
4. A screen with nothing to show yet (Home on a new install, Notes with no notes, Map with no pins, a search with no results) SHALL show a small animated illustration above its message.
5. WHEN the phone is set to reduce motion, the illustration SHALL be still.
6. The user SHALL be able to choose Light, Dark, or Same as phone in Settings, and to switch between light and dark with one tap from Home. The choice SHALL be remembered.

## Non-functional requirements

| Area | Requirement |
| --- | --- |
| Speed | Save from the share menu completes in under 10 seconds after first-time setup; save sheet opens within 2 seconds of sharing; a new note opens within 1 second; search results within 300 ms; cold start under 3 seconds on a mid-range Android phone |
| Offline | Every v1 feature except short-link resolution, address lookup, map tiles, and purchases works with no connection; offline, maps show the address instead |
| Privacy | No analytics containing addresses, coordinates, or contact names; contacts are read only on the device |
| Security | The phone's backup of MindPin is allowed only where the phone encrypts it with the user's screen lock (R8.2); MindPin holds no sign-in tokens |
| Reliability | No data loss if the app is closed mid-save; database changes use migrations |
| Accessibility | Touch targets at least 44 px; text contrast at least 4.5:1; screen reader labels on all buttons |
| Languages | English, Urdu, and Arabic (Urdu and Arabic added 2026-11-29). The app follows the phone's language and shows English for any other. Urdu and Arabic are laid out right to left. Their translations are machine-made and marked as such until a native speaker has reviewed them (`src/i18n/TRANSLATIONS.md`). All text is in translation files |
| Store rules | Permission prompts explain their purpose; there is no account, so no account deletion or Sign in with Apple is needed |
| Testing | Unit tests for the link parser and database layer; one end-to-end test per requirement R1 to R6 |
