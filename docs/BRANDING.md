# Branding

Tarjuman (ترجمان) means translator or interpreter. The product speaks every language the user already lives in and gives one shortcut to understand and be understood.

## Names

| Use | Value |
| --- | --- |
| Product | Tarjuman |
| Arabic | ترجمان |
| Website | https://tarjumanhub.com |
| Tagline | Every language, one shortcut. |
| Repository | sidalikharef/tarjuman |

Use "Tarjuman" in English UI and prose. Use "ترجمان" in Arabic UI and prose. Do not translate the product name into Chinese, Japanese or Korean; keep Tarjuman.

Upstream Cicada remains in:

- Apache 2.0 copyright and NOTICE text;
- git history and upstream remote references;
- compatibility identifiers listed below;
- attribution in `ATTRIBUTION.md` and the README.

## Colors

| Token | Hex | Use |
| --- | --- | --- |
| Ink | `#0B1120` | Dark backgrounds, primary text on light surfaces |
| Deep | `#192A40` | Cards, panels, secondary surfaces |
| Teal deep | `#0F766E` | Text, links and primary buttons on light surfaces |
| Teal | `#61D8D3` | Live indicator and fills on dark surfaces |
| Teal pale | `#E6FAF8` | Selected rows, live wash, quiet highlights |
| Violet | `#B6A1FF` | Translation text and tags on dark surfaces |
| Violet deep | `#7C5CFF` | Violet outlines and marks on light surfaces |
| Paper | `#F8FAFC` | Light text, light surfaces |
| Muted | `#94A3B8` | Helper text on dark surfaces |

Keep to one accent per surface. Teal means "live"; violet means "translated". Use `#0F766E` when teal text or a teal button sits on a light surface, and `#61D8D3` only for live dots, meters and dark-surface fills. Do not use both as competing primary actions.

The upstream Cicada light palette (`#F3F4F6`, `#15171C`, `#E8552B`) and the cicada logo remain in the imported history only. User-facing Tarjuman surfaces use the palette above.

## Typography

- Latin: Inter.
- Arabic: IBM Plex Sans Arabic.
- Chinese, Japanese, Korean: keep the platform UI font.
- Use tabular numerals where timestamps align.

Bundle fonts only when the platform license review allows it; otherwise use system fallbacks and document them.

## Logo

The Tarjuman mark is a conversation, not a literal translation glyph:

- two overlapping speech bubbles: a violet reply behind a teal conversation;
- three ink dots in the front bubble;
- a flattened reply tail on the back bubble;
- a dark rounded-square container for app icons and avatars;
- a standalone transparent mark for the site and small placements.

Keep the geometry in step in:

- `site/icon.svg`;
- `assets/branding/icon.svg`;
- `Sources/CicadaIcon`;
- `CicadaLogo` in `Sources/Cicada/Onboarding.swift`;
- Windows `Assets/cicada.ico` and Android launcher icons when regenerated.

Do not stretch, rotate, outline or recolor the mark outside these tokens. Give it clear space equal to one dot diameter.

## Voice

- Short, concrete, calm. Say what the person gets.
- Name the surface in English in release notes and docs: Listen to, Notes, Settings.
- Do not promise on-device processing where cloud audio is used.
- Do not claim Arabic support until every platform passes real audio checks.
- Keep Chinese copy short: one line, at most one grey helper line.

## Compatibility identifiers

These may stay as `cicada` even after the rename. Change one only with a migration and tests:

- macOS bundle id `com.wquguru.cicada` and its designated requirement;
- iOS bundle ids under `com.indaloop.cicada`;
- Android `applicationId com.wquguru.cicada`;
- Linux application id `com.wquguru.cicada` and desktop entry filename;
- `CICADA_HOME`, `CICADA_DEV`, `CICADA_VOICE_LIB`;
- `X-Cicada-Client` and Worker API paths;
- record folder names and `session.json` fields;
- internal Swift/C#/Kotlin/Python type, file and package names;
- release asset filenames such as `cicada-linux-*.tar.gz` until a coordinated rename ships.

User-facing names, window titles, tray labels, install messages, docs, metadata and website copy must say Tarjuman.

## Assets

| Path | Purpose |
| --- | --- |
| `assets/branding/icon.svg` | Transparent master mark |
| `assets/branding/icon-1024.png` | App/social icon |
| `assets/branding/social-card.svg` | 1200x630 social card |
| `assets/branding/social-card.png` | Raster social card |
| `site/icon.svg` | Site/favicon source and Linux packaging source |
| `docs/icon.png` | README and app icon source |

Regenerate raster assets from the SVG masters; never edit PNGs directly. Run `scripts/site-images.sh` after changing icon geometry.

## Attribution

Keep the upstream Apache 2.0 license and copyright. State plainly that Tarjuman is derived from Cicada, link to the upstream repository, and list modifications in `ATTRIBUTION.md`. Do not remove upstream notices from source files.
