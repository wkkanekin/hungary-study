#!/usr/bin/env python3
"""Update the public note listings for the Italy and Poland Study Labs."""

import update_germany_note as note_sync

AUTHORS_BY_COUNTRY = {
    "italy": [
        {"id": "yuyuka", "name": "yuyuka", "username": "catarina1210"},
        {"id": "rio", "name": "Rio", "username": "riochon21"},
        {"id": "saku", "name": "saku", "username": "saku_takimoto"},
        {"id": "daisuke", "name": "Daisuke", "username": "sane_hawk5436"},
    ],
    "poland": [
        {"id": "yuyuka", "name": "yuyuka", "username": "catarina1210"},
        {"id": "akane", "name": "Akane", "username": "rune755"},
        {"id": "nanako", "name": "Nanako", "username": "bright_chimp6430"},
        {"id": "tomoki", "name": "Tomoki", "username": "clever_auklet908"},
    ],
}

def main():
    errors = []
    for country, authors in AUTHORS_BY_COUNTRY.items():
        note_sync.AUTHORS = authors
        note_sync.OUT = note_sync.ROOT / country / "data" / "note-posts.json"
        try:
            note_sync.main()
        except RuntimeError as error:
            errors.append(f"{country}: {error}")
    if errors:
        raise SystemExit("\n".join(errors))

if __name__ == "__main__":
    main()
