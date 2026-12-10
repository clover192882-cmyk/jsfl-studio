import { frameCount, sceneLayers, validateScene, canReuseInstances } from './animation.js';
// Emit sparse native Animate structure: library artwork once, then instances and tweens.
export function exportAnimate(scene){
  if(!scene?.document||!Array.isArray(scene.shapes))throw Error('Render a script before exporting.');
  validateScene(scene);
  const q=value=>JSON.stringify(value).replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029');
  const d=scene.document,count=frameCount(scene),layers=sceneLayers(scene);
  const lines=['// JSFL Studio: symbols, layers, sparse keyframes and native classic tweens.', '// Run with Commands > Run Command in Adobe Animate, then save as FLA.', '(function () {','var doc = fl.createDocument();','if (!doc) throw new Error("Could not create an Animate document.");',`doc.width = ${q(d.width)};`,`doc.height = ${q(d.height)};`,`doc.backgroundColor = ${q(d.backgroundColor)};`,`doc.frameRate = ${q(d.frameRate)};`,'var timeline = doc.getTimeline();','var importStarted = (new Date()).getTime();',
    'var previousObjectDrawingMode = fl.objectDrawingMode;',
    'function style(fs, fc, ss, sc, sw) {',
    '  doc.selectNone();',
    '  var stroke = doc.getCustomStroke("toolbar");',
    '  stroke.style = ss; if (sc) stroke.color = sc; stroke.thickness = sw;',
    '  if (ss !== "noStroke") { var strokeFill = stroke.shapeFill || doc.getCustomFill("toolbar"); strokeFill.style = "solid"; strokeFill.color = sc || stroke.color; stroke.shapeFill = strokeFill; }',
    '  doc.setCustomStroke(stroke);',
    '  var fill = doc.getCustomFill("toolbar");',
    '  fill.style = fs; if (fc) fill.color = fc; doc.setCustomFill(fill);',
    '}',
    'try {',
    'fl.objectDrawingMode = true;'];
  function updateInstance(shape,previous){
    for(const property of ['scaleX','scaleY','rotation','x','y'])if(!previous||shape[property]!==previous[property])lines.push(`instance.${property} = ${q(shape[property])};`);
    if((!previous&&shape.colorAlphaPercent!==100)||(previous&&shape.colorAlphaPercent!==previous.colorAlphaPercent))lines.push('instance.colorMode = "alpha";',`instance.colorAlphaPercent = ${q(shape.colorAlphaPercent)};`);
    if((!previous&&shape.name)||(previous&&shape.name!==previous.name))lines.push(`instance.name = ${q(shape.name||'')};`);
  }
  function draw(shapes){for(const shape of shapes){
    if(shape.type==='instance'){
      lines.push('doc.selectNone();',`doc.addItem({x:0,y:0}, doc.library.items[doc.library.findItemIndex(${q(shape.symbol)})]);`,'var instance = doc.selection[0];');
      updateInstance(shape);continue;
    }
    lines.push(`style(${q(['none','noFill'].includes(shape.fill.style)?'noFill':'solid')}, ${q(shape.fill.color??null)}, ${q(['none','noStroke'].includes(shape.stroke.style)?'noStroke':'solid')}, ${q(shape.stroke.color??null)}, ${q(shape.stroke.thickness||1)});`);
    const bounds={left:shape.left,top:shape.top,right:shape.right,bottom:shape.bottom};
    const suppressFill=['none','noFill'].includes(shape.fill.style),suppressStroke=['none','noStroke'].includes(shape.stroke.style);
    if(shape.type==='rect')lines.push(`doc.addNewPrimitiveRectangle(${q(bounds)}, ${q(shape.roundness||0)}, ${q(suppressFill)}, ${q(suppressStroke)});`);
    else if(shape.type==='oval')lines.push(`doc.addNewPrimitiveOval(${q(bounds)}, ${q(suppressFill)}, ${q(suppressStroke)});`);
    else if(shape.type==='line')lines.push(`doc.addNewLine(${q(shape.start)}, ${q(shape.end)});`);
    else if(shape.type==='text')lines.push(`doc.addNewText(${q(bounds)});`,`doc.setTextString(${q(shape.text)});`,`doc.setElementTextAttr("size", ${q(shape.fontSize)});`,`doc.setElementTextAttr("face", ${q(shape.font==='sans-serif'?'Arial':shape.font)});`,`doc.setElementTextAttr("fillColor", ${q(shape.color)});`);
  }}
  const symbols=new Map((scene.library??[]).map(s=>[s.name,s])),emitted=new Set();
  function emit(name){if(emitted.has(name))return;const symbol=symbols.get(name);for(const child of symbol.shapes)if(child.type==='instance')emit(child.symbol);draw(symbol.shapes);lines.push('doc.selectAll();',`doc.convertToSymbol(${q(symbol.itemType)}, ${q(symbol.name)}, ${q(symbol.registrationPoint)});`,'doc.deleteSelection();');emitted.add(name);}
  for(const name of symbols.keys())emit(name);
  if(count>1)lines.push(`timeline.insertFrames(${count-1}, true, 0);`);
  for(let layerIndex=layers.length-1;layerIndex>=0;layerIndex--){const layer=layers[layerIndex];
    if(layerIndex<layers.length-1)lines.push(`timeline.addNewLayer(${q(layer.name)}, "normal", true);`);
    lines.push('timeline.currentLayer = 0;',`timeline.layers[0].name = ${q(layer.name)};`);
    let previous=null;
    for(const key of layer.keyframes){
      const reuse=canReuseInstances(previous,key);
      if(key.index>0)lines.push(reuse?`timeline.insertKeyframe(${key.index});`:`timeline.insertBlankKeyframe(${key.index});`);
      if(reuse){
        lines.push('if (doc.selection.length) doc.selectNone();');
        for(let i=0;i<key.shapes.length;i++){
          lines.push(`var instance = timeline.layers[0].frames[${key.index}].elements[${i}];`);
          updateInstance(key.shapes[i],previous.shapes[i]);
        }
      }else{lines.push(`timeline.currentFrame = ${key.index};`);draw(key.shapes);}
      previous=key;
    }
    if(layer.frameCount<count)lines.push(`timeline.insertBlankKeyframe(${layer.frameCount});`);
    for(let i=0;i<layer.keyframes.length;i++){const key=layer.keyframes[i];if(key.tweenType==='motion'){lines.push(`timeline.createMotionTween(${key.index}, ${layer.keyframes[i+1].index});`,`var tweenFrame = timeline.layers[0].frames[${key.index}];`);for(const property of ['tweenEasing','motionTweenRotate','motionTweenRotateTimes','motionTweenScale']){const value=q(key[property]??({tweenEasing:0,motionTweenRotate:'auto',motionTweenRotateTimes:0,motionTweenScale:true})[property]);lines.push(`if (tweenFrame.${property} !== ${value}) tweenFrame.${property} = ${value};`);}}}
    lines.push(`timeline.layers[0].visible = ${q(layer.visible!==false)};`,`timeline.layers[0].locked = ${q(!!layer.locked)};`);
  }
  lines.push('timeline.currentFrame = 0;','timeline.currentLayer = 0;','doc.selectNone();','fl.trace("JSFL Studio: native artwork and animation created in " + ((new Date()).getTime() - importStarted) + " ms. Save as FLA.");','} finally {','fl.objectDrawingMode = previousObjectDrawingMode;','}','})();','');return lines.join('\n');
}
