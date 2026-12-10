// A happy little elephant, taking a very big leap.
// 48 editable keyframes. Two seconds. One seamless jump.
var doc = fl.getDocumentDOM();
doc.width = 960;
doc.height = 640;
doc.frameRate = 24;
doc.backgroundColor = '#F3EEDF';
var timeline = doc.getTimeline();
var centerX = 435, baseline = 514;
var sx = 1, sy = 1, lift = 0;

function fill(hex) {
  doc.setCustomFill({style:'solid', color:hex});
  doc.setCustomStroke({style:'noStroke'});
}
function oval(x,y,w,h,hex) {
  fill(hex);
  doc.addNewOval({left:x,top:y,right:x+w,bottom:y+h});
}
function rect(x,y,w,h,hex,radius) {
  fill(hex);
  doc.addNewRectangle({left:x,top:y,right:x+w,bottom:y+h},radius||0);
}
function line(x1,y1,x2,y2,hex,weight) {
  doc.setCustomStroke({style:'solid',color:hex,thickness:weight});
  doc.addNewLine({x:x1,y:y1},{x:x2,y:y2});
}
// Elephant coordinates move and gently squash together.
function eOval(x,y,w,h,hex) {
  oval(centerX+x*sx,baseline-lift+y*sy,w*sx,h*sy,hex);
}
function eRect(x,y,w,h,hex,radius) {
  rect(centerX+x*sx,baseline-lift+y*sy,w*sx,h*sy,hex,radius);
}
function eLine(x1,y1,x2,y2,hex,weight) {
  line(centerX+x1*sx,baseline-lift+y1*sy,
       centerX+x2*sx,baseline-lift+y2*sy,hex,weight);
}

for (var frame = 0; frame < 48; frame++) {
  if (frame > 0) timeline.insertBlankKeyframe(frame);
  timeline.currentFrame = frame;
  var phase = frame / 48;
  var jump = Math.sin(phase * Math.PI);
  var contact = Math.pow(1-jump, 8);
  lift = 166 * jump;
  sx = 1 + 0.055 * contact;
  sy = 1 - 0.065 * contact;

  // A sunny, quiet little stage.
  oval(749,78,94,94,'#E6BD79');
  oval(132,126,50,21,'#E9E3D4');
  oval(161,116,58,31,'#E9E3D4');
  oval(202,129,38,18,'#E9E3D4');
  rect(126,526,708,2,'#CDCDB8');
  var shadow = 310 - 105*jump;
  oval(459-shadow/2,508,shadow,17-7*jump,'#DAD3BF');

  // Far legs tuck under the belly in midair.
  var tuck = 30 * jump;
  eRect(-75,-104,49,104-tuck,'#718C92',18);
  eRect(83,-105,47,105-tuck,'#718C92',18);

  // Tail, body, and a soft highlight along the back.
  var wag = Math.sin(phase*Math.PI*2)*9;
  eLine(-113,-153,-163,-166+wag,'#7E999F',9);
  eOval(-176,-178+wag,20,22,'#536F77');
  eOval(-132,-212,291,176,'#8CA8AE');
  eOval(-88,-197,171,47,'#9FB9BC');

  // Near legs and small ivory toenails.
  eRect(-108,-99,60,99-tuck,'#8CA8AE',19);
  eRect(59,-99,60,99-tuck,'#8CA8AE',19);
  var feet = [-104,63];
  for (var foot=0; foot<feet.length; foot++) {
    for (var toe=0; toe<3; toe++) {
      eOval(feet[foot]+toe*17,-12-tuck,13,10,'#C8D6D2');
    }
  }

  // Round head and a proudly lifted, curling trunk.
  eOval(99,-237,143,148,'#96B1B6');
  var points = [[220,-162],[241,-151],[260,-152],[275,-167],
                [277,-188],[270,-208],[275,-226],[286,-233]];
  for (var part=0; part<points.length-1; part++) {
    var a=points[part], b=points[part+1];
    var thick=33-part*1.35;
    eLine(a[0],a[1],b[0],b[1],'#96B1B6',thick);
    eOval(a[0]-thick/2,a[1]-thick/2,thick,thick,'#96B1B6');
    eOval(b[0]-thick/2,b[1]-thick/2,thick,thick,'#96B1B6');
  }
  eOval(282,-239,9,5,'#5E7D86');

  // The ear flaps as the elephant rises and falls.
  var flap = Math.sin(phase*Math.PI*2)*9;
  eOval(20-flap/2,-231,119+flap,148,'#77979F');
  eOval(32-flap/2,-223,98+flap,128,'#ABC1C2');
  eOval(53-flap/3,-202,62+flap/2,88,'#D9B4AB');

  // A bright eye, rosy cheek, smile, and a tiny tusk.
  eOval(181,-199,15,18,'#314F5B');
  eOval(184,-197,5,6,'#FFFFFF');
  eOval(183,-173,23,13,'#DAB3A7');
  eLine(185,-151,201,-146,'#5D7D85',3);
  eOval(191,-136,48,13,'#FFF9E7');

  // Small grass tufts keep the landing spot grounded.
  line(157,526,151,513,'#9EA98B',3);
  line(157,526,164,511,'#9EA98B',3);
  line(790,526,782,514,'#9EA98B',3);
  line(790,526,796,509,'#9EA98B',3);
}
timeline.currentFrame = 0;
fl.trace('Jumping elephant: 48 keyframes at 24 FPS.');
