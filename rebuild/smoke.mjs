import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
const server=spawn('python',['-m','http.server','8765','--bind','127.0.0.1','--directory','rebuild'],{stdio:'ignore'});
let browser;
try{
  await new Promise(r=>setTimeout(r,1200));
  browser=await chromium.launch({headless:true,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
  const page=await browser.newPage({viewport:{width:1440,height:900}});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  await page.goto('http://127.0.0.1:8765/local.html?offline=1');
  await page.waitForFunction(()=>window.__wavezLab?.ready===true,{},{timeout:120000});
  await page.screenshot({path:'front.png'});
  await page.locator('[data-view=side]').click();await page.waitForTimeout(800);await page.screenshot({path:'side.png'});
  await page.locator('[data-view=face]').click();await page.waitForTimeout(800);await page.screenshot({path:'face.png'});
  await page.selectOption('#outfit','hoodie,jeans');await page.waitForFunction(()=>document.querySelector('#status').textContent.includes('Roupa aplicada'));
  await page.selectOption('#hair','bob02');await page.waitForTimeout(2000);
  await page.locator('[data-view=front]').click();
  const clips=await page.evaluate(()=>window.__wavezLab.clips);
  assert(clips.length>0);await page.selectOption('#clip',clips.find(c=>/walk/i.test(c))||clips[0]);await page.waitForTimeout(800);await page.screenshot({path:'walk.png'});
  assert.equal(await page.locator('#error').isVisible(),false);
  assert.deepEqual(errors,[]);
  console.log('Browser smoke passed; screenshots still require human visual review');
}finally{await browser?.close();server.kill()}
