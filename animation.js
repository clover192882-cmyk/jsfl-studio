export function frameCount(scene){return scene?.timeline?.frameCount??1;}
export function sceneLayers(scene){return scene?.timeline?.layers??[{name:'Layer 1',visible:true,locked:false,layerType:'normal',frameCount:frameCount(scene),keyframes:scene?.timeline?.keyframes??[{index:0,duration:1,shapes:scene.shapes}]}];}
export function keyframes(scene){return sceneLayers(scene).flatMap(layer=>layer.keyframes);}
export function tweenProgress(t,easing=0){const amount=Math.min(100,Math.max(-100,easing))/100;return amount<0?t+(t*t-t)*-amount:t+((1-(1-t)*(1-t))-t)*amount;}
function rotationAt(a,b,t,key){let delta=b-a;const mode=key.motionTweenRotate??'auto',turns=key.motionTweenRotateTimes??0;if(mode==='none')return a;if(mode==='auto'){delta=((delta+180)%360+360)%360-180;if(delta===-180)delta=180;}else if(mode==='clockwise')delta=((delta%360)+360)%360+turns*360;else if(mode==='counter-clockwise')delta=-(((-delta%360)+360)%360)-turns*360;return a+delta*t;}
export function frameShapes(scene,frame=0){
  if(!Number.isInteger(frame)||frame<0||frame>=frameCount(scene))throw Error(`Frame must be an integer from 0 to ${frameCount(scene)-1}.`);
  const output=[];
  for(const layer of [...sceneLayers(scene)].reverse()){
    if(layer.visible===false||frame>=layer.frameCount)continue;
    let i=0;while(i+1<layer.keyframes.length&&layer.keyframes[i+1].index<=frame)i++;
    const key=layer.keyframes[i],next=layer.keyframes[i+1];
    if(key.tweenType==='motion'&&next&&frame>key.index){
      const a=key.shapes[0],b=next.shapes[0],t=tweenProgress((frame-key.index)/(next.index-key.index),key.tweenEasing),shape={...a};
      for(const property of ['x','y','colorAlphaPercent',...(key.motionTweenScale===false?[]:['scaleX','scaleY'])])shape[property]=a[property]+(b[property]-a[property])*t;
      shape.rotation=rotationAt(a.rotation,b.rotation,t,key);output.push(shape);
    }else output.push(...key.shapes);
  }
  return output;
}
export function sceneStats(scene){const layers=sceneLayers(scene),keys=keyframes(scene);return {frameCount:frameCount(scene),layers:layers.length,keyframes:keys.length,tweens:keys.filter(k=>k.tweenType==='motion').length,symbols:scene.library?.length??0,storedObjects:keys.reduce((n,k)=>n+k.shapes.length,0)+(scene.library??[]).reduce((n,s)=>n+s.shapes.length,0)};}
export function validateScene(scene){
  const count=frameCount(scene),layers=sceneLayers(scene),library=scene.library??[];let total=0;
  if(!Number.isInteger(count)||count<1||count>600||!Array.isArray(layers)||layers.length<1||layers.length>32)throw Error('Invalid timeline. Expected 1–600 frames and 1–32 layers.');
  if(!Array.isArray(library)||library.length>256)throw Error('A scene supports at most 256 symbols.');
  const names=new Map();for(const item of library){if(typeof item.name!=='string'||!item.name||names.has(item.name)||!Array.isArray(item.shapes))throw Error('Invalid or duplicate library symbol.');names.set(item.name,item);}
  function shapes(list){if(!Array.isArray(list)||list.length>50000)throw Error('Invalid shape count.');total+=list.length;for(const shape of list)if(shape.type==='instance'){if(!names.has(shape.symbol))throw Error('Unknown library symbol: '+shape.symbol);for(const property of ['x','y','scaleX','scaleY','rotation','colorAlphaPercent'])if(!Number.isFinite(shape[property]))throw Error('Invalid instance transform.');if(shape.colorAlphaPercent<0||shape.colorAlphaPercent>100)throw Error('Invalid instance opacity.');}}
  for(const item of library){shapes(item.shapes);for(const p of ['left','top','right','bottom'])if(!Number.isFinite(item.bounds?.[p]))throw Error('Invalid symbol bounds.');}
  const visiting=new Set(),depths=new Map();function visit(name){if(visiting.has(name))throw Error('Cyclic symbol nesting.');if(depths.has(name))return depths.get(name);visiting.add(name);let depth=1;for(const s of names.get(name).shapes)if(s.type==='instance')depth=Math.max(depth,1+visit(s.symbol));if(depth>16)throw Error('Symbol nesting is limited to 16 levels.');visiting.delete(name);depths.set(name,depth);return depth;}for(const name of names.keys())visit(name);
  for(const layer of layers){const frames=layer.keyframes;let previous=-1;if(!Number.isInteger(layer.frameCount)||layer.frameCount<1||layer.frameCount>count||!Array.isArray(frames)||!frames.length||frames[0].index!==0)throw Error('Invalid timeline keyframes.');
    for(let i=0;i<frames.length;i++){const key=frames[i],next=frames[i+1];if(!Number.isInteger(key.index)||key.index<=previous||key.index>=layer.frameCount||key.duration!==(next?.index??layer.frameCount)-key.index)throw Error('Invalid keyframe order or duration.');shapes(key.shapes);previous=key.index;
      if(key.tweenType&& !['none','motion'].includes(key.tweenType))throw Error('Unsupported tween type.');
      if(key.tweenType==='motion'){if(!next||key.shapes.length!==1||next.shapes.length!==1||key.shapes[0].type!=='instance'||key.shapes[0].symbol!==next.shapes[0].symbol)throw Error('A tween needs matching symbol instances on its own layer.');if(!Number.isFinite(key.tweenEasing)||key.tweenEasing < -100||key.tweenEasing>100)throw Error('Invalid tween easing.');if(!['auto','none','clockwise','counter-clockwise'].includes(key.motionTweenRotate??'auto')||!Number.isInteger(key.motionTweenRotateTimes??0)||(key.motionTweenRotateTimes??0)<0||(key.motionTweenRotateTimes??0)>100)throw Error('Invalid tween rotation.');}
    }
  }
  if(total>100000)throw Error('A scene supports at most 100,000 stored objects.');
  if(!scene.document||!Number.isFinite(scene.document.frameRate)||scene.document.frameRate<1||scene.document.frameRate>120)throw Error('Frame rate must be between 1 and 120 FPS.');
}

