import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {samples} from '../samples.js';
import {validateScene,frameShapes} from '../animation.js';
import {exportAnimate} from '../export.js';
import {capabilities} from '../capabilities.js';
const engine=readFileSync(new URL('../engine.js',import.meta.url),'utf8');
function render(code){let result;const self={postMessage:r=>result=r};vm.runInNewContext(engine,{self});self.onmessage({data:{code}});return result;}
test('all examples produce their expected geometry',()=>{for(const [name,count] of [['botanical.jsfl',27],['orbit.jsfl',64],['grid.jsfl',24]]){const r=render(samples[name]);assert.equal(r.ok,true);assert.equal(r.shapes.length,count,name);assert.equal(r.document.width,960)}});
test('selection transforms and deletion update the scene',()=>{const r=render(`var d=fl.getDocumentDOM();d.addNewRectangle({left:1,top:2,right:11,bottom:22});d.moveSelectionBy({x:3,y:4});d.addNewOval({left:0,top:0,right:4,bottom:4});d.deleteSelection();`);assert.equal(r.shapes.length,1);assert.equal(r.shapes[0].left,4);assert.equal(r.shapes[0].bottom,26)});
test('unsupported APIs and invalid dimensions report errors',()=>{assert.equal(render('fl.getDocumentDOM().importFile("x")').ok,false);assert.match(render('fl.getDocumentDOM().width=9000').error,/dimensions/)});
test('styles are captured per shape and documents reset',()=>{const r=render(`var d=fl.getDocumentDOM();d.setCustomFill({style:'solid',color:'#abc'});d.addNewOval({left:0,top:0,right:10,bottom:10});d.setCustomFill({style:'none'});`);assert.equal(r.shapes[0].fill.color,'#abc');assert.equal(render('').shapes.length,0)});
test('bounce sample contains independent moving keyframes',()=>{const r=render(samples['bounce.jsfl']);assert.equal(r.ok,true);assert.equal(r.timeline.frameCount,48);assert.equal(r.timeline.keyframes.length,48);assert.equal(r.document.frameRate,24);assert.notEqual(r.timeline.keyframes[0].shapes[1].top,r.timeline.keyframes[24].shapes[1].top);assert.equal(r.timeline.keyframes[0].duration,1)});
test('held exposures and copied keys retain earlier drawings',()=>{const r=render(`var d=fl.getDocumentDOM(),t=d.getTimeline();d.addNewRectangle({left:0,top:0,right:10,bottom:10});t.insertFrames(5,true,0);t.insertKeyframe(3);t.currentFrame=3;d.selectAll();d.moveSelectionBy({x:100,y:0});t.insertBlankKeyframe(5);`);assert.equal(r.ok,true);assert.equal(r.timeline.frameCount,6);assert.deepEqual(Array.from(r.timeline.keyframes,k=>k.duration),[3,2,1]);assert.equal(r.timeline.keyframes[0].shapes[0].left,0);assert.equal(r.timeline.keyframes[1].shapes[0].left,100);assert.equal(r.timeline.keyframes[2].shapes.length,0)});
test('inserting frames shifts later keys and exposes layer frame metadata',()=>{const r=render(`var d=fl.getDocumentDOM(),t=d.getTimeline();t.insertBlankKeyframe(2);t.currentFrame=2;d.addNewOval({left:1,top:1,right:11,bottom:11});t.insertFrames(2,true,0);fl.trace(t.layers[0].frames[3].startFrame);`);assert.equal(r.ok,true);assert.equal(r.timeline.frameCount,5);assert.equal(r.timeline.keyframes[1].index,4);assert.equal(r.logs[0],'0')});
test('timeline and frame-rate limits report useful errors',()=>{for(const code of ['fl.getDocumentDOM().getTimeline().insertBlankKeyframe(3600);','fl.getDocumentDOM().getTimeline().currentFrame=2;','fl.getDocumentDOM().frameRate=0;','fl.getDocumentDOM().frameRate=121;','fl.getDocumentDOM().getTimeline().insertFrames(3600);'])assert.equal(render(code).ok,false)});
test('a 45-second sparse film and the advertised maximum retain their last frame and export',()=>{
 for(const count of [1080,capabilities.limits.frames]){
  const source=render(`var d=fl.getDocumentDOM(),t=d.getTimeline();d.frameRate=24;d.addNewOval({left:0,top:0,right:20,bottom:20});d.convertToSymbol('graphic','Dot','center');t.insertFrames(${count-1},true,0);t.insertKeyframe(${count-1});t.currentFrame=${count-1};d.selectAll();d.selection[0].x=900;t.createMotionTween(0,${count-1});`);
  assert.equal(source.ok,true,source.error);validateScene(source);assert.equal(source.timeline.frameCount,count);assert.equal(source.timeline.keyframes.length,2);assert.equal(frameShapes(source,count-1)[0].x,900);
  const replay=render(exportAnimate(source));assert.equal(replay.ok,true,replay.error);validateScene(replay);assert.equal(replay.timeline.frameCount,count);assert.equal(frameShapes(replay,count-1)[0].x,900);
 }
 assert.equal(render(`fl.getDocumentDOM().getTimeline().insertBlankKeyframe(${capabilities.limits.frames});`).ok,false);
});
