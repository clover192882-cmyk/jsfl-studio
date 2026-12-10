import { tweenSample } from './tween-sample.js';
export const samples = {
 'tweened-elephant.jsfl': tweenSample,
'bounce.jsfl': `// A seamless two-second bounce, made of editable keyframes.
var doc = fl.getDocumentDOM();
doc.width = 960;
doc.height = 640;
doc.backgroundColor = '#F3EEDF';
doc.frameRate = 24;
var timeline = doc.getTimeline();

function oval(x, y, w, h, hex) {
  doc.setCustomFill({style:'solid', color:hex});
  doc.setCustomStroke({style:'noStroke'});
  doc.addNewOval({left:x, top:y, right:x+w, bottom:y+h});
}
for (var frame = 0; frame < 48; frame++) {
  if (frame > 0) timeline.insertBlankKeyframe(frame);
  timeline.currentFrame = frame;
  var height = Math.abs(Math.sin(frame * Math.PI / 48));
  // A soft shadow tightens as the ball rises.
  var shadow = 148 - height * 65;
  oval(480-shadow/2, 516, shadow, 16, '#D9D1BE');
  oval(420, 400-height*270, 120, 120, '#CA7655');
  oval(444, 422-height*270, 22, 22, '#E6AC83');
}
timeline.currentFrame = 0;
fl.trace('Bounce: 48 frames at 24 FPS.');`,
'botanical.jsfl': `// A little geometry. A little growth.
// Draw a botanical study with the JSFL document API.
var doc = fl.getDocumentDOM();
doc.width = 960;
doc.height = 640;
doc.backgroundColor = '#F3EEDF';

function color(hex) {
  doc.setCustomFill({ style: 'solid', color: hex });
  doc.setCustomStroke({ style: 'noStroke' });
}
function oval(x, y, w, h, hex) {
  color(hex);
  doc.addNewOval({ left:x, top:y, right:x+w, bottom:y+h });
}
function rect(x, y, w, h, hex) {
  color(hex);
  doc.addNewRectangle({ left:x, top:y, right:x+w, bottom:y+h });
}

// The sun and a quiet horizon.
oval(566, 76, 190, 190, '#E9A34B');
rect(100, 524, 760, 2, '#D5CDBB');

// Leaves grow around three stems.
var stems = [330, 480, 630];
for (var i = 0; i < stems.length; i++) {
  var x = stems[i];
  var top = [178, 126, 218][i];
  rect(x - 3, top, 6, 292 - top + 110, '#365348');
  for (var j = 0; j < 3; j++) {
    var y = top + 28 + j * 61;
    oval(x - 80, y, 80, 39, '#52775E');
    oval(x, y + 24, 76, 37, '#789476');
  }
}
// A warm terracotta planter.
rect(268, 392, 424, 32, '#B75E40');
rect(291, 424, 378, 98, '#CB7754');
rect(310, 424, 8, 98, '#D88A64');

color('#365348');
doc.addNewText({left:100,top:563,right:500,bottom:603});
doc.setTextString('G R O W   A T   Y O U R   O W N   P A C E');
doc.setElementTextAttr('size', 14);
fl.trace('Botanical study rendered.');`,
'orbit.jsfl': `// A generative orbital composition.
var doc = fl.getDocumentDOM();
doc.width=960; doc.height=640;
doc.backgroundColor='#172B2B';
doc.setCustomStroke({style:'noStroke'});
function circle(x,y,r,color) {
  doc.setCustomFill({style:'solid',color:color});
  doc.addNewOval({left:x-r,top:y-r,right:x+r,bottom:y+r});
}
for(var i=0;i<60;i++) {
  var angle=i*Math.PI*2/60;
  var radius=220;
  circle(480+Math.cos(angle)*radius,320+Math.sin(angle)*radius,3,'#78988B');
}
circle(480,320,143,'#D6AA68');
circle(525,282,109,'#172B2B');
circle(278,213,28,'#DC7959');
circle(667,437,44,'#E8E1CA');
fl.trace('Orbit: 64 circles drawn.');`,
'grid.jsfl': `// Repeating shapes, endless possibilities.
var doc=fl.getDocumentDOM();
doc.width=960; doc.height=640;
doc.backgroundColor='#F3EEDF';
doc.setCustomStroke({style:'noStroke'});
var colors=['#365348','#D99A50','#CA7655','#789476'];
for(var row=0;row<4;row++) {
  for(var col=0;col<6;col++) {
    var x=138+col*116, y=96+row*116;
    doc.setCustomFill({style:'solid',color:colors[(row+col)%4]});
    var bounds={left:x,top:y,right:x+104,bottom:y+104};
    if((row+col)%2) doc.addNewOval(bounds);
    else doc.addNewRectangle(bounds,22);
  }
}
fl.trace('Pattern: 24 shapes drawn.');`
};
