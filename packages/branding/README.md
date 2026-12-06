# @tarjuman/branding

Shared branding assets and tokens for Tarjuman apps (desktop, web, mobile).

- Name/domain are configurable (current: `Tarjuman`, `tarjumanhub.com`).
- Do not rename persistent storage directories or app identifiers from this package alone.
- `src/brand.ts` is the source of truth for brand metadata.
- `src/tokens.css` / `src/colors.json` expose the approved dark visual direction.
- `assets/` contains logo/icon/favicon/app icon sources.

Regenerate platform-specific icon bundles (ico/icns/adaptive/splash) from `assets/app-icon.png` during platform build prep.
