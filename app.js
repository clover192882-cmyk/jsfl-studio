import {artWorkflow, agentArtBrief} from './art-workflow.js';
import { frameCount, frameShapes, keyframes, sceneStats, analyzeExport, symbolFrameShapes } from './animation.js';
import { exportBundle, usedBitmapIds } from './bundle.js';
import { exportAnimate } from './export.js';
import { samples } from './samples.js';
const $=id=>document.getElementById(id);
const editor=$('editor'), canvas=$('stage'), ctx=canvas.getContext('2d');
let filename='botanical.jsfl', currentDocument=null, zoom=null, worker=null, timeout=null, lastCode='', logCount=0, generation=0;
let revision=-1, syncedCode='', syncedFilename='', token='', pendingRemote=null, queuedRemote=null, saving=null, saveTimer=null, lastScene=null, sceneCode='', sceneFilename='', sceneRevision=-1;
let currentFrame=0,playing=false,playbackRAF=null,playOrigin=0,playStarted=0;
const imageAssets=new Map();
const live=()=>$('auto-render').checked;
function log(message,error=false){const row=document.createElement('div');row.className='log-row'+(error?' error':'');const time=document.createElement('time');time.textContent=new Date().toLocaleTimeString('en-GB');const msg=document.createElement('span');msg.className='log-message';msg.textContent=(error?'✕ ':'› ')+message;row.append(time,msg);$('logs').append(row);$('log-count').textContent=++logCount;$('logs').scrollTop=$('logs').scrollHeight;}
function updateEditor(){ $('numbers').textContent=Array.from({length:editor.value.split('\n').length},(_,i)=>i+1).join('\n'); $('dirty').textContent=editor.value===lastCode?'':'•'; position(); }
function position(){const before=editor.value.slice(0,editor.selectionStart).split('\n');$('position').textContent=`Ln ${before.length}, Col ${before.at(-1).length+1}`;}
function fit(){if(!currentDocument)return;const fitScale=Math.min(($('viewport').clientWidth-70)/canvas.width,($('viewport').clientHeight-64)/canvas.height);const scale=zoom??fitScale;canvas.style.width=`${Math.max(.01,scale)*canvas.width}px`;canvas.style.height=`${Math.max(.01,scale)*canvas.height}px`;$('zoom-label').textContent=zoom===null?'Fit':Math.round(scale*100)+'%';}
function drawFrame(target,result,frame=0){const ctx=target.getContext('2d');const d=result.document;if(target.width!==d.width)target.width=d.width;if(target.height!==d.height)target.height=d.height;ctx.clearRect(0,0,d.width,d.height);ctx.fillStyle=d.backgroundColor;ctx.fillRect(0,0,d.width,d.height);
function draw(shapes,depth=0,ctx=target.getContext('2d'),maskMode=false){if(depth>16)throw Error('Symbol nesting is too deep.');for(const s of shapes){if(s.type==='clip'){const content=document.createElement('canvas'),mask=document.createElement('canvas');content.width=mask.width=target.width;content.height=mask.height=target.height;const contentCtx=content.getContext('2d'),maskCtx=mask.getContext('2d');contentCtx.setTransform(ctx.getTransform());maskCtx.setTransform(ctx.getTransform());draw(s.shapes,depth+1,contentCtx);draw(s.mask,depth+1,maskCtx,true);contentCtx.setTransform(1,0,0,1,0,0);contentCtx.globalCompositeOperation='destination-in';contentCtx.drawImage(mask,0,0);ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(content,0,0);ctx.restore();continue;}ctx.save();if(s.type==='instance'){const symbol=(result.library??[]).find(item=>item.name===s.symbol);if(!symbol)throw Error('Unknown symbol: '+s.symbol);ctx.translate(s.x,s.y);ctx.rotate(s.rotation*Math.PI/180);ctx.scale(s.scaleX,s.scaleY);ctx.globalAlpha*=s.colorAlphaPercent/100;draw(symbolFrameShapes(result,s),depth+1,ctx,maskMode);ctx.restore();continue;}ctx.beginPath();const w=s.right-s.left,h=s.bottom-s.top;
if(s.type==='rect'){ctx.roundRect(s.left,s.top,w,h,Math.max(0,Math.min(s.roundness||0,Math.abs(w)/2,Math.abs(h)/2)));}
if(s.type==='oval'){ctx.ellipse((s.left+s.right)/2,(s.top+s.bottom)/2,Math.abs(w)/2,Math.abs(h)/2,0,0,Math.PI*2);}
if(s.type==='bitmap'){const image=imageAssets.get(s.asset);if(!image)throw Error('Image asset not loaded: '+s.asset);ctx.drawImage(image.bitmap,s.left,s.top,w,h);ctx.restore();continue;}
if(s.type==='path'){for(const c of s.commands){if(c[0]==='M')ctx.moveTo(c[1],c[2]);if(c[0]==='L')ctx.lineTo(c[1],c[2]);if(c[0]==='Q')ctx.quadraticCurveTo(...c.slice(1));if(c[0]==='C')ctx.bezierCurveTo(...c.slice(1));if(c[0]==='Z')ctx.closePath();}}
if(s.type==='line'){ctx.moveTo(s.start.x,s.start.y);ctx.lineTo(s.end.x,s.end.y);}
if(s.type==='text'){ctx.fillStyle=s.color;ctx.font=`${s.fontSize}px ${s.font}`;ctx.textBaseline='top';String(s.text).split('\n').forEach((line,i)=>ctx.fillText(line,s.left,s.top+i*s.fontSize*1.2));}
else{if(!['none','noFill'].includes(s.fill.style)&&s.type!=='line'){ctx.fillStyle=s.fill.color;ctx.fill();}if(!maskMode&&!['none','noStroke'].includes(s.stroke.style)){ctx.strokeStyle=s.stroke.color;ctx.lineWidth=s.stroke.thickness||1;ctx.stroke();}}ctx.restore();}}
draw(frameShapes(result,frame));
}
function paint(result,frame=0){const d=result.document;drawFrame(canvas,result,frame);currentDocument=d;$('dimensions').replaceChildren(document.createTextNode(`${d.width} × ${d.height} `),Object.assign(document.createElement('small'),{textContent:'px'}));$('stage-size').textContent=`${d.width} × ${d.height}`;$('bg-value').textContent=d.backgroundColor.toUpperCase();$('bg-swatch').style.background=d.backgroundColor;$('object-count').replaceChildren(document.createTextNode(frameShapes(result,frame).length+' '),Object.assign(document.createElement('small'),{textContent:'objects'}));fit();}
function updateTimeline(){
  renderLayerTree();$('export-jsfl').querySelector('span').textContent=usedBitmapIds(lastScene).length?'Animate ZIP':'Animate JSFL';const count=frameCount(lastScene);$('frame-slider').max=String(count-1);$('frame-slider').value=String(currentFrame);$('frame-slider').disabled=count<=1;$('frame-label').textContent=`${currentFrame+1} / ${count}`;$('timeline-summary').textContent=`${count} frame${count===1?'':'s'} · ${keyframes(lastScene).length} keyframe${keyframes(lastScene).length===1?'':'s'} · ${sceneStats(lastScene).tweens} tween${sceneStats(lastScene).tweens===1?'':'s'} · ${sceneStats(lastScene).symbols} symbol${sceneStats(lastScene).symbols===1?'':'s'} · ${sceneStats(lastScene).layers} layer${sceneStats(lastScene).layers===1?'':'s'}`;$('duration-label').textContent=(count/lastScene.document.frameRate).toFixed(2)+' s';$('fps').value=String(lastScene.document.frameRate);
  for(const id of ['play','prev-frame','next-frame','first-frame'])$(id).disabled=count<=1;
}
function renderLayerTree(){const root=$('layer-list');root.replaceChildren();function tree(layers,container){const nodes=new Map();for(const [i,layer]of layers.entries()){const element=document.createElement(['folder','mask'].includes(layer.layerType)?'details':'div');element.className='layer-entry';const label=(layer.visible===false?'Hidden · ':'')+({folder:'Folder',mask:'Mask',masked:'Masked layer'}[layer.layerType]??'Layer')+' · '+layer.name;if(['folder','mask'].includes(layer.layerType)){element.open=true;const summary=document.createElement('summary');summary.textContent=label;element.append(summary);}else element.textContent=label;nodes.set(i,element);}for(const [i,layer]of layers.entries())(layer.parentIndex===undefined?container:nodes.get(layer.parentIndex)).append(nodes.get(i));}tree(lastScene.timeline?.layers??[],root);for(const symbol of lastScene.library??[])if(symbol.timeline){const details=document.createElement('details'),summary=document.createElement('summary');details.className='layer-entry';summary.textContent='Symbol · '+symbol.name+' · '+symbol.timeline.frameCount+' frames';details.append(summary);tree(symbol.timeline.layers,details);root.append(details);}}

