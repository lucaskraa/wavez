import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const output='visual-review'; await fs.mkdir(output,{recursive:true});
const server=spawn('python3',['-m','http.server','8765','--bind','127.0.0.1'],{stdio:'ignore'});
let browser,page,errors=[],network=[],report={status:'not-run',screenshots:[]};
try {
  await new Promise(r=>setTimeout(r,1200));
  browser=await chromium.launch({headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
  page=await browser.newPage({viewport:{width:1280,height:800},deviceScaleFactor:1});
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  page.on('requestfailed',r=>network.push({url:r.url(),error:r.failure()?.errorText}));
  await page.goto('http://127.0.0.1:8765/v2/205-r2.html',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.__wavezLab?.ready===true,{},{timeout:180000});
  async function capture(name){await page.waitForTimeout(350);await page.screenshot({path:output+'/'+name+'.png'});report.screenshots.push(name)}
  await page.click('#introStart');
  for (const view of ['front','side','back','face']){await page.click('[data-view="'+view+'"]');await capture('character-'+view)}
  await page.selectOption('#look','4');
  await page.waitForFunction(()=>document.querySelector('#status').textContent.includes('Roupa aplicada'));
  await page.click('[data-view="front"]');await capture('hoodie');
  await page.selectOption('#look','0');
  await page.waitForFunction(()=>document.querySelector('#status').textContent.includes('Roupa aplicada'));
  await page.click('#quickSkim');await capture('skim-board');
  await page.click('#startSurf');await page.keyboard.down('KeyW');await page.keyboard.down('ShiftLeft');
  await page.waitForFunction(()=>{let s=window.__wavezGame.state;return s.mode==='walk'&&s.shoeless&&s.z>=-2.7&&s.runSpeed>2},{},{timeout:90000});
  await page.keyboard.press('Space');await page.keyboard.up('KeyW');await page.keyboard.up('ShiftLeft');
  await page.waitForFunction(()=>window.__wavezGame.state.mode==='skimRide',{},{timeout:30000});await capture('skim-ride');
  await page.keyboard.press('Escape');await page.selectOption('#board','0');await page.click('#startSurf');await page.keyboard.down('KeyW');await page.keyboard.down('ShiftLeft');
  await page.waitForFunction(()=>window.__wavezGame.state.mode==='paddle',{},{timeout:90000});await page.keyboard.up('ShiftLeft');await capture('paddle');
  for(let i=0;i<160;i++){if(await page.evaluate(()=>['takeoff','ride'].includes(window.__wavezGame.state.mode)))break;await page.keyboard.press('Space');await page.waitForTimeout(300)}
  await page.keyboard.up('KeyW');await page.waitForFunction(()=>window.__wavezGame.state.mode==='ride',{},{timeout:60000});await capture('surf');
  await page.keyboard.down('KeyC');
  try{await page.waitForFunction(()=>window.__wavezGame.state.tube===true&&window.__wavezGame.state.mode==='ride',{},{timeout:25000});await capture('barrel')}catch(e){report.barrel='not reached during browser test'}
  await page.keyboard.up('KeyC');
  report.state=await page.evaluate(()=>window.__wavezGame.state);report.status='browser flow passed; visual inspection required';
  assert.equal(errors.filter(x=>/THREE.WebGLProgram|Shader Error|TypeError|ReferenceError/.test(x)).length,0);
}catch(e){report.status='failed';report.error=e.stack;if(page)await page.screenshot({path:output+'/failure.png'});process.exitCode=1}
finally{report.errors=errors;report.network=network;await fs.writeFile(output+'/report.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));await browser?.close();server.kill()}
