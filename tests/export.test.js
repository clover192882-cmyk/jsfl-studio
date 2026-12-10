import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {samples} from '../samples.js';
import {exportAnimate} from '../export.js';
const engine=readFileSync(new URL('../engine.js',import.meta.url),'utf8');
function render(code){let result;const self={postMessage:r=>result=r};vm.runInNewContext(engine,{self});self.onmessage({data:{code}});return JSON.parse(JSON.stringify(result));}
test('Animate export replays every example with matching geometry and styles',()=>{
  for(const code of Object.values(samples)){
    const source=render(code);const exported=exportAnimate(source);const replay=render(exported);
    assert.equal(replay.ok,true);assert.deepEqual(replay.document,source.document);
    // Native export maps the browser generic sans-serif family to Arial.
    const normalize=shapes=>shapes.map(s=>({...s,...(s.type==='text'?{font:s.font==='sans-serif'?'Arial':s.font}:{}),stroke:['none','noStroke'].includes(s.stroke.style)?{style:'noStroke'}:s.stroke}));
    assert.deepEqual(normalize(replay.shapes),normalize(source.shapes));
    assert.match(exported,/fl.createDocument/);assert.doesNotMatch(exported,/style = "none"/);
  }
});
test('export escapes text and rejects a missing scene',()=>{
  const scene=render(`var d=fl.getDocumentDOM();d.addNewText({left:0,top:0,right:200,bottom:50});d.setTextString('"; fl.trace("injected"); //');`);
  const replay=render(exportAnimate(scene));assert.equal(replay.shapes[0].text,scene.shapes[0].text);assert.equal(replay.logs.length,1);assert.throws(()=>exportAnimate(null),/Render a script/);
});
test('animated export preserves every keyframe, exposure, and FPS',()=>{
  const code=`var d=fl.getDocumentDOM(),t=d.getTimeline();d.frameRate=12;d.addNewOval({left:0,top:0,right:30,bottom:30});t.insertFrames(7,true,0);t.insertKeyframe(3);t.currentFrame=3;d.selectAll();d.moveSelectionBy({x:90,y:30});t.insertBlankKeyframe(6);`;
  for(const script of [code,samples['bounce.jsfl']]){
    const source=render(script),exported=exportAnimate(source),replay=render(exported);
    assert.equal(replay.ok,true);const normalize=timeline=>({...timeline,keyframes:timeline.keyframes.map(k=>({...k,shapes:k.shapes.map(s=>({...s,stroke:['none','noStroke'].includes(s.stroke.style)?{style:'noStroke'}:s.stroke}))}))});assert.deepEqual(normalize(replay.timeline),normalize(source.timeline));assert.equal(replay.document.frameRate,source.document.frameRate);assert.match(exported,/timeline.insertFrames/);assert.match(exported,/timeline.insertBlankKeyframe/);
  }
});
