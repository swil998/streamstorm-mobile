/* StreamStorm Operator Workspace v1
 * Touch-friendly module ordering, per-page layout persistence, and table search/sorting.
 * Local layout preferences only; no account credentials or chat data are stored here.
 */
(()=> {
  "use strict";
  const page = location.pathname || "/";
  const key = "ss.operator.layout.v1:" + page;
  const root = document.querySelector("main") || document.querySelector(".wrap") || document.body;
  if (!root) return;
  const cards = () => [...root.querySelectorAll(":scope > .card, :scope > section.card, :scope > .grid > .card, :scope > .grid > section.card")];
  const save = () => {
    const order = cards().map((el,i)=>el.dataset.ssModuleId || (el.dataset.ssModuleId="module-"+i));
    const collapsed = cards().filter(el=>el.classList.contains("ss-user-collapsed")).map(el=>el.dataset.ssModuleId);
    try { localStorage.setItem(key, JSON.stringify({order,collapsed})); } catch {}
  };
  const restore = () => {
    let state={}; try { state=JSON.parse(localStorage.getItem(key)||"{}")||{}; } catch {}
    const all=cards();
    all.forEach((el,i)=>{ if(!el.dataset.ssModuleId) el.dataset.ssModuleId="module-"+i; });
    const order=Array.isArray(state.order)?state.order:[];
    const parent=all[0]?.parentElement;
    if(parent){
      for(const id of order){ const el=all.find(x=>x.dataset.ssModuleId===id); if(el&&el.parentElement===parent)parent.appendChild(el); }
    }
    for(const el of cards()) if((state.collapsed||[]).includes(el.dataset.ssModuleId)) el.classList.add("ss-user-collapsed");
  };
  const style=document.createElement("style");
  style.textContent=`
    .ss-module-tools{display:flex;gap:5px;align-items:center;justify-content:flex-end;flex-wrap:wrap;margin:0 0 8px}
    .ss-module-tools button{min-height:30px!important;padding:5px 9px!important;font-size:11px!important}
    .ss-module-tools .ss-grip{cursor:grab;touch-action:none;background:transparent;border:1px dashed var(--line,#555);color:inherit}
    .ss-user-collapsed>*:not(.ss-module-tools):not(:first-child){display:none!important}
    .ss-dragging{opacity:.55;outline:2px dashed var(--blue,var(--accent,#8b7cf6))}
    .ss-list-tools{display:flex;gap:7px;flex-wrap:wrap;margin:8px 0}
    .ss-list-tools input,.ss-list-tools select{min-width:130px;flex:1}
    .ss-list-tools .ss-count{align-self:center;color:var(--muted);font-size:12px}
    @media(max-width:640px){.ss-module-tools button{min-height:36px!important}.ss-module-tools{justify-content:flex-start}}
  `;
  document.head.appendChild(style);
  restore();
  cards().forEach((el,i)=>{
    if(el.dataset.ssToolsReady) return;
    el.dataset.ssToolsReady="1";
    if(!el.dataset.ssModuleId) el.dataset.ssModuleId="module-"+i;
    const tools=document.createElement("div"); tools.className="ss-module-tools";
    const grip=document.createElement("button"); grip.type="button";grip.className="ss-grip";grip.textContent="Move";grip.setAttribute("aria-label","Drag to rearrange this module");
    const up=document.createElement("button");up.type="button";up.className="secondary";up.textContent="↑";up.setAttribute("aria-label","Move module up");
    const down=document.createElement("button");down.type="button";down.className="secondary";down.textContent="↓";down.setAttribute("aria-label","Move module down");
    const collapse=document.createElement("button");collapse.type="button";collapse.className="secondary";collapse.textContent=el.classList.contains("ss-user-collapsed")?"Expand":"Collapse";
    up.onclick=()=>{const prev=el.previousElementSibling;if(prev&&prev.parentElement===el.parentElement){el.parentElement.insertBefore(el,prev);save();}};
    down.onclick=()=>{const next=el.nextElementSibling;if(next&&next.parentElement===el.parentElement){el.parentElement.insertBefore(next,el);save();}};
    collapse.onclick=()=>{el.classList.toggle("ss-user-collapsed");collapse.textContent=el.classList.contains("ss-user-collapsed")?"Expand":"Collapse";save();};
    tools.append(grip,up,down,collapse);el.insertBefore(tools,el.firstChild);
    grip.addEventListener("pointerdown",e=>{if(e.pointerType==="touch")grip.setPointerCapture(e.pointerId);el.draggable=true;});
    el.addEventListener("dragstart",e=>{if(e.target!==grip && !grip.contains(e.target)){e.preventDefault();return;}el.classList.add("ss-dragging");e.dataTransfer.effectAllowed="move";e.dataTransfer.setData("text/plain",el.dataset.ssModuleId);});
    el.addEventListener("dragend",()=>{el.classList.remove("ss-dragging");el.draggable=false;save();});
    el.addEventListener("dragover",e=>{const moving=root.querySelector(".ss-dragging");if(!moving||moving===el||moving.parentElement!==el.parentElement)return;e.preventDefault();const r=el.getBoundingClientRect();const after=e.clientY>r.top+r.height/2;el.parentElement.insertBefore(moving,after?el.nextSibling:el);});
    grip.addEventListener("click",()=>{});
  });
  // Restore defaults returns modules to their source order and clears collapse state.
  const reset=document.createElement("button");reset.type="button";reset.className="secondary";reset.textContent="Restore page layout";
  reset.style.cssText="position:sticky;bottom:8px;z-index:5;float:right;margin:8px 0";
  reset.onclick=()=>{try{localStorage.removeItem(key);}catch{} location.reload();};
  root.appendChild(reset);
  save();

  // Add safe, client-side search and header sorting to tables without changing their records.
  root.querySelectorAll("table").forEach((table,idx)=>{
    if(table.dataset.ssListReady) return; table.dataset.ssListReady="1";
    const tools=document.createElement("div");tools.className="ss-list-tools";
    const search=document.createElement("input");search.type="search";search.placeholder="Search this list…";search.setAttribute("aria-label","Search table rows");
    const sort=document.createElement("select");sort.setAttribute("aria-label","Sort table");
    const header=[...table.querySelectorAll("thead th")];
    const opts=[{v:"",t:"Original order"},...header.map((th,i)=>({v:String(i),t:"Sort by "+th.textContent.trim()}))];
    opts.forEach(o=>{const x=document.createElement("option");x.value=o.v;x.textContent=o.t;sort.append(x);});
    const dir=document.createElement("select");dir.setAttribute("aria-label","Sort direction");
    [["asc","Ascending"],["desc","Descending"]].forEach(([v,t])=>{const o=document.createElement("option");o.value=v;o.textContent=t;dir.append(o);});
    const count=document.createElement("span");count.className="ss-count";
    tools.append(search,sort,dir,count);table.parentElement.insertBefore(tools,table);
    const body=table.tBodies[0];if(!body)return;
    const original=[...body.rows];
    const apply=()=>{
      let rows=original.filter(row=>row.textContent.toLowerCase().includes(search.value.toLowerCase()));
      if(sort.value!==""){
        const col=Number(sort.value);
        rows.sort((a,b)=>{
          const av=(a.cells[col]?.textContent||"").trim(),bv=(b.cells[col]?.textContent||"").trim();
          const an=Number(av.replace(/[^0-9.-]/g,"")),bn=Number(bv.replace(/[^0-9.-]/g,""));
          const numeric=av!==""&&bv!==""&&Number.isFinite(an)&&Number.isFinite(bn);
          const cmp=numeric?an-bn:av.localeCompare(bv,undefined,{numeric:true,sensitivity:"base"});
          return dir.value==="desc"?-cmp:cmp;
        });
      }
      rows.forEach(row=>body.appendChild(row));
      original.filter(row=>!rows.includes(row)).forEach(row=>row.hidden=true);
      rows.forEach(row=>row.hidden=false);
      count.textContent=rows.length+" / "+original.length+" rows";
    };
    search.addEventListener("input",apply);sort.addEventListener("change",apply);dir.addEventListener("change",apply);apply();
  });

  // TrollScope compact composer reuses the existing account-scoped server send endpoint.
  if(page.endsWith("/trollscope.html")){
    const monitor=document.getElementById("feed");
    const account=document.getElementById("account");
    const video=document.getElementById("video");
    if(monitor&&account&&video&&!document.getElementById("ssMonitorComposer")){
      const box=document.createElement("form");box.id="ssMonitorComposer";box.className="ss-list-tools";
      box.style.cssText="display:flex;gap:7px;align-items:center;margin-top:9px";
      const input=document.createElement("input");input.type="text";input.maxLength=200;input.placeholder="Write a chat message…";input.setAttribute("aria-label","Message to send");
      const send=document.createElement("button");send.type="submit";send.textContent="Send";send.style.flex="0 0 auto";
      const status=document.createElement("span");status.className="ss-count";status.setAttribute("role","status");status.textContent="Uses the selected account";
      box.append(input,send,status);monitor.insertAdjacentElement("afterend",box);
      const getVideoId=value=>{try{const u=new URL(value);let id=u.searchParams.get("v")||u.pathname.split("/").filter(Boolean).pop()||"";return /^[A-Za-z0-9_-]{6,20}$/.test(id)?id:"";}catch{return ""}};
      box.addEventListener("submit",async e=>{
        e.preventDefault();const message=input.value.trim(),accountId=account.value,videoId=getVideoId(video.value);
        if(!accountId){status.textContent="Choose a YouTube account first.";return;}
        if(!videoId){status.textContent="Load or enter a valid livestream URL.";return;}
        if(!message||message.length>200){status.textContent="Enter a message of 1–200 characters.";return;}
        send.disabled=true;status.textContent="Checking livestream…";
        try{
          const streamUrl=new URL("/api/stream",location.origin);streamUrl.searchParams.set("video_id",videoId);streamUrl.searchParams.set("account_id",accountId);
          const sr=await fetch(streamUrl,{credentials:"same-origin"});const sd=await sr.json();if(!sr.ok)throw new Error(sd.detail||"Could not load the livestream chat.");
          status.textContent="Sending…";
          const r=await fetch("/api/messages",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify({account_id:accountId,live_chat_id:sd.live_chat_id,message})});
          const d=await r.json();if(!r.ok)throw new Error(d.detail||"Message could not be sent.");
          input.value="";status.textContent="Message sent.";
        }catch(err){status.textContent=err.message||"Send failed.";}
        finally{send.disabled=false;}
      });
    }
  }
})();