# Builds src/i18n/<language>/*.json from the string tables beside this file, and checks them
# against the English files: every English string must have a translation (in every plural
# form the language needs), nothing extra may be present, and each translation must use
# exactly the same {{placeholders}} as its English string.
#
# Run from the project root:  python scripts/translations/build.py
import io
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(__file__))

import ar  # noqa: E402
import ur  # noqa: E402

ROOT = os.path.join(os.path.dirname(__file__), '..', '..')
I18N = os.path.join(ROOT, 'src', 'i18n')
PLURALS = {
    'ur': ['one', 'other'],
    'ar': ['zero', 'one', 'two', 'few', 'many', 'other'],
}
PLACEHOLDER = re.compile(r'\{\{(\w+)\}\}')
PLURAL_KEY = re.compile(r'^(.*)_(zero|one|two|few|many|other)$')


def flatten(node, prefix=''):
    flat = {}
    for key, value in node.items():
        path = f'{prefix}{key}'
        if isinstance(value, dict):
            flat.update(flatten(value, f'{path}.'))
        else:
            flat[path] = value
    return flat


def nest(flat, order):
    """Rebuilds the nested shape, following the order of the English file."""
    out = {}
    for path in order:
        node = out
        parts = path.split('.')
        for part in parts[:-1]:
            node = node.setdefault(part, {})
        node[parts[-1]] = flat[path]
    return out


def base_of(key):
    match = PLURAL_KEY.match(key)
    return match.group(1) if match else None


def expected_keys(english, language):
    """The keys a language must have, in the order of the English file."""
    keys = []
    seen = set()
    for key in english:
        base = base_of(key)
        if base is None:
            keys.append(key)
        elif base not in seen:
            seen.add(base)
            keys.extend(f'{base}_{form}' for form in PLURALS[language])
    return keys


def placeholders(text):
    return set(PLACEHOLDER.findall(text))


def build(language, strings):
    problems = []
    for name in sorted(os.listdir(os.path.join(I18N, 'en'))):
        if not name.endswith('.json'):
            continue
        namespace = name[:-5]
        with io.open(os.path.join(I18N, 'en', name), encoding='utf-8') as source:
            english = flatten(json.load(source))
        translated = strings.get(namespace, {})
        wanted = expected_keys(english, language)

        for key in wanted:
            if key not in translated:
                problems.append(f'{language}/{namespace}: missing {key}')
        for key in translated:
            if key not in wanted:
                problems.append(f'{language}/{namespace}: not in English: {key}')
        for key in wanted:
            if key not in translated:
                continue
            base = base_of(key)
            source_keys = [key] if base is None else [k for k in english if base_of(k) == base]
            allowed = set().union(*(placeholders(english[k]) for k in source_keys))
            used = placeholders(translated[key])
            # A plural form may spell the number out ("one day") and leave {{count}} unused.
            needed = allowed - ({'count'} if base is not None else set())
            if not needed <= used or not used <= allowed:
                problems.append(f'{language}/{namespace}: placeholders differ in {key}')

        if not problems:
            os.makedirs(os.path.join(I18N, language), exist_ok=True)
            text = json.dumps(nest(translated, wanted), indent=2, ensure_ascii=False) + '\n'
            with io.open(os.path.join(I18N, language, name), 'w', encoding='utf-8', newline='\n') as out:
                out.write(text)
    return problems


def main():
    problems = build('ur', ur.STRINGS) + build('ar', ar.STRINGS)
    for problem in problems:
        print(problem)
    if problems:
        sys.exit(1)
    print('ok: ur and ar written')


if __name__ == '__main__':
    main()
