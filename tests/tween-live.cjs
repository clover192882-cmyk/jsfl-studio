const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {spawn,execFile}=require('node:child_process');
const {promisify}=require('node:util');
const {mkdtemp,readFile,rm}=require('node:fs/promises');
const {join,resolve}=require('node:path');
const {tmpdir}=require('node:os');
const exec=promisify(execFile),root=resolve(__dirname,'..');
const delay=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const dir=await mkdtemp(join(tmpdir(),'jsfl-animation-'));let server,browser;
 try{
  server=spawn(process.execPath,[join(root,'server.js')],{env:{...process.env,PORT:'0',HOST:'127.0.0.1',JSFL_DATA_DIR:dir}});
  const base=await new Promise((resolve,reject)=>{server.once('error',reject);server.once('exit',code=>reject(Error('Server exited '+code)));server.stdout.on('data',d=>{const match=/port (\d+)/.exec(String(d));if(match)resolve('http://127.0.0.1:'+match[1])});});
  const token=(await readFile(join(dir,'api-token'),'utf8')).trim();
  const api=(path,options={})=>fetch(base+path,{...options,headers:{Authorization:`Bearer ${token}`,...options.headers}});
  const project=async()=>await (await api('/api/project')).json();
  async function rendered(predicate){for(let i=0;i<80;i++){const scene=await (await api('/api/preview')).json();if(scene.status==='rendered'&&predicate(scene))return scene;await delay(100)}throw Error('Timed out waiting for animation render.');}
  browser=await chromium.launch({headless:true,executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
  const page=await browser.newPage({viewport:{width:1440,height:1100}}),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(base);await page.waitForFunction(()=>document.querySelector('#render-badge').textContent==='Rendered');
  await page.click('[data-sample="tweened-elephant.jsfl"]');
  const scene=await rendered(s=>s.stats?.tweens===8);
  assert.ok(await page.locator('.code-area').evaluate(el=>el.clientHeight<800));assert.ok(await page.locator('#editor').evaluate(el=>el.scrollHeight>el.clientHeight));assert.equal(scene.library.length,2);assert.equal(scene.timeline.layers.length,3);assert.equal(scene.stats.keyframes,11);assert.equal(scene.exportProfile.drawingCalls,55);assert.equal(scene.exportProfile.instancePlacements,2);assert.equal(scene.exportProfile.copiedInstanceKeys,8);assert.equal(scene.stats.storedObjects,65);
  const caps=await (await api('/api/capabilities')).json();assert.equal(caps.nativeExport.expandsTweenFrames,false);assert.equal(caps.tween.oneSymbolPerLayer,true);
  await page.waitForFunction(()=>Number(document.querySelector('#frame-slider').value)>0);await page.click('#play');
  await page.locator('#frame-slider').evaluate(input=>{input.value='14';input.dispatchEvent(new Event('input',{bubbles:true}));});
  assert.match(await page.locator('#timeline-summary').innerText(),/8 tweens/);assert.match(await page.locator('#timeline-summary').innerText(),/2 symbols/);
  const frame14=await (await api('/api/preview?frame=14')).json();assert.equal(frame14.library.length,2);assert.equal(frame14.timeline.layers.length,3);assert.equal(frame14.shapes.at(-1).symbol,'Elephant');assert.ok(frame14.shapes.at(-1).y>348&&frame14.shapes.at(-1).y<514);
  const start=Buffer.from(await (await api('/api/preview.png?frame=0')).arrayBuffer());const middleResponse=await api('/api/preview.png?frame=23');assert.equal(middleResponse.status,200);const middle=Buffer.from(await middleResponse.arrayBuffer());assert.notDeepEqual(start,middle);assert.equal(await page.locator('#frame-slider').inputValue(),'14');
  await page.screenshot({path:join(root,'preview-tweens.png'),fullPage:true});
  const output=page.waitForEvent('download');await page.click('#export-jsfl');const jsfl=await readFile(await (await output).path(),'utf8');assert.equal((jsfl.match(/doc.convertToSymbol\(/g)||[]).length,2);assert.equal((jsfl.match(/timeline.createMotionTween\(/g)||[]).length,8);assert.equal((jsfl.match(/doc.addNew(?:Primitive)?(?:Oval|Rectangle|Line|Text)\(/g)||[]).length,55);
  const cli=(...args)=>exec(process.execPath,[join(root,'agent.js'),...args],{env:{...process.env,JSFL_URL:base,JSFL_DATA_DIR:dir}});
  assert.equal(JSON.parse((await cli('capabilities')).stdout).apiVersion,3);assert.equal(JSON.parse((await cli('audit')).stdout).denseLayers.length,0);await cli('export',join(dir,'tweened.jsfl'));assert.equal((await readFile(join(dir,'tweened.jsfl'),'utf8')).includes('timeline.createMotionTween'),true);
  const saved=await project();const changed=saved.code.replace('homeY-166','homeY-100');await api('/api/project',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({revision:saved.revision,filename:saved.filename,code:changed})});await rendered(s=>s.revision===saved.revision+1);const result=await (await api('/api/preview?frame=23')).json();assert.equal(result.shapes.at(-1).y,414);
  await page.setViewportSize({width:390,height:844});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);await page.screenshot({path:join(root,'preview-tweens-mobile.png'),fullPage:true});
  assert.deepEqual(errors,[]);
  console.log('Tween live checks passed: symbol rendering, layers, interpolation, playback, per-frame API/PNG, sparse native JSFL export, agent capabilities, live tween edits, and mobile layout.');
 }finally{if(browser)await browser.close();if(server){const exited=new Promise(r=>server.once('exit',r));server.kill();await exited;}await rm(dir,{recursive:true,force:true});}
})().catch(e=>{console.error(e);process.exitCode=1});
