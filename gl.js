// WebGL scenes for the home page, started by motion.js (so only with motion allowed) over pictures that stay
// in the page: without WebGL, or with only a software one, each function returns null and the picture is what shows. Each scene draws
// only while it changes or, for the pins, while it is on screen.

const VERT = 'attribute vec2 p;varying vec2 uv;void main(){uv=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
const NOISE = 'float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}'
  + 'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}';
const ease = (x) => 1 - (1 - Math.min(Math.max(x, 0), 1)) ** 3;
/** The largest picture in an img's srcset: textures stay sharp on any screen. */
const best = (img) => (img.srcset ? img.srcset.split(',').pop().trim().split(/\s+/)[0] : img.src);
const load = (src) => { const img = new Image(); img.src = src; return img.decode().then(() => img); };
// Software WebGL (no GPU: PageSpeed's runs, VMs) takes seconds a frame over the hero, so it counts as none.
// The first context answers for the page. failIfMajorPerformanceCaveat does not catch SwiftShader.
let soft;

/** A canvas with one program over a quad, sized to its box, drawn on demand and paused offscreen. */
function scene(canvas, frag, { vert = VERT, alpha = false } = {}) {
  if (soft) return null;
  const gl = canvas.getContext('webgl', { alpha, antialias: true, premultipliedAlpha: true });
  if (!gl) return null;
  const info = gl.getExtension('WEBGL_debug_renderer_info');
  soft ??= /swiftshader|llvmpipe|software|basic render/i.test(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  if (soft) {
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return null;
  }
  const shader = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  };
  const prog = gl.createProgram();
  gl.attachShader(prog, shader(gl.VERTEX_SHADER, vert));
  gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, `precision mediump float;${frag}`));
  gl.linkProgram(prog);
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const at = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(at);
  gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  const cache = {};
  const s = {
    gl, w: 1, h: 1, visible: false, tick: null, raf: 0,
    u: (name) => (cache[name] ??= gl.getUniformLocation(prog, name)),
    quad: () => gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4),
    draw: () => {
      if (s.raf) return;
      s.raf = requestAnimationFrame((t) => {
        s.raf = 0;
        if (s.tick?.(t / 1000) && s.visible && !document.hidden) s.draw();
      });
    },
  };
  const fit = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    s.w = canvas.width = Math.max(1, Math.round(canvas.clientWidth * dpr));
    s.h = canvas.height = Math.max(1, Math.round(canvas.clientHeight * dpr));
    gl.viewport(0, 0, s.w, s.h);
    s.draw();
  };
  const sized = new ResizeObserver(fit);
  sized.observe(canvas);
  const seen = new IntersectionObserver(([e]) => { s.visible = e.isIntersecting; if (s.visible) s.draw(); });
  seen.observe(canvas);
  const back = () => { if (!document.hidden) s.draw(); };
  document.addEventListener('visibilitychange', back);
  s.kill = () => {
    cancelAnimationFrame(s.raf);
    sized.disconnect();
    seen.disconnect();
    document.removeEventListener('visibilitychange', back);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    canvas.remove();
  };
  return s;
}

function texture(gl, source) {
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) {
    gl.texParameteri(gl.TEXTURE_2D, k, v);
  }
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
  return t;
}

/** Builds a canvas, runs make(canvas) and keeps the canvas only if WebGL came up. */
function mount(parent, className, after, make) {
  const canvas = document.createElement('canvas');
  canvas.className = className;
  canvas.setAttribute('aria-hidden', 'true');
  if (after) after.after(canvas); else parent.append(canvas);
  try {
    const made = make(canvas);
    if (made) return made;
  } catch (error) {
    console.warn('WebGL scene skipped:', error);
  }
  canvas.remove();
  return null;
}

// The app's selection in the hero screenshot, in the picture's own 0–1 coordinates.
const HERO_SELECTION = [0.148, 0.074, 0.852, 0.585];
// How far, in hero widths, the pixels still travel once the key is pressed, and over how many seconds they brake.
const FLIGHT = 0.22, BRAKE = 1.6;
// A shot (frozen.js) jolts the hanging pixels this much further, over this many seconds.
const KICK = 0.035, JOLT = 0.9;

