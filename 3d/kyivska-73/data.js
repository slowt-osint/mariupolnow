// What the footage shows, per bay and floor. Bays count from the west end. Ten floors.
// The building has two blocks of about 24 metres. The east block stands 5.5 metres further north.
// South bays: L = built-in balcony, B = balcony that sticks out, w = window, W = wide window. North bays: st = stairwell with a concrete grid, p = blank panel.
export const TG = 'https://t.me/mariupolnow/';
export const X0 = -24.3, HOUSE = '73', ZS = [8.4, 2.9], ZN = [-4, -8.3];
export const SOUTH = [['L',2.8],['L',2.8],['B',3.4],['w',3.1],['w',3.1],['W',3.1],['L',3],['L',3], ['L',2.4],['L',2.3],['B',3.4],['w',3],['w',3],['W',3.2],['W',3.3],['L',3.9]];
export const NORTH = [['w',3.3],['w',3],['B',3],['p',2.3],['st',2.6],['w',2.9],['B',3.5],['w',3.7], ['w',3.7],['B',3.5],['w',2.9],['st',2.6],['p',2.3],['B',3],['w',3],['w',3.5]];
const n = (k, v) => Array(k).fill(v);
const west = { FS:n(8,10), HS:n(8,10), FN:[9,0,0,10,10,10,9,8], HN:[9,0,0,10,10,10,9,8], gw:[[.19,9],[1,10.6]] };
const join = (a, FS, HS) => ({ ...a, FS:[...a.FS,...FS], HS:[...a.HS,...HS], FN:[...a.FN,...n(8,0)], HN:[...a.HN,...n(8,0)] });
export const STAGES = [
  { id:'before', name:'Before', date:'before March 2022',
    text:'The intact building: ten floors, two blocks and a low annex around the north-west corner. The outline comes from a map of February 2022. No photo shows it intact, so the west block is drawn from the later footage and the east block is assumed to have looked the same.',
    FS:n(16,10), HS:n(16,10), FN:n(16,10), HN:n(16,10), gw:[[1,10.6]], ge:1, soot:0, rubble:[] },
  { id:'april', name:'April to May', date:'footage posted 10 April to 12 May 2022',
    text:'The west block stands, with a gap on its north side. The east block has collapsed, except for a narrow strip of rooms beside the west block. The footage covers the south, west and north. The far east end was only filmed from a distance.',
    ...join(west, [6,6,2,1,1,2,2,0], [6,6,1,1,0,1,1,0]), soot:1,
    rubble:[[9.5,-3,9.5,7.5,11.5],[18,-3.5,8.5,7.5,6.5],[7,-11.5,12,4.5,3.6],[14,5.6,12,4,2.2],[-18,-4.6,4.6,3.6,7],[-17,-9.5,5,4,4.4],[-1.5,11.2,5.5,2,1]] },
  { id:'july', name:'31 July', date:'satellite photo of 31 July 2022',
    text:'Seen from above only. The east block has been cleared away completely and the ground is bare. The west block is still standing, and the gap on its north side is visible in the roof.',
    ...join(west, n(8,0), n(8,0)), soot:1, rubble:[[-18,-4.6,4.4,3.4,4]] },
];
// How well each part was seen. 2 = clearly, 1 = partly or from far away, 0 = not filmed. [side, first bay, last bay]
export const SEEN = {
  before:{},
  april:{ S:[[0,10,2],[11,15,1]], N:[[0,7,2]], W:2, M:2, A:2, in:1, rub:2 },
  july:{ S:[[0,7,1]], N:[], W:0, M:0, A:0, in:0, roof:1, rub:0 },
};
// Photos: camera and target in metres from the middle of the building (x east, y up, z south).
// own = the camera spot is the one saved on the footage map; otherwise it was estimated from the picture.
export const PHOTOS = {
  s1:{ img:'7097-2.jpg', post:7097, date:'posted 19 April 2022', stage:'april', cam:[4,1.7,45], to:[-9,13.4,8], fov:52, t:'South side of the west block' },
  s2:{ img:'9251-1.jpg', post:9251, date:'posted 5 May 2022', stage:'april', own:1, cam:[10.1,1.7,71.2], to:[3,12.5,6], fov:42, t:'South side and the collapsed east block' },
  nw:{ img:'5919.jpg', post:5919, date:'9 April 2022', stage:'april', cam:[-46,1.7,-25], to:[-22,14,-1], fov:62, t:'West end and the gap, close by' },
  far:{ img:'9969.jpg', wide:1.11, post:9969, date:'posted 11 May 2022', stage:'april', own:1, cam:[-48.8,1.7,-27.5], to:[-15,13,2], fov:56, t:'West end and the gap, seen from the road' },
  n1:{ img:'7097-a.jpg', post:7097, date:'posted 19 April 2022, video at 0:06', stage:'april', own:1, cam:[.6,1.7,-28.4], to:[-8,10,0], fov:60, t:'North side of the west block' },
  n2:{ img:'7097-b.jpg', post:7097, date:'posted 19 April 2022, video at 0:07', stage:'april', own:1, cam:[.6,1.7,-28.4], to:[4,10,0], fov:60, t:'Rubble of the east block, from the north' },
  p1:{ img:'10109-a.jpg', post:10109, date:'posted 12 May 2022, video at 0:02', stage:'april', cam:[-20,1.7,42], to:[-6,14,6], fov:60, t:'South side, from the south-west' },
  p2:{ img:'10109-b.jpg', post:10109, date:'posted 12 May 2022, video at 0:23', stage:'april', cam:[3,1.7,36], to:[3,11,4], fov:56, t:'Where the east block broke off' },
};
// Damage points: position, stages in which they show, text, certainty, photos
export const SPOTS = [
  { id:'e', t:'East block collapsed', at:[13,9,1], in:['april'], c:'Clear', p:['s2','n2','p2'],
    d:'About 24 metres of the building, all ten floors, have come down. The rubble is highest next to the west block, up to around floor 4, and gets lower towards the east. A piece of the south wall with windows on floors 1 and 2 still stands in it.' },
  { id:'r', t:'Strip of rooms left standing', at:[2.4,16,3.6], in:['april'], c:'Clear', p:['p2','s2','s1'],
    d:'Beside the west block one column of balconies is left, about six floors high with wreckage of the seventh on top. Behind floors 4 to 6 you can see the sky through the back of the rooms.' },
  { id:'g', t:'Gap in the north side', at:[-18,16,-4], in:['april','july'], c:'Clear', p:['nw','far','n1'],
    d:'About six metres of the north side have fallen out from the roof down to the low annex. The satellite photo suggests the gap is about six metres deep. The rooms behind it are blackened, most of all on floors 5 and 6.' },
  { id:'c', t:'Corner of the roof gone', at:[-24,28,-3], in:['april'], c:'Clear', p:['nw','far'],
    d:'The top floor is missing at the north-west corner. The rest of the end wall stands up to the roof.' },
  { id:'s', t:'Fire on the south side', at:[-18,18,9.6], in:['april'], c:'Clear', p:['s1','p1','s2'],
    d:'The two columns of balconies on the west side burned on floors 2 to 10. Next to them, smoke has blackened the whole strip around one column of windows, from floor 4 up to the edge of the roof.' },
  { id:'s3', t:'Burned balconies on floors 2 to 4', at:[-3,9,8.8], in:['april'], c:'Clear', p:['p2','s1'],
    d:'The balconies at the east corner burned around floor 3. The rooms beside them in the collapsed block burned on the lower floors too.' },
  { id:'n', t:'Balconies hit on the north side', at:[-5.5,14,-5.4], in:['april'], c:'Clear', p:['n1','nw'],
    d:'Several windows here have been blown out into large holes, and the lowest flats are burned out. The top of this part is broken: the edge steps down towards the east.' },
  { id:'a', t:'Low annex', at:[-27.5,5,-6], in:['april'], c:'Clear', p:['nw','far','n1'],
    d:'The one-storey building around the corner still has its walls on the west side. On the north side its roof is broken and covered with rubble.' },
  { id:'j', t:'East block cleared', at:[12,2,-2], in:['july'], c:'From above only', p:[],
    d:'The rubble and the strip of rooms that still stood in May are gone. Only bare ground is left.' },
];
