// Players' current names and pictures by in-game ID, from the state's rosters once they are read. A record
// linked to a player shows the player as they are now, while the record keeps the alliance they were in then
// (Roxanne, 28 Nov: "Once we linked it to a player, it's gonna be that player, even if they move. The record
// will just say their old alliance").
export interface CurrentPlayer { name: string; avatar: string | null }

let players = new Map<string, CurrentPlayer>();

export function setCurrentPlayers(list: { id: string; name: string; avatar: string | null }[]): void {
  players = new Map(list.map(one => [one.id, { name: one.name, avatar: one.avatar }]));
}

// The player's current name, or the name kept with the record when the player is not known here.
export function currentName(id: string | null | undefined, keptName: string): string {
  return (id && players.get(String(id))?.name) || keptName;
}

export function currentAvatar(id: string | null | undefined, keptAvatar: string | null | undefined): string | null {
  return (id && players.get(String(id))?.avatar) || keptAvatar || null;
}
