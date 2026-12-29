// What the footage shows, per bay and floor. Bays count from the west end.
// South: 32 equal bays. North: 4 stairwell sections of 7 bays (balcony, window, window, stairs, window, window, balcony).
// Heights are the number of floors still standing (9 = complete).
export const TG = 'https://t.me/mariupolnow/';
const nine = n => Array(n).fill(9);
const april = {
  FS: [3,5,6,6,5, ...nine(27)],                       // south outer wall
  HS: [3,4,6,6,4, 5, ...nine(16), 7,7,7,7, 9,9,9,9, 4,4], // rooms on the south half
  FN: [5,4,3,0,0,0,0,  0,0,9,9,9,9,9,  9,9,9,0,0,0,0,  0,3,3,1,0,0,2],
  HN: [5,4,3,0,0,0,0,  0,0,9,9,9,9,9,  9,9,9,0,0,0,0,  0,3,3,1,1,2,3],
  gw: [[.32,5],[1,3.5]],                              // west end wall, north to south: [share of depth, floors]
  ge: [[.26,3.25],[.86,4.3],[1,9.6]],
};
export const STAGES = [
  { id:'before', name:'Before', date:'before March 2022',
    text:'The intact building: nine floors and four stairwells. The layout comes from the later footage and a satellite photo of 21 June 2021. Nobody filmed it intact in the footage used here, so details such as balconies and colours are assumed.',
    FS:nine(32), HS:nine(32), FN:nine(28), HN:nine(28), gw:[[1,9.6]], ge:[[1,9.6]], soot:0, rubble:[] },
  { id:'fire', name:'On fire', date:'photo posted 21 March 2022',
    text:'One photo shows the south side burning. The part of the building in the photo still stands at full height, including the west section that is gone in all later footage. The north side is not in the photo.',
    FS:nine(32), HS:nine(32), FN:nine(28), HN:nine(28), gw:[[1,9.6]], ge:[[1,9.6]], soot:1, fire:1, rubble:[] },
  { id:'mar21', name:'21 March', date:'video posted 21 March 2022',
    text:'A video pans along the north side. The west section has come down and the east end is broken off at about six floors, but the middle still stands at full height. The south side is not in this video, so it is drawn as it looked in April.',
    ...april,
    FN:[5,4,4,0,0,0,3, ...nine(7), ...nine(7), 9,9,9,6,5,3,2], HN:[5,4,4,0,0,0,3, ...nine(7), ...nine(7), 9,9,9,6,5,3,2],
    soot:1, rubble:[[-33,-9,13,8,6],[37,-9,8,7,4.5]] },
  { id:'april', name:'April to May', date:'footage posted 4 April to 13 May 2022',
    text:'The best documented state, filmed from all four sides. Two more pieces of the north half have collapsed since the 21 March video. The south half still stands over most of the length.',
    ...april, soot:1,
    rubble:[[-27,-6.5,13,9,10.5],[-26,-13,14,5,3],[17,-7,8,8,6.5],[37,-7,9,8,5.5],[25,-14,17,6,2.6],[-45,6,4,8,1.8],[-38,9.5,7,3,1.4]] },
  { id:'july', name:'31 July', date:'satellite photo of 31 July 2022',
    text:'Seen from above only. The west end has been cleared away up to the point where the building stood at full height, and the road is free of rubble. The piece with a complete roof matches the one in the April footage. What was left low on the north side is hard to make out.',
    FS:[0,0,0,0,0, ...nine(27)], HS:[0,0,0,0,0, 5, ...nine(16), 7,7,7,7, 9,9,9,9, 4,4],
    FN:[...Array(9).fill(0), 9,9,9,9,9, 9,9,9,0,0,0,0, 0,3,3,1,0,0,2], HN:[...Array(9).fill(0), 9,9,9,9,9, 9,9,9,0,0,0,0, 0,3,3,1,1,2,3],
    gw:null, ge:april.ge, soot:1, rubble:[[17,-5,7,5,1.6],[37,-5,8,5,1.6]] },
];
export const BURNING = [[7,8,2,4],[19,19,1,3]];      // south bays with flames in the photo
export const GREY_N = [11,13,5,9];                    // dark grey painted cladding on the north side
// How well each part was seen. 2 = clearly, 1 = partly or from far away, 0 = not filmed. [side, first bay, last bay]
export const SEEN = {
  before:{}, 
  fire:{ S:[[3,19,2],[0,2,1],[20,21,1]] },
  mar21:{ N:[[7,24,2],[5,6,1],[25,26,1]] },
  april:{ S:[[0,31,2]], N:[[0,27,2]], E:2, W:2, in:1 },
  july:{ S:[[5,31,1]], N:[[9,16,1]], E:1, in:0, roof:1 },
};
// Photos: camera and target in metres from the middle of the building (x east, y up, z south).
// own = the camera spot is the one saved on the footage map; otherwise it was estimated from the picture.
export const PHOTOS = {
  fire:{ img:'3201-fire.jpg', post:3201, date:'posted 21 March 2022', stage:'fire', cam:[-14,1.7,43], to:[-15,11,6], fov:64, t:'The south side on fire' },
  m1:{ img:'3201-a.jpg', post:3201, date:'posted 21 March 2022, video at 0:12', stage:'mar21', cam:[15,1.7,-34], to:[29,11,-6], fov:58, t:'East part of the north side' },
  m2:{ img:'3201-b.jpg', post:3201, date:'posted 21 March 2022, video at 0:29', stage:'mar21', own:1, cam:[1.3,1.7,-24], to:[-21,12,-6], fov:62, t:'West part of the north side' },
  gapw:{ img:'5866-5.jpg', post:5866, date:'9 April 2022', stage:'april', cam:[-30,1.7,-34], to:[-20,12,-4], fov:58, t:'The west gap, seen from the north' },
  rem:{ img:'5866-2.jpg', post:5866, date:'9 April 2022', stage:'april', cam:[-31,1.7,-36], to:[-37,9,-4], fov:62, t:'What is left of the west section' },
  ne:{ img:'5866-3.jpg', wide:1.33, post:5866, date:'9 April 2022', stage:'april', cam:[50,1.7,-33], to:[24,11,-2], fov:54, t:'East part, seen from the north-east' },
  sw:{ img:'5866-4.jpg', post:5866, date:'9 April 2022', stage:'april', cam:[-52,1.7,19], to:[-38,9,3], fov:62, t:'South-west corner' },
  far:{ img:'6628.jpg', wide:1.33, post:6628, date:'posted 16 April 2022', stage:'april', own:1, cam:[52.2,1.7,-90.5], to:[-5,14,-4], fov:50, t:'The whole north side' },
  nw:{ img:'8728-nw.jpg', post:8728, date:'posted 1 May 2022, video at 0:00', stage:'april', own:1, cam:[-57.8,1.7,-17.6], to:[-44,9,-1], fov:60, t:'West end wall' },
  south:{ img:'8728-4.jpg', post:8728, date:'posted 1 May 2022', stage:'april', cam:[-37.6,1.7,46], to:[-42,13,6], fov:64, t:'West section, seen from the south' },
  east:{ img:'8728-6.jpg', post:8728, date:'posted 1 May 2022', stage:'april', cam:[59,1.7,-1], to:[44,11,0], fov:70, t:'East end wall, close by' },
  long:{ img:'9508.jpg', post:9508, date:'posted 7 May 2022', stage:'april', cam:[-48.4,1.7,33], to:[-14,12,6], fov:56, t:'Along the south side' },
  s1:{ img:'10215-a.jpg', post:10215, date:'posted 13 May 2022, second video at 0:02', stage:'april', own:1, cam:[22,1.7,40], to:[34,12,6], fov:60, t:'South side, east end' },
  s2:{ img:'10215-b.jpg', post:10215, date:'posted 13 May 2022, second video at 0:03', stage:'april', own:1, cam:[17,1.7,39.5], to:[24,12,6], fov:60, t:'South side, fourth section' },
  s3:{ img:'10215-c.jpg', post:10215, date:'posted 13 May 2022, second video at 0:04', stage:'april', own:1, cam:[9,1.7,39], to:[2,12,6], fov:60, t:'South side, around the third entrance' },
  s4:{ img:'10215-d.jpg', post:10215, date:'posted 13 May 2022, second video at 0:07', stage:'april', own:1, cam:[-3,1.7,38], to:[-9,12,6], fov:60, t:'South side, second section' },
  s5:{ img:'10215-e.jpg', post:10215, date:'posted 13 May 2022, second video at 0:11', stage:'april', own:1, cam:[-23,1.7,36], to:[-34,12,6], fov:60, t:'South side, west end' },
  dusk:{ img:'9635.jpg', wide:1.33, post:9635, date:'posted 8 May 2022', stage:'april', own:1, cam:[57.4,1.7,-31.7], to:[25,10,-3], fov:50, t:'East part, seen from the road' },
};
// Damage points: position, stages in which they show, text, certainty, photos
export const SPOTS = [
  { id:'fires', t:'Fire on the south side', at:[-22,9,8], in:['fire'], c:'Clear', p:['fire'],
    d:'Flames are visible on floors 2 to 4 beside the second stairwell and low down by the third entrance. Smoke has blackened most of the wall above, down to floor 4 in places.' },
  { id:'mw', t:'West section already down', at:[-28,7,-7], in:['mar21'], c:'Partly seen', p:['m2'],
    d:'At the far right of the video the full-height wall stops and only lower remains follow. The camera does not show this part from close by, so its exact height is a guess.' },
  { id:'me', t:'East end broken off', at:[35,16,-7], in:['mar21'], c:'Partly seen', p:['m1'],
    d:'East of the fourth stairwell the building is broken off at about floor 6, with pieces of the floors above lying on top.' },
  { id:'mm', t:'Middle still standing', at:[14,20,-7], in:['mar21'], c:'Clear', p:['m1','m2'],
    d:'The third stairwell and the balconies beside it stand up to floor 9, with holes near the top. By 9 April this part had collapsed.' },
  { id:'w', t:'Gap through the west section', at:[-25,12,-6], in:['april'], c:'Clear', p:['gapw','rem'],
    d:'The north half has collapsed over about 19 metres. The rubble reaches up to around floor 4. Behind it the rooms of the south half are open to the north on all nine floors.' },
  { id:'r', t:'West remnant, 3 to 6 floors', at:[-39,17,5], in:['april'], c:'Clear', p:['south','s5','sw','rem','nw'],
    d:'The first 14 metres are broken off between floors 3 and 6. The wall steps up from the corner towards the stairwell. One window column next to it stands to the roof with nothing behind the upper floors.' },
  { id:'n', t:'North side, still at full height', at:[1,20,-7], in:['april','july'], c:'Clear', p:['gapw','far','dusk'],
    d:'About 25 metres of the north side stand up to the roof, with shell holes around the stairwell. The satellite photo of 31 July shows the roof complete here, at the same length.' },
  { id:'c', t:'North half collapsed', at:[16,9,-6], in:['april'], c:'Clear', p:['ne','dusk','far'],
    d:'The third stairwell and the flats beside it have fallen down on the north side. A bare inner wall now closes off the part that still stands. This was complete in the 21 March video.' },
  { id:'e', t:'East end: a wall with nothing behind it', at:[43,20,4], in:['april','july'], c:'Clear', p:['dusk','ne','east'],
    d:'The south wall stands to floor 9, but behind floors 5 to 9 the rooms are gone and you can see the sky through the windows. The end wall itself is left up to floor 3 or 4.' },
  { id:'b', t:'Burned flats on the south side', at:[-17,20,7], in:['april','july'], c:'Clear', p:['long','s4','s3','fire'],
    d:'The balconies between the first and second entrance are burned out from floor 2 to 9. Beside them, smoke tongues run up the wall from two windows on floor 3 and two on floor 6. A second burned strip lies by the third entrance. The marks start at the same windows as in the photo of the fire, so both show this side.' },
  { id:'bn', t:'Fire on floors 4 and 5, north side', at:[2,13,-7], in:['mar21','april'], c:'Clear', p:['dusk','ne','m2'],
    d:'The balconies and windows on floors 4 and 5 are burned out, with smoke running up over the grey cladding. A separate fire marked floors 8 and 9 near the corner.' },
  { id:'bi', t:'Burned rooms, now open', at:[36,17,-1], in:['april'], c:'Clear', p:['ne','dusk'],
    d:'With the north half gone you can see soot on the inner walls. Floors 5 and 6 near the east end and floors 8 and 9 in the middle are the blackest.' },
  { id:'bm', t:'Fire on floors 1, 2, 8 and 9', at:[24,8,-7], in:['mar21'], c:'Clear', p:['m1'],
    d:'The flats around floor 1 and 2 have burned, with a black band under the balconies above them. The windows and balconies on floors 8 and 9 are blackened as well.' },
  { id:'x', t:'East half of the south side', at:[26,15,7], in:['april'], c:'Clear', p:['s1','s2','long'],
    d:'The wall stands up to the roof, apart from a notch in the top edge near the last stairwell. The flats burned in several places: floors 2 to 4 beside the fourth entrance, floors 3 to 5 and 7 next to it, and floors 4 to 7 at the east corner. The balconies on floor 9 are burned out as well.' },
  { id:'j', t:'West end cleared', at:[-39,3,0], in:['july'], c:'From above only', p:[],
    d:'The low remains of the west section are gone. A subscriber wrote on 1 May that clearing had started and that the surviving part would probably not be demolished.', post:8728 },
];
