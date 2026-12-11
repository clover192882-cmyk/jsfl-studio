import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {exportAnimate} from '../export.js';

// A host-style adapter, independent of the preview engine. Drawing mutates the
// toolbar and selected objects receive subsequent style changes, as in an editor.
// This catches reliance on cached UI state that scene round-trips cannot expose.
function nativeHost({failDrawing=false}={}){
  const draws=[];let fill={style:'noFill',color:'#FF00FF'},stroke={style:'solid',color:'#000000',thickness:7,shapeFill:{style:'noFill',color:'#000000'}};
  const fl={objectDrawingMode:false,trace:()=>{}};
  const timeline={layers:[{}],currentFrame:0,currentLayer:0};
  const doc={selection:[],getTimeline:()=>timeline,selectNone(){this.selection=[]},
    getCustomFill(location){assert.equal(location,'toolbar');return {...fill}},
    getCustomStroke(location){assert.equal(location,'toolbar');return {...stroke}},
    setCustomFill(value){fill={...value};for(const selected of this.selection)selected.fill={...value}},
    setCustomStroke(value){stroke={...value};for(const selected of this.selection)selected.stroke={...value}},
    addNewPrimitiveOval(bounds,noFill=false,noStroke=false){draw('oval',bounds,noFill,noStroke)},
    addNewPrimitiveRectangle(bounds,roundness,noFill=false,noStroke=false){draw('rect',bounds,noFill,noStroke)},
    addNewLine(start,end){draw('line',{start,end},true,false)},
    addNewOval(){throw Error('Raw merge-mode oval is not allowed by this host fixture.')},
    addNewRectangle(){throw Error('Raw merge-mode rectangle is not allowed by this host fixture.')}
  };
  function draw(type,bounds,noFill,noStroke){
    assert.equal(fl.objectDrawingMode,true,'Use object mode while authoring');
    if(failDrawing)throw Error('Drawing failed');
    const shape={type,...bounds,fill:noFill?{style:'noFill'}:{...fill},stroke:noStroke||stroke.shapeFill?.style==='noFill'?{style:'noStroke'}:{...stroke}};
    draws.push(shape);doc.selection=[shape];
    // Simulate toolbar state invalidation caused by authoring/selection changes.
    fill={style:'noFill',color:'#FF00FF'};stroke={style:'solid',color:'#000000',thickness:7,shapeFill:{style:'noFill',color:'#000000'}};
  }
  fl.createDocument=()=>doc;return {fl,doc,draws};
}
const oval=(left,color)=>({type:'oval',left,top:0,right:left+40,bottom:40,fill:{style:'solid',color},stroke:{style:'noStroke'}});
const scene={document:{width:960,height:640,backgroundColor:'#F3EEDF',frameRate:24},shapes:[oval(0,'#E9E3D4'),oval(10,'#E9E3D4'),oval(20,'#E9E3D4'),oval(50,'#314F5B'),oval(54,'#FFFFFF'),{type:'rect',left:100,top:0,right:120,bottom:40,roundness:5,fill:{style:'noFill'},stroke:{style:'solid',color:'#52677A',thickness:2}},{type:'line',start:{x:0,y:60},end:{x:40,y:60},fill:{style:'solid',color:'#000000'},stroke:{style:'solid',color:'#94A684',thickness:3}}]};
test('native export reapplies styles after host changes and isolates overlapping primitives',()=>{
  const host=nativeHost();vm.runInNewContext(exportAnimate(scene),{fl:host.fl});assert.equal(host.draws.length,scene.shapes.length);
  for(let i=0;i<host.draws.length;i++){
    const actual=host.draws[i],expected=scene.shapes[i];
    if(expected.type!=='line'){assert.equal(actual.fill.style,expected.fill.style);if(expected.fill.style==='solid')assert.equal(actual.fill.color,expected.fill.color);}
    assert.equal(actual.stroke.style,expected.stroke.style);if(expected.stroke.style==='solid'){assert.equal(actual.stroke.color,expected.stroke.color);assert.equal(actual.stroke.thickness,expected.stroke.thickness);}
  }
  assert.equal(host.fl.objectDrawingMode,false,'Restore the user preference');
});
test('native export restores object drawing mode even when a host drawing call fails',()=>{const host=nativeHost({failDrawing:true});assert.throws(()=>vm.runInNewContext(exportAnimate(scene),{fl:host.fl}),/Drawing failed/);assert.equal(host.fl.objectDrawingMode,false)});
test('closed-eye strokes survive a toolbar stroke fill left disabled by filled primitives',()=>{
  const closedEyes=[[-63,8,-53,1],[-53,1,-43,8],[35,8,45,1],[45,1,55,8]].map(([x,y,a,b])=>({type:'line',start:{x,y},end:{x:a,y:b},fill:{style:'solid',color:'#86D7AC'},stroke:{style:'solid',color:'#38655D',thickness:5}}));
  const expression={...scene,shapes:[oval(0,'#86D7AC'),...closedEyes]},host=nativeHost();vm.runInNewContext(exportAnimate(expression),{fl:host.fl});
  const lines=host.draws.filter(s=>s.type==='line');assert.equal(lines.length,4);for(const line of lines){assert.equal(line.stroke.style,'solid');assert.equal(line.stroke.shapeFill.style,'solid');assert.equal(line.stroke.shapeFill.color,'#38655D');assert.equal(line.stroke.thickness,5);}
});

