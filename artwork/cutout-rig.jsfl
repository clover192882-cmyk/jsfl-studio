// Technical rig example, not a substitute for reference-based character artwork.
// Replace these contour symbols with transparent PNG/vector character parts.
var d=fl.getDocumentDOM();d.width=640;d.height=420;d.backgroundColor='#f5efe3';d.frameRate=24;
d.setCustomFill({style:'solid',color:'#6689a1'});d.setCustomStroke({style:'solid',color:'#30495f',thickness:2});
var p=fl.drawingLayer.newPath();p.addPoint(0,-12);p.addCubicCurve(0,-12,30,-20,90,-12,100,-7);p.addCurve(100,-7,110,0,100,7);p.addCubicCurve(100,7,70,14,30,20,0,12);p.close();p.makeShape();d.convertToSymbol('graphic','UpperArt','center left');d.deleteSelection();
p=fl.drawingLayer.newPath();p.addPoint(0,-9);p.addCubicCurve(0,-9,30,-12,60,-9,80,-5);p.addCurve(80,-5,88,0,80,5);p.addCubicCurve(80,5,60,9,30,12,0,9);p.close();p.makeShape();d.convertToSymbol('graphic','LowerArt','center left');d.deleteSelection();
var rig=fl.studio.createRig({name:'ArmRig',bones:[{name:'upper',symbol:'UpperArt'},{name:'lower',parent:'upper',symbol:'LowerArt',x:100}]});
var targets=[{frame:0,x:160,y:10},{frame:12,x:100,y:-100},{frame:24,x:160,y:10},{frame:36,x:90,y:90},{frame:48,x:160,y:10}];
for(var i=0;i<targets.length;i++){var target=targets[i];var aim=fl.studio.solveIK2({root:{x:0,y:0},target:target,length1:100,length2:80,bend:1});fl.studio.poseRig(rig,target.frame,{upper:{rotation:aim.rotation},lower:{rotation:aim.elbowRotation}},{easing:i%2?-40:40});}
d.library.addItemToDocument({x:240,y:210},rig.name);var t=d.getTimeline();t.layers[0].name='Hierarchical cutout rig';t.insertFrames(48,true,0);
fl.trace('Cutout rig: 5 poses, 8 native classic tween spans; joints inherit parent rotation.');
