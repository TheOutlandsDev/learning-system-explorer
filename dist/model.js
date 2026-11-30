/* Shared pure graph model. No filesystem or network APIs. Classic script works on file://. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.ExplorerModel = factory();
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict';
  const TYPES = ['application', 'model', 'database', 'stage', 'program', 'endpoint', 'host', 'hardware', 'device', 'network', 'container', 'service'];
  const STATES = ['observed', 'planned', 'unknown'];
  const EDGES = ['dependency', 'data-flow', 'evidence', 'catalog-route', 'contains', 'attached', 'neighbor', 'membership', 'name-match', 'hosts', 'declared-dependency', 'defined-on', 'inventory-layer'];
  const fail = message => { throw new Error(message); };
  function exact(value, fields) {
    if (!value || typeof value !== 'object' || Array.isArray(value)) fail('Expected object');
    if (Object.keys(value).sort().join('|') !== fields.slice().sort().join('|')) fail('Unknown or missing fields');
  }
  function text(value, max = 500) {
    if (typeof value !== 'string' || !value.trim() || value.length > max || /[\x00-\x1f\x7f]/.test(value)) fail('Invalid text');
  }
  function id(value) {
    if (typeof value !== 'string' || !/^[a-z][a-z0-9-]{0,49}$/.test(value)) fail('Invalid id');
  }
  function relativeReference(path) {
    if (typeof path !== 'string' || path.length > 180 || !/^(examples|documents|catalog)\/[A-Za-z0-9_/-]+(?:\.[A-Za-z0-9]+)*$/.test(path)) fail('Unsafe reference');
    if (path.split('/').some(p => !p || p === '.' || p === '..' || p.startsWith('.'))) fail('Unsafe reference');
    if (/(secret|credential|personal|password|token|\.env)/i.test(path)) fail('Private reference');
  }
  function date(value) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value) || !Number.isFinite(Date.parse(value)) || new Date(value).toISOString().slice(0,10) !== value) fail('Invalid evidence date');
  }
  function freeze(value) {
    Object.values(value).forEach(v => { if (v && typeof v === 'object') freeze(v); });
    return Object.freeze(value);
  }
  function validate(input) {
    exact(input, ['schemaVersion', 'datasets']);
    if (input.schemaVersion !== 1 || !Array.isArray(input.datasets) || (input.datasets.length < 1 || input.datasets.length > 8)) fail('Invalid dataset envelope');
    const datasetIds = new Set();
    for (const dataset of input.datasets) {
      exact(dataset, ['id', 'label', 'origin', 'summary', 'nodes', 'edges']);
      id(dataset.id); text(dataset.label, 80); text(dataset.summary);
      if (datasetIds.has(dataset.id)) fail('Duplicate dataset');
      datasetIds.add(dataset.id);
      if (!['fixture', 'catalog', 'inventory'].includes(dataset.origin)) fail('Invalid origin');
      if (!Array.isArray(dataset.nodes) || dataset.nodes.length < 1 || dataset.nodes.length > 512 || !Array.isArray(dataset.edges) || dataset.edges.length > 2048) fail('Graph size out of bounds');
      const ids = new Set();
      for (const n of dataset.nodes) {
        exact(n, ['id', 'label', 'type', 'state', 'purpose', 'technologies', 'references', 'evidence', 'x', 'y']);
        id(n.id); text(n.label, 80); text(n.purpose);
        if (ids.has(n.id)) fail('Duplicate node');
        ids.add(n.id);
        if (!TYPES.includes(n.type) || !STATES.includes(n.state)) fail('Invalid node type/state');
        if (!Array.isArray(n.technologies) || n.technologies.length > 8) fail('Invalid technologies');
        n.technologies.forEach(t => text(t, 40));
        if (!Array.isArray(n.references) || !n.references.length || n.references.length > 5) fail('Invalid references');
        for (const r of n.references) {
          exact(r, ['kind', 'path', 'locator']);
          if (!['source', 'docs', 'catalog'].includes(r.kind)) fail('Invalid reference kind');
          relativeReference(r.path); text(r.locator, 100);
          const prefix = {source:'examples/', docs:'documents/', catalog:'catalog/'}[r.kind];
          if (!r.path.startsWith(prefix)) fail('Reference kind mismatch');
        }
        exact(n.evidence, ['asOf', 'basis', 'summary']);
        date(n.evidence.asOf); text(n.evidence.summary);
        if (!['illustrative', 'catalog-snapshot', 'host-snapshot', 'network-snapshot'].includes(n.evidence.basis)) fail('Invalid evidence basis');
        if ((dataset.origin === 'fixture') !== (n.evidence.basis === 'illustrative')) fail('Origin mismatch');
        if (dataset.origin === 'fixture' && n.state === 'observed') fail('Fixtures cannot assert observed system state');
        if (![n.x,n.y].every(v => Number.isFinite(v) && v >= 0 && v <= 5000)) fail('Invalid position');
      }
      const edgeIds = new Set();
      for (const e of dataset.edges) {
        exact(e, ['id', 'from', 'to', 'type', 'label', 'basis']);
        id(e.id); text(e.label, 80);
        if (edgeIds.has(e.id)) fail('Duplicate edge');
        edgeIds.add(e.id);
        if (!ids.has(e.from) || !ids.has(e.to) || e.from === e.to) fail('Dangling or self edge');
        if (!EDGES.includes(e.type) || !['illustrative', 'catalog-design', 'catalog-url', 'inventory', 'declared-config', 'dns-match'].includes(e.basis)) fail('Invalid edge');
        if ((e.type === 'catalog-route') !== (e.basis === 'catalog-url')) fail('Catalog URL edge basis mismatch');
        if (e.type === 'catalog-route' && (dataset.nodes.find(n=>n.id===e.from).type !== 'application' || dataset.nodes.find(n=>n.id===e.to).type !== 'endpoint')) fail('Invalid catalog URL endpoints');
        if ((dataset.origin === 'fixture') !== (e.basis === 'illustrative')) fail('Edge basis mismatch');
      }
    }
    return freeze(input);
  }
  function filter(dataset, query = '', type = 'all', state = 'all', edgeType = 'all', area = 'all') {
    const needle = query.trim().toLowerCase();
    const nodes = dataset.nodes.filter(n => (area === 'all' || n.technologies.includes(area)) && (type === 'all' || n.type === type) && (state === 'all' || n.state === state) && [n.label,n.purpose,...n.technologies,...n.references.map(r=>r.path)].join(' ').toLowerCase().includes(needle));
    const ids = new Set(nodes.map(n => n.id));
    return { nodes, edges: dataset.edges.filter(e => ids.has(e.from) && ids.has(e.to) && (edgeType === 'all' || e.type === edgeType)) };
  }
  function zoomAt(view, factor, point) {
    const k = Math.min(2.5, Math.max(0.35, view.k * factor));
    return { k, x: point.x - (point.x - view.x) * k / view.k, y: point.y - (point.y - view.y) * k / view.k };
  }
  function compactLayout(nodes) {
    const ordered=nodes.slice().sort((a,b)=>a.type.localeCompare(b.type)||a.label.localeCompare(b.label)||a.id.localeCompare(b.id));
    const columns=Math.max(1,Math.min(5,Math.ceil(Math.sqrt(ordered.length*1.5))));
    return ordered.map((n,i)=>({...n,x:220+(i%columns)*330,y:160+Math.floor(i/columns)*180}));
  }
  function fit(nodes, width = 1280, height = 740) {
    if (!nodes.length) return {x:0,y:0,k:1};
    const minX = Math.min(...nodes.map(n=>n.x))-130, maxX = Math.max(...nodes.map(n=>n.x))+130;
    const minY = Math.min(...nodes.map(n=>n.y))-65, maxY = Math.max(...nodes.map(n=>n.y))+65;
    const k = Math.min(1.3, Math.max(.35, Math.min((width-90)/(maxX-minX), (height-90)/(maxY-minY))));
    return {k, x:width/2-(minX+maxX)/2*k, y:height/2-(minY+maxY)/2*k};
  }
  const MODES = ['2d', '3d'];
  const TYPE_DEPTH = Object.freeze({application:-180, stage:-60, database:100, model:260, program:-440, endpoint:440, host:-700, hardware:-500, device:-300, network:300, container:50, service:120});
  const homeCamera = () => ({yaw:-Math.PI/6,pitch:Math.PI/7});
  function mode(value) {if(!MODES.includes(value)) fail('Invalid view mode');}
  function orbitCamera(camera, deltaYaw, deltaPitch) {
    if(![camera?.yaw,camera?.pitch,deltaYaw,deltaPitch].every(Number.isFinite)) fail('Invalid camera');
    const raw=camera.yaw+deltaYaw;
    return {yaw:((raw+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI,
      pitch:Math.max(-Math.PI/3,Math.min(Math.PI/3,camera.pitch+deltaPitch))};
  }
  function createViewState(initialMode='2d') {
    mode(initialMode);
    return {mode:initialMode,camera:homeCamera(),views:{'2d':null,'3d':null}};
  }
  function changeViewMode(state, nextMode, currentViewport) {
    mode(state.mode);mode(nextMode);
    if(![currentViewport?.x,currentViewport?.y,currentViewport?.k].every(Number.isFinite) || currentViewport.k<=0) fail('Invalid viewport');
    return {...state,mode:nextMode,views:{...state.views,[state.mode]:{...currentViewport}}};
  }
  function project3D(nodes, camera) {
    const c=orbitCamera(camera,0,0);
    if(!nodes.length)return [];
    if(nodes.some(n=>![n.x,n.y].every(Number.isFinite) || !Object.hasOwn(TYPE_DEPTH,n.type)))fail('Invalid projection node');
    const centerX=(Math.min(...nodes.map(n=>n.x))+Math.max(...nodes.map(n=>n.x)))/2;
    const centerY=(Math.min(...nodes.map(n=>n.y))+Math.max(...nodes.map(n=>n.y)))/2;
    const cy=Math.cos(c.yaw),sy=Math.sin(c.yaw),cp=Math.cos(c.pitch),sp=Math.sin(c.pitch);
    return nodes.map(n=>{
      const x=n.x-centerX,y=n.y-centerY,z=TYPE_DEPTH[n.type];
      const rx=x*cy+z*sy,rz=-x*sy+z*cy;
      return {...n,x:640+rx,y:370+y*cp-rz*sp,depth:y*sp+rz*cp};
    }).sort((a,b)=>a.depth-b.depth || a.id.localeCompare(b.id));
  }
  function nodesForView(nodes, viewMode, camera) {
    mode(viewMode);
    if(viewMode==='2d')return nodes;
    const projected=project3D(nodes,camera),placed=[];
    const positions=new Map();
    // Stable ID priority prevents selection/filter changes from reshuffling cards.
    for(const n of projected.slice().sort((a,b)=>a.id.localeCompare(b.id))){
      const p=clearSlot({...n,width:260,height:96},placed,24);
      positions.set(n.id,p);placed.push(p);
    }
    return projected.map(n=>({...n,x:positions.get(n.id).x,y:positions.get(n.id).y}));
  }
  function intersects(a,b,gap=0) {
    return Math.abs(a.x-b.x)<(a.width+b.width)/2+gap-1e-7 &&
      Math.abs(a.y-b.y)<(a.height+b.height)/2+gap-1e-7;
  }
  function clearSlot(anchor,obstacles,gap,candidates=[]) {
    const options=[{x:anchor.x,y:anchor.y},...candidates];
    for(const b of obstacles){
      const dx=(anchor.width+b.width)/2+gap,dy=(anchor.height+b.height)/2+gap;
      options.push({x:anchor.x,y:b.y-dy},{x:anchor.x,y:b.y+dy},
        {x:b.x-dx,y:anchor.y},{x:b.x+dx,y:anchor.y});
    }
    // The outermost obstacle always supplies a free candidate, even edge-on.
    options.sort((a,b)=>((a.x-anchor.x)**2+(a.y-anchor.y)**2)-
      ((b.x-anchor.x)**2+(b.y-anchor.y)**2) || a.y-b.y || a.x-b.x);
    for(const p of options){
      const box={...anchor,...p};
      if(obstacles.every(b=>!intersects(box,b,gap)))return box;
    }
    fail('Unable to place overview label');
  }
  function overviewLabels(edges,nodes) {
    const byId=new Map(nodes.map(n=>[n.id,n]));
    const obstacles=nodes.map(n=>({...n,width:260,height:96})),labels=[];
    for(const e of edges.slice().sort((a,b)=>a.id.localeCompare(b.id))){
      const a=byId.get(e.from),b=byId.get(e.to);
      if(!a||!b)fail('Missing label endpoint');
      const x=(a.x+b.x)/2,y=(a.y+b.y)/2,dx=b.x-a.x,dy=b.y-a.y;
      const length=Math.hypot(dx,dy)||1,candidates=[];
      for(const t of [.35,.5,.65])for(const offset of [-90,-54,-28,0,28,54,90])
        candidates.push({x:a.x+dx*t-dy/length*offset,y:a.y+dy*t+dx/length*offset});
      // SVG textLength fixes the text width at 8 units per character.
      const label=clearSlot({id:e.id,x,y,width:e.label.length*8+20,height:30},obstacles,12,candidates);
      labels.push({...label,anchorX:x,anchorY:y});obstacles.push(label);
    }
    return labels;
  }
  function fitOverview(nodes,labels,width=1280,height=740) {
    const boxes=[...nodes.map(n=>({...n,width:260,height:96})),...labels];
    if(!boxes.length)return {x:0,y:0,k:1};
    const left=Math.min(...boxes.map(b=>b.x-b.width/2)),right=Math.max(...boxes.map(b=>b.x+b.width/2));
    const top=Math.min(...boxes.map(b=>b.y-b.height/2)),bottom=Math.max(...boxes.map(b=>b.y+b.height/2));
    const k=Math.min(1.3,Math.min((width-90)/(right-left),(height-90)/(bottom-top)));
    return {k,x:width/2-(left+right)/2*k,y:height/2-(top+bottom)/2*k};
  }
  return Object.freeze({validate, filter, compactLayout, zoomAt, fit, createViewState, changeViewMode,
    orbitCamera, project3D, nodesForView, overviewLabels, fitOverview, TYPES, STATES, EDGES});
});
