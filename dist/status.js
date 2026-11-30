(function(root,factory){'use strict';const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.ExplorerLive=api;})(typeof window==='object'?window:this,function(){
  'use strict';
  const sources=new Set(['docker','systemd','tailscale','lan','tcp','collector']);
  const states=new Set(['healthy','unhealthy','starting','running','paused','restarting','dead','exited','created','removing','removed','active','inactive','failed','activating','deactivating','reloading','online','offline','reachable','unconfirmed','unknown','summary']);
  function validate(value,now=Date.now()){
    if(!value||Array.isArray(value)||value.schemaVersion!==1||value.refreshSeconds!==30||value.staleAfterSeconds!==90)throw Error('Unsupported status contract');
    const stamp=Date.parse(value.collectedAt);
    if(!Number.isFinite(stamp)||stamp>now+30000)throw Error('Invalid status timestamp');
    if(!value.nodes||Array.isArray(value.nodes)||typeof value.nodes!=='object'||Object.keys(value.nodes).length>1000)throw Error('Invalid status records');
    if(!value.sources||Array.isArray(value.sources)||typeof value.sources!=='object'||Object.keys(value.sources).sort().join(',')!=='docker,lan,systemd,tailscale,tcp')throw Error('Invalid source records');
    for(const [id,item] of Object.entries(value.nodes)){
      if(!/^[a-z0-9][a-z0-9-]{0,99}$/.test(id)||['constructor','prototype'].includes(id)||!item||Array.isArray(item))throw Error('Invalid node status');
      if(Object.keys(item).sort().join(',')!=='detail,label,source,state,tone'||!sources.has(item.source)||!states.has(item.state)||!['good','bad','warn','neutral'].includes(item.tone))throw Error('Invalid status fields');
      if(typeof item.label!=='string'||item.label.length>48||typeof item.detail!=='string'||item.detail.length>300)throw Error('Invalid status text');
    }
    for(const [source,row] of Object.entries(value.sources)){
      if(!sources.has(source)||typeof row.ok!=='boolean'||!Number.isFinite(Date.parse(row.observedAt))||Date.parse(row.observedAt)>now+30000)throw Error('Invalid source timestamp');
    }
    const additions=value.newRecords||[];
    if(!Array.isArray(additions)||additions.length>256)throw Error('Invalid new records');
    const seen=new Set();
    for(const n of additions){
      if(!n||Object.keys(n).sort().join(',')!=='dataset,id,label,parent,source,type'||seen.has(n.id)||!Object.hasOwn(value.nodes,n.id)||typeof n.label!=='string'||!n.label.length||n.label.length>80||/[\x00-\x1f\x7f]/.test(n.label))throw Error('Invalid discovered record');
      const match=(n.source==='docker'&&n.dataset==='runtime'&&n.type==='container'&&n.parent==='runtime-engine'&&/^container-[a-f0-9]{16}$/.test(n.id))||(n.source==='systemd'&&n.dataset==='services'&&n.type==='service'&&n.parent==='service-host'&&/^unit-[a-f0-9]{16}$/.test(n.id))||(n.source==='tailscale'&&n.dataset==='hardware'&&n.type==='device'&&n.parent==='tailnet-membership'&&/^tailnet-[a-f0-9]{16}$/.test(n.id))||(n.source==='lan'&&n.dataset==='hardware'&&n.type==='device'&&/^segment-[a-f0-9]{16}$/.test(n.parent)&&/^lan-[a-f0-9]{12}$/.test(n.id));
      if(!match||value.nodes[n.id].source!==n.source)throw Error('Discovered record scope mismatch');seen.add(n.id);
    }
    return value;
  }
  function age(payload,now=Date.now()){return payload?Math.max(0,Math.floor((now-Date.parse(payload.collectedAt))/1000)):null;}
  function observation(payload,id,now=Date.now(),unavailable=false){
    if(!payload||!Object.hasOwn(payload.nodes,id))return null;
    const original=payload.nodes[id];
    if(unavailable)return {...original,state:'unknown',label:'Unavailable',tone:'neutral',detail:'The current feed could not be read. The previous observation is not shown as current.'};
    const source=payload.sources[original.source];
    const sourceAge=source?(now-Date.parse(source.observedAt))/1000:0;
    if(age(payload,now)>90||sourceAge>90)return {...original,state:'unknown',label:'Stale',tone:'warn',detail:'The last observation is over 90 seconds old. Current state is unknown.'};
    if(source&&!source.ok)return {...original,state:'unknown',label:'Unavailable',tone:'neutral',detail:'This status source is unavailable; current state is unknown.'};
    return {...original};
  }
  function summary(payload,now=Date.now(),unavailable=false){
    if(unavailable)return 'Live status unavailable · retrying';
    if(!payload)return 'Connecting to live status…';
    const seconds=age(payload,now),ok=Object.values(payload.sources).filter(s=>s.ok).length,total=Object.keys(payload.sources).length;
    if(seconds>90)return 'Live status stale · current state unknown';
    return `Updated ${seconds}s ago · ${ok}/${total} sources · refresh 30s`;
  }
  return Object.freeze({validate,observation,age,summary});
});
