export const routes = {
  home: () => "/" as const,
  combatTracker: () => "/combat-tracker" as const,
  adventure: (uuid: string) => `/adventures/${uuid}` as const,
  editAdventure: (uuid: string) => `/adventures/${uuid}/edit` as const,
};