async function showAssets(){const items=(await(await api('/api/assets')).json()).assets;const list=$('asset-list');list.replaceChildren();for(const asset of items){const item=document.createElement('p');item.textContent=asset.id+' · '+asset.width+' × '+asset.height+' px';list.append(item);}if(!items.length)list.textContent='No PNG assets uploaded yet.';}
$('assets-button').onclick=async()=>{await showAssets();$('assets-dialog').showModal();};$('close-assets').onclick=()=>$('assets-dialog').close();$('asset-upload').onchange=async event=>{try{for(const file of event.target.files){const id=file.name.replace(/\.png$/i,'').replace(/[^a-zA-Z0-9_-]/g,'_').slice(0,64);await api('/api/assets/'+id,{method:'PUT',body:file});log('PNG uploaded: '+id);}await showAssets();}catch(e){log(e.message,true);}event.target.value='';};
function showFrame(frame){if(!lastScene)return;currentFrame=Math.min(frameCount(lastScene)-1,Math.max(0,frame));paint(lastScene,currentFrame);$('frame-slider').value=String(currentFrame);$('frame-label').textContent=`${currentFrame+1} / ${frameCount(lastScene)}`;}
function pausePlayback(){playing=false;cancelAnimationFrame(playbackRAF);playbackRAF=null;$('play').textContent='▷ Play';$('play').setAttribute('aria-label','Play animation');}
function play(){
  if(!lastScene||frameCount(lastScene)<=1||sceneRevision!==revision||sceneCode!==editor.value)return;
  if(currentFrame===frameCount(lastScene)-1)showFrame(0);
  playing=true;playOrigin=currentFrame;playStarted=performance.now();$('play').textContent='Ⅱ Pause';$('play').setAttribute('aria-label','Pause animation');
  cancelAnimationFrame(playbackRAF);
  function tick(now){if(!playing)return;const count=frameCount(lastScene);let frame=playOrigin+Math.floor((now-playStarted)*lastScene.document.frameRate/1000);
    if(frame>=count){if($('loop').checked)frame%=count;else{showFrame(count-1);pausePlayback();return;}}
    if(frame!==currentFrame)showFrame(frame);playbackRAF=requestAnimationFrame(tick);
  }
  playbackRAF=requestAnimationFrame(tick);
}
async function shareFrame(renderRevision,frame){
  if(!lastScene||sceneRevision!==renderRevision||revision!==renderRevision)return;
  try{const image=document.createElement('canvas');drawFrame(image,lastScene,frame);const blob=await new Promise(resolve=>image.toBlob(resolve,'image/png'));if(blob&&revision===renderRevision)await api('/api/preview.png',{method:'PUT',headers:{'Content-Type':'image/png','X-Project-Revision':String(renderRevision),'X-Frame-Index':String(frame)},body:blob});}catch(e){if(e.status!==409)log('Could not share animation frame: '+e.message,true);}
}
$('play').onclick=()=>playing?pausePlayback():play();$('first-frame').onclick=()=>{pausePlayback();showFrame(0)};$('prev-frame').onclick=()=>{pausePlayback();showFrame(currentFrame-1)};$('next-frame').onclick=()=>{pausePlayback();showFrame(currentFrame+1)};$('frame-slider').oninput=()=>{pausePlayback();showFrame(Number($('frame-slider').value))};
$('fps').onchange=()=>{const fps=Number($('fps').value);if(!Number.isFinite(fps)||fps<1||fps>120){$('fps').value=lastScene?.document.frameRate??24;log('Frame rate must be between 1 and 120 FPS.',true);return;}
  editor.value=editor.value.replace(/\n\/\/ Studio playback rate\nfl\.getDocumentDOM\(\)\.frameRate = [\d.]+;\s*$/,'')+`\n// Studio playback rate\nfl.getDocumentDOM().frameRate = ${fps};\n`;edited();saveAndRender(true);
};
document.addEventListener('visibilitychange',()=>{if(document.hidden)pausePlayback()});
async function api(path,options={}) {
  const response=await fetch(path,{...options,headers:{Authorization:`Bearer ${token}`,...options.headers}});
  if(!response.ok){let error;try{error=(await response.json()).error}catch{error=response.statusText}throw Object.assign(new Error(error),{status:response.status});}
  return response;
}
function connection(text,ok=true){$('connection-label').textContent=text;$('connection-dot').style.background=ok?'#6c916c':'#b98450';$('connection-info').textContent=`Shared script revision: ${revision}. ${ok?'Live connection active.':'Reconnecting to the server…'}`;}
function setEditor(name,code){filename=name;$('filename').textContent=name;editor.value=code;editor.setSelectionRange(0,0);editor.scrollTop=0;$('numbers').scrollTop=0;document.querySelectorAll('[data-sample]').forEach(b=>b.classList.toggle('active',b.dataset.sample===name));updateEditor();}
function dirty(){return editor.value!==syncedCode||filename!==syncedFilename;}
function localDraft(){try{sessionStorage.setItem('jsfl-draft',JSON.stringify({filename,code:editor.value,baseRevision:revision,unsaved:dirty()}));}catch{}}
function accept(project){pausePlayback();$('play').disabled=true;$('render-badge').textContent='Edited';revision=project.revision;syncedCode=project.code;syncedFilename=project.filename;pendingRemote=null;$('conflict').hidden=true;setEditor(project.filename,project.code);connection('AI API ready');localDraft();if(live())run();}
function receive(project){if(project.revision<=revision)return;if(saving){queuedRemote=project;return;}if(dirty()){pendingRemote=project;$('conflict').hidden=false;connection('Edit conflict',false);return;}log(`Received ${project.source==='agent'?'AI':'browser'} update · revision ${project.revision}.`);accept(project);}
async function sync(){
  if(saving){await saving;if(dirty())return sync();return;}
  if(!token)throw new Error('The API connection is not ready.');
  if(pendingRemote)throw new Error('Resolve the edit conflict before saving. Your local edit is preserved.');
  if(!dirty())return;
  const code=editor.value,name=filename;
  saving=(async()=>{try{
    const p=await (await api('/api/project',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({revision,code,filename:name,source:'browser'})})).json();
    revision=p.revision;syncedCode=p.code;syncedFilename=p.filename;localDraft();connection('AI API ready');
  }catch(e){if(e.status===409){pendingRemote=await (await api('/api/project')).json();$('conflict').hidden=false;connection('Edit conflict',false);}throw e;}})();
  try{await saving;}finally{saving=null;if(queuedRemote){const p=queuedRemote;queuedRemote=null;receive(p);}}
  if(dirty()&&!pendingRemote)return sync();
}
async function saveAndRender(render=live()){clearTimeout(saveTimer);try{await sync();if(render&&!dirty()&&!pendingRemote)run();}catch(e){log(e.message,true);}}
async function report(result,renderRevision,elapsed,id){
  if(renderRevision!==revision||id!==generation)return;
  try{
    await api('/api/preview',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({revision:renderRevision,status:result.ok?'rendered':'error',document:result.document,shapes:result.shapes,timeline:result.timeline,library:result.library,assets:result.assets,logs:result.logs,error:result.error,renderTime:elapsed})});
    if(result.ok&&id===generation&&renderRevision===revision){const image=document.createElement('canvas');drawFrame(image,result,0);const blob=await new Promise(resolve=>image.toBlob(resolve,'image/png'));if(blob&&id===generation&&renderRevision===revision)await api('/api/preview.png',{method:'PUT',headers:{'Content-Type':'image/png','X-Project-Revision':String(renderRevision),'X-Frame-Index':'0'},body:blob});}
  }catch(e){if(e.status!==409)log(`Could not share render feedback: ${e.message}`,true);}
}
async function run(){
  pausePlayback();if(worker)worker.terminate();clearTimeout(timeout);const id=++generation;const start=performance.now();const code=editor.value,renderRevision=revision,renderName=filename;
  let assets;try{assets=(await(await api('/api/assets')).json()).assets;}catch(e){log(e.message,true);return;}if(id!==generation)return;
  worker=new Worker('engine.js');$('run').disabled=true;$('render-badge').textContent='Rendering';$('render-badge').className='badge';
  const finish=async result=>{
    if(id!==generation)return;clearTimeout(timeout);worker.terminate();worker=null;$('run').disabled=false;const elapsed=Math.round(performance.now()-start);
    for(const m of result.logs||[])log(m);
    if(result.ok){try{for(const asset of result.assets??[]){if(imageAssets.get(asset.id)?.version!==asset.version){const bytes=await(await api('/api/assets/'+asset.id)).blob();const bitmap=await createImageBitmap(bytes);if(id!==generation){bitmap.close();return;}imageAssets.get(asset.id)?.bitmap.close();imageAssets.set(asset.id,{version:asset.version,bitmap});}}if(id!==generation)return;lastScene=result;currentFrame=0;paint(result,0);updateTimeline();lastCode=code;sceneCode=code;sceneFilename=renderName;sceneRevision=renderRevision;updateEditor();$('render-time').replaceChildren(document.createTextNode(elapsed+' '),Object.assign(document.createElement('small'),{textContent:'ms'}));$('render-badge').textContent=(editor.value===code&&revision===renderRevision)?'Rendered':'Edited';log(`Revision ${renderRevision}: ${result.shapes.length} objects, ${frameCount(result)} frame${frameCount(result)===1?'':'s'} in ${elapsed} ms.`);const profile=analyzeExport(result);log(`Export estimate: ${profile.drawingCalls} drawing commands, ${profile.instancePlacements} instance placements, ${profile.copiedInstanceKeys} copied keys.`);for(const advice of profile.recommendations)log('Optimization: '+advice);if(frameCount(result)>1&&editor.value===code&&revision===renderRevision)play();}catch(e){result={ok:false,error:e.message,logs:result.logs};}}
    if(!result.ok){$('render-badge').textContent='Error';$('render-badge').className='badge error';log(result.error,true);}
    report(result,renderRevision,elapsed,id);
  };
  worker.onmessage=e=>finish(e.data);worker.onerror=e=>finish({ok:false,error:e.message||'Worker failed to start.'});timeout=setTimeout(()=>finish({ok:false,error:'Script exceeded the 3-second render limit.'}),3000);worker.postMessage({code,assets});
}
function edited(){pausePlayback();$('play').disabled=true;updateEditor();localDraft();clearTimeout(saveTimer);saveTimer=setTimeout(()=>saveAndRender(),650);$('render-badge').textContent='Edited';}
async function load(name,code){setEditor(name,code);localDraft();await saveAndRender(true);}
$('run').onclick=()=>saveAndRender(true);editor.addEventListener('input',edited);editor.addEventListener('scroll',()=>{$('numbers').scrollTop=editor.scrollTop});editor.addEventListener('click',position);editor.addEventListener('keyup',position);editor.addEventListener('keydown',e=>{if(e.key==='Tab'){e.preventDefault();editor.setRangeText('  ',editor.selectionStart,editor.selectionEnd,'end');edited();}});
document.addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key==='Enter'){e.preventDefault();saveAndRender(true);}});
$('auto-render').onchange=()=>{if(live())saveAndRender(true)};
document.querySelectorAll('[data-sample]').forEach(button=>button.onclick=()=>{if(dirty()&&!confirm('Replace the current edited script with this example?'))return;load(button.dataset.sample,samples[button.dataset.sample]);});
$('use-remote').onclick=()=>{clearTimeout(saveTimer);if(pendingRemote)accept(pendingRemote)};
$('keep-local').onclick=()=>{if(!pendingRemote)return;revision=pendingRemote.revision;syncedCode=pendingRemote.code;syncedFilename=pendingRemote.filename;pendingRemote=null;$('conflict').hidden=true;saveAndRender();};
$('clear').onclick=()=>{$('logs').replaceChildren();logCount=0;$('log-count').textContent='0'};
$('checker').onclick=()=>$('viewport').classList.toggle('checker');$('fit').onclick=()=>{zoom=null;fit()};$('zoom-in').onclick=()=>{zoom=Math.min(3,(zoom??parseFloat(canvas.style.width)/canvas.width)+.1);fit()};$('zoom-out').onclick=()=>{zoom=Math.max(.1,(zoom??parseFloat(canvas.style.width)/canvas.width)-.1);fit()};new ResizeObserver(fit).observe($('viewport'));
$('upload').onclick=()=>$('file').click();$('file').onchange=async e=>{const file=e.target.files[0];if(!file)return;if(file.size>1024*1024){log('Please choose a script smaller than 1 MB.',true);return;}if(dirty()&&!confirm('Replace the current edited script with this file?'))return;const name=file.name.replace(/\.[^.]+$/,'')+'.jsfl';await load(name,await file.text());e.target.value='';};
function download(blob,name){const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function canExport(){if(!lastScene){log('Run a script before exporting.',true);return false}if(sceneCode!==editor.value||sceneRevision!==revision||sceneFilename!==filename||$('render-badge').textContent!=='Rendered'){log('Render the current script successfully before exporting. The stage shows an earlier result.',true);return false}return true;}
$('export').onclick=()=>{if(!canExport())return;pausePlayback();const exportedFrame=currentFrame;canvas.toBlob(blob=>{if(!blob){log('PNG export failed.',true);return}download(blob,sceneFilename.replace(/\.[^.]+$/,'')+(frameCount(lastScene)>1?'-frame-'+String(exportedFrame+1).padStart(3,'0'):'')+'.png');log(`PNG exported at full stage resolution${frameCount(lastScene)>1?' · frame '+(exportedFrame+1):''}.`);},'image/png');};
$('export-jsfl').onclick=async()=>{if(!canExport())return;if(usedBitmapIds(lastScene).length){try{const bytes=Object.create(null);for(const id of usedBitmapIds(lastScene))bytes[id]=new Uint8Array(await(await api('/api/assets/'+id)).arrayBuffer());download(new Blob([exportBundle(lastScene,bytes)],{type:'application/zip'}),sceneFilename.replace(/\.[^.]+$/,'')+'-animate.zip');log('Extract all files from the ZIP before running the command in Animate.');}catch(e){log(e.message,true);}return;}download(new Blob([exportAnimate(lastScene)],{type:'text/plain;charset=utf-8'}),sceneFilename.replace(/\.[^.]+$/,'')+'-animate.jsfl');log(`Editable JSFL exported (${frameCount(lastScene)} frames). In Animate: Commands → Run Command, then save as FLA.`);};
function renderArtWorkflow(){
  $('art-workflow-intro').textContent=artWorkflow.purpose;
  const steps=$('art-workflow-steps');steps.replaceChildren();
  for(const phase of artWorkflow.phases){const item=document.createElement('li'),title=document.createElement('h3'),goal=document.createElement('p'),actions=document.createElement('ul'),checkpoint=document.createElement('p'),evidence=document.createElement('p');title.textContent=phase.title;goal.textContent=phase.goal;for(const action of phase.actions){const row=document.createElement('li');row.textContent=action;actions.append(row);}checkpoint.className='art-checkpoint';checkpoint.textContent='Continue when: '+phase.checkpoint;evidence.className='art-evidence';evidence.textContent='Record: '+phase.evidence;item.append(title,goal,actions,checkpoint,evidence);steps.append(item);}
  $('art-workflow-record').replaceChildren(...artWorkflow.reviewRecord.map(text=>{const row=document.createElement('li');row.textContent=text;return row;}));
  $('art-workflow-tools').textContent=artWorkflow.availableNow;$('art-workflow-limits').textContent=artWorkflow.limits;$('art-workflow-brief').value=agentArtBrief();
}
$('art-workflow').onclick=()=>{renderArtWorkflow();$('art-workflow-copy-status').textContent='';$('art-workflow-dialog').showModal();};
$('close-art-workflow').onclick=()=>$('art-workflow-dialog').close();
$('copy-art-workflow').onclick=async()=>{try{await navigator.clipboard.writeText($('art-workflow-brief').value);$('art-workflow-copy-status').textContent='Agent brief copied.';}catch{$('art-workflow-brief').focus();$('art-workflow-brief').select();$('art-workflow-copy-status').textContent='Select and copy the brief above. Clipboard access is unavailable.';}};
$('docs').onclick=()=>$('reference').showModal();$('close-docs').onclick=()=>$('reference').close();$('connection').onclick=()=>$('agent-dialog').showModal();$('close-agent').onclick=()=>$('agent-dialog').close();$('api-base').textContent=location.origin;
for(const dialog of [$('reference'),$('agent-dialog'),$('art-workflow-dialog')])dialog.onclick=e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}};
$('copy-config').onclick=async()=>{try{await navigator.clipboard.writeText(JSON.stringify({baseUrl:location.origin,headers:{Authorization:`Bearer ${token}`},project:'/api/project',events:'/api/events',preview:'/api/preview',image:'/api/preview.png?frame=0'},null,2));$('copy-config').textContent='Copied';}catch{log('Clipboard access is unavailable. Use the local agent CLI or API documentation.',true);}};
async function connect(){
  try{const response=await fetch('/api/session');if(!response.ok)throw new Error('Could not connect to the project API.');const session=await response.json();token=session.token;
    let draft;try{draft=JSON.parse(sessionStorage.getItem('jsfl-draft')||localStorage.getItem('jsfl-draft'))}catch{}
    accept(session.project);
    if(session.project.revision>0&&draft?.unsaved&&typeof draft.code==='string'&&typeof draft.filename==='string'&&(draft.code!==session.project.code||draft.filename!==session.project.filename)){setEditor(draft.filename,draft.code);pendingRemote=session.project;$('conflict').hidden=false;connection('Edit conflict',false);localDraft();log('Recovered your unsaved local edit. Choose which version to keep.');}
    if(session.project.revision===0&&draft&&typeof draft.code==='string'&&typeof draft.filename==='string'&&draft.code!==session.project.code){log('Restored your previous local draft.');await load(draft.filename.replace(/\.[^.]+$/,'')+'.jsfl',draft.code);}
    const events=new EventSource('/api/events');events.addEventListener('assets',()=>{if(live()&&!dirty())run();});events.addEventListener('frame',e=>{try{const request=JSON.parse(e.data);shareFrame(request.revision,request.frame);}catch(error){log(error.message,true)}});events.addEventListener('project',e=>{try{receive(JSON.parse(e.data));}catch(error){log(error.message,true)}});events.onopen=()=>connection(pendingRemote?'Edit conflict':'AI API ready',!pendingRemote);events.onerror=()=>connection('Reconnecting',false);
  }catch(e){connection('Offline',false);log(e.message,true);}
}
connect();
