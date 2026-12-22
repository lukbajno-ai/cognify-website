const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)];
const menu=$('.menu'),nav=$('nav');
function toggleMenu(show){
  menu.setAttribute('aria-expanded',show);
  nav.classList.toggle('open',show);
  menu.querySelector('path').setAttribute('d',show?'M5 5l14 14M19 5 5 19':'M3 8h18M3 16h18');
}
menu.onclick=()=>toggleMenu(!nav.classList.contains('open'));
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggleMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){toggleMenu(false);menu.focus()}});
const current=document.body.dataset.page;
const languages=$('.lang');
document.addEventListener('click',e=>{if(!languages.contains(e.target))languages.open=false});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&languages.open){languages.open=false;languages.querySelector('summary').focus()}});
if(location.protocol!=='file:'){
  for(const a of all('a[href]'))if(a.origin===location.origin && a.pathname.endsWith('/index.html'))a.pathname=a.pathname.slice(0,-10);
}
if(current==='home'){
  const legacy=()=>{const slug=new URLSearchParams(location.search).get('s')||location.hash.slice(1);
    if(['solutions','process','stack','case','contact','kariera'].includes(slug)) location.replace($('nav a[href*="'+slug+'/"]').href);
  };legacy();addEventListener('hashchange',legacy);
}
const form=$('#napisz');
if(form){
  const project={andrzej:'Andrzej',taskpilot:'TaskPilot',socialboost:'SocialBoost'}[new URLSearchParams(location.search).get('projekt')];
  if(typeof project==='string')form.elements.message.value='Interesuje mnie projekt '+project+'. ';
  form.addEventListener('submit',e=>{
    e.preventDefault();
    const data=new FormData(form);
    const draft=[data.get('message'),'',[data.get('name'),data.get('company'),data.get('email'),data.get('phone')].filter(Boolean).join('\n'),'','Wyrażam zgodę na przetwarzanie moich danych przez Cognify Sp. z o.o. w celu kontaktu w sprawie zapytania.'].join('\n');
    location.href='mailto:kontakt@cognify.pl?subject='+encodeURIComponent('Rozmowa o wdrożeniu AI')+'&body='+encodeURIComponent(draft);
  });
}
const panel=$('.diagram canvas');
if(panel){
 const ctx=panel.getContext('2d'),quality=current==='stack';
 function paint(n){
    const hue=(quality?[262,194,327,236]:[205,267,322,178])[n];
    ctx.clearRect(0,0,920,760);ctx.save();ctx.translate(460,380);
    const glow=ctx.createRadialGradient(0,0,0,0,0,388);
    glow.addColorStop(0,'hsla('+hue+',90%,45%,.35)');glow.addColorStop(1,'transparent');
    ctx.fillStyle=glow;ctx.fillRect(-460,-380,920,760);
    ctx.globalCompositeOperation="lighter";
    const g=ctx.createLinearGradient(-230,-215,235,180);
    g.addColorStop(0,'hsla('+(hue-28)+',100%,66%,.88)');g.addColorStop(.48,'hsla('+hue+',87%,58%,.5)');g.addColorStop(1,'hsla('+(hue+38)+',99%,72%,.92)');
    for(let i=0;i<120;i++){
      const u=i/119,t=u*2*Math.PI;
      ctx.save();ctx.strokeStyle=g;ctx.lineWidth=i%8?1.8:3;ctx.globalAlpha=.6+.32*Math.cos(t*3);
      ctx.beginPath();
      if(quality){
        ctx.rotate(t);
        const rad=[175,172+45*Math.cos(4*t),120,145][n];
        ctx.ellipse(rad,0,[124,98,160,131][n],27+68*(.5+.5*Math.sin(t*(n+2))),t*(n/2),0,Math.PI*2);
      }else if(n===0){
        ctx.scale(1,.48);ctx.translate(0,(u-.5)*675+50*(Math.floor(u*3)-1));ctx.rotate(Math.PI/4+.13*Math.cos(t));ctx.roundRect(-211,-211,422,422,54);
      }else if(n===1){ctx.rotate(t*.5);ctx.ellipse(32*Math.sin(t*2),0,302,78+18*Math.cos(5*t),.4,0,Math.PI*2)}
      else if(n===2){ctx.rotate(-.35);ctx.translate((u-.5)*190,(u-.5)*180);ctx.rotate(u*.75);ctx.roundRect(-202,-171,404,342,58)}
      else{ctx.rotate(-.43);ctx.ellipse((u-.5)*474,42*Math.sin(t),68+23*Math.sin(t*2),206+46*Math.cos(t*2),.23*Math.sin(t),0,2*Math.PI)}
      ctx.stroke();ctx.restore();
    }
    ctx.restore();
 }
 paint(0);
 all('.choice details').forEach(el=>{
   el.addEventListener('toggle',()=>{if(el.open){paint(+el.dataset.diagram);if(!matchMedia('(prefers-reduced-motion:reduce)').matches)panel.animate([{opacity:.15,transform:'scale(.96)'},{opacity:1,transform:'scale(1)'}],{duration:420})}});
 });
}

