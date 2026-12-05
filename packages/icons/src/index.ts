/** Icon names used by Tarjuman UI; actual rendering uses lucide-react in apps. */
export const iconNames = [
  "mic",
  "audio-lines",
  "languages",
  "settings",
  "folder",
  "star",
  "trash-2",
  "layout-dashboard",
  "captions",
  "plus",
] as const;
export type IconName = (typeof iconNames)[number];
