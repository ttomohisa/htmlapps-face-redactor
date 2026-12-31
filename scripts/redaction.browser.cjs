'use strict';
const assert = require('node:assert/strict');

// Exercise the real canvas and encoder. Keep the file in this browser context.
module.exports = async function checkRedaction(page, phone, ja) {
  const [width,height] = phone ? [160,140] : [1280,960];
  const el = id => page.locator('#'+id);
  await page.evaluate(async ([w,h]) => {
    window.shares = [];
    Object.defineProperty(navigator,'canShare',{value:()=>true});
    Object.defineProperty(navigator,'share',{value:async ({files})=>window.shares.push(...files)});
    document.getElementById('auto').checked = false;
    const c = document.createElement('canvas'), ctx = c.getContext('2d');
    c.width=w; c.height=h;
    ctx.scale(w/160,h/140);
    ctx.fillStyle='#deb38a'; ctx.fillRect(0,0,160,140);
    ctx.fillStyle='#281e14';
    ctx.fillRect(45,45,14,12); ctx.fillRect(101,45,14,12); ctx.fillRect(55,90,50,6);
    const png = await new Promise(resolve=>c.toBlob(resolve));
    const data = new DataTransfer();
    data.items.add(new File([png],'sample.PNG',{type:''}));
    document.getElementById('canvasDrop').dispatchEvent(new DragEvent('drop',{dataTransfer:data,cancelable:true}));
  },[width,height]);
  await el('canvas').waitFor();
  await el(phone?'mobileManual':'manual').click();
  await el('canvas').evaluate(c=>c.scrollIntoView({block:'center'}));
  const box = await el('canvas').boundingBox();
  await page.mouse.move(box.x+box.width/8,box.y+box.height/7);
  await page.mouse.down();
  await page.mouse.move(box.x+box.width*7/8,box.y+box.height*6/7,{steps:3});
  await page.mouse.up();
  await page.locator('#stage .box.manual').waitFor();
  await el('quickPaddingInput').fill('0');
  const effect = value => el('quickEffectSelect').selectOption(value);
  const sample = () => el('canvas').evaluate(c => {
    const ctx=c.getContext('2d');
    const at=(x,y)=>ctx.getImageData(x*c.width/160,y*c.height/140,1,1).data[0];
    return {eye:at(52,51),skin:at(68,51),mouth:at(80,93),cheek:at(80,78),corner:at(23,23),outside:at(5,6)};
  });
  await effect('blur');
  for (const strength of [20,80,100]) {
    await el('quickBlurInput').fill(String(strength));
    const p=await sample();
    assert.ok(Math.abs(p.eye-p.skin)<15 && Math.abs(p.mouth-p.cheek)<15, 'blur contrast '+JSON.stringify(p));
    assert.ok(p.eye>140 && p.mouth>140,'blur stays opaque over dark features');
    assert.equal(p.outside,222,'blur stays inside the box');
  }
  await el('quickShapeInput').selectOption('ellipse');
  assert.ok(await el('shapeWarning').isVisible());
  for (const mode of ['blur','pixel']) {
    await effect(mode);
    assert.equal((await sample()).corner,222);
    const opaque = await el('canvas').evaluate(c=>{
      const pixels=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
      for(let i=3;i<pixels.length;i+=4)if(pixels[i]!==255)return false;
      return true;
    });
    assert.ok(opaque,mode+' keeps the antialiased oval edge opaque');
  }
  await el('export').click();
  assert.ok(await el('reviewShapeWarning').isVisible());
  await el('saveCancel').click();
  for (const mode of ['emoji','image']) {
    await effect(mode);
    assert.equal(await el('shapeWarning').isVisible(),false);
    assert.equal((await sample()).corner,0,mode+' uses a solid backing');
  }
  // A transparent, wide overlay must neither expose the source nor spill out of the box.
  const overlay=await page.evaluate(()=>{
    const c=document.createElement('canvas');
    c.width=120;c.height=40;
    const ctx=c.getContext('2d');
    ctx.fillStyle='#ff0000';ctx.fillRect(0,14,120,12);
    return c.toDataURL().split(',')[1];
  });
  await el('imageFile').setInputFiles({name:'overlay.png',mimeType:'image/png',buffer:Buffer.from(overlay,'base64')});
  await page.waitForFunction(()=>document.querySelector('#imageHint').textContent==='overlay.png');
  assert.equal((await sample()).corner,0);
  const middle=await el('canvas').evaluate(c=>[.04,.5].map(x=>c.getContext('2d').getImageData(c.width*x,c.height/2,1,1).data[0]));
  assert.deepEqual(middle,[222,255]);

  const more=el(phone?'mobileMore':'menuToggle');
  const openShare=async()=>{
    await more.click();
    await el(phone?'mobileShare':'share').click();
    await el('saveConfirm').waitFor();
    assert.equal(await el('saveAccept').textContent(),ja?'共有':'Share');
    assert.equal(await el('reviewCheck').isChecked(),false);
    assert.ok(await el('saveAccept').isDisabled());
    assert.equal(await page.evaluate(()=>window.shares.length),0);
  };
  await openShare();
  await el('reviewCheck').check();
  await page.keyboard.press('Escape');
  assert.ok(await more.evaluate(b=>b===document.activeElement));
  await openShare();
  await el('saveFilename').fill('checked.jpg');
  await el('saveFormat').selectOption('image/png');
  await el('saveScale').fill('50');
  await el('reviewCheck').check();
  await el('saveAccept').click();
  const shared=await page.evaluate(async ()=>{
    const [file]=window.shares;
    const img=await createImageBitmap(file),c=document.createElement('canvas');
    c.width=img.width;c.height=img.height;
    const ctx=c.getContext('2d');ctx.drawImage(img,0,0);
    const sample=(x,y)=>[...ctx.getImageData(c.width*x,c.height*y,1,1).data];
    return [window.shares.length,file.name,file.type,c.width,c.height,sample(.2,.2),sample(.5,.5)];
  });
  assert.deepEqual(shared,[1,'checked.png','image/png',width/2,height/2,[0,0,0,255],[255,0,0,255]]);
  await el('export').click();
  assert.equal(await el('saveAccept').textContent(),ja?'保存':'Save');
  assert.ok(await el('saveAccept').isDisabled());
  await el('saveCancel').click();

  const change=()=>el('file').setInputFiles({name:'replacement.png',mimeType:'image/png',buffer:Buffer.from(overlay,'base64')});
  await change();
  await el('replaceConfirm').waitFor();
  assert.ok(await el('replaceCancel').evaluate(b=>b===document.activeElement));
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#stage .box.manual').count(),1);
  assert.ok(await el('undo').isEnabled());
  await change();
  await el('replaceAccept').click();
  assert.match(await el('meta').textContent(),/replacement\.png/);
  assert.equal(await page.locator('#stage .box').count(),0);
  assert.ok(await el('undo').isDisabled());
};
