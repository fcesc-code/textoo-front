export interface Avatar {
  id: string;
  name: string;
  /** Behind a white letter. There will be pictures here. */
  color: string;
}

export const AVATARS: Avatar[] = [
  { id: 'avatar-1', name: 'Verd', color: '#047857' },
  { id: 'avatar-2', name: 'Blau', color: '#1d4ed8' },
  { id: 'avatar-3', name: 'Lila', color: '#7e22ce' },
  { id: 'avatar-4', name: 'Rosa', color: '#be185d' },
  { id: 'avatar-5', name: 'Vermell', color: '#b91c1c' },
  { id: 'avatar-6', name: 'Taronja', color: '#c2410c' },
  { id: 'avatar-7', name: 'Turquesa', color: '#0e7490' },
  { id: 'avatar-8', name: 'Gris', color: '#334155' },
];

/** Before, the avatar was any text: for those, always the same one. */
export function avatarOf(id: string, alias: string): Avatar {
  const letters = [...alias].reduce((sum, c) => sum + c.charCodeAt(0), 0);
  return (
    AVATARS.find((avatar) => avatar.id === id) ??
    AVATARS[letters % AVATARS.length]
  );
}