/** Time stops on the hero at the boot's key press: pixels in flight brake and hang, a ripple halts as a ring, and the
 * screen dims around the selection (pointer, drag, or the screenshot's own). */
export function freeze(hero) {
  const img = hero.querySelector('.frozen');
  return mount(hero, 'still', img, (canvas) => {
    const s = scene(canvas, `${NOISE}
      varying vec2 uv;uniform sampler2D t;uniform vec2 res;uniform vec2 fit;uniform vec4 sel;uniform float rem;uniform float speed;uniform float stop;uniform float zoom;uniform float dp;uniform float rim;uniform vec3 kick;
      void main(){
        vec2 iuv=(uv-.5)*fit/zoom+.5;
        vec3 c=texture2D(t,iuv).rgb;
        vec3 f=mix(mix(c,vec3(dot(c,vec3(.299,.587,.114))),.45)*.7,vec3(.03,.05,.1),.12);
        vec2 p=uv*res;
        float trail=mix(.006,.12,speed)*res.x;vec3 s=vec3(0.);
        for(int i=0;i<28;i++){
          float k=float(i);
          vec2 at=vec2(mod(.04+.92*h(vec2(k,2.))-rem*(.6+.8*h(vec2(k,3.)))+.15,1.3)-.15,.05+.9*h(vec2(k,1.)))*res;
          float dx=at.x-p.x;
          float a=step(0.,dx)*step(dx,trail)*(1.-.85*dx/trail)*smoothstep(1.3*dp+.6,1.3*dp-.6,abs(p.y-at.y));
          s+=a*(mod(k,3.)<1.?vec3(1.,.84,0.):mod(k,3.)<2.?vec3(.55,.73,.96):vec3(.95,.96,.98));
        }
        float ring=smoothstep(1.2*dp,0.,abs(length(p-res*.5)-stop*.52*min(res.x,res.y)))*mix(.9,.4,stop)*step(.001,stop);
        float inside=step(sel.x,uv.x)*step(uv.x,sel.z)*step(sel.y,uv.y)*step(uv.y,sel.w);
        float wave=smoothstep(1.6*dp,0.,abs(length(p-kick.xy*res)-kick.z*.75*max(res.x,res.y)))*(1.-kick.z)*step(.001,kick.z);
        vec3 o=mix(c,f,stop*(1.-inside))+s+ring*vec3(.55,.73,.96)*(1.-inside)+wave*vec3(1.,.84,0.)*.8;
        vec2 d=min(uv-sel.xy,sel.zw-uv)*res;
        float line=inside*step(min(d.x,d.y),1.5)*rim;
        gl_FragColor=vec4(mix(o,vec3(.31,.59,.93),line),1.);
      }`);
    if (!s) return null;
    const { gl } = s;
    const fine = matchMedia('(pointer: fine)').matches;
    let ready = false, press = null, stop = 0, kickAt = null, kicked = 0, kickC = [0.5, 0.5], drag = null, hover = null;
    // The press is the boot animation's (style.css: 66 % of 2.4 s); without it, the moment the picture is ready.
    const pressAt = (time) => {
      const boot = document.querySelector('.boot')?.getAnimations?.()[0];
      if (boot?.startTime != null) return boot.startTime / 1000 + 1.584;
      return boot && boot.playState !== 'finished' ? null : time;
    };
    const sel = [0, 0, 1, 1];
    // The picture fills the hero as object-fit: cover does; fit maps the canvas into it.
    const fitOf = () => {
      const a = s.w / s.h, i = 16 / 9;
      return a > i ? [1, i / a] : [a / i, 1];
    };
    const home = () => {
      const [fx, fy] = fitOf();
      const [x0, y0, x1, y1] = HERO_SELECTION;
      return [(x0 - 0.5) / fx + 0.5, (y0 - 0.5) / fy + 0.5, (x1 - 0.5) / fx + 0.5, (y1 - 0.5) / fy + 0.5].map((v) => Math.min(Math.max(v, 0), 1));
    };
    load(best(img)).then((pic) => { texture(gl, pic); ready = true; canvas.classList.add('on'); sel.splice(0, 4, ...home()); s.draw(); });
    s.tick = (time) => {
      if (!ready) return false;
      press ??= pressAt(time);
      // Before the press the pixels fly at the speed the brake starts from (cubic ease-out: 3 × distance / time).
      const t = press == null ? (time % 100) - 100 : time - press, u = Math.min(Math.max(t / BRAKE, 0), 1);
      const rem = t < 0 ? FLIGHT - (3 * FLIGHT / BRAKE) * t : FLIGHT * (1 - ease(u));
      stop = t < 0 ? 0 : ease(u);
      const k = kickAt == null ? 1 : Math.min(Math.max(time - kickAt, 0) / JOLT, 1);
      if (k >= 1 && kickAt != null) { kicked += KICK; kickAt = null; }
      const goal = drag ?? hover ?? home();
      let moving = false;
      for (let i = 0; i < 4; i++) {
        const d = goal[i] - sel[i];
        sel[i] += drag ? d : d * 0.18;
        if (Math.abs(d) > 0.0005) moving = true;
      }
      gl.uniform2f(s.u('res'), s.w, s.h);
      gl.uniform2f(s.u('fit'), ...fitOf());
      gl.uniform4f(s.u('sel'), ...sel);
      gl.uniform1f(s.u('rem'), rem - kicked - (kickAt == null ? 0 : KICK * ease(k)));
      gl.uniform1f(s.u('speed'), Math.max(t < 0 ? 1 : (1 - u) ** 2, kickAt == null ? 0 : 0.5 * (1 - k) ** 2));
      gl.uniform3f(s.u('kick'), ...kickC, kickAt == null ? 0 : ease(k));
      gl.uniform1f(s.u('stop'), stop);
      gl.uniform1f(s.u('zoom'), 1 + 0.05 * Math.min(rem / FLIGHT, 2));
      gl.uniform1f(s.u('dp'), Math.min(devicePixelRatio || 1, 2));
      gl.uniform1f(s.u('rim'), drag ? 0 : 1);
      s.quad();
      return stop < 1 || moving || kickAt != null;
    };
    const box = () => hero.getBoundingClientRect();
    const onMove = (e) => {
      if (!fine || e.pointerType !== 'mouse' || e.target.closest('a, button')) return;
      const r = box();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      hover = [Math.max(0, x - 0.13), Math.max(0, y - 0.17), Math.min(1, x + 0.13), Math.min(1, y + 0.17)];
      s.draw();
    };
    const onLeave = () => { hover = null; s.draw(); };
    // frozen.js reports the dragged selection in the hero's CSS pixels, or null once it is gone.
    const onSelect = (e) => {
      const r = box(), d = e.detail;
      drag = d && d.w > 2 && d.h > 2 ? [d.x / r.width, d.y / r.height, (d.x + d.w) / r.width, (d.y + d.h) / r.height] : null;
      s.draw();
    };
    hero.addEventListener('pointermove', onMove);
    hero.addEventListener('pointerleave', onLeave);
    // frozen.js tells of a shot with its rect in CSS pixels: time ticks once from its centre.
    const onShot = (e) => {
      const r = box(), d = e.detail;
      if (kickAt != null) kicked += KICK;
      kickAt = performance.now() / 1000;
      kickC = [(d.x + d.w / 2) / r.width, (d.y + d.h / 2) / r.height];
      s.draw();
    };
    hero.addEventListener('frozen-select', onSelect);
    hero.addEventListener('frozen-shot', onShot);
    const kill = s.kill;
    s.kill = () => {
      hero.removeEventListener('pointermove', onMove);
      hero.removeEventListener('pointerleave', onLeave);
      hero.removeEventListener('frozen-select', onSelect);
      hero.removeEventListener('frozen-shot', onShot);
      kill();
    };
    return s;
  });
}

