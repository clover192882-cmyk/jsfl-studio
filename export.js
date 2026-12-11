import { frameCount, sceneLayers, validateScene, canReuseInstances } from './animation.js';
// Emit sparse native Animate structure: library artwork once, then instances and tweens.
export function exportAnimate(scene,options={}){
  if(!scene?.document||!Array.isArray(scene.shapes))throw Error('Render a script before exporting.');
  validateScene(scene);
  const q=value=>JSON.stringify(value).replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029');
  const d=scene.document,count=frameCount(scene),layers=sceneLayers(scene);
  const lines=['// JSFL Studio: symbols, layers, sparse keyframes and native classic tweens.', '// Run with Commands > Run Command in Adobe Animate, then save as FLA.', '(function () {','var doc = fl.createDocument();','if (!doc) throw new Error("Could not create an Animate document.");',`doc.width = ${q(d.width)};`,`doc.height = ${q(d.height)};`,`doc.backgroundColor = ${q(d.backgroundColor)};`,`doc.frameRate = ${q(d.frameRate)};`,'var timeline = doc.getTimeline();','var nativeLayers = [];','var bitmapLibrary = {};','var importStarted = (new Date()).getTime();','var importStep = "Initialize native artwork";',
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
    'function placeLibraryItem(name) {',
    '  var context = importStep; importStep = context + "; placing library item: " + name;',
    '  doc.selectNone();',
    '  if (!doc.library.itemExists(name)) throw new Error("Missing library item: " + name);',
    '  if (doc.library.addItemToDocument({x:0,y:0}, name) === false) throw new Error("Animate refused to place library item: " + name);',
    '  if (!doc.selection || doc.selection.length !== 1) throw new Error("Library placement did not select one instance: " + name);',
    '  var placed = doc.selection[0]; importStep = context; return placed;',
    '}',
    'try {',
    'fl.objectDrawingMode = true;'];
  function updateInstance(shape,previous){
    for(const property of ['scaleX','scaleY','rotation','x','y'])if(!previous||shape[property]!==previous[property])lines.push(`instance.${property} = ${q(shape[property])};`);
    if((!previous&&shape.colorAlphaPercent!==100)||(previous&&shape.colorAlphaPercent!==previous.colorAlphaPercent))lines.push('instance.colorMode = "alpha";',`instance.colorAlphaPercent = ${q(shape.colorAlphaPercent)};`);
    for(const property of ['loop','firstFrame'])if(shape[property]!==undefined&&(!previous||shape[property]!==previous[property]))lines.push(`instance.${property} = ${q(shape[property])};`);
    if((!previous&&shape.name)||(previous&&shape.name!==previous.name))lines.push(`instance.name = ${q(shape.name||'')};`);
  }
  function draw(shapes){for(const shape of shapes){
    if(shape.type==='instance'){
      lines.push(`var instance = placeLibraryItem(${q(shape.symbol)});`);
      updateInstance(shape);continue;
    }
    if(shape.type==='bitmap'){if(typeof options.assetFiles?.[shape.asset]!=='string'||!options.assetFiles[shape.asset])throw Error('This scene contains PNG assets. Export an Animate ZIP bundle.');lines.push('doc.selectNone();',`if (!bitmapLibrary[${q('asset:'+shape.asset)}]) { doc.importFile(fl.scriptURI.substring(0,fl.scriptURI.lastIndexOf("/")+1)+${q(options.assetFiles[shape.asset])}); if (!doc.selection.length || !doc.selection[0].libraryItem) throw new Error(${q('PNG import did not place a bitmap: '+shape.asset)}); bitmapLibrary[${q('asset:'+shape.asset)}] = doc.selection[0].libraryItem.name; } else { placeLibraryItem(bitmapLibrary[${q('asset:'+shape.asset)}]); }`,'var bitmap = doc.selection[0];',`bitmap.width = ${q(shape.right-shape.left)}; bitmap.height = ${q(shape.bottom-shape.top)}; bitmap.x = ${q(shape.left)}; bitmap.y = ${q(shape.top)};`);continue;}
    lines.push(`style(${q(['none','noFill'].includes(shape.fill.style)?'noFill':'solid')}, ${q(shape.fill.color??null)}, ${q(['none','noStroke'].includes(shape.stroke.style)?'noStroke':'solid')}, ${q(shape.stroke.color??null)}, ${q(shape.stroke.thickness||1)});`);
    const bounds={left:shape.left,top:shape.top,right:shape.right,bottom:shape.bottom};
    const suppressFill=['none','noFill'].includes(shape.fill.style),suppressStroke=['none','noStroke'].includes(shape.stroke.style);
    if(shape.type==='path'){lines.push('var path = fl.drawingLayer.newPath();');let point=null,contourStart=null;for(const c of shape.commands){if(c[0]==='M'){if(point)lines.push('path.newContour();');lines.push(`path.addPoint(${c[1]},${c[2]});`);point=[c[1],c[2]];contourStart=point;}else if(c[0]==='L'){lines.push(`path.addPoint(${c[1]},${c[2]});`);point=[c[1],c[2]];}else if(c[0]==='Q'){lines.push(`path.addCurve(${point.join(',')},${c.slice(1).join(',')});`);point=c.slice(-2);}else if(c[0]==='C'){lines.push(`path.addCubicCurve(${point.join(',')},${c.slice(1).join(',')});`);point=c.slice(-2);}else{lines.push('path.close();');point=contourStart;}}lines.push(`path.makeShape(${q(suppressFill)},${q(suppressStroke)});`);}
    else if(shape.type==='rect')lines.push(`doc.addNewPrimitiveRectangle(${q(bounds)}, ${q(shape.roundness||0)}, ${q(suppressFill)}, ${q(suppressStroke)});`);
    else if(shape.type==='oval')lines.push(`doc.addNewPrimitiveOval(${q(bounds)}, ${q(suppressFill)}, ${q(suppressStroke)});`);
    else if(shape.type==='line')lines.push(`doc.addNewLine(${q(shape.start)}, ${q(shape.end)});`);
    else if(shape.type==='text')lines.push(`doc.addNewText(${q(bounds)});`,`doc.setTextString(${q(shape.text)});`,`doc.setElementTextAttr("size", ${q(shape.fontSize)});`,`doc.setElementTextAttr("face", ${q(shape.font==='sans-serif'?'Arial':shape.font)});`,`doc.setElementTextAttr("fillColor", ${q(shape.color)});`);
  }}
  const symbols=new Map((scene.library??[]).map(s=>[s.name,s])),emitted=new Set();
  function emit(name){if(emitted.has(name))return;const symbol=symbols.get(name);for(const child of [...symbol.shapes,...(symbol.timeline?.layers??[]).flatMap(l=>l.keyframes.flatMap(k=>k.shapes))])if(child.type==='instance')emit(child.symbol);if(!symbol.timeline){lines.push(`importStep = ${q('Library symbol: '+name)};`);draw(symbol.shapes);lines.push('doc.selectAll();',`doc.convertToSymbol(${q(symbol.itemType)}, ${q(symbol.name)}, ${q(symbol.registrationPoint)});`,'doc.deleteSelection();');}if(symbol.timeline){lines.push(`doc.library.addNewItem("graphic", ${q(name)});`,`doc.library.editItem(${q(name)});`,'timeline = doc.getTimeline();','nativeLayers = [];','doc.selectAll();','doc.deleteSelection();');emitTimeline(symbol.timeline.layers,symbol.timeline.frameCount);lines.push('doc.exitEditMode();','timeline = doc.getTimeline();','nativeLayers = [];');}emitted.add(name);}
  for(const name of symbols.keys())emit(name);
  emitTimeline(layers,count);
  function emitTimeline(layers,count){
  if(count>1)lines.push(`timeline.insertFrames(${count-1}, true, 0);`);
  for(let layerIndex=layers.length-1;layerIndex>=0;layerIndex--){const layer=layers[layerIndex];
    if(layerIndex<layers.length-1)lines.push(`timeline.addNewLayer(${q(layer.name)}, ${q(layer.layerType||'normal')}, true);`);
    lines.push(`nativeLayers[${layerIndex}] = timeline.layers[0];`,'timeline.currentLayer = 0;',`timeline.layers[0].name = ${q(layer.name)};`,`timeline.layers[0].layerType = ${q(layer.layerType||'normal')};`);
    let previous=null;
    for(const key of layer.keyframes){
      lines.push(`importStep = ${q('Layer "'+layer.name+'", frame '+key.index)};`);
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
    for(let i=0;i<layer.keyframes.length;i++){const key=layer.keyframes[i];if(key.tweenType==='motion'){lines.push(`timeline.createMotionTween(${key.index}, ${layer.keyframes[i+1].index});`,`var tweenFrame = timeline.layers[0].frames[${key.index}];`);for(const property of ['tweenEasing','motionTweenRotate','motionTweenRotateTimes','motionTweenScale']){const value=q(key[property]??({tweenEasing:0,motionTweenRotate:'auto',motionTweenRotateTimes:0,motionTweenScale:true})[property]);lines.push(`if (tweenFrame.${property} !== ${value}) tweenFrame.${property} = ${value};`);}if(key.customEase)lines.push('tweenFrame.hasCustomEase = true;','tweenFrame.useSingleEaseCurve = true;',`tweenFrame.setCustomEase("all", ${q(key.customEase)});`);}}
    lines.push(`timeline.layers[0].visible = ${q(layer.visible!==false)};`,`timeline.layers[0].locked = ${q(!!layer.locked||['mask','masked'].includes(layer.layerType))};`);
  }
  for(let i=0;i<layers.length;i++)if(layers[i].parentIndex!==undefined)lines.push(`nativeLayers[${i}].parentLayer = nativeLayers[${layers[i].parentIndex}];`);
  }
  lines.push('timeline.currentFrame = 0;','timeline.currentLayer = 0;','doc.selectNone();','fl.trace("JSFL Studio: native artwork and animation created in " + ((new Date()).getTime() - importStarted) + " ms. Save as FLA.");','} catch (importError) {','var diagnostic = "JSFL Studio import failed at " + importStep + ": " + (importError.message || importError);','fl.trace(diagnostic);','throw new Error(diagnostic);','} finally {','fl.objectDrawingMode = previousObjectDrawingMode;','}','})();','');return lines.join('\n');
}
