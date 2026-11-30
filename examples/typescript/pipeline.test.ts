import { totalCents, pipelineRoles } from './pipeline';
let assertions = 0;
function equal(expected: unknown, actual: unknown) { assertions++; if(expected !== actual) throw new Error(`Expected ${expected}, got ${actual}`); }
function rejects(order: {quantity:number;unitPriceCents:number}) { assertions++; try { totalCents(order); } catch(e) { if(e instanceof RangeError) return; throw e; } throw new Error('Invalid order was accepted'); }
equal(2500, totalCents({quantity:2,unitPriceCents:1250}));
equal(0, totalCents({quantity:1,unitPriceCents:0}));
equal(10000000000, totalCents({quantity:10000,unitPriceCents:1000000}));
for(const quantity of [0,-1,10001,1.5,NaN,Infinity]) rejects({quantity,unitPriceCents:1250});
for(const unitPriceCents of [-1,1000001,0.5,NaN,Infinity]) rejects({quantity:1,unitPriceCents});
equal(6,pipelineRoles.length);
equal(true,pipelineRoles.find(x=>x.component==='Spring')!.role.includes('Java framework'));
console.log(`PASS: TypeScript totals, invalid input and role mapping (${assertions} assertions)`);