// Readable sample values drawn over the Hide screenshot's pixelated ones, in its 1920 × 1080 pixels, so the shield
// has something to find: text, its box, and where to take the bubble's colour from.
const VALUES = {
  en: [['4441 1144 8282 1067', 1460, 208, 1720, 248, 1336], ['olena.koval@ukr.net', 1444, 286, 1720, 326, 1366], ['+380 67 123 4567', 1494, 364, 1722, 404, 1404]],
  uk: [['4441 1144 8282 1067', 1468, 208, 1720, 248, 1290], ['olena.koval@ukr.net', 1446, 286, 1720, 326, 1352], ['+380 67 123 4567', 1556, 364, 1722, 404, 1380]],
};

/** The shield crosses the Hide screenshot: behind its line each value is boxed and pixelated. set(0–1.1) moves it. */
export function hide(figure, lang) {
  const img = figure.querySelector('img');
  const values = VALUES[lang] ?? VALUES.en;
  return mount(figure, 'gl', img, (canvas) => {
    const s = scene(canvas, `
      varying vec2 uv;uniform sampler2D t;uniform vec2 res;uniform float scan;uniform vec4 r[3];
      float inR(vec4 q,float g){return step(q.x-g,uv.x)*step(uv.x,q.z+g)*step(q.y-g*1.78,uv.y)*step(uv.y,q.w+g*1.78);}
      void main(){
        vec3 c=texture2D(t,uv).rgb;
        vec2 B=vec2(18./1920.,18./1080.);
        vec3 p=texture2D(t,(floor(uv/B)+.5)*B).rgb;
        float hid=0.,ring=0.;
        for(int i=0;i<3;i++){
          float on=step(r[i].x,scan);
          hid=max(hid,inR(r[i],0.)*on);
          ring=max(ring,(inR(r[i],.004)-inR(r[i],.0025))*on);
        }
        vec3 y=vec3(1.,.84,0.);
        c=mix(mix(c,p,hid),y,ring);
        float d=(scan-uv.x)*res.x;
        float live=step(0.,scan)*step(scan,1.);
        c=mix(c,y,smoothstep(3.,0.,abs(d))*live);
        c+=y*exp(-max(d,0.)*.02)*step(0.,d)*.1*live;
        gl_FragColor=vec4(c,1.);
      }`);
    if (!s) return null;
    const { gl } = s;
    let ready = false, scan = -0.05;
    load(best(img)).then((pic) => {
      const paper = document.createElement('canvas');
      paper.width = 1920;
      paper.height = 1080;
      const x = paper.getContext('2d', { willReadFrequently: true });
      x.drawImage(pic, 0, 0, 1920, 1080);
      x.font = '500 27px Inter, "Segoe UI", sans-serif';
      x.textBaseline = 'middle';
      for (const [text, x0, y0, x1, y1, sx] of values) {
        const [r, g, b] = x.getImageData(sx, (y0 + y1) / 2, 1, 1).data;
        x.fillStyle = `rgb(${r},${g},${b})`;
        x.fillRect(x0 - 4, y0, x1 - x0 + 4, y1 - y0);
        x.fillStyle = '#fff';
        x.fillText(text, x0 + 4, (y0 + y1) / 2 + 1, x1 - x0 - 8);
      }
      texture(gl, paper);
      gl.uniform4fv(s.u('r[0]'), values.flatMap(([, x0, y0, x1, y1]) => [x0 / 1920, y0 / 1080, x1 / 1920, y1 / 1080]));
      ready = true;
      s.draw();
    });
    s.tick = () => {
      if (!ready) return false;
      gl.uniform2f(s.u('res'), s.w, s.h);
      gl.uniform1f(s.u('scan'), scan);
      s.quad();
      return false;
    };
    s.set = (v) => { scan = v; s.draw(); };
    return s;
  });
}

