// Players' current names and pictures by in-game ID, from the state's rosters once they are read. A record
// linked to a player shows the player as they are now, while the record keeps the alliance they were in then
// (Roxanne, 28 Nov). Their tag too: a player matched to an ID shows the tag of where they are now (her, 15 Dec 04:00:
// "If it's matched to the ID, then wherever they go, they get the tag").
export interface CurrentPlayer { name: string; avatar: string | null; tag: string | null }

let players = new Map<string, CurrentPlayer>();

export function setCurrentPlayers(list: { id: string; name: string; avatar: string | null; alliance?: string | null }[]): void {
  players = new Map(list.map(one => [one.id, { name: one.name, avatar: one.avatar, tag: one.alliance ?? null }]));
}

// The player's tag now, or the tag kept with the record when the player is not known here.
export function currentTag(id: string | null | undefined, keptTag: string | null): string | null {
  return (id && players.get(String(id))?.tag) || keptTag;
}

// The player's current name, or the name kept with the record when the player is not known here.
export function currentName(id: string | null | undefined, keptName: string): string {
  return (id && players.get(String(id))?.name) || keptName;
}

export function currentAvatar(id: string | null | undefined, keptAvatar: string | null | undefined): string | null {
  return (id && players.get(String(id))?.avatar) || keptAvatar || null;
}
