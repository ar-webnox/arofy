export const KEYS = { custom: "arofy-custom-styles", activity: "arofy-activity", projects: "arofy-projects", favPresets: "arofy-fav-presets", favStyles: "arofy-fav-styles", settings: "arofy-settings", usernames: "arofy-usernames", social: "arofy-social-saved" } as const;
/** Everything the Workspace page can export, import or clear. */
export const DATA_SETS: { key: string; label: string }[] = [
  { key: KEYS.custom, label: "Custom styles" }, { key: KEYS.activity, label: "Recent activity (copied styles & transformations)" }, { key: KEYS.projects, label: "Design projects & recent designs" },
  { key: KEYS.favPresets, label: "Favorite design presets" }, { key: KEYS.favStyles, label: "Favorite text styles" }, { key: KEYS.usernames, label: "Saved usernames" }, { key: KEYS.social, label: "Saved social texts" },
];
