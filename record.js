export const LENGTH=24;const e={en:1100,uk:1070},t={cx:1698,cy:258,rx:86,ry:54,from:[1612,204],to:[1784,312]},n={from:1456,to:1600,y:258,head:1548},r=[1610,779],i=[3.2,6,10.4,14.4,21.6],a=[6,8],o=[10.4,12.2],s=[15,18.6],c={ellipse:5,arrow:9.4,text:13.6},l=e=>Math.min(1,Math.max(0,e)),u=e=>String(Math.floor(e)).padStart(2,`0`);export function recording(d,f){let p=d.querySelector(`:scope > img`);if(!p)return null;let m=e[f]??e.en,{gsap:h}=window,g=h.parseEase(`power2.inOut`),_=h.parseEase(`power1.inOut`),v=[[0,1180,560],[.6,1180,560,g],[2.8,t.cx,t.cy,g],[3.4,t.cx,t.cy,g],[5.4,...t.from,g],[a[0],...t.from,g],[a[1],...t.to,_],[8.6,...t.to,_],[10,n.from,n.y,g],[o[0],n.from,n.y,g],[o[1],n.to,n.y,_],[12.8,n.to,n.y,_],[14,m+4,222,g],[14.4,m+4,222,g],[14.9,m-24,300,g],[18.8,m-24,300,g],[21,...r,g],[24,...r,g]],y=e=>{let t=1;for(;t<v.length-1&&v[t][0]<e;)t++;let[n,r,i]=v[t-1],[a,o,s,c]=v[t],u=c(l((e-n)/(a-n||1)));return[r+(o-r)*u,i+(s-i)*u]},b=document.createElementNS(`http://www.w3.org/2000/svg`,`svg`);b.setAttribute(`class`,`film`),b.setAttribute(`viewBox`,`0 0 2560 1440`),b.setAttribute(`aria-hidden`,`true`);let x=(e,t=``)=>`<image class="${e}" width="2560" height="1440" ${t}/>`;b.innerHTML=`
    <defs>
      <clipPath id="rec-switch"><rect x="1642" y="226" width="112" height="64" rx="32"/></clipPath>
      <mask id="rec-band" maskUnits="userSpaceOnUse" x="0" y="0" width="2560" height="1440"><ellipse cx="${t.cx}" cy="${t.cy}" rx="${t.rx}" ry="${t.ry}" fill="none" stroke="#fff" stroke-width="28"/></mask>
      <clipPath id="rec-shaft"><rect class="shaft" x="1440" y="242" width="0" height="30"/></clipPath>
      <clipPath id="rec-head"><rect x="1546" y="226" width="66" height="62"/></clipPath>
      <clipPath id="rec-words"><rect class="typed" x="${m}" y="218" width="0" height="66"/></clipPath>
      <clipPath id="rec-select"><rect x="2128" y="104" width="72" height="72"/></clipPath>
      <clipPath id="rec-shape"><rect x="2128" y="260" width="72" height="72"/></clipPath>
      <clipPath id="rec-shape-icon"><rect x="2136" y="268" width="56" height="56"/></clipPath>
      <clipPath id="rec-arrow-icon"><rect x="2136" y="336" width="56" height="56"/></clipPath>
      <clipPath id="rec-text-tool"><rect x="2128" y="392" width="80" height="76"/></clipPath>
      <clipPath id="rec-undo"><rect x="1828" y="900" width="40" height="32"/></clipPath>
      <filter id="rec-lit" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 0.1216  0 0 0 0 0.1333  0 0 0 0 0.157  0.413 0.413 0.413 0 -0.165"/></filter>
    </defs>
    ${x(`base`)}
    ${x(`marked switch`,`clip-path="url(#rec-switch)"`)}
    <g class="ring">${x(`marked`,`mask="url(#rec-band)"`)}</g>
    ${x(`marked`,`clip-path="url(#rec-shaft)"`)}
    <g class="head">${x(`marked`,`clip-path="url(#rec-head)"`)}</g>
    ${x(`marked`,`clip-path="url(#rec-words)"`)}
    ${x(`marked select`,`clip-path="url(#rec-select)"`)}
    ${x(`marked shape`,`clip-path="url(#rec-shape)"`)}
    <g class="lit-ellipse"><rect x="2132" y="264" width="64" height="64" rx="4" fill="#ffd700"/>${x(`marked`,`clip-path="url(#rec-shape-icon)" filter="url(#rec-lit)"`)}</g>
    <g class="lit-arrow"><rect x="2132" y="332" width="64" height="64" rx="4" fill="#ffd700"/>${x(`marked`,`clip-path="url(#rec-arrow-icon)" filter="url(#rec-lit)"`)}</g>
    ${x(`marked text-tool`,`clip-path="url(#rec-text-tool)"`)}
    ${x(`marked undo`,`clip-path="url(#rec-undo)"`)}
    <rect x="830" y="902" width="74" height="32" fill="rgb(31,34,40)"/>
    <text class="clock" x="837" y="927.5" font-family="Segoe UI, system-ui, sans-serif" font-size="26" fill="rgb(238,241,244)" textLength="58" lengthAdjust="spacingAndGlyphs">00:00</text>
    ${i.map(()=>`<circle class="press" fill="none" stroke="#ffd700" r="0" opacity="0"/>`).join(``)}
    <path class="pointer" d="M0 0V16L4 12.5L6.6 18.4L9.2 17.3L6.6 11.5H11.5Z" fill="#fff" stroke="#000" stroke-width="1" stroke-linejoin="round"/>`,p.after(b);let[S,C,w,T,E,D,O,k,A,j,M,N,P]=[`.switch`,`.ring`,`.shaft`,`.head`,`.typed`,`.select`,`.shape`,`.lit-ellipse`,`.lit-arrow`,`.text-tool`,`.undo`,`.clock`,`.pointer`].map(e=>b.querySelector(e)),F=[...b.querySelectorAll(`.press`)],I=(e,t)=>e.setAttribute(`opacity`,+!!t),L=()=>{let e=p.currentSrc||p.src,t=e.replace(`/08-record-`,`/08-record-base-`),n=2,r=()=>--n||b.classList.add(`on`);b.querySelectorAll(`image`).forEach(n=>n.setAttribute(`href`,n.classList.contains(`base`)?t:e));for(let n of[t,e]){let e=new Image;e.onload=r,e.src=n}};p.complete&&p.naturalWidth?L():p.addEventListener(`load`,L,{once:!0});let R=2,z=()=>{R=Math.max(2,43520/Math.max(d.clientWidth,1)/18)};z(),addEventListener(`resize`,z);let B=e=>{S.setAttribute(`opacity`,l((e-3.2)/.2));let r=Math.max(_(l((e-a[0])/(a[1]-a[0]))),.001);C.setAttribute(`transform`,`translate(${t.from[0]*(1-r)} ${t.from[1]*(1-r)}) scale(${r})`),I(C,e>a[0]);let d=_(l((e-o[0])/(o[1]-o[0]))),f=(n.to-n.from)*(1-d);w.setAttribute(`width`,Math.max(0,n.head-1440-f)),T.setAttribute(`transform`,`translate(${-f} 0)`),I(T,e>o[0]),E.setAttribute(`width`,Math.floor(l((e-s[0])/(s[1]-s[0]))*12)/12*(1430-m)),I(D,e>=c.ellipse),I(k,e>=c.ellipse&&e<c.arrow),I(O,e>=c.arrow),I(A,e>=c.arrow&&e<c.text),I(j,e>=c.text),I(M,e>=8),N.textContent=`${u(e/60)}:${u(e%60)}`;let[p,h]=y(e);P.setAttribute(`transform`,`translate(${p} ${h}) scale(${R})`),i.forEach((t,n)=>{let r=(e-t)/.6,i=r>=0&&r<=1;if(F[n].setAttribute(`opacity`,i?1-r:0),!i)return;let[a,o]=y(t);F[n].setAttribute(`cx`,a),F[n].setAttribute(`cy`,o),F[n].setAttribute(`r`,(8+14*r)*R),F[n].setAttribute(`stroke-width`,3*R)})};return B(0),{svg:b,show:B,remove:()=>{removeEventListener(`resize`,z),b.remove()}}}