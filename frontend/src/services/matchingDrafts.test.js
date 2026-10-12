import test from "node:test";
import assert from "node:assert/strict";
import { clearMatchingDrafts, MATCHING_DRAFT_OWNER, readMatchingDraft, reconcileMatchingDrafts, supportsMatchingDraft, syncMatchingDraftUser, validMatchingPicks, writeMatchingDraft } from "./matchingDrafts.js";
const memory = () => {
  const m = new Map();
  return { get length() { return m.size; }, key: i => [...m.keys()][i], getItem: k => m.get(k) ?? null, setItem: (k,v) => m.set(k,v), removeItem: k => m.delete(k) };
};
const q = { id: "snapshot-q", type: "MATCHING", answer: null, payload: { left: ["c", "a", "d", "b"], right: ["D", "B", "A", "C"] } };
const a = { id: "attempt", status: "ACTIVE", teachingFallback: false, level: { id: "level", order: 3 }, questions: [q] };
const setup = () => { const s = memory(); syncMatchingDraftUser("u", s); return s; };
test("partial and complete drafts restore exact saved shuffled indexes after a new read", () => {
  for (const picks of [[3,null,null,null],[3,2,0,null],[3,2,0,1]]) {
    const s = setup(); assert.equal(writeMatchingDraft("u",a,q,picks,s),true);
    reconcileMatchingDrafts("u",a,s);
    assert.deepEqual(readMatchingDraft("u",structuredClone(a),structuredClone(q),s),picks);
  }
});
test("another user or attempt cannot read a draft; account switch and logout remove it", () => {
  const s=setup(); writeMatchingDraft("u",a,q,[0,null,null,null],s);
  assert.equal(readMatchingDraft("other",a,q,s),null);
  assert.equal(readMatchingDraft("u",{...a,id:"other"},q,s),null);
  syncMatchingDraftUser("other",s); assert.equal(s.length,1);
  assert.equal(writeMatchingDraft("u",a,q,[0,null,null,null],s),false);
  clearMatchingDrafts(s); assert.equal(s.length,0);
});
test("replacement attempt, submitted question and completed attempt invalidate drafts", () => {
  for (const next of [{...a,id:"replacement"},{...a,questions:[{...q,answer:[0,1,2,3]}]},{...a,status:"COMPLETED"}]) {
    const s=setup(); writeMatchingDraft("u",a,q,[0,null,null,null],s); reconcileMatchingDrafts("u",next,s); assert.equal(s.length,1);
  }
});
test("reviewing an older completed attempt does not delete a current active draft", () => {
  const s=setup(); writeMatchingDraft("u",a,q,[0,null,null,null],s);
  reconcileMatchingDrafts("u",{...a,id:"old",status:"COMPLETED"},s);
  assert.deepEqual(readMatchingDraft("u",a,q,s),[0,null,null,null]);
});
test("different shuffled columns or question type cannot inherit an old draft", () => {
  for (const changed of [{...q,payload:{...q.payload,left:[...q.payload.left].reverse()}},{...q,payload:{...q.payload,right:[...q.payload.right].reverse()}},{...q,type:"FILL_BLANK"}]) {
    const s=setup(); writeMatchingDraft("u",a,q,[0,null,null,null],s); assert.equal(readMatchingDraft("u",a,changed,s),null);
  }
});
test("server answers and completed status always override local picks", () => {
  const s=setup(); writeMatchingDraft("u",a,q,[0,null,null,null],s);
  assert.equal(readMatchingDraft("u",a,{...q,answer:[3,2,0,1]},s),null);
  assert.equal(readMatchingDraft("u",{...a,status:"COMPLETED"},q,s),null);
  assert.equal(writeMatchingDraft("u",{...a,status:"COMPLETED"},q,[0,1,2,3],s),false);
});
test("invalid, duplicate, foreign indexes and stale timestamps fail closed", () => {
  for (const picks of [[0,0,null,null],[4,null,null,null],[-1,null,null,null],["0",null,null,null],[0,1,2],[0,1,2,NaN]]) assert.equal(validMatchingPicks(picks,4,4),false);
  const s=setup(); writeMatchingDraft("u",a,q,[0,null,null,null],s,100);
  assert.equal(readMatchingDraft("u",a,q,s,86400101),null);
  writeMatchingDraft("u",a,q,[0,null,null,null],s,100); assert.equal(readMatchingDraft("u",a,q,s,99),null);
});
test("only the learner's picks and public snapshot binding are persisted", () => {
  const s=setup(); writeMatchingDraft("u",a,{...q,correctAnswer:[3,2,0,1],review:{explanation:"secret"}},[0,null,null,null],s);
  const data=JSON.parse(s.getItem(s.key(1)));
  assert.deepEqual(Object.keys(data).sort(),["version","userId","attemptId","levelId","questionId","snapshot","picks","updatedAt"].sort());
  assert.equal(JSON.stringify(data).includes("correctAnswer"),false);
  assert.equal(JSON.stringify(data).includes("secret"),false);
});
test("corrupt or denied storage is safe and never changes auth or saved answers", () => {
  const s=setup();writeMatchingDraft("u",a,q,[0,null,null,null],s);s.setItem(s.key(1),"broken"); assert.equal(readMatchingDraft("u",a,q,s),null);
  const denied={getItem(){throw Error("denied");}}; assert.equal(writeMatchingDraft("u",a,q,[0,null,null,null],denied),false);
  assert.equal(readMatchingDraft("u",a,q,denied),null); syncMatchingDraftUser("u",denied);
});
test("legacy teaching and Boss modes do not enable normal Level 3 persistence", () => {
  assert.equal(supportsMatchingDraft({...a,teachingFallback:true},q),false);
  assert.equal(supportsMatchingDraft({...a,level:{order:1}},q),false);
  assert.equal(supportsMatchingDraft(a,{...q,payload:{left:q.payload.left,right:["go","goes"]}}),false);
  assert.equal(validMatchingPicks([0,1,0,1],4,2,false),true);
  assert.equal(setup().getItem(MATCHING_DRAFT_OWNER),"u");
});
