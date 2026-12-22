export const normalizeCompany = (name: string) =>
  name.trim().toLowerCase().replace(/\s+/g, ' ');
