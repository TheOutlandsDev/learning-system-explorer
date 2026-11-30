// Deliberately small, socket-free DOM adapter for event/state checks.
// It supplies no browser, rendering engine, layout, CSP or pointer-device proof.
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
class Node {
  constructor(document,tag){this.document=document;this.tagName=tag;this.children=[];this.attrs={};this.dataset={};this.handlers={};this.value='';this.hidden=false;this._text='';this.captured=new Set();}
  setAttribute(name,value){this.attrs[name]=String(value);if(name.startsWith('data-'))this.dataset[name.slice(5).replace(/-([a-z])/g,(_,c)=>c.toUpperCase())]=String(value);}
  getAttribute(name){return this.attrs[name]??null;}
  append(...nodes){for(const n of nodes){n.parentNode=this;this.children.push(n);}}
  replaceChildren(...nodes){for(const n of this.children)n.parentNode=null;this.children=[];this._text='';this.append(...nodes);}
  remove(){if(this.parentNode)this.parentNode.children=this.parentNode.children.filter(n=>n!==this);this.parentNode=null;}
  set textContent(value){this._text=String(value);this.children=[];}
  get textContent(){return this._text+this.children.map(n=>n.textContent).join('');}
  addEventListener(type,handler){(this.handlers[type]??=[]).push(handler);}
  fire(type,extra={}){const event={target:this,button:0,pointerId:1,clientX:0,clientY:0,shiftKey:false,preventDefault(){this.defaultPrevented=true;},...extra};for(const fn of this.handlers[type]??[])fn(event);return event;}
  matches(selector){if(selector==='[data-live-status]')return this.getAttribute('data-live-status')!==null;if(selector==='[data-node-id]')return Object.hasOwn(this.dataset,'nodeId');const m=selector.match(/^\[data-node-id="([a-z0-9-]+)"\]$/);return !!m&&this.dataset.nodeId===m[1];}
  closest(selector){return this.matches(selector)?this:this.parentNode?.closest(selector)??null;}
  querySelector(selector){for(const n of this.children){if(n.matches(selector))return n;const result=n.querySelector(selector);if(result)return result;}return null;}
  focus(){this.document.activeElement=this;}
  setPointerCapture(id){this.captured.add(id);}
  hasPointerCapture(id){return this.captured.has(id);}
  releasePointerCapture(id){this.captured.delete(id);}
  createSVGPoint(){return {x:0,y:0,matrixTransform(){return {x:this.x,y:this.y};}};}
  getScreenCTM(){return {inverse(){return {};}};}
  showModal(){this.open=true;}
  close(){this.open=false;}
}
function boot({model=require('../../dist/model.js'),data:inputData,initialDataset,fetchStatus}={}){
  const source=path.join(__dirname,'../..');
  const markup=fs.readFileSync(path.join(source,'dist/index.html'),'utf8');
  const elements=new Map();
  const document={hidden:false,listeners:{},addEventListener(type,fn){this.listeners[type]=fn;},getElementById:id=>{if(!elements.has(id))throw Error('Unknown element '+id);return elements.get(id);},createElement:tag=>new Node(document,tag),createElementNS:(_,tag)=>new Node(document,tag)};
  for(const m of markup.matchAll(/<([a-z0-9]+)\b([^>]*\bid="([^"]+)"[^>]*)>/gi)){
    const n=new Node(document,m[1]);n.hidden=/\bhidden\b/.test(m[2]);elements.set(m[3],n);
  }
  for(const m of markup.matchAll(/<select\b[^>]*id="([^"]+)"[^>]*>([\s\S]*?)<\/select>/g)){
    const options=[...m[2].matchAll(/<option\b([^>]*)value="([^"]+)"([^>]*)>/g)];
    const option=options.find(o=>/\bselected\b/.test(o[1]+o[3]))??options[0];document.getElementById(m[1]).value=option[2];
  }
  if(initialDataset)document.getElementById('dataset').value=initialDataset;
  const data=structuredClone(inputData??require('../../dist/fixture-data.js'));
  const intervals=[];const window={ExplorerModel:model,ExplorerData:data,ExplorerLive:require('../../dist/status.js')};
  if(fetchStatus)Object.assign(window,{fetch:fetchStatus,location:{protocol:'https:'},AbortController,setTimeout:()=>1,clearTimeout(){},setInterval:(fn,ms)=>{intervals.push({fn,ms});return intervals.length;}});
  vm.runInNewContext(fs.readFileSync(path.join(source,'dist/app.js'),'utf8'),{window,document},{timeout:2000});
  const $=id=>document.getElementById(id);
  const node=id=>$('nodes').querySelector(`[data-node-id="${id}"]`);
  const change=(id,value)=>{$(id).value=value;$(id).fire(id==='search'?'input':'change');};
  const drag=(target,dx,dy,extra={})=>{
    $('graph').fire('pointerdown',{target,clientX:100,clientY:100,...extra});
    $('graph').fire('pointermove',{clientX:100+dx,clientY:100+dy,...extra});
    $('graph').fire('pointerup');
  };
  return {$,node,change,drag,data,document,intervals,click:id=>$(id).fire('click'),ids:()=>$('nodes').children.map(n=>n.dataset.nodeId).sort()};
}
module.exports={boot};
