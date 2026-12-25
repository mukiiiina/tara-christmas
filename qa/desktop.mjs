import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
mkdirSync('qa/now', { recursive: true });
const browser=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try{
 const p=await browser.newPage({viewport:{width:1280,height:800}}); const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(4500);
 await p.goto(process.env.URL || 'http://127.0.0.1:4173/');await p.evaluate(()=>document.fonts.ready);
 const loc=id=>p.locator('#'+id),go=async id=>loc(id).click();const mode=async m=>assert.equal(await loc('app').getAttribute('data-mode'),m);
 const check=async phase=>p.waitForFunction(v=>document.querySelector('#app').dataset.phase===v,phase);
 await mode('cover');await p.screenshot({path:'qa/now/desktop.png'});
 await go('map');await p.locator('#stations button').nth(0).click();await go('chatExit');await mode('cover');
 await go('start');await go('skip');await go('dj');await go('pair');await mode('play');
 let b=await loc('app').boundingBox(),x=b.x+b.width/2,y=b.y+b.height*.625;
 const pull=async length=>{await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x,y+length,{steps:5});await p.mouse.up()};
 for (let i=0;i<3;i++){await pull(28);await check('miss');await check('ready')}
 await go('assist');await pull(125);await check('boost');await check('ready');
 await p.keyboard.press('Escape');await go('home');await mode('cover');
 await go('map');await p.locator('#stations button').nth(1).click();await go('coffee');await go('pair');await p.keyboard.press('Space');await p.waitForTimeout(500);await p.keyboard.press('Space');await p.waitForTimeout(220);
 await go('stop');await go('home');await go('resumeRun');assert.equal(await loc('app').getAttribute('data-round'),'0');await mode('play');
 assert.deepEqual(errors,[]);console.log('Desktop mouse, keyboard, assist, practice and continued main route PASS');
}finally{await browser.close()}
