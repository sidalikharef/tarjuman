export const supportedLanguages = ["en", "fr", "ar", "it", "zh-Hans"] as const;
export type SupportedLanguage = (typeof supportedLanguages)[number];

export const defaultLocale: SupportedLanguage = "en";

export const messages: Record<SupportedLanguage, Record<string, string>> = {
  en: {
    "app.name": "Tarjuman",
    "nav.overview": "Overview",
    "nav.live": "Live Meeting",
    "nav.meetings": "All Meetings",
    "nav.favorites": "Favorites",
    "nav.folders": "Folders",
    "nav.trash": "Trash",
    "nav.settings": "Settings",
    "meeting.new": "New Meeting",
  },
  fr: {
    "app.name": "Tarjuman",
    "nav.overview": "Vue d’ensemble",
    "nav.live": "Réunion en direct",
    "nav.meetings": "Toutes les réunions",
    "nav.favorites": "Favoris",
    "nav.folders": "Dossiers",
    "nav.trash": "Corbeille",
    "nav.settings": "Paramètres",
    "meeting.new": "Nouvelle réunion",
  },
  ar: {
    "app.name": "ترجمان",
    "nav.overview": "نظرة عامة",
    "nav.live": "اجتماع مباشر",
    "nav.meetings": "كل الاجتماعات",
    "nav.favorites": "المفضلة",
    "nav.folders": "المجلدات",
    "nav.trash": "المهملات",
    "nav.settings": "الإعدادات",
    "meeting.new": "اجتماع جديد",
  },
  it: {
    "app.name": "Tarjuman",
    "nav.overview": "Panoramica",
    "nav.live": "Riunione live",
    "nav.meetings": "Tutte le riunioni",
    "nav.favorites": "Preferiti",
    "nav.folders": "Cartelle",
    "nav.trash": "Cestino",
    "nav.settings": "Impostazioni",
    "meeting.new": "Nuova riunione",
  },
  "zh-Hans": {
    "app.name": "Tarjuman",
    "nav.overview": "概览",
    "nav.live": "实时会议",
    "nav.meetings": "全部会议",
    "nav.favorites": "收藏",
    "nav.folders": "文件夹",
    "nav.trash": "回收站",
    "nav.settings": "设置",
    "meeting.new": "新建会议",
  },
};

export function t(locale: SupportedLanguage, key: string): string {
  return messages[locale]?.[key] ?? messages.en[key] ?? key;
}
