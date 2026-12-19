/* Contact page chat: the visitor writes a message, their name and email, and it is emailed to you.
   Sending uses Web3Forms (web3forms.com). The access key below is made to be public: it can only
   send messages to the email address you registered with Web3Forms, nothing else.

   EDIT HERE
   - ACCESS_KEY: your Web3Forms access key.
   - LINES:      what the chat says.
   - TOPICS:     the quick-reply chips (leave [] to hide them). */
(function(){
"use strict";
var ACCESS_KEY="72c2f973-899a-4837-9bfb-32d538e9dcaa";
var LINES={
  hello:["Hey there!","I'm open for freelance and full-time roles: product design, UX audits, branding and Framer builds.","Tell me a little about your product, brand or idea. After that I'll ask for your name and email address."],
  restart:"Tell me a little about your product, brand or idea.",
  askName:"Thanks! What's your name?",
  askEmail:function(n){return "Nice to meet you, "+n+". What's your email address, so I can write back?";},
  badEmail:"Hmm, that doesn't look like an email address. Could you check it?",
  sending:"Sending…",
  sent:function(e){return "Got it, "+name.split(" ")[0]+"! Your message is on its way to me. I'll reply to "+e+" soon.";},
  failed:"Sorry, the message couldn't be sent right now. You can copy my email address below and write to me directly.",
  again:"Send another message"
};
var TOPICS=["UI/UX design","UX audit","Branding","Illustration","Framer website"];

var log=document.getElementById("chatLog"), form=document.getElementById("chatForm"),
    input=document.getElementById("chatInput"), chips=document.getElementById("chatChips"),
    label=document.getElementById("chatLabel"), honey=document.getElementById("chatHoney"),
    phone=document.getElementById("chat"), send_btn=form&&form.querySelector(".chat-send"), clock=document.getElementById("psTime");
if(!log||!form) return;
var reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
var state="message", msg="", name="", topic="", busy=false;

function scroll(){log.scrollTop=log.scrollHeight;}
function bubble(text,who){
  var b=document.createElement("p"); b.className="bub "+(who||"them")+(who==="me"&&!reduce?" fly":""); b.textContent=text;
  if(who==="me"){ send_btn.classList.remove("pop"); void send_btn.offsetWidth; send_btn.classList.add("pop"); }
  log.appendChild(b); scroll(); return b;
}
function stamp(){
  var d=new Date(), t=d.toLocaleTimeString([], {hour:"numeric",minute:"2-digit"});
  var s=document.createElement("p"); s.className="chat-stamp"; s.innerHTML="<b>Today</b> "+t; log.appendChild(s);
}
/* show "typing…" dots, then the message */
function say(lines,done){
  lines=[].concat(lines); var i=0;
  (function next(){
    if(i>=lines.length){done&&done();return;}
    var dots=document.createElement("p"); dots.className="bub them typing"; dots.setAttribute("aria-label","typing");
    dots.innerHTML="<i></i><i></i><i></i>"; log.appendChild(dots); scroll();
    setTimeout(function(){dots.remove(); bubble(lines[i++],"them"); next();}, reduce?0:Math.min(1400,500+lines[i].length*12));
  })();
}
function setMode(m){
  state=m;
  if(m==="name"){input.placeholder="Your name"; input.removeAttribute("inputmode"); input.setAttribute("autocomplete","name"); label.textContent="Your name";}
  else if(m==="email"){input.placeholder="you@example.com"; input.setAttribute("inputmode","email"); input.setAttribute("autocomplete","email"); label.textContent="Your email address";}
  else{input.placeholder="Write your message…"; input.removeAttribute("inputmode"); input.setAttribute("autocomplete","off"); label.textContent="Your message";}
  form.classList.toggle("off",m==="done"); input.disabled=(m==="done");
}
function grow(){input.style.height="auto"; input.style.height=Math.min(input.scrollHeight,120)+"px"; form.classList.toggle("has-text",!!input.value.trim());}

/* quick-reply chips */
function showChips(){
  if(!TOPICS.length){chips.hidden=true;return;}
  chips.innerHTML=TOPICS.map(function(t){return '<button type="button">'+t.replace(/[<>&]/g,"")+'</button>';}).join("");
  chips.hidden=false;
}
chips.addEventListener("click",function(e){
  var b=e.target.closest("button"); if(!b||state!=="message") return;
  topic=b.textContent;
  [].forEach.call(chips.children,function(c){c.setAttribute("aria-pressed",c===b);});
  if(!input.value.trim()) input.value="I'm looking for help with "+topic.toLowerCase()+". ";
  input.focus(); grow();
});

form.addEventListener("submit",function(e){
  e.preventDefault(); if(busy) return;
  var v=input.value.trim(); if(!v) {input.focus(); return;}
  if(state==="message"){
    msg=v; bubble(v,"me"); input.value=""; grow(); chips.hidden=true;
    setMode("name"); say(LINES.askName,function(){input.focus();});
  }else if(state==="name"){
    name=v.slice(0,80); bubble(v,"me"); input.value=""; grow();
    setMode("email"); say(LINES.askEmail(name.split(" ")[0]),function(){input.focus();});
  }else if(state==="email"){
    bubble(v,"me"); input.value="";
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)){ say(LINES.badEmail,function(){input.focus();}); return; }
    send(v);
  }
});
input.addEventListener("keydown",function(e){
  if(e.key==="Enter"&&!e.shiftKey&&!e.isComposing){e.preventDefault(); form.requestSubmit?form.requestSubmit():form.dispatchEvent(new Event("submit",{cancelable:true}));}
});
input.addEventListener("input",grow);

function send(email){
  busy=true; setMode("done"); phone&&phone.classList.add("sending");
  var status=document.createElement("p"); status.className="chat-status"; status.textContent=LINES.sending; log.appendChild(status); scroll();
  if(honey.value){ status.remove(); return finish(true,email); }      /* spam bot filled the hidden field */
  fetch("https://api.web3forms.com/submit",{
    method:"POST",
    headers:{"Content-Type":"application/json","Accept":"application/json"},
    body:JSON.stringify({
      access_key:ACCESS_KEY,
      subject:"New message from "+name+(topic?" ("+topic+")":""),
      from_name:"Portfolio contact",
      name:name, email:email, replyto:email, topic:topic||"Not chosen", message:msg, page:location.href,
      botcheck:false
    })
  }).then(function(r){return r.json().catch(function(){return {};}).then(function(j){return r.ok&&j.success===true;});})
    .catch(function(){return false;})
    .then(function(ok){ status.textContent=ok?"Delivered":"Not delivered"; status.classList.toggle("bad",!ok); finish(ok,email); });
}
function finish(ok,email){
  phone&&phone.classList.remove("sending");
  say(ok?LINES.sent(email):LINES.failed,function(){
    busy=false;
    var again=document.createElement("button"); again.type="button"; again.className="chat-again"; again.textContent=LINES.again;
    again.addEventListener("click",function(){ again.remove(); msg=""; topic=""; setMode("message"); showChips(); say(LINES.restart,function(){input.focus();}); });
    log.appendChild(again); scroll();
  });
}

/* live clock in the phone's status bar */
function tick(){ if(clock){ var d=new Date(); clock.textContent=d.getHours()+":"+("0"+d.getMinutes()).slice(-2); } }
tick(); setInterval(tick,15000);

/* start */
stamp(); setMode("message"); chips.hidden=true;
say(LINES.hello,function(){showChips();});
})();
