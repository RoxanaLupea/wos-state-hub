// Draws the SvS castle map alone, from a map draft's content, for a picture of it (tools/render/castle-map/shoot.py).
import { fitMapNames, mapOf, mapSvg, setMapView, type MapView } from '../../../src/ui/battle-map.ts';
import content from './draft.json';

const data = mapOf(content as never, () => null, 1175, 1458);
const names = ['A҉c҉e҉ ⓪⓪⑦࿐ᴰⱽᴸ', 'Ƙ ᗩ Ƭ ᓚᘏᗢ', 'ᴵᶻᶻʸ', 'Roxanne °', 'JumpMstr', 'BosS_Tiger', 'Zike', 'DVL Baby', 'Cathybaby ᵛᵛᶜ', 'Durzo', 'Stitch'];
const spots = ['3-3', '2-9', '10-2', '2-4', '3-5', '1-7', '6-1', '8-2', '1-10', '0-9', '9-0'];
const playerAt = data.playerAt;
data.playerAt = (time, row, column) => {
  const index = spots.indexOf(row + '-' + column);
  return index >= 0 ? { name: names[index], lead: index === 0, empty: false } as never : playerAt(time, row, column);
};
// ?view=above or ?view=grid draws the map from above.
setMapView((new URLSearchParams(location.search).get('view') ?? 'game') as MapView);
document.getElementById('map')!.innerHTML = mapSvg(data, 720, false, null, null);

fitMapNames();
window.addEventListener('resize', fitMapNames);
