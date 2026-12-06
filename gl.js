const e=e=>1-(1-Math.min(Math.max(e,0),1))**3,t=e=>e.srcset?e.srcset.split(`,`).pop().trim().split(/\s+/)[0]:e.src,n=e=>{let t=new Image;return t.src=e,t.decode().then(()=>t)};let r;function i(e,t,{vert:n=`attribute vec2 p;varying vec2 uv;void main(){uv=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}`,alpha:i=!1}={}){if(r)return null;let a=e.getContext(`webgl`,{alpha:i,antialias:!0,premultipliedAlpha:!0});if(!a)return null;let o=a.getExtension(`WEBGL_debug_renderer_info`);if(r??=/swiftshader|llvmpipe|software|basic render/i.test(a.getParameter(o?o.UNMASKED_RENDERER_WEBGL:a.RENDERER)),r)return a.getExtension(`WEBGL_lose_context`)?.loseContext(),null;let s=(e,t)=>{let n=a.createShader(e);if(a.shaderSource(n,t),a.compileShader(n),!a.getShaderParameter(n,a.COMPILE_STATUS))throw Error(a.getShaderInfoLog(n));return n},c=a.createProgram();a.attachShader(c,s(a.VERTEX_SHADER,n)),a.attachShader(c,s(a.FRAGMENT_SHADER,`precision mediump float;${t}`)),a.linkProgram(c),a.useProgram(c),a.bindBuffer(a.ARRAY_BUFFER,a.createBuffer()),a.bufferData(a.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),a.STATIC_DRAW);let l=a.getAttribLocation(c,`p`);a.enableVertexAttribArray(l),a.vertexAttribPointer(l,2,a.FLOAT,!1,0,0);let u={},d={gl:a,w:1,h:1,visible:!1,tick:null,raf:0,u:e=>u[e]??=a.getUniformLocation(c,e),quad:()=>a.drawArrays(a.TRIANGLE_STRIP,0,4),draw:()=>{d.raf||=requestAnimationFrame(e=>{d.raf=0,d.tick?.(e/1e3)&&d.visible&&!document.hidden&&d.draw()})}},f=new ResizeObserver(()=>{let t=Math.min(devicePixelRatio||1,2);d.w=e.width=Math.max(1,Math.round(e.clientWidth*t)),d.h=e.height=Math.max(1,Math.round(e.clientHeight*t)),a.viewport(0,0,d.w,d.h),d.draw()});f.observe(e);let p=new IntersectionObserver(([e])=>{d.visible=e.isIntersecting,d.visible&&d.draw()});p.observe(e);let m=()=>{document.hidden||d.draw()};return document.addEventListener(`visibilitychange`,m),d.kill=()=>{cancelAnimationFrame(d.raf),f.disconnect(),p.disconnect(),document.removeEventListener(`visibilitychange`,m),a.getExtension(`WEBGL_lose_context`)?.loseContext(),e.remove()},d}function a(e,t){let n=e.createTexture();e.bindTexture(e.TEXTURE_2D,n);for(let[t,n]of[[e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE],[e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE],[e.TEXTURE_MIN_FILTER,e.LINEAR],[e.TEXTURE_MAG_FILTER,e.LINEAR]])e.texParameteri(e.TEXTURE_2D,t,n);return e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,t),n}function o(e,t,n,r){let i=document.createElement(`canvas`);i.className=t,i.setAttribute(`aria-hidden`,`true`),n?n.after(i):e.append(i);try{let e=r(i);if(e)return e}catch(e){console.warn(`WebGL scene skipped:`,e)}return i.remove(),null}const s=[.148,.074,.852,.585],c=.22,l=1.6,u=.035;export function freeze(r){let d=r.querySelector(`.frozen`);return o(r,`still`,d,o=>{let f=i(o,`float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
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
      }`);if(!f)return null;let{gl:p}=f,m=!1,h=null,g=0,_=null,v=0,y=[.5,.5],b=null,x=null,S=e=>{let t=document.querySelector(`.boot`)?.getAnimations?.()[0];return t?.startTime==null?t&&t.playState!==`finished`?null:e:t.startTime/1e3+1.584},C=[0,0,1,1],w=()=>{let e=f.w/f.h,t=16/9;return e>t?[1,t/e]:[e/t,1]},T=()=>{let[e,t]=w(),[n,r,i,a]=s;return[(n-.5)/e+.5,(r-.5)/t+.5,(i-.5)/e+.5,(a-.5)/t+.5].map(e=>Math.min(Math.max(e,0),1))};n(t(d)).then(e=>{a(p,e),m=!0,o.classList.add(`on`),C.splice(0,4,...T()),f.draw()}),f.tick=t=>{if(!m)return!1;h??=S(t);let n=h==null?t%100-100:t-h,r=Math.min(Math.max(n/l,0),1),i=n<0?c-3*c/l*n:c*(1-e(r));g=n<0?0:e(r);let a=_==null?1:Math.min(Math.max(t-_,0)/.9,1);a>=1&&_!=null&&(v+=u,_=null);let o=b??x??T(),s=!1;for(let e=0;e<4;e++){let t=o[e]-C[e];C[e]+=b?t:t*.18,Math.abs(t)>5e-4&&(s=!0)}return p.uniform2f(f.u(`res`),f.w,f.h),p.uniform2f(f.u(`fit`),...w()),p.uniform4f(f.u(`sel`),...C),p.uniform1f(f.u(`rem`),i-v-(_==null?0:u*e(a))),p.uniform1f(f.u(`speed`),Math.max(n<0?1:(1-r)**2,_==null?0:.5*(1-a)**2)),p.uniform3f(f.u(`kick`),...y,_==null?0:e(a)),p.uniform1f(f.u(`stop`),g),p.uniform1f(f.u(`zoom`),1+.05*Math.min(i/c,2)),p.uniform1f(f.u(`dp`),Math.min(devicePixelRatio||1,2)),p.uniform1f(f.u(`rim`),+!b),f.quad(),g<1||s||_!=null};let E=()=>r.getBoundingClientRect(),D=e=>{let t=E(),n=e.detail;x=n?[n.x/t.width,n.y/t.height,(n.x+n.w)/t.width,(n.y+n.h)/t.height]:null,f.draw()},O=e=>{let t=E(),n=e.detail;b=n&&n.w>2&&n.h>2?[n.x/t.width,n.y/t.height,(n.x+n.w)/t.width,(n.y+n.h)/t.height]:null,f.draw()};r.addEventListener(`frozen-hover`,D);let k=e=>{let t=E(),n=e.detail;_!=null&&(v+=u),_=performance.now()/1e3,y=[(n.x+n.w/2)/t.width,(n.y+n.h/2)/t.height],f.draw()};r.addEventListener(`frozen-select`,O),r.addEventListener(`frozen-shot`,k);let A=f.kill;return f.kill=()=>{r.removeEventListener(`frozen-hover`,D),r.removeEventListener(`frozen-select`,O),r.removeEventListener(`frozen-shot`,k),A()},f})}const d={en:[[`4441 1144 8282 1067`,1460,208,1720,248,1336],[`olena.koval@ukr.net`,1444,286,1720,326,1366],[`+380 67 123 4567`,1494,364,1722,404,1404]],uk:[[`4441 1144 8282 1067`,1468,208,1720,248,1290],[`olena.koval@ukr.net`,1446,286,1720,326,1352],[`+380 67 123 4567`,1556,364,1722,404,1380]]};export function hide(e,r){let s=e.querySelector(`img`),c=d[r]??d.en;return o(e,`gl`,s,e=>{let r=i(e,`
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
      }`);if(!r)return null;let{gl:o}=r,l=!1,u=-.05;return n(t(s)).then(e=>{let t=document.createElement(`canvas`);t.width=1920,t.height=1080;let n=t.getContext(`2d`,{willReadFrequently:!0});n.drawImage(e,0,0,1920,1080),n.font=`500 27px Inter, "Segoe UI", sans-serif`,n.textBaseline=`middle`;for(let[e,t,r,i,a,o]of c){let[s,c,l]=n.getImageData(o,(r+a)/2,1,1).data;n.fillStyle=`rgb(${s},${c},${l})`,n.fillRect(t-4,r,i-t+4,a-r),n.fillStyle=`#fff`,n.fillText(e,t+4,(r+a)/2+1,i-t-8)}a(o,t),o.uniform4fv(r.u(`r[0]`),c.flatMap(([,e,t,n,r])=>[e/1920,t/1080,n/1920,r/1080])),l=!0,r.draw()}),r.tick=()=>(l&&(o.uniform2f(r.u(`res`),r.w,r.h),o.uniform1f(r.u(`scan`),u),r.quad()),!1),r.set=e=>{u=e,r.draw()},r})}export function pins(e,r){let s=[...e.querySelectorAll(`img`)].map(t);return s.push(`/img/07-text-${r===`uk`?`uk`:`en`}-960.webp`),o(e,`pins`,null,t=>{let r=i(t,`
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
      }`,{vert:`attribute vec2 p;varying vec2 uv;varying vec2 lp;
      uniform vec3 pos;uniform vec2 rot;uniform vec2 hs;uniform float asp;
      void main(){
        vec3 v=vec3(p*hs,0.);
        float cy=cos(rot.y),sy=sin(rot.y);v=vec3(cy*v.x+sy*v.z,v.y,-sy*v.x+cy*v.z);
        float cx=cos(rot.x),sx=sin(rot.x);v=vec3(v.x,cx*v.y-sx*v.z,sx*v.y+cx*v.z);
        v+=pos;
        gl_Position=vec4(v.x*5.2/asp,v.y*5.2,0.,2.6-v.z);
        uv=vec2(p.x*.5+.5,.5-p.y*.5);lp=p*hs;
      }`,alpha:!0});if(!r)return null;let{gl:o}=r;o.enable(o.BLEND),o.blendFunc(o.ONE,o.ONE_MINUS_SRC_ALPHA),o.clearColor(0,0,0,0);let c=[{pos:[-.3,.16,-.7],hs:[.6,.3375],k:.4},{pos:[.22,-.06,.02],hs:[.48,.27],k:.8},{pos:[-.42,-.24,.32],hs:[.27,.152],k:1.2}],l=!1,u=[0,0],d=[0,0];Promise.all(s.map(n)).then(e=>{e.forEach((e,t)=>{c[t].tex=a(o,e)}),l=!0,t.classList.add(`ready`),r.draw()}),r.tick=e=>{if(!l)return!1;for(let e=0;e<2;e++)u[e]+=(d[e]-u[e])*.08;return o.clear(o.COLOR_BUFFER_BIT),o.uniform1f(r.u(`asp`),r.w/r.h),o.uniform2f(r.u(`rot`),u[1]*.2,u[0]*.28),o.uniform2f(r.u(`light`),.5+u[0]*.6,.3+u[1]*.4),c.forEach((t,n)=>{let i=Math.sin(e*.9+n*2.1)*.016,a=t.pos[0]+u[0]*.05*t.k,s=t.pos[1]+i-u[1]*.04*t.k,c=t.pos[2];o.bindTexture(o.TEXTURE_2D,t.tex),o.uniform2f(r.u(`hc`),...t.hs),o.uniform1f(r.u(`mode`),1),o.uniform3f(r.u(`pos`),a+.03,s-.07,c-.05),o.uniform2f(r.u(`hs`),t.hs[0]+.22,t.hs[1]+.22),r.quad(),o.uniform1f(r.u(`mode`),0),o.uniform3f(r.u(`pos`),a,s,c),o.uniform2f(r.u(`hs`),...t.hs),r.quad()}),!0};let f=e.closest(`section`)??e,p=e=>{let n=t.getBoundingClientRect();d=[Math.max(-1,Math.min(1,(e.clientX-n.left)/n.width*2-1)),Math.max(-1,Math.min(1,(e.clientY-n.top)/n.height*2-1))]},m=()=>{d=[0,0]};f.addEventListener(`pointermove`,p),f.addEventListener(`pointerleave`,m);let h=r.kill;return r.kill=()=>{f.removeEventListener(`pointermove`,p),f.removeEventListener(`pointerleave`,m),h()},r})}