if($(".example")){
const examples=all('.example'),buttons=all('.tabs button'),desc=$('#przyklady .explain');
const texts=[desc.innerHTML,'<strong>AI odczytuje fakturę i porównuje kwotę z limitem.</strong> Kierownik sprawdza dokument i decyduje o płatności.','<strong>AI zestawia dane z CRM i wskazuje zaległości.</strong> Ty ustalasz kolejność pracy zespołu.'];
buttons.forEach((b,i)=>b.onclick=()=>{
  buttons.forEach((el,j)=>{el.setAttribute('aria-pressed',j===i);examples[j].hidden=j!==i});
  desc.innerHTML=texts[i];
  $('.scene').style.setProperty('--glow',['#5351b3','#226c85','#8e386c'][i]);
});
}
const tau=2*Math.PI;
all('.proj canvas, .showcase canvas').forEach((canvas,n)=>{
  const i=Number(canvas.dataset.shape??n);
  const ctx=canvas.getContext('2d'),hue=[206,264,324][i];
  ctx.translate(420,265);
  const bg=ctx.createRadialGradient(0,20,0,0,20,270);
  bg.addColorStop(0,'hsla('+hue+',90%,53%,.27)');bg.addColorStop(1,'transparent');
  ctx.fillStyle=bg;ctx.fillRect(-420,-265,840,510);ctx.globalCompositeOperation="lighter";
  ctx.rotate([-.28,-.43,.32][i]);
  for(let n=0;n<99;n++){
    const u=n/98,t=u*tau;
    ctx.beginPath();
    if(!i){ctx.ellipse(32*Math.sin(t),254*(u-.5),186+34*Math.cos(t),64+10*Math.cos(t),0,0,tau)}
    if(i===1){ctx.save();ctx.translate((u-.5)*190,(u-.5)*150);ctx.rotate((u-.5)*1.48);ctx.roundRect(-130,-119,260,238,32);ctx.restore()}
    if(i===2){ctx.ellipse(Math.cos(t)*75,Math.sin(t)*75,148,65,t*1.5,0,tau)}
    const g=ctx.createLinearGradient(-160,-150,160,150);
    g.addColorStop(0,'hsla('+(hue-28)+',100%,68%,.95)');
    g.addColorStop(.4,'hsla('+hue+',95%,55%,.35)');
    g.addColorStop(1,'hsla('+(hue+24)+',95%,76%,.95)');
    ctx.strokeStyle=g;ctx.lineWidth=n%15===0?2.45:1.55;ctx.globalAlpha=.52+.4*Math.cos(2*t);ctx.stroke()
  }
});
if($('.art')){
const art=$('.art'),canvas=art.querySelector('canvas'),ctx=canvas.getContext('2d');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let loop=0,visible=false;
function coord(t,u,v){
  const c=Math.cos(t),s=Math.sin(t),d=Math.sin(2*t),e=Math.cos(2*t),a=3*t+.57;
  const f=Math.cos(a)*u+Math.sin(a)*v,g=Math.cos(a)*v-Math.sin(a)*u;
  const dx=1280*c,dy=-710*e-67*c-50*d,w=(151+40*c+23*d)/Math.hypot(dx,dy);
  return [(1280*s+f*w*dy+g*60+1800)/2,(-355*d-67*s+25*e-f*w*dx+g*40+675)/2];
}
function frame(ms){
  ctx.clearRect(0,0,1800,675);ctx.globalCompositeOperation='lighter';
  for(let j=0;j<42;j++){
    const t=j*2.39996+ms*(.00032+.000055*(j%4)),u=.81*Math.cos(j*46.56),v=[0,.78,-.66][j%3];
    const [x,y]=coord(t,u,v),[x0,y0]=coord(t-.095,u,v);
    ctx.globalAlpha=(.28+.7*Math.pow(Math.sin(j+ms*.001),4))*(Math.cos(t)<0?.4:1);
    const color=x<800?'113,203,255':x>1200?'255,175,219':'188,167,255';
    const line=ctx.createLinearGradient(x0,y0,x,y);
    line.addColorStop(0,'rgba('+color+',0)');line.addColorStop(1,'rgba('+color+',.92)');
    ctx.lineWidth=1.6;ctx.strokeStyle=line;ctx.beginPath();
    for(let k=0;k<=7;k++)ctx.lineTo(...coord(t-.095*(1-k/7),u,v));
    ctx.stroke();
    const spot=ctx.createRadialGradient(x,y,0,x,y,13);
    spot.addColorStop(0,'white');spot.addColorStop(.15,'rgba('+color+',.83)');spot.addColorStop(1,'rgba('+color+',0)');
    ctx.fillStyle=spot;ctx.fillRect(x-13,y-13,26,26)
  }
  loop=requestAnimationFrame(frame);
}
function play(){
  cancelAnimationFrame(loop);
  if(visible&&!reduce.matches)loop=requestAnimationFrame(frame);
  else ctx.clearRect(0,0,1800,675)
}
new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;play()}).observe(art);
reduce.addEventListener('change',play);
}
