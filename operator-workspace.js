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
  const slug = value => String(value||"module").normalize("NFKD").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,54) || "module";
  const moduleLabel = el => {
    const h=el.querySelector(":scope > h2,:scope > h3") || el.querySelector("h2,h3");
    if(h){const clone=h.cloneNode(true);clone.querySelectorAll("button,.badge,[data-count]").forEach(b=>b.remove());return clone.textContent.trim();}
    return el.id || el.getAttribute("aria-label") || "module";
  };
  const assignIds = all => {
    const seen=new Map();
    all.forEach(el=>{
      if(el.dataset.ssModuleId)return;
      const base=slug(el.id ? "section-"+el.id : moduleLabel(el));
      const n=(seen.get(base)||0)+1;seen.set(base,n);
      el.dataset.ssModuleId=base+(n>1?"-"+n:"");
    });
  };
  let layoutStatus=null;
  const save = () => {
    const all=cards();assignIds(all);
    const order=all.map(el=>el.dataset.ssModuleId);
    const collapsed=all.filter(el=>el.classList.contains("ss-user-collapsed")).map(el=>el.dataset.ssModuleId);
    try {localStorage.setItem(key,JSON.stringify({version:2,order,collapsed,savedAt:new Date().toISOString()}));if(layoutStatus)layoutStatus.textContent="Layout saved on this device.";return true;}
    catch(e){if(layoutStatus)layoutStatus.textContent="Layout could not be saved: "+e.message;return false;}
  };
  const restore = () => {
    let state={};try{state=JSON.parse(localStorage.getItem(key)||"{}")||{}}catch{}
    const all=cards();assignIds(all);
    let order=Array.isArray(state.order)?state.order.slice():[];
    let collapsed=Array.isArray(state.collapsed)?state.collapsed.slice():[];
    if(order.some(id=>/^module-\d+$/.test(id))){
      const legacy=all.slice();
      order=order.map(id=>{const m=String(id).match(/^module-(\d+)$/);return m&&legacy[Number(m[1])]?legacy[Number(m[1])].dataset.ssModuleId:id;});
      collapsed=collapsed.map(id=>{const m=String(id).match(/^module-(\d+)$/);return m&&legacy[Number(m[1])]?legacy[Number(m[1])].dataset.ssModuleId:id;});
    }
    const groups=new Map();
    for(const el of all){const parent=el.parentElement;if(!groups.has(parent))groups.set(parent,[]);groups.get(parent).push(el);}
    for(const [parent,items] of groups){
      const arranged=order.map(id=>items.find(el=>el.dataset.ssModuleId===id)).filter(Boolean);
      for(const el of items)if(!arranged.includes(el))arranged.push(el);
      arranged.forEach(el=>parent.appendChild(el));
    }
    for(const el of cards())if(collapsed.includes(el.dataset.ssModuleId))el.classList.add("ss-user-collapsed");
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
    let touchMoving=false;
    grip.addEventListener("pointerdown",e=>{
      if(e.pointerType==="touch"||e.pointerType==="pen"){e.preventDefault();touchMoving=true;grip.setPointerCapture(e.pointerId);el.classList.add("ss-dragging");}
      else el.draggable=true;
    });
    grip.addEventListener("pointermove",e=>{
      if(!touchMoving)return;
      const target=document.elementFromPoint(e.clientX,e.clientY)?.closest(".card");
      if(!target||target===el||target.parentElement!==el.parentElement)return;
      const r=target.getBoundingClientRect();
      target.parentElement.insertBefore(el,e.clientY>r.top+r.height/2?target.nextSibling:target);
    });
    const finishTouchMove=()=>{if(!touchMoving)return;touchMoving=false;el.classList.remove("ss-dragging");save();};
    grip.addEventListener("pointerup",finishTouchMove);
    grip.addEventListener("pointercancel",finishTouchMove);
    el.addEventListener("dragstart",e=>{if(e.target!==grip && !grip.contains(e.target)){e.preventDefault();return;}el.classList.add("ss-dragging");e.dataTransfer.effectAllowed="move";e.dataTransfer.setData("text/plain",el.dataset.ssModuleId);});
    el.addEventListener("dragend",()=>{el.classList.remove("ss-dragging");el.draggable=false;save();});
    el.addEventListener("dragover",e=>{const moving=root.querySelector(".ss-dragging");if(!moving||moving===el||moving.parentElement!==el.parentElement)return;e.preventDefault();const r=el.getBoundingClientRect();const after=e.clientY>r.top+r.height/2;el.parentElement.insertBefore(moving,after?el.nextSibling:el);});
    grip.addEventListener("click",()=>{});
  });
  // Explicit save and reset controls make the persisted layout visible and user-controlled.
  const layoutBar=document.createElement("div");layoutBar.className="ss-layout-bar";
  layoutBar.style.cssText="display:flex;gap:8px;align-items:center;justify-content:flex-end;flex-wrap:wrap;position:sticky;bottom:8px;z-index:5;margin:10px 0;padding:7px;background:var(--panel,#171b25);border:1px solid var(--line,#444);border-radius:10px";
  const saveButton=document.createElement("button");saveButton.type="button";saveButton.className="secondary";saveButton.textContent="Save Module Layout";
  layoutStatus=document.createElement("span");layoutStatus.className="ss-count";layoutStatus.setAttribute("role","status");layoutStatus.textContent="Module layout is saved automatically after changes.";
  saveButton.onclick=()=>save();
  const reset=document.createElement("button");reset.type="button";reset.className="secondary";reset.textContent="Restore Default Layout";
  reset.onclick=()=>{try{localStorage.removeItem(key);}catch{}location.reload();};
  layoutBar.append(saveButton,layoutStatus,reset);root.appendChild(layoutBar);save();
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