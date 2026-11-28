# Translations

English (`en/`) is written by hand and is the source for the others.

Urdu (`ur/`) and Arabic (`ar/`) are **machine-made** (written by an AI model on 2026-11-29) and
have **not been reviewed by a native speaker**. Treat them as a first draft.

The Urdu and Arabic JSON files are built, not edited by hand:

1. Change the string in `scripts/translations/ur.py` or `scripts/translations/ar.py`.
2. Run `python scripts/translations/build.py` from the project root.

The build refuses to write the files when a language is missing a string that English has,
has one English does not, or uses different `{{placeholders}}`. A test
(`src/i18n/i18n.test.ts`) checks the same.

The app follows the phone's language. Urdu and Arabic are laid out right to left by the phone
itself; no setting inside MindPin changes the direction.

## Not translated on purpose

- Names: MindPin, WhatsApp, Google Maps, Apple Maps, Claude, iCloud, Android, iPhone.
- The note toolbar's marks: H1, H2, B, I.
- Labels a user saved with a place (Home, Shop, Office): the stored label is shown as saved.

## Strings to review first

### Urdu

| String                             | Why                                                                               |
| ---------------------------------- | --------------------------------------------------------------------------------- |
| `home:takeMe.title`                | Wording of "Take me to {{name}}"; the name follows no grammar rules here.         |
| `home:planVisit`                   | "Plan a visit" has no short natural form.                                         |
| `notes:actions.link`               | "Link" (join a note to a person or place) translated as "join".                   |
| `notes:editor.toolbar.headingA11y` | "Heading" translated as "sub-title".                                              |
| `people:picker.alreadyHas`         | Comes after a person's name; the word order may read oddly.                       |
| `people:editForm.colors.sage`      | Color names (sage, fog, storm, dusk, clay, chalk, sand) are approximate.          |
| `places:navigate`                  | "Navigate" shortened to "route".                                                  |
| `places:visits`                    | "Visits" translated as "دورے" (formal); a more everyday word may fit better.      |
| `places:arrival.title`             | "When you get there".                                                             |
| `save:duplicate`                   | Sentence built from a name, a label, and a distance; gender agreement is guessed. |
| `save:source.snapshot`             | "Live location" kept as the borrowed English term.                                |
| `settings:about.tagline`           | The app's tagline.                                                                |
| `visits:prompt.yes`                | Written in the masculine; Urdu verbs carry gender.                                |
| `visits:prompt.noA11y`             | Written in the masculine; Urdu verbs carry gender.                                |
| `home:visited`                     | Verb form after a time phrase such as "3 days ago".                               |

### Arabic

| String                          | Why                                                                        |
| ------------------------------- | -------------------------------------------------------------------------- |
| `home:greeting.afternoon`       | Arabic has no fixed "good afternoon"; a general daytime greeting is used.  |
| `home:takeMe.goA11y`            | Possessive built from a label and a name.                                  |
| `home:visited`                  | Passive form, masculine, for any place.                                    |
| `home:placesBadge`              | Plural forms of a count shown over a noun on two lines.                    |
| `notes:actions.pin`             | "Pin" for notes and "pin" for map places use the same root (ثبّت / دبوس).   |
| `notes:editor.toolbar.todoA11y` | "Checklist" translated as "task list".                                     |
| `people:picker.alreadyHas`      | Comes after a person's name; masculine assumed.                            |
| `people:editForm.deleteMessage` | Masculine pronouns for the person.                                         |
| `people:editForm.colors.sage`   | Color names (sage, fog, storm, dusk, clay, chalk) are approximate.         |
| `places:editForm.tags`          | "Tags" translated as وسوم.                                                 |
| `places:editForm.labelShop`     | Place labels: البيت / المحل / المكتب.                                      |
| `places:arrival.title`          | "When you get there".                                                      |
| `save:duplicate`                | Sentence built from a name, a label, and a distance; agreement is guessed. |
| `save:live.message`             | Uses "they" for one person of unknown gender.                              |
| `settings:about.tagline`        | The app's tagline.                                                         |
| `visits:ago`                    | Plural forms for "N minutes/hours/days/weeks/months/years ago".            |
| `profile:counts`                | Plural forms of person, place, and note.                                   |

## Known limits

- The app's fonts (Inter and Space Grotesk) have no Arabic-script letters, so the phone's own
  font is used for Urdu and Arabic. Bold may look lighter than in English.
- Urdu verbs carry the speaker's gender; where a sentence speaks for the user it is written
  in the masculine.
- Dates and times follow the phone's own formats.
