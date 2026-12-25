// The moving opening and ending for videos, into ../brand-kit/video: node tools/brand-film.mjs [opening|ending] [tall|wide]
// Every frame is drawn at its own moment, so a slow computer gives the same film as a fast one. No sound: people add their own.
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { join } from 'node:path';
import { openBrowser } from './brand/browser.mjs';
import { mp4 } from './brand/mp4.mjs';
import { page, bus, yard, rows, C, NAME, ADDRESS } from './brand/pieces.mjs';
import { skyline } from '../public/js/ui/art.js';
import { SETTINGS } from '../public/js/settings.js';

const FPS = 30;
const out = process.env.OUT ?? fileURLToPath(new URL('../../brand-kit/video/', import.meta.url));
const base = pathToFileURL(fileURLToPath(new URL('../public/css/base.css', import.meta.url))).href;
const MOVES = `const $=(s)=>document.querySelector(s);const part=(t,a,b)=>Math.min(1,Math.max(0,(t-a)/(b-a)));const out=(x)=>1-(1-x)**3;const pop=(x)=>x<=0?0:1+2.7*(x-1)**3+1.7*(x-1)**2;const mix=(a,b,x)=>a+(b-a)*x;`;

/** A bus comes down the road to you while its sign looks for a city, stops, and asks. */
function opening(w, h) {
  const tall = h > w;
  const line = Math.round(h * (tall ? 0.56 : 0.5));
  const big = tall ? 700 : 480;
  const foot = tall ? 1610 : 1030;
  const name = tall ? { size: 270, top: 262, left: 0, right: 0, align: 'center' } : { size: 270, top: 150, left: 940, right: 90, align: 'right' };
  const x = tall ? w / 2 : 500;
  return { long: 3, html: page(`<div class="a sky" style="bottom:${h - line}px;height:${tall ? 330 : 300}px">${skyline()}</div><div class="a" style="inset:${line}px 0 0;background:#000"></div>
    <svg class="a" id="lane" style="inset:0;width:${w}px;height:${h}px" viewBox="0 0 ${w} ${h}"></svg>
    <div class="a" id="bus" style="left:${x - big / 2}px;top:${foot - Math.round(big * 292 / 260)}px;width:${big}px;transform-origin:50% 100%">${bus('طوكيو', 0, 'مجاني')}</div>
    <div class="a r" id="name" style="top:${name.top}px;left:${name.left}px;right:${name.right}px;text-align:${name.align};font-size:${name.size}px;transform-origin:${tall ? '50%' : '80%'} 60%">${NAME}</div>
    <script>${MOVES}
    const sign=$('#bus .flap');const CITIES=['طوكيو','جنيف','باريس','هلسنكي','ألمانيا','فين؟'];
    window.at=(t)=>{const near=out(part(t,0,1.15));const size=mix(.06,1,near)*(1+.05*Math.sin(part(t,1.15,1.6)*Math.PI*2)*(1-part(t,1.15,1.6)));
      $('#bus').style.transform='translate('+mix(${w / 2 - x},0,near)+'px,'+mix(${line - foot + 6},0,near)+'px) scale('+size+','+(size*(1-.05*Math.sin(part(t,1.12,1.4)*Math.PI)))+')';
      const turn=t<1.35?Math.floor(t/.27):5;sign.textContent=CITIES[Math.min(5,turn)];sign.setAttribute('font-size',turn>=5?56:38);
      const flip=t<1.6?Math.min(1,(t%.27)/.09):1;sign.style.transformBox='fill-box';sign.style.transformOrigin='50% 50%';sign.style.transform='scaleY('+flip+')';
      const go=out(part(t,0,1.15))*7;let d='';for(let i=0;i<9;i++){const a=((i+go)%9)/9;const y=(p)=>${line}+(${h - line})*p**2.2;const q=(p)=>3+${tall ? 20 : 24}*p**2.2;const b=a+.05;d+='<path fill="#fff" d="M'+(${w / 2}-q(a))+' '+y(a)+'H'+(${w / 2}+q(a))+'L'+(${w / 2}+q(b))+' '+y(b)+'H'+(${w / 2}-q(b))+'Z"/>'}$('#lane').innerHTML=d;
      const n=part(t,1.5,1.85);$('#name').style.opacity=n>0?1:0;$('#name').style.transform='scale('+mix(.4,1,pop(n))+')'};at(0)</script>`, { bg: C.teal }) };
}

