// Phone editing, file replacement, Help and responsive layout regressions.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const checkRedaction=require('./redaction.browser.cjs');
const cfg={"language": "#languageToggle", "help": "#helpToggle", "modal": "#helpModal", "scroll": "#helpModal .help-scroll", "end": ".app-info > summary", "badge": "#localProcessingText", "hide": 720, "header": "#helpModal .help-head"};
const evidence=path.resolve('test-results/mobile-label');
async function checkEditingSheets(page){
 const png=await page.evaluate(()=>{
  const canvas=document.createElement('canvas');
  canvas.width=160;canvas.height=120;
  return canvas.toDataURL().split(',')[1];
 });
 // A first load error must still return to the picker. A replacement error must keep the active edit.
 await page.locator('#file').setInputFiles({name:'broken.png',mimeType:'image/png',buffer:Buffer.from('invalid image')});
 await page.waitForFunction(()=>document.querySelector('#status').textContent.match(/Could not open|開けません/));
 assert.ok(await page.locator('#canvasOpen').isVisible());
 assert.equal(await page.locator('#export').isVisible(),false);
 await page.locator('#file').setInputFiles({name:'sample.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')});
 const settings=page.locator('#sheetSettings'),sheet=page.locator('#mobileSheet');
 await settings.click();
 assert.ok(await sheet.evaluate(el=>el.matches(':modal')));
 await sheet.locator('[data-minface="12"]').click();
 await sheet.locator('#sheetClose').click();
 assert.ok(await settings.evaluate(el=>el===document.activeElement));
 await settings.click();
 assert.equal(await sheet.locator('[data-minface="12"]').getAttribute('aria-pressed'),'true');
 await page.keyboard.press('Escape');
 await page.locator('#mobileManual').click();
 assert.ok(await page.locator('#placementHint').isVisible());
 assert.equal(await page.locator('#mobileManual').getAttribute('aria-pressed'),'true');
 await page.locator('#file').setInputFiles({name:'broken.png',mimeType:'image/png',buffer:Buffer.from('invalid image')});
 await page.waitForFunction(()=>/previous edits|元の編集/.test(document.querySelector('#status').textContent));
 assert.equal(await page.locator('#canvasOpen').isVisible(),false);
 assert.ok(await page.locator('#canvasArea').evaluate(el=>el.classList.contains('has-file')));
 assert.match(await page.locator('#meta').textContent(),/sample\.png/);
 assert.equal(await page.locator('#mobileManual').getAttribute('aria-pressed'),'true');
 assert.ok(await page.locator('#export').isEnabled());
 await page.locator('#file').setInputFiles({name:'retry.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')});
 await page.waitForFunction(()=>document.querySelector('#meta').textContent.includes('retry.png'));
 await settings.waitFor();
 assert.equal(await page.locator('#mobileManual').getAttribute('aria-pressed'),'false');
 await page.locator('#sheetMasks').click();
 assert.ok(await sheet.locator('#facesSection').isVisible());
 await page.setViewportSize({width:1200,height:800});
 await sheet.waitFor({state:'hidden'});
 assert.ok(await page.locator('.side-panels #facesSection').isVisible());
}
async function main(){
 fs.mkdirSync(evidence,{recursive:true});const browser=await chromium.launch();
 const viewports=[
  {width:1360,height:900,hasTouch:false,showFooter:true},
  {width:320,height:568,hasTouch:true,showFooter:false},
  {width:393,height:252,hasTouch:true,showFooter:false},
  {width:844,height:390,hasTouch:true,showFooter:false},
  {width:844,height:390,hasTouch:false,showFooter:true},
  {width:1024,height:768,hasTouch:true,showFooter:true}
 ];
 try{for(const language of ['ja','en'])for(const {width,height,hasTouch,showFooter} of viewports){
 const context=await browser.newContext({viewport:{width,height},hasTouch,locale:language,reducedMotion:'reduce'});
 // Exercise the app's real no-camera fallback without requesting device access.
 if(cfg.noCamera)await context.addInitScript(()=>Object.defineProperty(navigator,'mediaDevices',{value:undefined}));
 const page=await context.newPage(),errors=[],requests=[],label=`${language}-${width}x${height}-${hasTouch?"touch":"mouse"}`;
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});page.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url());});
 try{
 await page.goto(pathToFileURL(path.resolve(__dirname,'../dist/index.html')).href);
 const langButton=width<=760&&cfg.phoneLanguage?cfg.phoneLanguage:cfg.language;
 await page.locator(langButton).waitFor();
 if(await page.locator('html').getAttribute('lang')!==language)await page.locator(langButton).click();
 const badge=page.locator(cfg.badge);
 assert.equal((await badge.textContent()).trim(),language==='ja'?'完全ローカル処理':'Fully local processing');
 assert.equal(await badge.isVisible(),page.viewportSize().width > 820 && (width>cfg.hide),label+': existing badge visibility');
 if (await badge.isVisible())assert.ok(await badge.evaluate(el=>{const r=el.getBoundingClientRect(),p=el.parentElement.getBoundingClientRect();return r.left>=p.left-1&&r.right<=p.right+1;}),label+': label fits');
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),label+': page width');
 assert.equal(await page.locator('body > footer').isVisible(),page.viewportSize().width > 820,label+': footer visibility');
 const title=await page.locator('header h1').boundingBox();
 assert.ok(title&&title.width>0&&title.x+title.width<=width,label+': header title fits');
 assert.equal(await page.locator('#canvasOpen').isVisible(),true,label+': initial file picker');
 assert.equal(await page.locator('#quickEffect').isVisible(),false,label+': editor waits for media');
 await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
 if(width!==393)await page.screenshot({path:path.join(evidence,label+'.png')});
 await page.locator(width<=760&&cfg.phoneHelp?cfg.phoneHelp:cfg.help).click();
 await page.locator(cfg.scroll).evaluate(el=>{el.scrollTop=el.scrollHeight;});
 const bounds=await page.locator(cfg.end).evaluate(el=>{const r=el.getBoundingClientRect();let top=0,bottom=innerHeight;for(let p=el.parentElement;p;p=p.parentElement){const s=getComputedStyle(p);if(/auto|scroll|hidden|clip/.test(s.overflowY)){const b=p.getBoundingClientRect();top=Math.max(top,b.top);bottom=Math.min(bottom,b.bottom);}}return{top:r.top,bottom:r.bottom,clipTop:top,clipBottom:bottom};});
 assert.ok(bounds.top>=bounds.clipTop-1&&bounds.bottom<=bounds.clipBottom+1,label+': Help end reachable '+JSON.stringify(bounds));
 await page.locator(cfg.end).click();
 const info=page.locator('.app-info');
 assert.equal(await info.locator(':scope > summary').innerText(),language==='ja'?'アプリ情報':'About this app');
 assert.match(await info.locator('#builtAt').innerText(),/^\d{4}-\d{2}-\d{2} \d{2}:\d{2} UTC$/);
 const licenses=info.locator('.license-details > summary');
 await licenses.first().click();
 assert.ok(await info.locator('#appLicenseText').isVisible(),label+': app license expands');
 await licenses.first().click();
 await licenses.last().click();
 assert.deepEqual(await info.locator('.license-details dt').allInnerTexts(),['ONNX Runtime Web','YuNet (OpenCV Zoo)','ONNX']);
 assert.ok(await page.locator(cfg.scroll).evaluate(el=>el.scrollWidth<=el.clientWidth+1),label+': license text fits');
 const header=await page.locator(cfg.header).boundingBox();assert.ok(header&&header.y>=0&&header.y+header.height<=height,label+': Help header visible');
 await page.keyboard.press('Escape');assert.equal(await page.locator(cfg.modal).isVisible(),false,label+': Escape closes Help');
 if(hasTouch&&(width===320||width===844))await checkEditingSheets(page);
 if(width===1360||width===393){
   if(hasTouch)await page.setViewportSize({width:390,height:844});
   await checkRedaction(page,hasTouch,language==='ja');
 }
 assert.deepEqual(errors,[],label+': runtime errors');assert.deepEqual(requests,[],label+': external requests');console.log('PASS '+label);
 }catch(error){await page.screenshot({path:path.join(evidence,'failure-'+label+'.png')}).catch(()=>{});throw error;}finally{await context.close();}
 }}finally{await browser.close();}
}
main().catch(error=>{console.error(error);process.exitCode=1;});