const placedInstance=(name,x=12)=>({type:'instance',symbol:name,x,y:24,scaleX:1,scaleY:1,rotation:0,colorAlphaPercent:100,name:''});
function placementHost({failure}={}){
  const host=nativeHost(),known=new Set(),placements=[],messages=[];
  host.doc.selectAll=()=>{};
  host.doc.convertToSymbol=(type,name)=>{known.add(name);host.doc.selection=[{}]};
  host.doc.deleteSelection=()=>{host.doc.selection=[]};
  host.doc.addItem=()=>{throw Error('Object-based placement is unavailable in this host adapter.')};
  host.doc.library={itemExists:name=>known.has(name),addItemToDocument(point,name){assert.equal(typeof name,'string');if(failure==='return-false')return false;host.doc.selection=failure==='empty'?[]:failure==='multiple'?[{},{}]:[{}];placements.push({point,name,element:host.doc.selection[0]});return true;}};
  Object.defineProperty(host.doc.library,'items',{get(){throw Error('Do not transfer native Item proxies through document.addItem.')}});
  host.fl.trace=message=>messages.push(message);
  return {...host,known,placements,messages};
}
test('native placement uses library names without accessing or transferring Item proxies',()=>{
  const name='Character/Arm "左"',host=placementHost();
  const input={...scene,shapes:[placedInstance(name,12),placedInstance(name,72)],library:[{name,itemType:'graphic',registrationPoint:'center',bounds:{left:-20,top:-20,right:20,bottom:20},shapes:[oval(-20,'#52775E')]}]};
  vm.runInNewContext(exportAnimate(input),{fl:host.fl});assert.equal(host.placements.length,2);assert.deepEqual(host.placements.map(p=>p.name),[name,name]);assert.deepEqual(host.placements.map(p=>p.element.x),[12,72]);assert.equal(host.fl.objectDrawingMode,false);
});
test('native placement failures report layer, frame and symbol and restore drawing mode',()=>{
  const name='Pose Character';
  for(const failure of ['return-false','empty','multiple']){const host=placementHost({failure});const input={...scene,shapes:[placedInstance(name)],library:[{name,itemType:'graphic',registrationPoint:'center',bounds:{left:-20,top:-20,right:20,bottom:20},shapes:[oval(-20,'#52775E')]}]};assert.throws(()=>vm.runInNewContext(exportAnimate(input),{fl:host.fl}),/Layer "Layer 1", frame 0; placing library item: Pose Character/);assert.equal(host.fl.objectDrawingMode,false);assert.match(host.messages.at(-1),/JSFL Studio import failed/);}
});
test('repeated PNGs cache a library name and support asset IDs matching Object prototype names',()=>{
  const host=placementHost();let imports=0;
  host.fl.scriptURI='file:///bundle/artwork-animate.jsfl';
  host.doc.importFile=uri=>{assert.equal(uri,'file:///bundle/assets/__proto__.png');imports++;host.known.add('Imported/texture.png');host.doc.selection=[{libraryItem:{name:'Imported/texture.png'}}]};
  const bitmap=(left)=>({type:'bitmap',asset:'__proto__',left,top:20,right:left+40,bottom:60});
  const assetFiles=Object.create(null);assetFiles.__proto__='assets/__proto__.png';
  vm.runInNewContext(exportAnimate({...scene,shapes:[bitmap(0),bitmap(70)],assets:[{id:'__proto__'}]},{assetFiles}),{fl:host.fl});assert.equal(imports,1);assert.equal(host.placements.length,1);assert.equal(host.placements[0].name,'Imported/texture.png');assert.equal(host.placements[0].element.x,70);assert.equal(host.placements[0].element.width,40);
});
