import test from 'node:test';
import assert from 'node:assert/strict';
import { isAdmin,role,nextStatus,applicationFields } from '../lib/rules.mjs';
import { delivery,toPaise,orderChange,returnOpen } from '../lib/commerce-rules.mjs';

test('admin permissions require an exact verified identity; only approved shops sell',()=>{
  assert.equal(isAdmin({email:'admin@example.test',emailVerified:false},'admin@example.test'),false);
  assert.equal(isAdmin({email:'admin+other@example.test',emailVerified:true},'admin@example.test'),false);
  assert.equal(isAdmin({email:'ADMIN@example.test',emailVerified:true},'admin@example.test'),true);
  assert.equal(role({}, {status:'pending'}),'customer');
  assert.equal(role({}, {status:'suspended'}),'customer');
  assert.equal(role({}, {status:'approved'}),'shop_owner');
});
test('shop review actions cannot skip or re-approve the wrong state',()=>{
  assert.equal(nextStatus('pending','approve'),'approved');
  assert.equal(nextStatus('pending','reject'),'rejected');
  assert.equal(nextStatus('approved','approve'),null);
  assert.equal(nextStatus('approved','suspend'),'suspended');
  assert.equal(nextStatus('suspended','restore'),'approved');
  assert.equal(nextStatus('rejected','approve'),null);
  assert.equal(nextStatus('__proto__','constructor'),null);
});
test('manual shop location and contact are validated; GST is not required',()=>{
  const form=new FormData();
  for(const [k,v] of Object.entries({shop:' Corner Shop ',location:' 1 Park Road, Patna ',phone:'+91 98765 43210',email:' Shop@example.test '}))form.set(k,v);
  assert.deepEqual(applicationFields(form),{shop:'Corner Shop',location:'1 Park Road, Patna',phone:'+919876543210',email:'shop@example.test'});
  form.set('phone','abcd');
  assert.throws(()=>applicationFields(form));
});
test('delivery fails closed and validates exact PIN; payment amounts are integer paise',()=>{
  assert.equal(delivery('500001',{DELIVERY_PINS:'500001, 500002',DELIVERY_FEE_PAISE:'0'}),0);
  assert.equal(delivery('500003',{DELIVERY_PINS:'500001',DELIVERY_FEE_PAISE:'500'}),null);
  assert.equal(delivery('500001',{DELIVERY_PINS:'500001'}),null);
  assert.equal(toPaise('101.09'),10109);
  assert.equal(toPaise('1.234'),null);
  assert.equal(toPaise('1e3'),null);
});
test('only seller advances fulfilment; COD, cancellations and returns follow legal states',()=>{
  assert.equal(orderChange('placed','due','ship','seller',false),null);
  assert.equal(orderChange('placed','due','confirm','customer',false),null);
  assert.deepEqual(orderChange('confirmed','due','cancel','customer',false),{status:'cancelled',payment:'void'});
  assert.deepEqual(orderChange('shipped','due','deliver','seller',false),{status:'delivered',payment:'collected'});
  assert.equal(orderChange('delivered','collected','request_return','customer',false),null);
  assert.deepEqual(orderChange('return_requested','collected','receive_return','seller',false),{status:'return_received',payment:'refund_due'});
  assert.equal(returnOpen(new Date(0),'',86400000),false);
  assert.equal(returnOpen(new Date(0),'3',86400000),true);
});
