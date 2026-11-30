(function () {
  'use strict';
  const M = window.ExplorerModel;
  const L = window.ExplorerLive;
  // A page opened during the short multi-file publish can have the prior model.
  const spacedLabels=typeof M.overviewLabels==='function' && typeof M.fitOverview==='function';
  const data = M.validate(window.ExplorerData);
  const runtimeDatasets=data.datasets.map(d=>({...d,nodes:[...d.nodes],edges:[...d.edges]}));
  const $ = id => document.getElementById(id);
  const svgNS = 'http://www.w3.org/2000/svg';
  const symbols = {application:'▣',model:'◇',database:'▤',stage:'⤷',program:'◈',endpoint:'◎',host:'▣',hardware:'▦',device:'◇',network:'◎',container:'▧',service:'⤷'};
  const stateLabels = {observed:'Observed metadata · check date',planned:'Planned / illustrative',unknown:'Unknown / unverified'};
  let dataset = runtimeDatasets.find(d=>d.id===$('dataset').value) || runtimeDatasets[0], selected = dataset.nodes[1]?.id ?? dataset.nodes[0].id, positions = new Map(), visible, view, gesture;
  let viewState=M.createViewState($('view-mode').value),displayPositions=new Map(),edgeLabels=[];
  let networkFocus=null;
  let areaPositions=new Map();
  let livePayload=null,liveError=false,liveRequest=false,liveDetailBox=null;
  const liveUI=false; // This educational edition has no live status feed.
  const liveAdded=new Map(),liveSlots=new Map(runtimeDatasets.map(d=>[d.id,{count:0,y:Math.max(...d.nodes.map(n=>n.y))+180}]));
  const layered=()=>!['learning','devops'].includes(dataset.id);
  const overviewTargets={'overview-hardware':'hardware','overview-lan':'hardware','overview-tailnet':'hardware','overview-containers':'runtime','overview-host-services':'services','overview-applications':'applications','overview-catalog':'network','overview-programs':'devops'};
  function element(tag, attrs={}, text) {
    const el = document.createElementNS(svgNS,tag);
    Object.entries(attrs).forEach(([key,value])=>el.setAttribute(key,String(value)));
    if (text !== undefined) el.textContent = text;
    return el;
  }
  function html(tag,className,text) {
    const el = document.createElement(tag); if(className) el.className=className;
    if(text !== undefined) el.textContent=text; return el;
  }
  function liveFor(id){
    const status=L?L.observation(livePayload,id,Date.now(),liveError):null;if(status||!liveAdded.has(id))return status;
    const source=liveAdded.get(id),stale=livePayload&&L.age(livePayload)>90,unavailable=liveError||livePayload?.sources[source]?.ok===false;
    return {source,state:'unknown',label:unavailable?'Unavailable':stale?'Stale':'Not listed',tone:stale?'warn':'neutral',detail:'This auto-discovered record is retained, but is not confirmed by the latest status source.'};
  }
  function mergeLiveRecords(){
    if(!livePayload||liveError||gesture||L.age(livePayload)>90)return;
    let changed=false;
    const active=document.activeElement,activeId=active?.getAttribute?.('data-node-id'),activeParent=active?.parentNode;
    for(const record of livePayload.newRecords||[]){
      if(!livePayload.sources[record.source]?.ok||Date.now()-Date.parse(livePayload.sources[record.source].observedAt)>90000)continue;
      const target=runtimeDatasets.find(d=>d.id===record.dataset);
      if(!target||target.nodes.some(n=>n.id===record.id)||!target.nodes.some(n=>n.id===record.parent))continue;
      const slot=liveSlots.get(target.id),scope=record.source==='docker'?'Containers':record.source==='systemd'?'Host services':record.source==='lan'?'Home LAN':'Tailscale';
      target.nodes.push({id:record.id,label:record.label,type:record.type,state:'observed',purpose:'Automatically discovered from current '+record.source+' metadata. Physical identity, dependencies and application acceptance are not inferred.',technologies:[scope,'Live discovery'],references:[{kind:'catalog',path:'catalog/live-status.json',locator:record.id}],evidence:{asOf:livePayload.collectedAt.slice(0,10),basis:record.source==='docker'||record.source==='systemd'?'host-snapshot':'network-snapshot',summary:'First seen by the live status collector at '+livePayload.collectedAt+'. Status timestamps are shown separately.'},x:220+(slot.count%12)*330,y:slot.y+Math.floor(slot.count/12)*180});slot.count++;
      target.edges.push({id:'live-edge-'+record.id,from:record.parent,to:record.id,type:record.source==='docker'?'hosts':record.source==='systemd'?'defined-on':'membership',label:'Current inventory membership',basis:'inventory'});
      liveAdded.set(record.id,record.source);if(target===dataset)changed=true;
    }
    if(changed){
      if(areaPositions.size){
        const missing=dataset.nodes.filter(n=>n.technologies[0]===$('area').value&&!areaPositions.has(n.id));
        const baseY=Math.max(...[...areaPositions.values()].map(p=>p.y))+180;
        missing.forEach((n,i)=>areaPositions.set(n.id,{x:220+(i%12)*330,y:baseY+Math.floor(i/12)*180}));
      }
      scopeOptions();refresh(false,true);
      if(activeId&&(activeParent===$('nodes')||activeParent===$('component-list')))activeParent.querySelector(`[data-node-id="${activeId}"]`)?.focus();
    }
  }
  function stampNodeStatus(g,n){
    const status=liveFor(n.id),key=JSON.stringify(status);
    if(g.getAttribute('data-live-key')===key)return;g.setAttribute('data-live-key',key);
    const prior=g.querySelector('[data-live-status]');if(prior)prior.remove();
    if(!status)return;
    const badge=element('g',{'data-live-status':'true',class:'live-status-badge','data-tone':status.tone,'pointer-events':'none'});
    badge.append(element('rect',{class:'live-badge-box',x:34,y:-40,width:87,height:18,rx:4}),element('text',{class:'live-badge-text',x:77.5,y:-27,'text-anchor':'middle'},status.label.length>14?status.label.slice(0,13)+'…':status.label));
    g.append(badge);g.setAttribute('aria-label',`${n.label}, ${n.type}, ${stateLabels[n.state]}; live ${status.label}`);
  }
  function stampListStatus(button,n){
    const status=liveFor(n.id),key=JSON.stringify(status);
    if(button.getAttribute('data-live-key')===key)return;button.setAttribute('data-live-key',key);
    const prior=button.querySelector('[data-live-status]');if(prior)prior.remove();
    if(!status)return;
    const badge=html('span','live-list-status',status.label);badge.setAttribute('data-live-status','true');badge.setAttribute('data-tone',status.tone);button.append(badge);
  }
  function renderLiveDetail(){
    if(!liveDetailBox)return;
    const status=liveFor(selected),key=JSON.stringify([selected,status,livePayload?.collectedAt]);
    if(liveDetailBox.getAttribute('data-live-key')===key)return;liveDetailBox.setAttribute('data-live-key',key);liveDetailBox.replaceChildren();
    liveDetailBox.setAttribute('data-tone',status?.tone||'neutral');
    liveDetailBox.append(html('strong','',status?'Live status · '+status.label:'Live status · no check'));
    liveDetailBox.append(html('p','',status?status.detail:'No current runtime or reachability check is mapped to this inventory record. Its dated evidence remains available below.'));
    if(status&&livePayload)liveDetailBox.append(html('p','',`${status.source} · collected ${livePayload.collectedAt}`));
  }
  function paintLiveStatus(){
    if(!L||!liveUI)return;
    $('live-summary').textContent=L.summary(livePayload,Date.now(),liveError);
    $('status-indicator').textContent=liveError?'Status unavailable · read only':livePayload&&L.age(livePayload)>90?'Status stale · read only':'Live status · read only';
    $('live-sources').textContent='Docker health/state · systemd units · Tailscale presence · identity-confirmed LAN replies · endpoint TCP. Original inventory dates remain unchanged.'+(liveAdded.size?` ${liveAdded.size} new records added; use Fit to frame them.`:'');
    // Update badges in place: polling never replaces a dragged node, resets a
    // pointer gesture, moves the camera, changes filters or steals selection.
    const lookup=new Map(visible.nodes.map(n=>[n.id,n]));
    for(const g of $('nodes').children){const n=lookup.get(g.getAttribute('data-node-id'));if(n)stampNodeStatus(g,n);}
    for(const button of $('component-list').children){const n=lookup.get(button.getAttribute('data-node-id'));if(n)stampListStatus(button,n);}
    renderLiveDetail();
  }
  async function pollLiveStatus(){
    if(liveRequest||document.hidden)return;
    liveRequest=true;$('refresh-status').disabled=true;
    const controller=new window.AbortController(),timeout=window.setTimeout(()=>controller.abort(),8000);
    try{
      const response=await window.fetch('status.json',{method:'GET',credentials:'same-origin',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal:controller.signal});
      if(!response.ok||!String(response.headers.get('Content-Type')).includes('application/json'))throw Error('Status response unavailable');
      const text=await response.text();if(text.length>400000)throw Error('Status response too large');
      livePayload=L.validate(JSON.parse(text));liveError=false;mergeLiveRecords();
    }catch{liveError=true;}
    finally{window.clearTimeout(timeout);liveRequest=false;$('refresh-status').disabled=false;paintLiveStatus();}
  }
  function scopeOptions() {
    const select=$('area'),current=select.value,scopes=[...new Set(dataset.nodes.map(n=>n.technologies[0]).filter(Boolean))].sort();
    select.replaceChildren();
    for(const scope of ['all',...scopes]){const option=html('option','',scope==='all'?'All scopes':scope);option.value=scope;option.setAttribute('value',scope);select.append(option);}
    select.value=scopes.includes(current)?current:'all';
  }
  function positioned(n) {return {...n,...areaPositions.get(n.id),...positions.get(n.id)};}
  function setView(next) {view=next; $('viewport').setAttribute('transform',`translate(${view.x} ${view.y}) scale(${view.k})`); $('zoom-level').textContent=`${Math.round(view.k*100)}%`;}
  function fittedView() {
    const nodes=visible.nodes.map(n=>displayPositions.get(n.id));
    return spacedLabels?M.fitOverview(nodes,edgeLabels):M.fit(nodes);
  }
  function fit() {setView(fittedView());}
  function select(id) {selected=id; renderList(); renderNodes(); renderEdges(); renderDetails();}
  function updateViewControls() {
    const overview=viewState.mode==='3d';
    $('view-mode').value=viewState.mode;
    $('view-badge').textContent=overview?'3D OVERVIEW':'2D MAP';
    $('camera-controls').hidden=!overview;
    $('area-controls').hidden=!layered();
    $('focus-selection').hidden=!layered();
    $('focus-selection').textContent=networkFocus?'Show filtered map':'Focus selected neighborhood';
    $('camera-note').textContent=layered()?'Depth separates record roles · spacing is illustrative, not physical distance':'Depth groups component types · spacing is illustrative';
    $('camera-position').textContent=`Yaw ${Math.round(viewState.camera.yaw*180/Math.PI)}° · tilt ${Math.round(viewState.camera.pitch*180/Math.PI)}°`;
    $('reset-layout').textContent=overview?'Home view':'Reset layout';
    $('interaction-hint').textContent=overview?'Drag background to orbit · Shift + drag to pan · scroll to zoom':'Drag nodes · drag background to pan · scroll to zoom';
    $('graph').setAttribute('aria-label',overview?'3D component overview. Select nodes or use the list. Drag empty space to orbit; Shift and drag to pan. Use rotation, tilt, zoom and Fit buttons.':'Interactive component network. Drag nodes to arrange them. Drag empty space to pan. Use zoom buttons or mouse wheel.');
  }
  function renderList() {
    $('component-list').replaceChildren();
    visible.nodes.forEach(n=>{
      const b=html('button','component-item');b.type='button';b.dataset.nodeId=n.id;b.setAttribute('aria-pressed',String(n.id===selected));
      const icon=html('span','type-symbol',symbols[n.type]);icon.setAttribute('aria-hidden','true');b.append(icon,html('span','',n.label));
      b.addEventListener('click',()=>select(n.id));stampListStatus(b,n);$('component-list').append(b);
    });
  }
  function renderNodes() {
    $('nodes').replaceChildren();
    const projectionNodes=areaPositions.size?dataset.nodes.filter(n=>areaPositions.has(n.id)):dataset.nodes;
    const projected=M.nodesForView(projectionNodes.map(positioned),viewState.mode,viewState.camera);
    displayPositions=new Map(projected.map(n=>[n.id,n]));
    const ids=new Set(visible.nodes.map(n=>n.id));
    projected.filter(n=>ids.has(n.id)).forEach(n=>{
      const p=displayPositions.get(n.id);const g=element('g',{class:`graph-node ${n.id===selected?'selected':''}${viewState.mode==='3d'?' overview':''}`,transform:`translate(${p.x} ${p.y})`,role:'button',tabindex:0,'aria-label':`${n.label}, ${n.type}, ${stateLabels[n.state]}`,'aria-pressed':String(n.id===selected),'data-node-id':n.id,'data-node-type':n.type});
      g.append(element('title',{},`${n.label}: ${n.purpose}`),element('rect',{class:'node-box',x:-130,y:-48,width:260,height:96,rx:12}),element('text',{class:'node-icon',x:-111,y:-14},symbols[n.type]),element('text',{class:'node-title',x:-111,y:12},n.label.length>27?n.label.slice(0,26)+'…':n.label),element('circle',{class:`state-dot ${n.state}`,cx:-106,cy:32,r:3.5}),element('text',{class:'node-meta',x:-95,y:36},dataset.id==='overview'&&n.technologies[1]?n.technologies[1]:n.type+' · '+(dataset.origin==='fixture'?'fixture':n.state)));
      g.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();select(n.id);$('nodes').querySelector(`[data-node-id="${n.id}"]`).focus();}});
      stampNodeStatus(g,n);$('nodes').append(g);
    });
  }
  function renderEdges() {
    $('edges').replaceChildren();
    const drawingEdges=$('connection-scope').value==='hidden'?[]:$('connection-scope').value==='selected'?visible.edges.filter(e=>e.from===selected||e.to===selected):visible.edges;
    $('connection-count').textContent=`${drawingEdges.length} / ${visible.edges.length} visible connections`;
    edgeLabels=spacedLabels?M.overviewLabels(drawingEdges,visible.nodes.map(n=>displayPositions.get(n.id))):[];
    const labels=new Map(edgeLabels.map(l=>[l.id,l]));
    drawingEdges.forEach(e=>{
      const a=displayPositions.get(e.from),b=displayPositions.get(e.to);
      const dx=b.x-a.x,dy=b.y-a.y;
      const offset=(x,y)=>Math.min(x===0?Infinity:134/Math.abs(x),y===0?Infinity:54/Math.abs(y),.48);
      const t=offset(dx,dy),u=offset(-dx,-dy);
      const x1=a.x+dx*t,y1=a.y+dy*t,x2=b.x-dx*u,y2=b.y-dy*u;
      const g=element('g',{'data-edge-type':e.type});
      const path=element('path',{class:`edge ${e.type}`,d:`M${x1},${y1} L${x2},${y2}`,'marker-end':`url(#arrow-${e.type})`});path.append(element('title',{},`${e.type}: ${e.label}. ${e.basis}; not measured traffic or hosting.`));
      g.append(path);
      if(spacedLabels){
        const l=labels.get(e.id);
        g.append(element('line',{class:`label-leader ${e.type}`,x1:l.anchorX,y1:l.anchorY,x2:l.x,y2:l.y,'aria-hidden':'true'}),
          element('rect',{class:'edge-label-box',x:l.x-l.width/2,y:l.y-l.height/2,width:l.width,height:l.height,rx:5,'data-edge-label-id':e.id,'aria-hidden':'true'}),
          element('text',{class:'edge-label overview-label',x:l.x,y:l.y+4,'text-anchor':'middle',textLength:l.width-20,lengthAdjust:'spacingAndGlyphs'},e.label));
      }else g.append(element('text',{class:'edge-label',x:(x1+x2)/2,y:(y1+y2)/2-10,'text-anchor':'middle'},e.label));
      $('edges').append(g);
    });
  }
  function renderDetails() {
    const box=$('details-content');box.replaceChildren();
    liveDetailBox=null;
    const n=visible.nodes.find(n=>n.id===selected);
    if(!n){box.append(html('p','no-selection','Select a component in the graph or list to inspect its role and references.'));return;}
    const intro=html('div','detail-intro');
    intro.append(html('div','detail-type',`${symbols[n.type]} ${n.type}`),html('h3','detail-title',n.label),html('span',`state-badge ${n.state}`,stateLabels[n.state]),html('p','detail-purpose',n.purpose));
    const rest=html('div','detail-rest');
    if(overviewTargets[n.id]){const drill=html('button','subtle-button','Explore this layer');drill.addEventListener('click',()=>switchDataset(overviewTargets[n.id]));rest.append(drill);}
    if(n.technologies.length){rest.append(html('h3','',layered()?'Scope / classification':'Learning topics'));const chips=html('div','chips');n.technologies.forEach(t=>chips.append(html('span','chip',t)));rest.append(chips);}
    rest.append(html('h3','','References · names only'));
    n.references.forEach(r=>{const card=html('div','ref-card');card.append(html('small','',r.kind.toUpperCase()),html('code','',r.path),html('small','',r.locator));rest.append(card);});
    rest.append(html('h3','','Evidence date'),html('div','evidence-date',n.evidence.asOf+' · '+n.evidence.basis),html('p','evidence-summary',n.evidence.summary));
    liveDetailBox=html('section','live-detail');box.append(intro,liveDetailBox,rest);renderLiveDetail();
  }
  function refresh(shouldFit=true,preserveArea=false) {
    if(!preserveArea)areaPositions=layered()&&$('area').value!=='all'?new Map(M.compactLayout(M.filter(dataset,'','all','all','all',$('area').value).nodes).map(n=>[n.id,{x:n.x,y:n.y}])):new Map();
    visible=M.filter(dataset,$('search').value,$('type').value,$('state').value,$('edge-type').value,$('area').value);
    if(networkFocus && layered()){
      const adjacent=new Set([networkFocus]);
      dataset.edges.filter(e=>e.from===networkFocus||e.to===networkFocus).forEach(e=>{adjacent.add(e.from);adjacent.add(e.to);});
      visible={nodes:visible.nodes.filter(n=>adjacent.has(n.id)),edges:visible.edges.filter(e=>adjacent.has(e.from)&&adjacent.has(e.to))};
    }
    if(!visible.nodes.some(n=>n.id===selected))selected=visible.nodes[0]?.id;
    $('node-count').textContent=`${visible.nodes.length} / ${dataset.nodes.length}`;
    $('connection-count').textContent=`${visible.edges.length} connections`;
    $('empty-state').hidden=visible.nodes.length!==0;
    $('map-title').textContent=dataset.label;$('dataset-summary').textContent=dataset.summary;
    $('origin-label').textContent=dataset.origin==='fixture'?'ILLUSTRATIVE FIXTURES · NO LIVE CONNECTIONS':layered()?'OWNER SNAPSHOT · SEE DATES AND COVERAGE':'DATED INDEX · LIVE HEALTH UNKNOWN';
    updateViewControls();renderList();renderNodes();renderEdges();renderDetails();if(shouldFit)fit();
  }
  function clear() {cancelGesture();networkFocus=null;['search','type','state','edge-type','area'].forEach(id=>$(id).value=id==='search'?'':'all');refresh();}
  function switchDataset(id){cancelGesture();dataset=runtimeDatasets.find(d=>d.id===id);$('dataset').value=id;$('connection-scope').value=layered()?'selected':'all';selected=dataset.nodes[0].id;positions=new Map();viewState=M.createViewState(viewState.mode);scopeOptions();clear();}
  $('dataset').addEventListener('change',()=>switchDataset($('dataset').value));
  $('view-mode').addEventListener('change',()=>{
    cancelGesture();
    viewState=M.changeViewMode(viewState,$('view-mode').value,view);
    refresh(false);
    setView(viewState.views[viewState.mode] || fittedView());
  });
  ['search','type','state','edge-type','area','connection-scope'].forEach(id=>$(id).addEventListener(id==='search'?'input':'change',()=>{cancelGesture();networkFocus=null;refresh();}));
  $('focus-selection').addEventListener('click',()=>{cancelGesture();networkFocus=networkFocus?null:selected;refresh();});
  $('clear-filters').addEventListener('click',clear);
  $('fit').addEventListener('click',fit);
  function resetActiveView() {
    cancelGesture();
    if(viewState.mode==='3d')viewState={...viewState,camera:M.createViewState().camera};
    else positions.clear();
    refresh();
  }
  $('reset-layout').addEventListener('click',resetActiveView);
  $('reset-camera').addEventListener('click',resetActiveView);
  function rotate(yaw,pitch) {
    viewState={...viewState,camera:M.orbitCamera(viewState.camera,yaw,pitch)};
    refresh(false);
  }
  $('rotate-left').addEventListener('click',()=>rotate(-Math.PI/12,0));
  $('rotate-right').addEventListener('click',()=>rotate(Math.PI/12,0));
  $('tilt-up').addEventListener('click',()=>rotate(0,-Math.PI/18));
  $('tilt-down').addEventListener('click',()=>rotate(0,Math.PI/18));
  $('zoom-in').addEventListener('click',()=>setView(M.zoomAt(view,1.2,{x:640,y:370})));
  $('zoom-out').addEventListener('click',()=>setView(M.zoomAt(view,1/1.2,{x:640,y:370})));
  const graph=$('graph');
  function cancelGesture() {
    if(!gesture)return;
    const pointerId=gesture.pointerId;
    gesture=null;
    if(graph.hasPointerCapture(pointerId))graph.releasePointerCapture(pointerId);
  }
  function point(event) {const p=graph.createSVGPoint();p.x=event.clientX;p.y=event.clientY;return p.matrixTransform(graph.getScreenCTM().inverse());}
  graph.addEventListener('wheel',event=>{event.preventDefault();setView(M.zoomAt(view,event.deltaY<0?1.1:1/1.1,point(event)));},{passive:false});
  graph.addEventListener('pointerdown',event=>{
    if(event.button!==0 || gesture)return;
    const n=event.target.closest('[data-node-id]');const start=point(event);
    if(n){const id=n.dataset.nodeId;const p=positioned(dataset.nodes.find(c=>c.id===id));gesture={pointerId:event.pointerId,kind:viewState.mode==='3d'?'select':'node',id,start,base:{x:p.x,y:p.y}};select(id);}
    else if(viewState.mode==='3d'&&!event.shiftKey)gesture={pointerId:event.pointerId,kind:'orbit',start,base:{...viewState.camera}};
    else gesture={pointerId:event.pointerId,kind:'pan',start,base:{...view}};
    graph.setPointerCapture(event.pointerId);
  });
  graph.addEventListener('pointermove',event=>{
    if(!gesture || event.pointerId!==gesture.pointerId)return;const p=point(event),dx=p.x-gesture.start.x,dy=p.y-gesture.start.y;
    if(gesture.kind==='node'){
      const moved=$('nodes').querySelector(`[data-node-id="${gesture.id}"]`);
      if(!moved){cancelGesture();return;}
      positions.set(gesture.id,{x:gesture.base.x+dx/view.k,y:gesture.base.y+dy/view.k});
      const pos=positions.get(gesture.id);displayPositions.set(gesture.id,{...displayPositions.get(gesture.id),...pos});
      moved.setAttribute('transform',`translate(${pos.x} ${pos.y})`);renderEdges();
    }
    else if(gesture.kind==='orbit'){viewState={...viewState,camera:M.orbitCamera(gesture.base,dx*.005,dy*.005)};refresh(false);}
    else if(gesture.kind==='pan')setView({...view,x:gesture.base.x+dx,y:gesture.base.y+dy});
  });
  function endGesture(event){if(event.pointerId===gesture?.pointerId){cancelGesture();mergeLiveRecords();paintLiveStatus();}}
  graph.addEventListener('pointerup',endGesture);graph.addEventListener('pointercancel',endGesture);graph.addEventListener('lostpointercapture',endGesture);
  $('help-button').addEventListener('click',()=>$('help-dialog').showModal());
  $('close-help').addEventListener('click',()=>$('help-dialog').close());
  scopeOptions();refresh();
  if(L&&liveUI&&typeof window.fetch==='function'&&/^https?:$/.test(window.location?.protocol||'')){
    $('refresh-status').addEventListener('click',pollLiveStatus);
    pollLiveStatus();window.setInterval(pollLiveStatus,30000);
    window.setInterval(()=>{if(!document.hidden)paintLiveStatus();},5000);
    document.addEventListener('visibilitychange',()=>{if(!document.hidden){paintLiveStatus();pollLiveStatus();}});
  }else if(liveUI){$('live-summary').textContent='Live status unavailable in this offline view';$('refresh-status').disabled=true;}
})();
