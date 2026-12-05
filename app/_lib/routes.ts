export const routes = {
  adventure: (uuid: string) => `/adventures/${uuid}` as const,
  editAdventure: (uuid: string) => `/adventures/${uuid}/edit` as const,
};
