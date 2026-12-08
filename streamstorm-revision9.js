/* StreamStorm Revision 9 dashboard additions */
(()=>{
"use strict";
const $=id=>document.getElementById(id);
const css=document.createElement("style");css.textContent=".ss9-toolbar{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:8px;margin:10px 0}.ss9-toolbar button,.ss9-toolbar input,.ss9-toolbar select{width:100%;padding:10px;border-radius:8px;border:1px solid #405674;background:#111923;color:#edf0f6}.ss9-toolbar button.active{background:#a78bfa;color:#111}.ss9-log{max-height:100px;overflow:auto;background:#090b11;padding:8px;border-radius:8px;font-size:11px;color:#aab7c8}.ss9-super{border-left:3px solid #f0b968;background:#302719}.ss9-role{font-size:10px;border:1px solid #65788a;border-radius:9px;padding:2px 5px;margin-left:5px;color:#f0d49b}";document.head.append(css);
const feed=$("feed");if(!feed)return;
const bar=document.createElement("div");bar.className="ss9-toolbar";bar.innerHTML='<button id="ss9-live" class="active">Live Chat</button><button id="ss9-top">Top Messages</button><input id="ss9-chat-search" placeholder="Search loaded messages"><select id="ss9-sort"><option value="likes">Most liked</option><option value="recent">Most recent</option></select><button id="ss9-help">ⓘ How this works</button><div id="ss9-chat-log" class="ss9-log">Revision 9 dashboard ready.</div>';
feed.parentNode.insertBefore(bar,feed);
let mode="live",logLines=[],arrival=0;[...feed.children].forEach(r=>r.dataset.arrival=String(arrival++));function log(s){logLines.push(new Date().toLocaleTimeString()+" · "+s);logLines=logLines.slice(-12);$("ss9-chat-log").textContent=logLines.join("\n")}
function apply(){const term=$("ss9-chat-search").value.toLowerCase();const rows=[...feed.querySelectorAll(".msg")];rows.forEach(r=>{r.style.display=r.textContent.toLowerCase().includes(term)?"":"none";if(!r.dataset.arrival)r.dataset.arrival=String(arrival++)});const sorted=mode==="top"?rows.slice().sort((a,b)=>$("ss9-sort").value==="recent"?Number(b.dataset.arrival)-Number(a.dataset.arrival):Number(b.dataset.likes||0)-Number(a.dataset.likes||0)||Number(b.dataset.arrival)-Number(a.dataset.arrival)):rows.slice().sort((a,b)=>Number(a.dataset.arrival)-Number(b.dataset.arrival));const current=[...feed.querySelectorAll(".msg")];if(sorted.some((r,i)=>r!==current[i]))sorted.forEach((r,i)=>{if(feed.children[i]!==r)feed.insertBefore(r,feed.children[i]||null)})}
$("ss9-live").onclick=()=>{mode="live";$("ss9-live").classList.add("active");$("ss9-top").classList.remove("active");apply();log("Live Chat view selected")};
$("ss9-top").onclick=()=>{mode="top";$("ss9-top").classList.add("active");$("ss9-live").classList.remove("active");apply();log("Top Messages sorted by available YouTube like counts")};
$("ss9-chat-search").oninput=apply;$("ss9-sort").onchange=()=>{mode="top";apply()};
$("ss9-help").onclick=()=>alert("Live Chat preserves the order messages arrive. Top Messages sorts the messages currently loaded by the like count supplied by YouTube (when available). Search filters only messages already loaded into this page; it does not search all of YouTube's historical chat archive. Moderator, channel-owner, member and Super Chat markers appear when YouTube provides those fields.");
const observer=new MutationObserver(ms=>{let added=false;for(const m of ms)for(const n of m.addedNodes)if(n.nodeType===1&&n.classList?.contains("msg")){added=true;if(!n.dataset.arrival)n.dataset.arrival=String(arrival++);if(n.dataset.superchat==="true")n.classList.add("ss9-super");if(n.dataset.role&&!n.querySelector(".ss9-role")){const badge=document.createElement("span");badge.className="ss9-role";badge.textContent=n.dataset.role;n.querySelector(".author")?.after(badge)}}if(added&&(mode==="top"||$("ss9-chat-search").value.trim()))apply()});observer.observe(feed,{childList:true});
let started=0,timer=null,wake=null;const load=$("load"),stop=$("stop");if(load)load.addEventListener("click",()=>{started=Date.now();if(timer)clearInterval(timer);timer=setInterval(()=>{if(started&&$("chatStatus").textContent==="Live")log("Monitoring elapsed "+Math.floor((Date.now()-started)/1000)+" seconds")},60000);log("Livestream monitoring requested")});if(stop)stop.addEventListener("click",()=>{started=0;if(timer)clearInterval(timer);log("Monitoring stopped")});
const packageStart=$("startPackage"),emergency=$("emergencyStop");if(packageStart)packageStart.addEventListener("click",()=>log("Message package started after confirmation"));if(emergency)emergency.addEventListener("click",()=>log("Emergency stop activated"));
if(navigator.wakeLock&&load)load.addEventListener("click",async()=>{try{wake=await navigator.wakeLock.request("screen");log("Screen wake lock active while page remains foregrounded")}catch{log("Device may suspend browser activity in background")}});
const version=document.createElement("p");version.className="muted";version.innerHTML='Revision 9 · Previous source retained: <a href="https://github.com/swil998/streamstorm-mobile/tree/revision-8-preserved" target="_blank" rel="noopener" style="color:#c5b4ff">Revision 8 archive</a>. Background monitoring depends on Android/browser power management.';const footer=document.querySelector("footer");if(footer)footer.before(version);

/* Plain-language status only; application source is not exposed in the UI. */
const diag=document.createElement("section");
diag.className="card";
diag.style.borderColor="#52617a";
diag.innerHTML='<h2>Selection & Processing Status</h2><p class="muted">This panel explains what the app is doing. It does not show or let you edit application code.</p><div class="ss9-log" id="ss9-process-status" aria-live="polite">1. Stream selection: waiting.\n2. Stream check: waiting.\n3. Live chat: waiting.</div>';
const selectionCard=document.querySelector("#video")?.closest(".card");
if(selectionCard)selectionCard.after(diag);
const ps=$("ss9-process-status");
function updateProcessStatus(){
 if(!ps)return;
 const note=$("streamNote")?.textContent||"";
 const entered=!!$("video")?.value?.trim();
 const chat=$("chatStatus")?.textContent||"Idle";
 const check=note.includes("Step 1")?"In progress":note.includes("Could not")||note.includes("Enter a valid")?"Needs attention":note.includes("Step 2")||note.includes("Step 3")||note.startsWith("Monitoring:")?"Passed":"Waiting";
 const next="1. Stream selection: "+(entered?"Link entered":"No link entered")+".\n2. Stream check: "+check+".\n3. Live chat: "+chat+" · "+($("count")?.textContent||"0")+" messages loaded.\n\nDetails: "+(note||"Waiting for a livestream.");if(ps.textContent!==next)ps.textContent=next
}
new MutationObserver(updateProcessStatus).observe(document.querySelector("main"),{subtree:true,childList:true,characterData:true,attributes:true});
updateProcessStatus();

log("Live/Top view, loaded-message search and activity log initialized");
})();