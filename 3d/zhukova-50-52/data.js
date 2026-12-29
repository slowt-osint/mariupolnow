// Metres. x east, z south, turned 4.7 degrees so that the buildings lie straight. The middle of the yard is near (10, -5).
export const TG = 'https://t.me/mariupolnow/';
export const H = 2.95, BASE = 1.2, FL = 9, TOP = BASE + FL * H, ROOF = TOP + 1.85, PH = 2.8, PB = 1, PTOP = PB + 9 * PH, PROOF = PTOP + 1.5;
// Building volumes: [x1, x2, z1, z2, kind, number]
export const BLOCKS = [
  [-31.6, -12.2, -14.6, 21.6, 'm', '52'], [-17.5, 1, 21.6, 58, 'm', '52'],
  [36, 54.7, -36.6, 0, 'm', '50'], [50, 69, 0, 37, 'm', '50'], [63.5, 82.8, 37, 73.7, 'm', '50'],
  [12.2, 31.4, -132, -96, 'm', '62a'], [26, 45, -96, -60.4, 'm', '62a'],
  [-37.2, -23, -109.6, -64, 'p', '60 k3'], [-91.4, -45, -50.7, -37.3, 'p', '56'],
];
// Every block of this type has the same row of openings, seen from outside from left to right.
// w = window, W = wide window, LL = double loggia, l = single loggia, st = stairwell window (half a floor higher), p = blank, o = orange loggia that sticks out
const L = [['w',3.4],['w',3.3],['LL',6],['w',3.3],['W',3.8],['st',3.2],['l',3.4],['w',3.1],['w',3.1],['W',3.6]];
const Lm = [['W',3.6],['w',3.2],['w',3.2],['LL',6],['w',3.2],['w',3.2],['w',3],['LL',5.6],['w',3],['w',3.2]];
const E1 = [['p',5.8],['w',3.2],['w',3.2],['p',7.2]], E2 = [['p',5.6],['o',6.6],['p',6.8]], E3 = [['p',7.2],['w',3.2],['w',3.2],['p',5.8]];
const S1 = [['B',3.4],['w',3.1],['w',2.7],['h',3],['w',2.7],['w',2.8],['b',4.4]], P2 = [...S1, ...S1.map(a => [...a])];
const r = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
// open = the outer wall is gone. soot 'floor:strength', per opening. peel = [from, to, bottom, top, kind], in metres along the wall:
// 1 = render gone, bare wall. 2 = insulation gone, dark wall with white dots. 3 = white insulation showing. 4 = black, insulation burned away.
// c = certainty, 2 clear, 1 partly or from far away, 0 not filmed
export const FACADES = [
  { id:'52E1', no:'52', p:[-12.2,21.6], q:[-12.2,-14.6], bays:L, c:2, wreck:1, open:{ 0:[1,2,3], 1:[1,2,3], 2:[1,2,3,4], 3:[1,2,3,4], 4:[1,2,3,4] }, half:{ 0:[4], 1:[4] },
    soot:{ 0:'1:35 2:20', 1:'1:35 2:15', 3:'1:45 2:15', 4:'1:45' }, peel:[[19.9,24,1,16.5,1],[25,27,3,17,1],[28.5,30,8,14.5,1],[31,36.2,3,15.5,1],[14,20,12.9,13.7,3]] },
  { id:'52N1', no:'52', p:[-12.2,-14.6], q:[-31.6,-14.6], bays:E1, c:2, open:{ 0:[3,4,5] }, soot:{}, peel:[[0,1.2,7,18.5,3],[5.4,6.8,7,15,3],[1,5.6,3.2,6.6,3],[4.2,5.6,1,6.4,1],[0,1,1,7,1]] },
  { id:'52E2', no:'52', p:[1,58], q:[1,21.6], bays:L, c:2, porch:'white', soot:{ 6:'1:92 2:90 3:50 4:42 5:22', 7:'1:80 2:72 3:45 4:25', 8:'1:50 2:70 3:25', 9:'1:45 2:25' }, peel:[[35.6,36.4,2,15,3],[25.5,28.5,6.6,8,3]] },
  { id:'52N2', no:'52', p:[1,21.6], q:[-12.2,21.6], bays:[['p',6.6],['w',3.4],['w',3.2]], c:2, open:{ 0:r(1,5), 1:r(1,5), 2:r(1,5) }, soot:{ 0:'1:90 2:92 3:88 4:30', 1:'1:80 2:70 3:45', 2:'1:55 2:45' } },
  { id:'52S2', no:'52', p:[-17.5,58], q:[1,58], bays:E3, c:0 }, { id:'52S1', no:'52', p:[-31.6,21.6], q:[-17.5,21.6], bays:[['p',4.5],['w',3.2],['w',3.2],['p',3.2]], c:0 },
  { id:'52W1', no:'52', p:[-31.6,-14.6], q:[-31.6,21.6], bays:Lm, c:0 }, { id:'52W2', no:'52', p:[-17.5,21.6], q:[-17.5,58], bays:Lm, c:0 },
  { id:'50W1', no:'50', p:[36,-36.6], q:[36,0], bays:L, c:2, porch:'white', open:{ 0:[7,8], 1:[7,8] }, soot:{ 0:'7:95 8:97 9:85 10:30', 1:'7:95 8:98 9:92 10:45', 2:'7:85 8:92 9:95 10:55' }, boards:{ 5:[2,3,4] }, peel:[[6.4,9.5,24.6,26.4,3]] },
  { id:'50N1', no:'50', p:[54.7,-36.6], q:[36,-36.6], bays:[['p',7.4],['w',3.4],['w',3.4],['p',4.5]], c:2, open:{ 1:[7,8], 2:[7,8], 3:[7,8] }, soot:{ 1:'7:85 8:97 9:75 10:25', 2:'7:80 8:95 9:85 10:35', 3:'7:60 8:80 9:70 10:35' }, peel:[[12.6,18.7,17.3,18.9,3],[15.8,16.8,14.6,17.6,3],[11.4,13.6,2.6,7.4,1],[13,14.2,1.4,5.6,3]] },
  { id:'50E1', no:'50', p:[54.7,0], q:[54.7,-36.6], bays:Lm, c:1, open:{ 4:[9], 5:[9], 6:[9], 7:[8,9] }, soot:{ 7:'6:55 7:80 8:92 9:92 10:60', 8:'7:85 8:95 9:95 10:80', 9:'7:92 8:97 9:97 10:85' }, peel:[[31,36.6,18.2,26.4,4],[27.4,29.6,14,18,3]] },
  { id:'50S1', no:'50', p:[36,0], q:[50,0], bays:[['p',4.5],['w',3.2],['w',3.2],['p',3.1]], c:0 },
  { id:'50W2', no:'50', p:[50,0], q:[50,37], bays:L, c:1, porch:'white' }, { id:'50N2', no:'50', p:[69,0], q:[54.7,0], bays:[['p',5.6],['w',3.2],['w',3.2],['p',2.3]], c:1, open:{ 0:[4,5], 1:[4,5] }, soot:{ 0:'4:50 5:55', 1:'4:40 5:45' } },
  { id:'50E2', no:'50', p:[69,37], q:[69,0], bays:Lm, c:0 }, { id:'50S2', no:'50', p:[50,37], q:[63.5,37], bays:[['p',4.2],['w',3.2],['w',3.2],['p',2.9]], c:0 },
  { id:'50W3', no:'50', p:[63.5,37], q:[63.5,73.7], bays:L, c:1, porch:'white', soot:{ 7:'8:55 9:60', 8:'7:60 8:75 9:75 10:40', 9:'7:75 8:85 9:80 10:45' } }, { id:'50N3', no:'50', p:[82.8,37], q:[69,37], bays:[['p',5.6],['w',3.2],['w',3.2],['p',1.8]], c:0 },
  { id:'50S3', no:'50', p:[63.5,73.7], q:[82.8,73.7], bays:E3, c:0 }, { id:'50E3', no:'50', p:[82.8,73.7], q:[82.8,37], bays:Lm, c:0 },
  { id:'62W2', no:'62a', p:[26,-96], q:[26,-60.4], bays:L, c:2, porch:'orange', brown:1, soot:{ 6:'5:88 6:35 7:92 8:55 9:20', 7:'5:90 6:25 7:85 8:55 9:35', 8:'5:92 6:40 7:92 8:88 9:50 10:18', 9:'5:92 6:92 7:95 8:92 9:75 10:50' }, peel:[[25.8,31,12.9,15.8,4],[27,28.6,19.6,22.6,4],[29.2,35.6,18.4,24.8,4],[32,35.6,12.8,19.4,4]] },
  { id:'62S2', no:'62a', p:[26,-60.4], q:[45,-60.4], bays:E2, c:2, open:{ 1:[4,5,6], 2:[4,5] }, orange:[1,2,7,8,9], soot:{ 1:'4:62 5:85 6:97 7:35 8:15', 2:'4:62 5:80 6:85 7:35' }, peel:[[0,2.9,14.8,18.6,4],[0,5.4,9.6,13.8,2],[0,1,13.4,15,3],[12.4,19,15.9,18.8,4],[12.6,19,8.7,10.2,2],[12.4,16,18.4,19.4,3]] },
  { id:'62E2', no:'62a', p:[45,-60.4], q:[45,-96], bays:Lm, c:1, brown:1, open:{ 0:[4,5], 1:[5] }, soot:{ 0:'4:60 5:85 6:95 7:85 8:55 9:30', 1:'4:40 5:85 6:92 7:70 8:40', 2:'5:50 6:70 7:40', 5:'2:35 3:70 4:55', 6:'2:30 3:60 4:75 5:45' }, peel:[[0,3.4,15.6,20,4],[0,3.4,8.6,10,2]] },
  { id:'62N2', no:'62a', p:[45,-96], q:[31.4,-96], bays:[['p',6],['o',6.6],['p',1]], c:1, orange:r(1,9), open:{ 0:[8,9] }, soot:{ 0:'8:55 9:60 10:30' }, peel:[[0,6,20,22,2]] },
  { id:'62W1', no:'62a', p:[12.2,-132], q:[12.2,-96], bays:L, c:2, porch:'orange', brown:1, red:1, soot:{} },
  { id:'62S1', no:'62a', p:[12.2,-96], q:[26,-96], bays:[['p',5.6],['o',6.6],['p',1.6]], c:1, orange:r(1,9) },
  { id:'62E1', no:'62a', p:[31.4,-96], q:[31.4,-132], bays:Lm, c:2, brown:1, open:{ 5:[1,2,9], 6:[1,2,3,9], 7:[1,2,6,7,9], 8:[6,7], 9:[7] }, soot:{ 3:'1:60 2:42', 4:'8:18', 5:'2:30 5:50 6:88 7:95 8:50 9:72', 6:'2:30 5:60 6:95 7:96 8:55 9:72', 7:'1:50 2:55 6:92 7:88 9:70', 8:'1:92 2:72 3:35 6:50 7:55', 9:'1:75 2:50 7:40' }, peel:[[17.6,21,9.6,12.8,1],[28,30.6,10,15,1],[14.5,17,24,28,1]] },
  { id:'62N1', no:'62a', p:[31.4,-132], q:[12.2,-132], bays:E2, c:2, orange:[3,6,7,9], peel:[[0,5,9.4,13.6,2],[1.4,5.4,8,10.4,3],[3,5.6,18,22,2]] },
  { id:'60E', no:'60 k3', kind:'p', p:[-23,-64], q:[-23,-109.6], bays:P2, c:2, soot:{ 12:'8:40 9:55', 13:'6:60 7:75 8:88 9:80 10:45' } }, { id:'60S', no:'60 k3', kind:'p', p:[-37.2,-64], q:[-23,-64], bays:[['p',3.5],['p',3.5],['p',3.6],['p',3.6]], c:2, band:1 },
  { id:'60W', no:'60 k3', kind:'p', p:[-37.2,-109.6], q:[-37.2,-64], bays:P2, c:0 }, { id:'60N', no:'60 k3', kind:'p', p:[-23,-109.6], q:[-37.2,-109.6], bays:[['p',7],['p',7]], c:0 },
  { id:'56E', no:'56', kind:'p', p:[-45,-37.3], q:[-45,-50.7], bays:[['p',3.4],['p',3.3],['p',3.3],['p',3.4]], c:2, grey:1 }, { id:'56S', no:'56', kind:'p', p:[-91.4,-37.3], q:[-45,-37.3], bays:P2, c:1, grey:1 },
  { id:'56N', no:'56', kind:'p', p:[-45,-50.7], q:[-91.4,-50.7], bays:P2, c:0, grey:1 }, { id:'56W', no:'56', kind:'p', p:[-91.4,-50.7], q:[-91.4,-37.3], bays:[['p',6.7],['p',6.7]], c:0, grey:1 },
  // Number 60 building 2 stands at an angle. The stairwell part about 22 metres from its south-east end has come down.
  { id:'602a', no:'60 k2', kind:'p', p:[-29.3,-124.8], q:[-44.9,-140.4], bays:S1, c:2, soot:{ 0:'1:90 2:55 3:92 4:88 5:45 6:35', 1:'1:85 2:25 3:80 4:85 5:45' } },
  { id:'602b', no:'60 k2', kind:'p', p:[-49.1,-144.6], q:[-93.1,-188.7], bays:[['s',3], ...S1, ...S1, ...S1], c:2, soot:{ 2:'9:45', 3:'9:40' } },
  { id:'602s', no:'60 k2', kind:'p', p:[-38.4,-115.1], q:[-29.3,-124.8], bays:[['p',6.6],['p',6.7]], c:2 }, { id:'602c', no:'60 k2', kind:'p', p:[-54.2,-130.9], q:[-38.4,-115.1], bays:S1, c:0 }, { id:'602d', no:'60 k2', kind:'p', p:[-102.2,-179], q:[-58.4,-135.1], bays:[...S1, ...S1, ...S1], c:0 },
];
export const POLY = [[[-29.3,-124.8],[-44.9,-140.4],[-54.2,-130.9],[-38.4,-115.1]],[[-49.1,-144.6],[-93.1,-188.7],[-102.2,-179],[-58.4,-135.1]]]; // roofs of number 60 building 2
// Rubble heaps: x, z, radius x, radius z, height, stage
export const RUBBLE = [[-6,15.5,5.5,5,2.3],[-10,6,2.6,8,1.3],[-10.5,-8,2,7,.7],[-14,-17.5,5,2.6,.9],[44,-39.5,9,2.6,.8],[33.5,-34,2.2,5,.5],[34,-57.5,10,2.6,.9],[24,-64,2,5,.5],[-44.5,-145,5.5,5,4.2],[-48,-139,5,4,3],[58,-30,3,8,.7],[48,-78,2.6,14,.7]];
export const STAGES = [
  { id:'before', name:'Before', lost:0, date:'before March 2022', text:'The yard with intact buildings. No photo from before the damage was used, so this is drawn from the parts that were still whole in 2022.' },
  { id:'april', name:'April and May', lost:1, date:'footage posted 1 April to 15 May 2022', text:'You are standing in the yard between Zhukova 50 and 52, looking at number 52. The sides that face the yard were filmed well. The damage of all posts is shown together, as it was in April and May 2022.' },
];
// own: the place on the footage map and the photo agree within about 15 metres
export const PHOTOS = {
  a1:{ img:'10283', wide:1.78, post:10283, date:'posted 14 May 2022', cam:[20.9,1.6,3.9], to:[2.2,7.2,10.9], fov:69, no:'52', t:'Number 52 from the yard', own:1 },
  a2:{ img:'10391-5', wide:1.33, post:10391, date:'13 May 2022', cam:[13.3,1.6,-13], to:[-.6,6.8,1.4], fov:46, no:'52', t:'The corner of number 52', own:1 },
  a3:{ img:'4933-52', wide:.56, post:4933, date:'2 April 2022, first video at 0:25', cam:[31,1.6,-18.5], to:[14,2.4,-4], fov:61, no:'52', t:'Number 52 across the playground', own:1 },
  a4:{ img:'10391-6', post:10391, date:'13 May 2022', cam:[21.7,1.6,21.4], to:[3.1,9.3,28.7], fov:63, no:'52', t:'Burned flats beside the entrance', own:1 },
  a5:{ img:'10391-1', post:10391, date:'13 May 2022', cam:[-10.9,1.6,-36.1], to:[-12.8,7.5,-16.2], fov:52, no:'52', t:'North corner of number 52', own:1 },
  b1:{ img:'4933-50', wide:.56, post:4933, date:'2 April 2022, first video at 0:07', cam:[21,1.6,-24], to:[36,16.5,-27], fov:62, no:'50', t:'Number 50 from the yard' },
  b2:{ img:'4933-b', wide:.55, post:4933, date:'2 April 2022, second video at 0:01', cam:[80.2,1.7,-65.1], to:[65.9,8.3,-51.1], fov:54, no:'50', t:'Number 50 from the north-east' },
  c1:{ img:'4933-62', wide:.56, post:4933, date:'2 April 2022, first video at 0:00', cam:[26.5,1.6,-16.8], to:[31.5,2.9,-36.2], fov:60, no:'62a', t:'South end of number 62a', own:1 },
  c2:{ img:'9464-2', post:9464, date:'posted 6 May 2022', cam:[-16.1,1.6,-38.3], to:[1.5,9.2,-47.7], fov:49, no:'62a', t:'Number 62a from the west' },
  c3:{ img:'5921-1', wide:1.33, post:5921, date:'posted 10 April 2022', cam:[42.4,1.6,-165.3], to:[35.5,4.3,-146.5], fov:57, no:'62a', t:'Number 62a from the north', own:1 },
  c4:{ img:'6721', post:6721, date:'posted 16 April 2022', cam:[62,1.6,-122], to:[31.4,14,-115], fov:62, no:'62a', t:'Back of number 62a' },
  d1:{ img:'4930-60', wide:.56, post:4930, date:'posted 3 April 2022, video at 0:20', cam:[33.6,3,-21.5], to:[18.7,1.1,-34.9], fov:58, no:'60', t:'Number 60 building 3, filmed from number 50', own:1 },
  d2:{ img:'10135-2', wide:1.33, post:10135, date:'12 May 2022', cam:[-21,1.6,-172], to:[-44,13,-146], fov:52, no:'60', t:'Collapsed stairwell of number 60 building 2', own:1 },
};
// Damage points: position, camera, text, certainty, photos
export const SPOTS = [
  { id:'52', t:'Number 52: corner blown open', at:[-4,11,21], cam:[11,1.7,-5], c:'Clear', p:['a2','a1','a3'], d:'In the corner where the two parts meet, the outer walls are gone on the lowest four or five floors over about 30 metres. You look straight into the rooms. The concrete frame still stands, and the floors above still have their walls.' },
  { id:'52f', t:'Number 52: fire by the entrance', at:[1.4,5,33], cam:[20,1.7,24], c:'Clear', p:['a4','a1'], d:'Flats on floors 1 and 2 to the right of the entrance burned out. Smoke has marked the wall up to about floor 5.' },
  { id:'52n', t:'Number 52: north corner', at:[-14,12.6,-15], cam:[-6,1.7,-41], c:'Clear', p:['a5'], d:'On floors 3 to 5 the wall of the corner room is gone. The render around it has come off and part of the insulation shows.' },
  { id:'50', t:'Number 50: top corner burned', at:[37,22.5,-36], cam:[14,1.7,-37], c:'Clear', p:['b1','b2'], d:'The outer walls of the corner flats on floors 7 and 8 are gone. The fire also burned out floor 9 above them, and the loggias beside them on floors 7 to 9.' },
  { id:'62', t:'Number 62a: end wall torn open', at:[38,15,-60], cam:[27,1.7,-24], c:'Clear', p:['c1','c2'], d:'Around floors 4 to 6 the loggias and the corner flat burned out. On floors 4 and 5 you can see the sky through the corner. Large pieces of insulation are missing.' },
  { id:'62b', t:'Number 62a: burned corner flats', at:[26,18,-65], cam:[3,1.7,-52], c:'Clear', p:['c2'], d:'On the side facing the road, the insulation burned off around floors 5 to 8. The flats near the corner are black inside.' },
  { id:'62c', t:'Number 62a: back of the building', at:[31.6,18,-117], cam:[60,1.7,-122], c:'Clear', p:['c4','c3'], d:'This side cannot be seen from the yard. Shell holes and burned flats are spread over almost all floors.' },
  { id:'60', t:'Number 60 building 2: stairwell collapsed', at:[-46,14,-141], cam:[-20,1.7,-170], c:'Clear', p:['d2'], d:'One stairwell part has come down over the full height of the building. From the yard it is hidden behind building 3.' },
];
// Places to stand: camera and where to look
export const PLACES = [
  { id:'yard', t:'Middle of the yard', s:'Yard', cam:[11.5,1.7,-8], to:[-6,8.5,10] }, { id:'p52', t:'In front of 52', s:'At 52', cam:[4,1.7,9], to:[-9,7,20] }, { id:'p50', t:'In front of 50', s:'At 50', cam:[24,1.7,-18], to:[36,14,-29] },
  { id:'p62', t:'Towards 62a', s:'To 62a', cam:[17,1.7,-34], to:[33,12,-62] }, { id:'p60', t:'Towards 60 and 56', s:'To 60', cam:[14,1.7,-28], to:[-22,8,-68] },
];
// Ground, in metres: roads as lines with a width, areas as polygons. Traced from satellite photos of 2021 and 2022.
export const SAND = [-5, 17, -35, -2.5];
export const ROADS = [[[[-36,-48],[-8,-46],[20,-45],[48,-46],[80,-42]],7.5],[[[-8,-44],[-6.5,-20],[-5,0],[2.5,13],[7,22],[8.5,40],[9.5,66]],4.6],[[[24.5,-44],[24,-20],[25,-4],[32,12],[41,38],[50,66],[52,88]],6.5],
  [[[0,-46],[1,-70],[2,-96],[2,-140],[-12,-160],[-60,-215]],6.5],[[[-42,-40],[-41,-10],[-37,20],[-30,64]],4.5],[[[76,-42],[78,0],[92,40],[92,84]],4],[[[18,-46],[16,-62],[8,-92]],4],[[[-37,-54],[-60,-55.5],[-96,-56]],4.5],[[[-30,64],[9.5,66]],4],[[[-36,-54],[-16,-58],[-2,-62]],9]];
