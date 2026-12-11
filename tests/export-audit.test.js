import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {analyzeExport,frameShapes} from '../animation.js';
import {exportAnimate} from '../export.js';
const engine=readFileSync(new URL('../engine.js',import.meta.url),'utf8');
function render(code){let result;const self={postMessage:r=>result=r};vm.runInNewContext(engine,{self});self.onmessage({data:{code}});assert.equal(result.ok,true,result.error);return JSON.parse(JSON.stringify(result));}
test('export audit detects a dense animated layer even when a prop has tweens',()=>{
 const source=render(`var d=fl.getDocumentDOM(),t=d.getTimeline();t.insertFrames(47,true,0);t.addNewLayer('Character');for(var f=0;f<48;f++){if(f)t.insertBlankKeyframe(f);t.currentFrame=f;d.addNewOval({left:f,top:0,right:f+20,bottom:20});}t.addNewLayer('Prop');t.currentFrame=0;d.addNewRectangle({left:0,top:0,right:5,bottom:5});d.convertToSymbol('graphic','Prop','center');t.insertKeyframe(47);t.currentFrame=47;d.selectAll();d.selection[0].x=90;t.createMotionTween(0,47);`);
 const profile=analyzeExport(source);assert.equal(profile.drawingCalls,49);assert.equal(profile.instancePlacements,1);assert.equal(profile.copiedInstanceKeys,1);assert.equal(profile.denseLayers[0].name,'Character');assert.match(profile.recommendations[0],/48 of 48/);
});
test('native endpoint export copies a continuing symbol and updates changed properties only',()=>{
 const source=render(`var d=fl.getDocumentDOM(),t=d.getTimeline();d.addNewOval({left:0,top:0,right:20,bottom:20});d.convertToSymbol('graphic','Eyes','center');t.insertFrames(47,true,0);t.insertKeyframe(23);t.currentFrame=23;d.selectAll();d.selection[0].y=70;t.insertKeyframe(47);t.currentFrame=47;d.selectAll();d.selection[0].y=10;t.createMotionTween(0,23);t.createMotionTween(23,47);`);
 const code=exportAnimate(source),replay=render(code);assert.equal((code.match(/var instance = placeLibraryItem\(/g)||[]).length,1);assert.equal((code.match(/timeline.insertKeyframe\(/g)||[]).length,2);assert.equal((code.match(/instance.scaleX =/g)||[]).length,1);assert.equal((code.match(/instance.y =/g)||[]).length,3);assert.equal((code.match(/timeline.currentFrame =/g)||[]).length,2);for(let i=0;i<48;i++)assert.deepEqual(frameShapes(replay,i),frameShapes(source,i));assert.deepEqual(analyzeExport(source).recommendations,[]);
});