/** The papers come out, one is missing, the stamp lands. Then where to go. */
function ending(w, h) {
  const tall = h > w;
  const sheet = tall ? { x: 110, y: 330, w: 860, h: 1010, font: 1.12 } : { x: 460, y: 110, w: 1000, h: 800, font: 1 };
  const floor = tall ? 420 : 210;
  const big = tall ? 400 : 330;
  const say = tall ? { box: 'inset:262px 60px auto;text-align:center', name: 250, line: 56 } : { box: 'inset:130px 110px auto 760px;text-align:right', name: 250, line: 46 };
  return { long: 4.6, html: page(`${yard(floor, tall ? 460 : 400, 16)}
    <div class="a" id="bus" style="left:${tall ? (w - big) / 2 : 230}px;top:${h - floor + (tall ? 90 : 70) - Math.round(big * 292 / 260)}px;width:${big}px">${bus('مجاني', 0, 'للطلبة')}</div>
    <div class="a" style="${say.box}"><div class="r" id="name" style="font-size:${say.name}px;transform-origin:50% 60%">${NAME}</div><p id="line" style="font-size:${say.line}px;line-height:1.5;margin-top:46px">${SETTINGS.tagline.ar}</p><span class="plate" id="where" dir="ltr" style="display:inline-block;margin-top:44px;font-size:${tall ? 52 : 46}px">${ADDRESS}</span></div>
    <div class="a sheet copies" id="sheet" style="left:${sheet.x}px;top:${sheet.y}px;width:${sheet.w}px;height:${sheet.h}px;padding:40px 60px"><p style="font-size:70px;font-weight:700;border-bottom:9px double ${C.night};padding-bottom:12px">لجنة الورق</p><div id="rows" style="zoom:${sheet.font}">${rows([['بيان الدرجات', true], ['CV', true], ['جواب توصية', false], ['خطاب شخصي', false]])}</div>
      <div class="a stamp" id="stamp" style="left:${tall ? 90 : 130}px;bottom:${tall ? 90 : 40}px;font-size:${tall ? 138 : 104}px">ورقك ناقص</div></div>
    <script>${MOVES}
    window.at=(t)=>{const shake=t>1.5&&t<1.74?Math.sin((t-1.5)*70)*12*(1.74-t)/.24:0;const come=out(part(t,0,.4)),go=part(t,2.35,2.7)**2;
      $('#sheet').style.transform='translate('+shake+'px,'+(mix(${h},0,come)+go*${h * 1.1})+'px)';
      [...$('#rows').children].forEach((r,i)=>{const s=r.children[1];const p=part(t,.5+i*.22,.62+i*.22);s.style.opacity=p>0?1:0;s.style.transform='scale('+mix(1.7,1,out(p))+')'});
      const s=part(t,1.36,1.5);$('#stamp').style.opacity=s>0?1:0;$('#stamp').style.transform='rotate(-6deg) scale('+mix(2.6,1,s**2)+')';
      const n=part(t,2.62,2.95);$('#name').style.opacity=n>0?1:0;$('#name').style.transform='scale('+mix(.4,1,pop(n))+')';
      const l=part(t,2.95,3.2);$('#line').style.opacity=l;$('#line').style.transform='translateY('+mix(30,0,out(l))+'px)';
      const a=part(t,3.15,3.45);$('#where').style.opacity=a>0?1:0;$('#where').style.transform='scale('+mix(.6,1,pop(a))+')';
      const b=out(part(t,2.5,3.2));$('#bus').style.transform='translateX('+mix(${-w},0,b)+'px) rotate('+(2.5*Math.sin(part(t,3.2,3.6)*Math.PI*2)*(1-part(t,3.2,3.6)))+'deg)'};at(0)</script>`, { bg: C.teal }) };
}

const ENCODE = `window.start=async(w,h)=>{window.got=[];window.setup=null;const c={codec:'avc1.640028',width:w,height:h,bitrate:9e6,framerate:${FPS},avc:{format:'avc'}};if(!(await VideoEncoder.isConfigSupported(c)).supported)throw new Error('This browser cannot write H.264.');
  const b64=(b)=>{let s='';for(let i=0;i<b.length;i+=32768)s+=String.fromCharCode(...b.subarray(i,i+32768));return btoa(s)};
  window.enc=new VideoEncoder({error:(e)=>{window.bad=String(e)},output:(k,m)=>{if(m?.decoderConfig?.description)window.setup=b64(new Uint8Array(m.decoderConfig.description));const d=new Uint8Array(k.byteLength);k.copyTo(d);window.got.push({t:k.timestamp,key:k.type==='key',data:b64(d)})}});enc.configure(c)};
  window.add=async(i,src)=>{const blob=await(await fetch(src)).blob();const p=await createImageBitmap(blob);const f=new VideoFrame(p,{timestamp:Math.round(i*1e6/${FPS})});enc.encode(f,{keyFrame:i%${FPS}===0});f.close();p.close()};
  window.end=async()=>{await enc.flush();if(window.bad)throw new Error(window.bad);return{setup,got}}`;

const wanted = process.argv.slice(2);
const FILMS = [['opening', opening], ['ending', ending]].flatMap(([name, make]) => [['tall', 1080, 1920], ['wide', 1920, 1080]].map(([shape, w, h]) => ({ name: `${name}-${shape}`, make, w, h })))
  .filter(({ name }) => wanted.every((x) => name.includes(x)));
await mkdir(out, { recursive: true });
await Promise.all(FILMS.map(async ({ name, make, w, h }) => {
  const [draw, write] = await Promise.all([openBrowser(), openBrowser()]);
  try {
    const { long, html } = make(w, h);
    await draw.show(html({ base }), w, h);
    await write.show(`<!doctype html><script>${ENCODE}</script>`, 400, 300);
    await write.run(`start(${w},${h})`);
    const count = Math.round(long * FPS);
    for (let i = 0; i < count; i++) {
      await draw.run(`at(${i / FPS})`);
      await write.run(`add(${i},'data:image/jpeg;base64,${(await draw.shot('jpeg', 96)).toString('base64')}')`);
    }
    const { setup, got } = await write.run('end()');
    if (got.length !== count || got.some((f, i) => i && f.t <= got[i - 1].t)) throw new Error(`${name}: frames are missing or out of order`);
    const file = mp4({ w, h, fps: FPS, setup: Buffer.from(setup, 'base64'), frames: got.map((f) => ({ key: f.key, data: Buffer.from(f.data, 'base64') })) });
    await writeFile(join(out, `${name}.mp4`), file);
    console.log(`${name}.mp4  ${w}×${h}  ${long} s  ${(file.length / 1e6).toFixed(2)} MB`);
  } finally { await Promise.all([draw.close(), write.close()]); }
}));