// Stable symbol order allows Animate to copy an endpoint instead of replacing it.
export function canReuseInstances(previous,current){return !!previous&&current.shapes.length===1&&previous.shapes.length===1&&current.shapes.every((shape,i)=>shape.type==='instance'&&previous.shapes[i].type==='instance'&&shape.symbol===previous.shapes[i].symbol);}
export function analyzeExport(scene){
  const layers=sceneLayers(scene);let drawingCalls=0,instancePlacements=0,copiedInstanceKeys=0;
  function count(shapes){for(const shape of shapes)if(shape.type==='instance')instancePlacements++;else drawingCalls++;}
  for(const item of scene.library??[])count(item.shapes);
  const denseLayers=[];
  for(const layer of layers){let previous=null,rawKeys=0;for(const key of layer.keyframes){if(canReuseInstances(previous,key))copiedInstanceKeys++;else count(key.shapes);if(key.shapes.some(s=>s.type!=='instance'))rawKeys++;previous=key;}
    if(rawKeys>=24&&rawKeys>=layer.frameCount*.5)denseLayers.push({name:layer.name,rawKeyframes:rawKeys,frames:layer.frameCount});
  }
  return {drawingCalls,instancePlacements,copiedInstanceKeys,denseLayers,recommendations:denseLayers.map(l=>`Layer "${l.name}" redraws artwork on ${l.rawKeyframes} of ${l.frames} frames. Draw reusable body/face/effect assets once and tween their instances; use held expression keys for blinks and mouth changes.`)};
}
