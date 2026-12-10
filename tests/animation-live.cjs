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
  assert.equal(await page.locator('#play').isDisabled(),true);
  await page.click('[data-sample="bounce.jsfl"]');const scene=await rendered(s=>s.timeline?.frameCount===48);assert.equal(scene.document.frameRate,24);assert.equal(scene.timeline.keyframes.length,48);await page.waitForFunction(()=>Number(document.querySelector('#frame-slider').value)>0);
  const first=await page.locator('#frame-slider').inputValue();await delay(120);assert.notEqual(await page.locator('#frame-slider').inputValue(),first);
  await page.click('#play');const paused=await page.locator('#frame-slider').inputValue();await delay(160);assert.equal(await page.locator('#frame-slider').inputValue(),paused);
  await page.locator('#frame-slider').evaluate(input=>{input.value='24';input.dispatchEvent(new Event('input',{bubbles:true}));});assert.equal(await page.locator('#frame-label').innerText(),'25 / 48');
  const before=await page.locator('#frame-slider').inputValue();const frameJSON=await (await api('/api/preview?frame=24')).json();assert.equal(frameJSON.frame,24);assert.equal(frameJSON.shapes[1].top,130);
  const image0=Buffer.from(await (await api('/api/preview.png?frame=0')).arrayBuffer());const image24response=await api('/api/preview.png?frame=24');assert.equal(image24response.status,200);assert.equal(image24response.headers.get('x-frame-index'),'24');const image24=Buffer.from(await image24response.arrayBuffer());assert.notDeepEqual(image24,image0);assert.equal(await page.locator('#frame-slider').inputValue(),before);
  const cli=(...args)=>exec(process.execPath,[join(root,'agent.js'),...args],{env:{...process.env,JSFL_URL:base,JSFL_DATA_DIR:dir}});
  const frame12=JSON.parse((await cli('status','--frame','12')).stdout);assert.equal(frame12.frame,12);await cli('png',join(dir,'frame-12.png'),'--frame','12');assert.equal((await readFile(join(dir,'frame-12.png'))).subarray(1,4).toString(),'PNG');
  for(const query of ['-1','48','1.5','nonsense'])assert.equal((await api('/api/preview.png?frame='+query)).status,400);
  await page.click('#next-frame');assert.equal(await page.locator('#frame-label').innerText(),'26 / 48');await page.click('#prev-frame');assert.equal(await page.locator('#frame-label').innerText(),'25 / 48');await page.click('#first-frame');assert.equal(await page.locator('#frame-label').innerText(),'1 / 48');
  await page.uncheck('#loop');await page.locator('#frame-slider').evaluate(input=>{input.value='46';input.dispatchEvent(new Event('input',{bubbles:true}));});await page.click('#play');await page.waitForFunction(()=>document.querySelector('#play').getAttribute('aria-label')==='Play animation');assert.equal(await page.locator('#frame-label').innerText(),'48 / 48');
  await page.check('#loop');await page.click('#play');await page.waitForFunction(()=>Number(document.querySelector('#frame-slider').value)>0&&Number(document.querySelector('#frame-slider').value)<47);await page.click('#play');
  await page.locator('#fps').fill('12');await page.locator('#fps').press('Tab');await rendered(s=>s.document.frameRate===12);assert.match((await project()).code,/frameRate = 12/);assert.equal(await page.locator('#duration-label').innerText(),'4.00 s');
  const exported=page.waitForEvent('download');await page.click('#export-jsfl');const jsfl=await readFile(await (await exported).path(),'utf8');assert.match(jsfl,/timeline.insertFrames\(47/);assert.match(jsfl,/timeline.insertBlankKeyframe\(47\)/);assert.match(jsfl,/doc.frameRate = 12/);
  await page.click('#play');await page.locator('#frame-slider').evaluate(input=>{input.value='24';input.dispatchEvent(new Event('input',{bubbles:true}));});const pngDownload=page.waitForEvent('download');await page.click('#export');assert.equal((await pngDownload).suggestedFilename(),'bounce-frame-025.png');
  const current=await project(),changed=current.code.replace('frame < 48','frame < 24');const changedResponse=await api('/api/project',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({revision:current.revision,filename:'bounce.jsfl',code:changed,source:'agent'})});assert.equal(changedResponse.status,200);await rendered(s=>s.timeline?.frameCount===24);assert.equal((await api('/api/preview.png?frame=24')).status,400);
  await page.click('#play');await page.locator('#frame-slider').evaluate(input=>{input.value='12';input.dispatchEvent(new Event('input',{bubbles:true}));});await page.screenshot({path:join(root,'preview-animation.png'),fullPage:true});
  await page.setViewportSize({width:390,height:844});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);await page.screenshot({path:join(root,'preview-animation-mobile.png'),fullPage:true});
  await page.uncheck('#auto-render');const saved=await project();await api('/api/project',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({revision:saved.revision,filename:'bounce.jsfl',code:saved.code+'\n// pending animation'})});await page.waitForFunction(()=>document.querySelector('#editor').value.includes('// pending animation'));assert.equal(await page.locator('#play').isDisabled(),true);assert.equal(await page.locator('#play').getAttribute('aria-label'),'Play animation');assert.equal((await api('/api/preview.png?frame=0')).status,404);await page.check('#auto-render');await rendered(s=>s.revision===saved.revision+1);
  await page.click('[data-sample="grid.jsfl"]');await rendered(s=>s.timeline?.frameCount===1);assert.equal(await page.locator('#play').isDisabled(),true);assert.equal(await page.locator('#frame-label').innerText(),'1 / 1');assert.deepEqual(errors,[]);
  console.log('Animation live checks passed: moving playback, pause, scrub, stepping, loop/end, script FPS, frame JSON/PNG, agent CLI, no playhead interruption, animated export, frame PNG download, live AI animation edits, cache invalidation, mobile and static fallback.');
 }finally{if(browser)await browser.close();if(server){const exited=new Promise(r=>server.once('exit',r));server.kill();await exited;}await rm(dir,{recursive:true,force:true});}
})().catch(e=>{console.error(e);process.exitCode=1});
