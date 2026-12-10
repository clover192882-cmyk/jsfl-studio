const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {spawn,execFile}=require('node:child_process');
const {promisify}=require('node:util');
const {mkdtemp,readFile,writeFile,rm}=require('node:fs/promises');
const {join,resolve}=require('node:path');
const {tmpdir}=require('node:os');
const exec=promisify(execFile);
const root=resolve(__dirname,'..');
const pause=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const dir=await mkdtemp(join(tmpdir(),'jsfl-live-'));let child,browser,base,token;
 async function start(){child=spawn(process.execPath,[join(root,'server.js')],{env:{...process.env,PORT:'0',HOST:'127.0.0.1',JSFL_DATA_DIR:dir}});base=await new Promise((resolve,reject)=>{child.once('error',reject);child.once('exit',code=>reject(Error('server exited '+code)));child.stdout.on('data',data=>{const port=/port (\d+)/.exec(String(data));if(port)resolve('http://127.0.0.1:'+port[1]);});});token=(await readFile(join(dir,'api-token'),'utf8')).trim();}
 async function stop(){const closing=new Promise(r=>child.once('exit',r));child.kill();await closing;child=null;}
 const api=(path,options={})=>fetch(base+path,{...options,headers:{Authorization:`Bearer ${token}`,...options.headers}});
 const current=async()=>await (await api('/api/project')).json();
 const put=async(code,revision,filename='agent-art.jsfl')=>api('/api/project',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({code,filename,revision})});
 async function waitPreview(revision,status='rendered'){for(let i=0;i<70;i++){const p=await (await api('/api/preview')).json();if(p.revision===revision&&p.status===status)return p;await pause(100);}throw Error('Preview never reached '+status+' for '+revision);}
 const cli=async(...args)=>(await exec(process.execPath,[join(root,'agent.js'),...args],{env:{...process.env,JSFL_URL:base,JSFL_DATA_DIR:dir}})).stdout;
 try{
  await start();assert.equal((await fetch(base+'/api/project')).status,401);assert.equal((await fetch(base+'/.data/api-token')).status,404);assert.equal((await api('/api/session',{headers:{Origin:'https://malicious.example','Sec-Fetch-Site':'cross-site'}})).status,403);
  browser=await chromium.launch({headless:true,executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
  const context=await browser.newContext({viewport:{width:1440,height:1000}});const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(base);await page.waitForFunction(()=>document.querySelector('#render-badge').textContent==='Rendered');
  assert.match(await page.locator('#object-count').innerText(),/27/);await waitPreview(0);await page.click('#zoom-in');assert.match(await page.locator('#zoom-label').innerText(),/%/);await page.click('#fit');await page.click('#docs');assert.equal(await page.locator('#reference').isVisible(),true);await page.click('#close-docs');
  const original=JSON.parse(await cli('read'));const source="var doc=fl.getDocumentDOM();doc.width=480;doc.height=320;doc.backgroundColor='#f6edda';doc.setCustomFill({style:'solid',color:'#52775e'});doc.setCustomStroke({style:'noStroke'});doc.addNewOval({left:60,top:30,right:420,bottom:290});fl.trace('AI live update');";
  const script=join(dir,'agent-art.jsfl');await writeFile(script,source);const update=JSON.parse(await cli('write',script,'--revision',String(original.revision)));await page.waitForFunction(code=>document.querySelector('#editor').value===code,source);const result=await waitPreview(update.revision);assert.equal(result.shapes.length,1);assert.deepEqual(result.logs,['AI live update']);
  assert.equal((await put('old',0)).status,409);
  let png;for(let i=0;i<30;i++){png=await api('/api/preview.png');if(png.ok)break;await pause(100)}assert.equal(png.status,200);assert.equal((await png.arrayBuffer()).byteLength>100,true);
  await cli('png',join(dir,'preview.png'));assert.equal((await readFile(join(dir,'preview.png'))).subarray(1,4).toString(),'PNG');await cli('export',join(dir,'animate.jsfl'));assert.match(await readFile(join(dir,'animate.jsfl'),'utf8'),/doc.addNewPrimitiveOval/);
  const download=page.waitForEvent('download');await page.click('#export-jsfl');assert.equal((await download).suggestedFilename(),'agent-art-animate.jsfl');
  const tab=await context.newPage();await tab.goto(base);await tab.waitForFunction(()=>document.querySelector('#render-badge').textContent==='Rendered');
  await page.locator('#editor').fill(source+"\nfl.trace('local unsaved');");const rev=(await current()).revision;const remoteSource=source+"\nfl.trace('remote update');";const response=await put(remoteSource,rev);assert.equal(response.status,200);const remote=await response.json();await page.waitForSelector('#conflict:not([hidden])');assert.match(await page.locator('#editor').inputValue(),/local unsaved/);await page.reload();await page.waitForSelector('#conflict:not([hidden])');assert.match(await page.locator('#editor').inputValue(),/local unsaved/);await page.click('#use-remote');await page.waitForFunction(code=>document.querySelector('#editor').value===code,remoteSource);await waitPreview(remote.revision);
  await tab.close();await page.locator('#editor').fill(source+"\nfl.trace('browser edit');");await page.waitForFunction(()=>document.querySelector('#render-badge').textContent==='Rendered');const edited=await current();assert.match(edited.code,/browser edit/);await waitPreview(edited.revision);
  await page.uncheck('#auto-render');const paused=await (await put(source+'\n// paused',(await current()).revision)).json();await page.waitForFunction(()=>document.querySelector('#editor').value.includes('// paused'));assert.equal((await (await api('/api/preview')).json()).status,'pending');await page.click('#run');await waitPreview(paused.revision);
  await page.check('#auto-render');await page.locator('#editor').fill('fl.notSupported();');await page.click('#run');await page.waitForFunction(()=>document.querySelector('#render-badge').textContent==='Error');const errorProject=await current();await waitPreview(errorProject.revision,'error');assert.match(await page.locator('#logs').innerText(),/notSupported/);
  const downloads=[];page.on('download',d=>downloads.push(d));await page.click('#export-jsfl');await pause(100);assert.equal(downloads.length,0);
  await page.locator('#editor').fill('while(true){}');await page.click('#run');await page.waitForFunction(()=>document.querySelector('#logs').textContent.includes('3-second'),{timeout:6000});
  await page.locator('#editor').fill(source);await page.click('#run');await page.waitForFunction(()=>document.querySelector('#render-badge').textContent==='Rendered');await page.click('#connection');assert.equal(await page.locator('#agent-dialog').isVisible(),true);await page.click('#close-agent');
  await page.locator('#file').setInputFiles({name:'imported.jsfl',mimeType:'text/plain',buffer:Buffer.from(source+'\n// imported')});await page.waitForFunction(()=>document.querySelector('#filename').textContent==='imported.jsfl'&&document.querySelector('#render-badge').textContent==='Rendered');const imageDownload=page.waitForEvent('download');await page.click('#export');assert.equal((await imageDownload).suggestedFilename(),'imported.png');await page.click('[data-sample="botanical.jsfl"]');await page.waitForFunction(()=>document.querySelector('#object-count').textContent.includes('27')&&document.querySelector('#render-badge').textContent==='Rendered');await page.click('#clear');await page.setViewportSize({width:390,height:844});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);await page.screenshot({path:join(root,'preview-mobile.png'),fullPage:true});await page.setViewportSize({width:1440,height:1000});await page.screenshot({path:join(root,'preview.png'),fullPage:true});
  assert.deepEqual(errors,[]);const saved=await current();await browser.close();browser=null;await stop();await start();assert.deepEqual(await current(),saved);assert.equal((await (await api('/api/preview')).json()).status,'pending');assert.equal((await api('/api/preview.png')).status,404);
  console.log('Live checks passed: API authentication, private files, CLI read/write, SSE, feedback, PNG, Animate export, revision conflicts, two tabs, manual edits, auto-render toggle, errors, stale export blocking, timeout recovery, mobile layout, persistence.');
 }finally{if(browser)await browser.close();if(child)await stop();await rm(dir,{recursive:true,force:true});}
})().catch(e=>{console.error(e);process.exitCode=1});
