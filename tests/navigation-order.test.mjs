import test from 'node:test';import assert from 'node:assert/strict';
import {reorderNavigation} from '../src/navigation-order.js';
import {normalizeTechStack,DEFAULT_TECH_STACK} from '../src/site-model.js';
test('stack card drag preserves fields, visibility and immutability',()=>{
  const input=structuredClone(DEFAULT_TECH_STACK);input[3].hidden=true;
  const original=JSON.stringify(input),result=reorderNavigation(input,'linux','cpp');
  assert.deepEqual(result.map(item=>item.id),['linux','cpp','python','git','vscode','cloudflare']);
  assert.equal(result[0].hidden,true);
  assert.equal(JSON.stringify(input),original);assert.doesNotThrow(()=>normalizeTechStack(result));
});
test('drag reorder moves items after target without mutating the source array',()=>{
  const items=structuredClone(DEFAULT_TECH_STACK).slice(0,3),result=reorderNavigation(items,'cpp','git','after');
  assert.deepEqual(result.map(item=>item.id),['python','git','cpp']);assert.deepEqual(items.map(item=>item.id),['cpp','python','git']);
  assert.doesNotThrow(()=>normalizeTechStack(result));
});
test('drag reorder handles self drop and rejects missing IDs or invalid positions',()=>{
  assert.deepEqual(reorderNavigation(DEFAULT_TECH_STACK,'cpp','cpp'),DEFAULT_TECH_STACK);
  assert.throws(()=>reorderNavigation(DEFAULT_TECH_STACK,'missing','cpp'),/常用栈项目已变化/);
  assert.throws(()=>reorderNavigation(DEFAULT_TECH_STACK,'cpp','missing'),/常用栈项目已变化/);
  assert.throws(()=>reorderNavigation(DEFAULT_TECH_STACK,'cpp','git','invalid'),/位置不正确/);
});
