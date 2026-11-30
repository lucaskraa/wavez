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
  report.avatar=await page.evaluate(()=>window.__wavezLab.diagnostics());
  await page.selectOption('#hair','bob02');await page.waitForTimeout(600);await page.click('[data-view="front"]');await capture('character-shag');
  await page.click('#quickSkim');await capture('skim-board');
  await page.selectOption('#board','0');
  await page.click('#practiceSurf');
  await page.waitForFunction(()=>window.__wavezGame.state.mode==='ride',{},{timeout:15000});await capture('surf-practice');
  await page.keyboard.down('KeyC');await page.waitForTimeout(1200);await capture('surf-crouch');await page.keyboard.up('KeyC');
  await page.keyboard.press('Space');await capture('surf-aerial');
  await page.keyboard.press('Escape');await page.waitForFunction(()=>window.__wavezGame.state.mode==='home');
  report.state=await page.evaluate(()=>window.__wavezGame.state);report.status='focused browser test passed; visual inspection required';
  assert.deepEqual(errors,[]);
}catch(e){report.status='failed';report.error=e.stack;if(page)await page.screenshot({path:output+'/failure.png'});process.exitCode=1}
finally{report.errors=errors;report.network=network;await fs.writeFile(output+'/report.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));await browser?.close();server.kill()}
