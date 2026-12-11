#!/usr/bin/env node
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { exportBundle, usedBitmapIds } from './bundle.js';
import { analyzeExport } from './animation.js';
import { exportAnimate } from './export.js';
const args=process.argv.slice(2), command=args.shift();
function option(name){const index=args.indexOf(name);if(index<0)return undefined;const value=args[index+1];args.splice(index,2);return value;}
const base=(option('--url')||process.env.JSFL_URL||'http://127.0.0.1:3000').replace(/\/$/,'');
const expected=option('--revision'),requestedFrame=option('--frame');
if(requestedFrame!==undefined&&!/^\d+$/.test(requestedFrame)){console.error('--frame must be a zero-based integer.');process.exit(1);}
const frameQuery=requestedFrame===undefined?'':'?frame='+requestedFrame;
const token=process.env.JSFL_API_TOKEN || (await readFile(resolve(process.env.JSFL_DATA_DIR||resolve(import.meta.dirname,'.data'),'api-token'),'utf8').catch(()=>'' )).trim();
async function api(path,options={}){const res=await fetch(base+path,{...options,headers:{Authorization:`Bearer ${token}`,...options.headers}});if(!res.ok){const text=await res.text();throw Error(`HTTP ${res.status}: ${text}`);}return res;}
try{
  if(!token)throw Error('Start the app first, or provide JSFL_API_TOKEN and JSFL_URL for another instance.');
  if(command==='capabilities')console.log(JSON.stringify(await (await api('/api/capabilities')).json(),null,2));
  else if(command==='workflow')console.log((await(await api('/api/workflow')).json()).markdown);
  else if(command==='audit'){const scene=await (await api('/api/preview')).json();if(scene.status!=='rendered')throw Error('Render the current script before auditing its export.');console.log(JSON.stringify({...analyzeExport(scene),revision:scene.revision},null,2));}
  else if(command==='assets')console.log(JSON.stringify(await(await api('/api/assets')).json(),null,2));
  else if(command==='asset'){if(!args[0]||!args[1])throw Error('Usage: node agent.js asset ID image.png');const bytes=await readFile(args[1]);console.log(JSON.stringify(await(await api('/api/assets/'+encodeURIComponent(args[0]),{method:'PUT',body:bytes})).json()));}
  else if(command==='read')console.log(JSON.stringify(await (await api('/api/project')).json(),null,2));
  else if(command==='write'){
    if(!args[0]||expected===undefined||!/^\d+$/.test(expected))throw Error('Usage: node agent.js write artwork.jsfl --revision N (use the revision returned by read)');
    const code=await readFile(args[0],'utf8');const filename=args[0].split(/[\\/]/).at(-1).replace(/\.[^.]+$/,'')+'.jsfl';
    const project=await (await api('/api/project',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({code,filename,revision:Number(expected),source:'agent'})})).json();
    console.log(JSON.stringify({revision:project.revision,filename:project.filename,status:'pending',message:'The open browser will render this update. Use status to inspect the result.'},null,2));
  }else if(command==='status')console.log(JSON.stringify(await (await api('/api/preview'+frameQuery)).json(),null,2));
  else if(command==='png'){
    if(!args[0])throw Error('Usage: node agent.js png preview.png');
    const image=await api('/api/preview.png'+frameQuery);await writeFile(args[0],Buffer.from(await image.arrayBuffer()));console.log(`Saved PNG for revision ${image.headers.get('x-project-revision')}, frame ${image.headers.get('x-frame-index')} to ${args[0]}`);
  }else if(command==='export'){
    if(!args[0])throw Error('Usage: node agent.js export artwork-animate.jsfl');
    const scene=await (await api('/api/preview')).json();const project=await (await api('/api/project')).json();
    if(scene.status!=='rendered'||scene.revision!==project.revision)throw Error('The current revision has no successful preview. Keep the browser open and inspect status.');
    if(usedBitmapIds(scene).length){if(!args[0].endsWith('.zip'))throw Error('Use a .zip output filename for artwork with PNG assets.');const assets=Object.create(null);for(const id of usedBitmapIds(scene))assets[id]=new Uint8Array(await(await api('/api/assets/'+id)).arrayBuffer());await writeFile(args[0],exportBundle(scene,assets));}else await writeFile(args[0],exportAnimate(scene));console.log(`Saved editable Animate JSFL for revision ${scene.revision} to ${args[0]}`);
  }else throw Error('Commands: capabilities | workflow | assets | asset ID image.png | audit | read | write file.jsfl --revision N | status [--frame N] | png output.png [--frame N] | export output.jsfl. Optional: --url URL.');
}catch(error){console.error(error.message);process.exitCode=1;}