/** Three pinned screenshots at three depths over the Pin chapter, bobbing and tilting toward the pointer. */
export function pins(stack, lang) {
  const sources = [...stack.querySelectorAll('img')].map(best);
  sources.push(`/img/07-text-${lang === 'uk' ? 'uk' : 'en'}-960.webp`);
  return mount(stack, 'pins', null, (canvas) => {
    const vert = `attribute vec2 p;varying vec2 uv;varying vec2 lp;
      uniform vec3 pos;uniform vec2 rot;uniform vec2 hs;uniform float asp;
      void main(){
        vec3 v=vec3(p*hs,0.);
        float cy=cos(rot.y),sy=sin(rot.y);v=vec3(cy*v.x+sy*v.z,v.y,-sy*v.x+cy*v.z);
        float cx=cos(rot.x),sx=sin(rot.x);v=vec3(v.x,cx*v.y-sx*v.z,sx*v.y+cx*v.z);
        v+=pos;
        gl_Position=vec4(v.x*5.2/asp,v.y*5.2,0.,2.6-v.z);
        uv=vec2(p.x*.5+.5,.5-p.y*.5);lp=p*hs;
      }`;
    const s = scene(canvas, `
      varying vec2 uv;varying vec2 lp;uniform sampler2D t;uniform vec2 hc;uniform float mode;uniform vec2 light;
      float box(vec2 q,vec2 b,float r){vec2 d=abs(q)-b+r;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}
      void main(){
        float d=box(lp,hc,.02);
        if(mode>.5){float a=(1.-smoothstep(-.08,.2,d))*.32;gl_FragColor=vec4(vec3(.12,.2,.35)*a,a);return;}
        float a=smoothstep(.004,-.004,d);
        vec3 c=texture2D(t,uv).rgb;
        c+=pow(max(0.,1.-length(uv-light)*1.1),3.)*.14;
        c=mix(c,vec3(.17,.5,.88),smoothstep(.007,.002,abs(d+.004)));
        gl_FragColor=vec4(c*a,a);
      }`, { vert, alpha: true });
    if (!s) return null;
    const { gl } = s;
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);
    // Back to front, so no depth buffer is needed: the chapter's two pictures, then a third in front.
    const cards = [
      { pos: [-0.3, 0.16, -0.7], hs: [0.6, 0.3375], k: 0.4 },
      { pos: [0.22, -0.06, 0.02], hs: [0.48, 0.27], k: 0.8 },
      { pos: [-0.42, -0.24, 0.32], hs: [0.27, 0.152], k: 1.2 },
    ];
    let ready = false;
    const mouse = [0, 0];
    let aim = [0, 0];
    Promise.all(sources.map(load)).then((pics) => {
      pics.forEach((pic, i) => { cards[i].tex = texture(gl, pic); });
      ready = true;
      canvas.classList.add('ready');
      s.draw();
    });
    s.tick = (time) => {
      if (!ready) return false;
      for (let i = 0; i < 2; i++) mouse[i] += (aim[i] - mouse[i]) * 0.08;
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(s.u('asp'), s.w / s.h);
      gl.uniform2f(s.u('rot'), mouse[1] * 0.2, mouse[0] * 0.28);
      gl.uniform2f(s.u('light'), 0.5 + mouse[0] * 0.6, 0.3 + mouse[1] * 0.4);
      cards.forEach((card, i) => {
        const bob = Math.sin(time * 0.9 + i * 2.1) * 0.016;
        const x = card.pos[0] + mouse[0] * 0.05 * card.k, y = card.pos[1] + bob - mouse[1] * 0.04 * card.k, z = card.pos[2];
        gl.bindTexture(gl.TEXTURE_2D, card.tex);
        gl.uniform2f(s.u('hc'), ...card.hs);
        gl.uniform1f(s.u('mode'), 1);
        gl.uniform3f(s.u('pos'), x + 0.03, y - 0.07, z - 0.05);
        gl.uniform2f(s.u('hs'), card.hs[0] + 0.22, card.hs[1] + 0.22);
        s.quad();
        gl.uniform1f(s.u('mode'), 0);
        gl.uniform3f(s.u('pos'), x, y, z);
        gl.uniform2f(s.u('hs'), ...card.hs);
        s.quad();
      });
      return true;
    };
    const area = stack.closest('section') ?? stack;
    const onMove = (e) => {
      const r = canvas.getBoundingClientRect();
      aim = [Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1)), Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1))];
    };
    const onLeave = () => { aim = [0, 0]; };
    area.addEventListener('pointermove', onMove);
    area.addEventListener('pointerleave', onLeave);
    const kill = s.kill;
    s.kill = () => {
      area.removeEventListener('pointermove', onMove);
      area.removeEventListener('pointerleave', onLeave);
      kill();
    };
    return s;
  });
}
