/* Home hero: two strings of prayer flags across the full width.
   The strings are drawn to fit the screen, so wider screens get more flags.
   Flags sway when the cursor comes near; the 12 story flags flip up on click.
   Edit FLAGS to change what each story flag says. link:"" hides the "View project" link. */
(function(){
"use strict";
var FLAGS=[
  {name:"UX4UX",text:"A web tool that helps medical researchers learn and run usability testing.",link:"ux4ux.html"},
  {name:"BUW App",text:"A concept app guiding Bauhaus-Universität Weimar students through university life.",link:"buw.html"},
  {name:"mySecondTeacher",text:"A globally recognised ed-tech platform, designed across web app, website and TV.",link:"mst.html"},
  {name:"meromomma",text:"An all-purpose shopping experience for mothers and babies, on web and mobile.",link:"mero.html"},
  {name:"MIDC",text:"Rebuilding the website of a construction company, from services to projects.",link:"midc.html"},
  {name:"XUNO",text:"UI design for a large-value money transfer product, with clear fees and live rates.",link:"xuno.html"},
  {name:"IISIICHAA",text:"Brand, voice and UI for a community-driven company in Nepal.",link:"iisiichaa.html"},
  {name:"Sentry Cyber",text:"A fresh logo and identity for a cyber security company in Australia.",link:"sentry.html"},
  {name:"Little Panda Studio",text:"A playful brand identity for a creative studio, led by a cheeky panda.",link:"little-panda.html"}
];
/* Only projects listed on the Work page (PROJECTS in site.js) get a story flag, in the same order.
   A project added there later shows up here automatically, using its caseLine or sub as the text. */
try{
  if(typeof PROJECTS!=="undefined"&&PROJECTS.length){
    FLAGS=PROJECTS.map(function(p){
      var known=FLAGS.filter(function(f){return f.link===p.id+".html";})[0];
      return {name:p.name,text:known?known.text:(p.caseLine||p.sub||""),link:p.id+".html"};
    });
  }
}catch(e){}
/* traditional prayer-flag order: blue, white, red, green, yellow (colours from the design) */
var COLORS=["#3C448C","#C4B0C9","#D52822","#30643D","#FEE030","#5255A4","#C4B0C9","#D31217","#1C6839","#FEE030"];
/* a few hand-drawn flag outlines in a 100 × 110 box; the top edge is where the flag meets the rope */
var SHAPES=[
  "M2 2 L98 4 C99 30 97 60 95 104 C70 108 30 106 4 101 C6 70 3 35 2 2Z",
  "M2 3 L98 2 C96 35 99 70 97 103 C72 99 40 108 3 104 C1 72 4 36 2 3Z",
  "M3 2 L97 3 C99 28 95 66 98 106 C66 103 36 109 2 102 C4 74 0 40 3 2Z",
  "M2 2 L98 3 C97 40 98 72 94 100 C70 106 34 103 5 106 C2 70 4 30 2 2Z",
  "M2 3 L98 2 C98 32 96 64 97 104 C74 108 38 101 3 103 C3 66 1 38 2 3Z"
];

var hero=document.getElementById("heroFlags"), art=document.getElementById("hfArt"),
    front=document.getElementById("hfFlags"), back=document.getElementById("hfFlagsBack"),
    ropes=document.getElementById("hfRopes"), card=document.getElementById("hfCard"), mtn=art.querySelector(".hf-mtn");
if(!hero||!art||!front||!back||!ropes||!card) return;

var reduce=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
var flags=[], W=0, H=0;

/* quadratic curve helpers */
function pt(c,t){var u=1-t;return {x:u*u*c[0]+2*u*t*c[2]+t*t*c[4], y:u*u*c[1]+2*u*t*c[3]+t*t*c[5]};}
function samples(c){var out=[],len=0,prev=pt(c,0);out.push({t:0,len:0,p:prev});
  for(var i=1;i<=400;i++){var t=i/400,p=pt(c,t);len+=Math.hypot(p.x-prev.x,p.y-prev.y);out.push({t:t,len:len,p:p});prev=p;}return out;}
function at(sm,l){for(var i=1;i<sm.length;i++){if(sm[i].len>=l){var a=sm[i-1],b=sm[i],k=(l-a.len)/((b.len-a.len)||1);
  return {x:a.p.x+(b.p.x-a.p.x)*k, y:a.p.y+(b.p.y-a.p.y)*k, ang:Math.atan2(b.p.y-a.p.y,b.p.x-a.p.x)};}}return null;}

function makeFlag(layer,x,y,ang,w,color,shape,story){
  var h=w*1.1, el=document.createElement(story?"button":"span");
  el.className="hf-flag"+(story?" hf-story":"");
  if(story){el.type="button";el.setAttribute("aria-label",story.name+": show story");el.setAttribute("aria-expanded","false");}
  el.style.cssText="left:"+(x-w/2)+"px;top:"+y+"px;width:"+w+"px;height:"+h+"px;transform:rotate("+ang+"rad)";
  var svg='<svg viewBox="0 0 100 110" preserveAspectRatio="none"><path d="'+shape+'" fill="'+color+'"/></svg>';
  el.innerHTML='<span class="hf-swing"><span class="hf-flip"><span class="hf-face">'+svg+'</span><span class="hf-face hf-back-face">'+svg+'</span></span></span>';
  layer.appendChild(el);
  return {el:el,swing:el.querySelector(".hf-swing"),info:story,c:color,x:x,y:y+h/2,a:0,va:0,wind:0,ph:Math.random()*6.283,big:layer===front};
}

function build(){
  hide();
  W=art.clientWidth; H=art.clientHeight; if(!W||!H) return;
  front.innerHTML=""; back.innerHTML=""; flags=[];
  ropes.setAttribute("viewBox","0 0 "+W+" "+H); ropes.setAttribute("width",W); ropes.setAttribute("height",H);
  var narrow=W<700, wide=W>=1280;
  var fw=Math.max(34,Math.min(78,W*0.042)), bw=fw*0.82;
  /* where the mountain ends, so ropes can stay hidden in front of it */
  var ar=art.getBoundingClientRect(), mr=mtn.getBoundingClientRect(), mR=Math.max(0,Math.min(W,mr.right-ar.left));
  /* rope shapes follow the design: high on the left, sagging in the middle, rising to the right edge.
     On large screens the strings sit higher so they don't crowd the bottom edge. */
  var cf=narrow?[-W*0.05,H*0.22, W*0.5,H*1.0, W*1.05,H*0.12]
        :wide?[-W*0.02,H*0.02, W*0.56,H*0.86, W*1.02,-H*0.14]
        :[-W*0.02,H*0.12, W*0.56,H*1.08, W*1.02,-H*0.02];
  var cb=narrow?[-W*0.05,H*0.6, W*0.5,H*1.15, W*1.05,H*0.55]
        :wide?[W*0.20,H*0.36, W*0.62,H*0.94, W*1.03,H*0.42]
        :[W*0.20,H*0.50, W*0.62,H*1.12, W*1.03,H*0.58];
  /* hidden over the mountain, fading in as the rope leaves its right slope */
  var h0=narrow?mR*0.30:mR*0.62, h1=narrow?mR*0.55:mR*0.92;
  var f0=(h0/W).toFixed(4), f1=(h1/W).toFixed(4), fm=Math.max(h1/W+0.08,0.35).toFixed(4);
  ropes.innerHTML='<defs>'+
    '<linearGradient id="hfRopeGrad" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="'+W+'" y2="0">'+
      '<stop offset="0" class="hf-rope-start" stop-opacity="0"/><stop offset="'+f0+'" class="hf-rope-start" stop-opacity="0"/>'+
      '<stop offset="'+f1+'" class="hf-rope-start"/><stop offset="'+fm+'" class="hf-rope-mid"/><stop offset="1" class="hf-rope-end"/></linearGradient>'+
    '<linearGradient id="hfRopeGradB" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="'+W+'" y2="0">'+
      '<stop offset="0" class="hf-rope-ink" stop-opacity="0"/><stop offset="'+f0+'" class="hf-rope-ink" stop-opacity="0"/>'+
      '<stop offset="'+f1+'" class="hf-rope-ink"/><stop offset="1" class="hf-rope-ink"/></linearGradient></defs>'+
    '<path class="hf-rope-back" d="M'+cb[0]+' '+cb[1]+' Q'+cb[2]+' '+cb[3]+' '+cb[4]+' '+cb[5]+'"/>'+
    '<path class="hf-rope-front" d="M'+cf[0]+' '+cf[1]+' Q'+cf[2]+' '+cf[3]+' '+cf[4]+' '+cf[5]+'"/>';
  var flagFrom=narrow?W*0.04:Math.max(W*0.27,mR*0.82);

  /* back string: decorative */
  var sb=samples(cb), totalB=sb[sb.length-1].len, stepB=bw*1.45, k=0;
  for(var l=stepB*0.6;l<totalB-bw*0.3;l+=stepB){var a=at(sb,l);if(!a||a.x>W+bw)break;if(!narrow&&a.x<flagFrom)continue;k++;
    flags.push(makeFlag(back,a.x,a.y,a.ang,bw,COLORS[k%COLORS.length],SHAPES[(k*3)%SHAPES.length],null));}

  /* front string: starts right of the mountain peak on wide screens */
  var sf=samples(cf), totalF=sf[sf.length-1].len, stepF=fw*1.42, startX=flagFrom;
  var spots=[];
  for(var l2=0;l2<totalF;l2+=stepF/4){var p=at(sf,l2);if(p&&p.x>=startX){var first=l2;break;}}
  for(var l3=first||0;l3<totalF-fw*0.3;l3+=stepF){var q=at(sf,l3);if(!q||q.x>W+fw)break;spots.push(q);}
  /* the project list starts in the middle of the string and repeats outward */
  var n=spots.length, s0=n>FLAGS.length?Math.floor((n-FLAGS.length)/2):0;
  spots.forEach(function(q,i){var L=FLAGS.length, story=L?FLAGS[((i-s0)%L+L)%L]:null; /* every front flag opens a project; the list repeats along long strings */
    flags.push(makeFlag(front,q.x,q.y,q.ang,fw,COLORS[i%COLORS.length],SHAPES[i%SHAPES.length],story));});
  flags.forEach(function(f){if(f.info)f.el.addEventListener("click",function(e){e.stopPropagation();open===f?hide():show(f);});});
}

/* wind */
var px=-1e4,py=-1e4,lx=0,ly=0,speed=0,visible=true;
hero.addEventListener("pointermove",function(e){var r=art.getBoundingClientRect();px=e.clientX-r.left;py=e.clientY-r.top;
  speed=Math.min(1.6,speed+Math.hypot(e.clientX-lx,e.clientY-ly)/120);lx=e.clientX;ly=e.clientY;},{passive:true});
hero.addEventListener("pointerleave",function(){px=py=-1e4;});
if("IntersectionObserver" in window){new IntersectionObserver(function(es){var was=visible;visible=es[0].isIntersecting;if(visible&&!was)requestAnimationFrame(tick);}).observe(hero);}
var t0=performance.now(),prev=t0;
function tick(now){
  if(!visible) return;
  var dt=Math.min(.04,(now-prev)/1000);prev=now;var t=(now-t0)/1000, R=Math.max(130,W*.11);
  speed*=Math.pow(.08,dt);
  for(var i=0;i<flags.length;i++){var f=flags[i];
    var near=Math.max(0,1-Math.hypot(px-f.x,py-f.y)/R);
    var target=reduce?0:near*near*(.55+speed*.6)*(f.big?1:.6)+.05;
    f.wind+=(target-f.wind)*Math.min(1,dt*4);
    var gust=Math.sin(t*5.2+f.ph)*.7+Math.sin(t*9.1+f.ph*1.7)*.3;
    f.va+=(f.wind*gust*260-46*f.a-5.5*f.va)*dt;f.a+=f.va*dt;f.a=Math.max(-55,Math.min(55,f.a));
    f.swing.style.transform="rotateX("+f.a.toFixed(2)+"deg) skewY("+(Math.sin(t*8+f.ph)*f.wind*9).toFixed(2)+"deg) rotateZ("+(Math.sin(t*3.3+f.ph)*f.wind*7).toFixed(2)+"deg)";
  }
  requestAnimationFrame(tick);
}

/* story card */
var open=null,cName=card.querySelector(".hf-n"),cText=card.querySelector(".hf-t"),cDot=card.querySelector(".hf-dot"),cGo=card.querySelector(".hf-go");
hero.appendChild(card);
function place(f){var hr=hero.getBoundingClientRect(),br=f.el.getBoundingClientRect(),w=card.offsetWidth,h=card.offsetHeight;
  var left=br.left-hr.left+br.width/2-w/2;left=Math.max(12,Math.min(hr.width-w-12,left));
  var top=br.top-hr.top-h-18;if(top<90)top=br.bottom-hr.top+16;card.style.left=left+"px";card.style.top=top+"px";}
function show(f){if(open&&open!==f)hide();open=f;f.el.classList.add("open");f.el.setAttribute("aria-expanded","true");
  cName.textContent=f.info.name;cText.textContent=f.info.text;cDot.style.background=f.c;
  if(f.info.link){cGo.href=f.info.link;cGo.hidden=false;}else cGo.hidden=true;
  card.hidden=false;place(f);card.classList.add("show");}
function hide(){if(!open)return;open.el.classList.remove("open");open.el.setAttribute("aria-expanded","false");card.classList.remove("show");card.hidden=true;open=null;}
card.querySelector(".hf-x").addEventListener("click",function(e){e.stopPropagation();hide();});
card.addEventListener("click",function(e){e.stopPropagation();});
document.addEventListener("click",hide);
document.addEventListener("keydown",function(e){if(e.key==="Escape")hide();});

/* rebuild when the width changes, so the strings always fill the screen */
var lastW=0,rt=0;
function rebuild(){var w=art.clientWidth;if(w===lastW)return;lastW=w;build();}
window.addEventListener("resize",function(){clearTimeout(rt);rt=setTimeout(rebuild,120);});
rebuild();art.classList.add("hf-ready");requestAnimationFrame(tick);
})();
