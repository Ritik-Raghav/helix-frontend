/** G47 sections in page order; ids are the in-page anchors. */
export const PROFILE_SECTIONS = [
  { id: 'details', label: 'Personal details' },
  { id: 'addresses', label: 'Addresses' },
  { id: 'route', label: 'Route' },
  { id: 'consents', label: 'Consents' },
  { id: 'sharing', label: 'Data sharing' },
  { id: 'notifications', label: 'Notifications' },
  { id: 'devices', label: 'Connected devices' },
  { id: 'security', label: 'Security' },
  { id: 'export', label: 'Your data' },
  { id: 'close', label: 'Close account' },
  { id: 'help', label: 'Help' },
] as const

export type ProfileSectionId = (typeof PROFILE_SECTIONS)[number]['id']
