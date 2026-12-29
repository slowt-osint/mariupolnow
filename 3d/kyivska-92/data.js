// What the footage shows, per bay and floor. Bays count from the west end. Nine floors.
// The building has two blocks of about 25 metres. The east block stands 4.3 metres further north.
// South bays: L = built-in balcony, B = balcony that sticks out, w = window, W = wide window. North bays: st = stairwell with a concrete grid, p = blank panel.
export const TG = 'https://t.me/mariupolnow/';
export const X0 = -24.9, HOUSE = '92', ZS = [7.8, 3.4], ZN = [-3.4, -7.7];
export const SOUTH = [['L',3],['L',2.9],['B',3.4],['w',3.1],['w',3.1],['W',3.2],['L',3.1],['L',3.1], ['L',3.1],['L',3],['B',3.4],['w',3.1],['w',3.1],['W',3.2],['L',3],['L',3]];
export const NORTH = [['w',3.7],['B',3.5],['w',2.9],['st',2.6],['p',2],['w',3],['B',3.3],['w',3.9], ['w',3.9],['B',3.3],['w',3],['p',2],['st',2.6],['w',2.9],['B',3.5],['w',3.7]];
const n = (k, v) => Array(k).fill(v);
export const STAGES = [
  { id:'before', name:'Before', date:'before March 2022',
    text:'The intact building: nine floors, two blocks and a low annex on the north side. The outline comes from a map of February 2022. No photo shows it intact, so it is drawn from the parts that were still standing in April and May.',
    FS:n(16,9), HS:n(16,9), FN:n(16,9), HN:n(16,9), gw:[[1,9.75]], soot:0, rubble:[] },
  { id:'april', name:'April to May', date:'footage posted 8 April to 13 May 2022',
    text:'The north side has collapsed in the middle, where the two blocks meet. The south half still stands over the full length, but behind the collapse its top looks broken too. The north side and both ends were filmed well. On the south side the west half was filmed up to about floor 8. On the east half, trees hide everything above floor 3.',
    FS:[...n(8,9),8,8,8,...n(5,9)], HS:[...n(8,9),8,8,8,...n(5,9)], FN:[9,9,9,9,9,5,4,4,0,0,0,8,8,9,9,9], HN:[9,9,9,9,8,6,6,6,1,2,5,8,8,9,9,9], gw:[[.6,7],[.86,9],[1,9.75]], soot:1,
    rubble:[[5.6,-6.2,6.4,3.6,8.5],[5.5,-11.5,10,4.5,3.4],[-3.5,-10,5.5,6,4],[-18,10.6,4.5,1.2,.5],[-28,0,2.6,6,1.3]] },
];
// How well each part was seen. 2 = clearly, 1 = partly or from far away, 0 = not filmed. [side, first bay, last bay, certainty, highest floor seen]
export const SEEN = {
  before:{},
  april:{ S:[[0,3,2,8],[4,4,1,8],[5,5,1,4],[6,7,1,4],[8,10,1,3],[11,15,1,3]], N:[[0,15,2]], W:2, M:2, E:2, A:2, in:1, rub:2, roof:1 },
};
// Photos: camera and target in metres from the middle of the building (x east, y up, z south).
// own = the camera spot is the one saved on the footage map; otherwise it was estimated from the picture.
export const PHOTOS = {
  n1:{ img:'5671.jpg', wide:1.33, post:5671, date:'posted 8 April 2022', stage:'april', own:1, cam:[6.5,1.7,-32], to:[4,13.5,-5], fov:62, t:'North side with the collapse' },
  nw:{ img:'6628-2.jpg', post:6628, date:'posted 16 April 2022', stage:'april', own:1, cam:[-45,1.7,-34], to:[-20.5,13.5,-2], fov:62, t:'North side and west end' },
  w1:{ img:'9625.jpg', post:9625, date:'posted 8 May 2022', stage:'april', own:1, cam:[-55.5,1.7,-6], to:[-25,13,0], fov:58, t:'West end, close by' },
  w2:{ img:'10075.jpg', post:10075, date:'posted 11 May 2022', stage:'april', own:1, cam:[-79.5,1.7,-4], to:[-25,16,-4], fov:50, t:'West end, from the school' },
  e1:{ img:'8728-e.jpg', wide:.4, post:8728, date:'posted 1 May 2022', stage:'april', own:1, cam:[44.5,1.7,4], to:[24.9,15,-3], fov:66, t:'East end, cut from the left edge of the photo' },
  s1:{ img:'10215-a.jpg', wide:.55, post:10215, date:'posted 13 May 2022, second video at 0:37', stage:'april', cam:[-11.5,1.7,24], to:[-17,9.5,8], fov:58, t:'South side of the west block' },
  s2:{ img:'10215-b.jpg', wide:.55, post:10215, date:'posted 13 May 2022, second video at 0:28', stage:'april', cam:[-1,1.7,20], to:[-1,6,6], fov:58, t:'Where the two blocks meet, south side' },
  s3:{ img:'10215-c.jpg', wide:.55, post:10215, date:'posted 13 May 2022, second video at 0:26', stage:'april', cam:[8,1.7,19], to:[7.5,5.5,4], fov:58, t:'Entrance of the east block' },
  s4:{ img:'10215-d.jpg', wide:.55, post:10215, date:'posted 13 May 2022, second video at 0:21', stage:'april', cam:[27,1.7,17], to:[23.6,5,3], fov:58, t:'South-east corner' },
};
// Damage points: position, stages in which they show, text, certainty, photos
export const SPOTS = [
  { id:'g', v:-6, t:'North side collapsed', at:[5.5,13,-6], in:['april'], c:'Clear', p:['n1','nw'],
    d:'About ten metres of the east block have come down on the north side, from the roof to the ground. Slabs still hang from the edges, and the rubble reaches about floor 3.' },
  { id:'h', v:-8, t:'Upper floors torn open', at:[-5,18,-3], in:['april'], c:'Clear', p:['nw','n1'],
    d:'Next to the collapse, the west block has lost its north wall from about floor 5 up. The floors behind it are broken and tilted. Below that, the wall is black from smoke.' },
  { id:'t', v:-20, t:'West end open at the top', at:[-25.2,25.5,0], in:['april'], c:'Clear', p:['w2','w1','nw'],
    d:'The end wall is missing on floors 8 and 9 over a bit more than half its width, and along most of the attic. You can look straight into the rooms.' },
  { id:'f', v:-16, t:'Fire on the north-west corner', at:[-21,16,-4.5], in:['april'], c:'Clear', p:['nw'],
    d:'The windows and balconies near the corner burned on several floors, most of all on floors 5 to 7. Balconies are broken, and on floor 9 you can see the sky through the rooms.' },
  { id:'k', v:14, t:'North-east corner burned', at:[21,24,-8.2], in:['april'], c:'Clear', p:['n1'],
    d:'The top three floors and the wall above them are completely black. A few floors lower, most windows are still in place. Floors 1 and 2 burned as well.' },
  { id:'s', v:8, t:'Fire on the south side, west block', at:[-16,14,9], in:['april'], c:'Clear', p:['s1'],
    d:'The balconies above the entrance and the ones beside them burned from floor 3 up. The window next to them on floor 3 is burned out too, and smoke has marked the wall above it.' },
  { id:'m', v:8, t:'Burned balconies where the blocks meet', at:[3,8,4], in:['april'], c:'Partly seen', p:['s2','s3'],
    d:'The balconies in the corner beside the east entrance are burned out on floors 1 to 3. Trees hide the floors above. The satellite photo of 31 July 2022 shows a dark strip there, so the fire may have gone further up.' },
  { id:'e', v:26, t:'East end still whole', at:[25.2,19,-6.3], in:['april'], c:'Clear', p:['e1','s4'],
    d:'The end wall stands up to the roof, with one hole of about a metre near floor 7. The balconies beside it on the lower floors look mostly undamaged.' },
];
