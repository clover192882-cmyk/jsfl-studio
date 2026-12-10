import http from 'node:http';
import { readFile, writeFile, mkdir, rename, readdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { randomBytes, timingSafeEqual } from 'node:crypto';
import { artWorkflow, workflowMarkdown, agentArtBrief } from './art-workflow.js';
import { capabilities } from './capabilities.js';
import { samples } from './samples.js';
import { frameCount, frameShapes, validateScene, sceneStats, analyzeExport } from './animation.js';

const root=import.meta.dirname;
const dataDir=resolve(process.env.JSFL_DATA_DIR || resolve(root,'.data'));
await mkdir(dataDir,{recursive:true,mode:0o700});
const assetDir=resolve(dataDir,'assets');await mkdir(assetDir,{recursive:true});
async function listAssets(){const names=await readdir(assetDir);return Promise.all(names.filter(n=>n.endsWith('.json')).map(n=>readFile(resolve(assetDir,n),'utf8').then(JSON.parse)));}
let token;
try {token=(await readFile(resolve(dataDir,'api-token'),'utf8')).trim();}catch{token=randomBytes(32).toString('hex');await writeFile(resolve(dataDir,'api-token'),token,{mode:0o600});}
let project={revision:0,filename:'botanical.jsfl',code:samples['botanical.jsfl'],updatedAt:new Date().toISOString(),source:'example'};
try{project=JSON.parse(await readFile(resolve(dataDir,'project.json'),'utf8'));}catch{}
let preview={revision:project.revision,status:'pending',message:'Open the browser preview to render this revision.'};
const images=new Map(),imageWaiters=new Map();let imageBytes=0;
const clients=new Set();
let mutations=Promise.resolve(),assetWrites=Promise.resolve();
function json(res,status,value){res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(value));}
function fail(status,message){return Object.assign(new Error(message),{status});}
function sameOrigin(req){const site=req.headers['sec-fetch-site'];if(site==='cross-site')return false;const origin=req.headers.origin;if(!origin)return true;try{return new URL(origin).host===req.headers.host || new URL(origin).host===req.headers['x-forwarded-host'];}catch{return false;}}
function authorized(req){const supplied=req.headers.authorization?.replace(/^Bearer /,'') || /(?:^|; )jsfl_session=([a-f0-9]+)/.exec(req.headers.cookie||'')?.[1] || '';const a=Buffer.from(supplied),b=Buffer.from(token);return a.length===b.length && timingSafeEqual(a,b);}
async function body(req,max=2*1024*1024){let size=0;const chunks=[];for await(const chunk of req){size+=chunk.length;if(size>max)throw fail(413,'Request is too large.');chunks.push(chunk);}return Buffer.concat(chunks);}
async function payload(req,max){try{return JSON.parse((await body(req,max)).toString())}catch(e){if(e.status)throw e;throw fail(400,'Expected a JSON request body.')}}
function broadcast(){const event=`event: project\ndata: ${JSON.stringify(project)}\n\n`;for(const client of clients)client.write(event);}
function clearImages(){images.clear();imageBytes=0;for(const waiters of imageWaiters.values())for(const waiter of waiters){clearTimeout(waiter.timer);waiter.reject(fail(409,'The project changed while rendering this frame.'));}imageWaiters.clear();}
function requestedFrame(params){const raw=params.get('frame')??'0';if(!/^\d+$/.test(raw))throw fail(400,'frame must be a zero-based integer.');const frame=Number(raw);if(frame>=frameCount(preview))throw fail(400,`Frame must be from 0 to ${frameCount(preview)-1}.`);return frame;}
async function imageFor(frame){
  if(images.has(frame))return images.get(frame);
  if(preview.status!=='rendered')throw fail(404,'No successful preview for the current revision.');
  if(!clients.size)throw fail(503,'Keep a browser preview open to render this frame.');
  return new Promise((resolve,reject)=>{
    const waiters=imageWaiters.get(frame)??new Set();const first=waiters.size===0;
    const waiter={resolve,reject,timer:setTimeout(()=>{waiters.delete(waiter);if(!waiters.size)imageWaiters.delete(frame);reject(fail(504,'No browser returned this frame. Refresh the browser preview and try again.'));},8000)};
    waiters.add(waiter);imageWaiters.set(frame,waiters);
    if(first)for(const client of clients)client.write(`event: frame\ndata: ${JSON.stringify({revision:project.revision,frame})}\n\n`);
  });
}
async function api(req,res,path,params){
  if(!sameOrigin(req))throw fail(403,'Cross-origin API requests are not allowed.');
  if(path==='/api/session'&&req.method==='GET'){
    res.setHeader('Set-Cookie',`jsfl_session=${token}; HttpOnly; SameSite=Strict; Path=/`);
    return json(res,200,{token,project});
  }
  if(!authorized(req))throw fail(401,'Provide Authorization: Bearer <api-token>.');
  if(path==='/api/workflow'&&req.method==='GET')return json(res,200,{...artWorkflow,markdown:workflowMarkdown(),agentBrief:agentArtBrief()});
  if(path==='/api/capabilities'&&req.method==='GET')return json(res,200,capabilities);
  if(path==='/api/assets'&&req.method==='GET')return json(res,200,{assets:await listAssets()});
  const assetMatch=/^\/api\/assets\/([a-zA-Z0-9_-]{1,64})$/.exec(path);
  if(assetMatch){const id=assetMatch[1];if(req.method==='GET'){try{const bytes=await readFile(resolve(assetDir,id+'.png'));res.writeHead(200,{'Content-Type':'image/png','Cache-Control':'no-store'});res.end(bytes);return;}catch{throw fail(404,'Unknown PNG asset.');}}
    if(req.method==='PUT'){const bytes=await body(req,5*1024*1024);if(bytes.length<24||!bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])))throw fail(400,'Upload a PNG image.');const width=bytes.readUInt32BE(16),height=bytes.readUInt32BE(20);if(!width||!height||width>4096||height>4096)throw fail(400,'PNG dimensions must be 1–4096 pixels.');const task=assetWrites.then(async()=>{const existing=await listAssets();if(existing.filter(a=>a.id!==id).reduce((n,a)=>n+a.bytes,0)+bytes.length>32*1024*1024)throw fail(400,'Asset storage is limited to 32 MiB.');if(!existing.some(a=>a.id===id)&&existing.length>=32)throw fail(400,'Maximum 32 PNG assets.');const asset={id,width,height,bytes:bytes.length,version:randomBytes(8).toString('hex')};await writeFile(resolve(assetDir,id+'.png.tmp'),bytes);await rename(resolve(assetDir,id+'.png.tmp'),resolve(assetDir,id+'.png'));await writeFile(resolve(assetDir,id+'.json.tmp'),JSON.stringify(asset));await rename(resolve(assetDir,id+'.json.tmp'),resolve(assetDir,id+'.json'));clearImages();preview={revision:project.revision,status:'pending',message:'Assets changed; render again.'};for(const client of clients)client.write('event: assets\ndata: {}\n\n');return asset;});assetWrites=task.catch(()=>{});return json(res,200,await task);}
  }
  if(path==='/api/project'&&req.method==='GET')return json(res,200,project);
  if(path==='/api/project'&&req.method==='PUT'){
    const input=await payload(req);
    if(typeof input.code!=='string'||Buffer.byteLength(input.code)>1024*1024)throw fail(400,'code must be a string of at most 1 MB.');
    if(typeof input.filename!=='string'||!/^[^/\\\x00-\x1f]{1,120}\.jsfl$/i.test(input.filename))throw fail(400,'filename must be a plain .jsfl filename (maximum 120 characters).');
    if(!Number.isInteger(input.revision))throw fail(400,'Include the current revision to avoid overwriting another edit.');
    const task=mutations.then(async()=>{
      if(input.revision!==project.revision)throw fail(409,'Revision conflict. Read the latest project before updating.');
      const next={revision:project.revision+1,filename:input.filename,code:input.code,source:input.source==='browser'?'browser':'agent',updatedAt:new Date().toISOString()};
      await writeFile(resolve(dataDir,'project.tmp'),JSON.stringify(next),{mode:0o600});await rename(resolve(dataDir,'project.tmp'),resolve(dataDir,'project.json'));
      project=next;preview={revision:project.revision,status:'pending',message:'Waiting for an open browser to render.'};clearImages();broadcast();return next;
    });mutations=task.catch(()=>{});return json(res,200,await task);
  }
  if(path==='/api/events'&&req.method==='GET'){
    res.writeHead(200,{'Content-Type':'text/event-stream','Cache-Control':'no-cache','Connection':'keep-alive','X-Accel-Buffering':'no'});res.write(`event: project\ndata: ${JSON.stringify(project)}\n\n`);clients.add(res);
    const timer=setInterval(()=>res.write(': keepalive\n\n'),15000);req.on('close',()=>{clearInterval(timer);clients.delete(res)});return;
  }
  if(path==='/api/preview'&&req.method==='GET'){
    if(params.has('frame')){if(preview.status!=='rendered')throw fail(404,'No successful preview for the current revision.');const frame=requestedFrame(params);const {timeline,...rest}=preview;return json(res,200,{...rest,frame,shapes:frameShapes(preview,frame),timeline:timeline?{frameCount:timeline.frameCount,keyframes:timeline.keyframes.map(({index,duration,tweenType})=>({index,duration,tweenType})),layers:timeline.layers?.map(l=>({...l,keyframes:l.keyframes.map(({index,duration,tweenType})=>({index,duration,tweenType}))}))}:undefined,viewers:clients.size});}
    return json(res,200,{...preview,viewers:clients.size,availableFrames:[...images.keys()]});
  }
  if(path==='/api/preview'&&req.method==='POST'){
    const input=await payload(req,16*1024*1024);
    if(input.revision!==project.revision)throw fail(409,'This render belongs to an old revision.');
    if(!['rendered','error'].includes(input.status))throw fail(400,'Expected rendered or error status.');
    if(input.status==='rendered'&&(!input.document||!Array.isArray(input.shapes)||input.shapes.length>50000))throw fail(400,'A rendered preview requires document metadata and shapes.');
    if(input.status==='rendered'){try{validateScene(input);}catch(e){throw fail(400,e.message);}}
    preview={revision:input.revision,status:input.status,document:input.document,shapes:input.shapes,timeline:input.timeline,library:input.library,assets:input.assets,logs:input.logs,error:input.error,renderTime:input.renderTime,stats:input.status==='rendered'?sceneStats(input):undefined,exportProfile:input.status==='rendered'?analyzeExport(input):undefined,renderedAt:new Date().toISOString()};clearImages();return json(res,200,{ok:true});
  }
  if(path==='/api/preview.png'&&req.method==='PUT'){
    const revision=Number(req.headers['x-project-revision']);const image=await body(req,24*1024*1024);
    if(revision!==project.revision||preview.revision!==revision||preview.status!=='rendered')throw fail(409,'Render the current revision before uploading its PNG.');
    if(!image.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])))throw fail(400,'Expected a PNG image.');
    const raw=req.headers['x-frame-index']??'0';const frame=requestedFrame(new URLSearchParams({frame:raw}));
    if(images.has(frame))imageBytes-=images.get(frame).length;
    images.delete(frame);images.set(frame,image);imageBytes+=image.length;
    while(images.size>16||imageBytes>64*1024*1024){const oldest=images.keys().next().value;imageBytes-=images.get(oldest).length;images.delete(oldest);}
    if(imageWaiters.has(frame)){for(const waiter of imageWaiters.get(frame)){clearTimeout(waiter.timer);waiter.resolve(image);}imageWaiters.delete(frame);}
    return json(res,200,{ok:true,frame});
  }
  if(path==='/api/preview.png'&&req.method==='GET'){
    const frame=requestedFrame(params),revision=project.revision;const image=await imageFor(frame);
    if(revision!==project.revision)throw fail(409,'The project changed while rendering this frame.');
    res.writeHead(200,{'Content-Type':'image/png','Cache-Control':'no-store','X-Project-Revision':String(revision),'X-Frame-Index':String(frame)});res.end(image);return;
  }
  throw fail(404,'Unknown API route or method.');
}
const assets={'/':['index.html','text/html'],'/index.html':['index.html','text/html'],'/app.js':['app.js','text/javascript'],'/samples.js':['samples.js','text/javascript'],'/engine.js':['engine.js','text/javascript'],'/export.js':['export.js','text/javascript'],'/animation.js':['animation.js','text/javascript'],'/tween-sample.js':['tween-sample.js','text/javascript'],'/style.css':['style.css','text/css'],'/bundle.js':['bundle.js','text/javascript'],'/art-workflow.js':['art-workflow.js','text/javascript']};
const server=http.createServer(async(req,res)=>{
  try{const url=new URL(req.url,'http://localhost'),path=url.pathname;if(path.startsWith('/api/'))return await api(req,res,path,url.searchParams);const asset=assets[path];if(!asset||!['GET','HEAD'].includes(req.method))throw fail(404,'Not found');const content=await readFile(resolve(root,asset[0]));res.writeHead(200,{'Content-Type':asset[1],'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'});res.end(req.method==='HEAD'?undefined:content);
  }catch(e){if(!res.headersSent)json(res,e.status||500,{error:e.status?e.message:'Internal server error.'});else res.end();}
});
server.requestTimeout=10000;
server.listen(Number(process.env.PORT||3000),process.env.HOST||'0.0.0.0',()=>console.log(`JSFL Studio listening on port ${server.address().port}. API token: ${resolve(dataDir,'api-token')}`));
