import test from "node:test";
import assert from "node:assert/strict";
import { CLOZE_DRAFT_PREFIX, MATCHING_DRAFT_OWNER, clearMatchingDrafts, readQuestionDraft, reconcileMatchingDrafts, removeMatchingDraft, supportsClozeDraft, syncMatchingDraftUser, writeQuestionDraft } from "./matchingDrafts.js";
const memory = () => { const m = new Map(); return { get length() { return m.size; }, key: i => [...m.keys()][i], getItem: k => m.get(k) ?? null, setItem: (k,v) => m.set(k,v), removeItem: k => m.delete(k) }; };
const q = { id: "cloze-q", type: "CLOZE", answer: null, payload: { segments: ["A ", " B ", " C ", " D ", "."], bank: ["is always", "go", "goes", "do not", "has", "have", "are", "does not"] } };
const a = { id: "cloze-a", status: "ACTIVE", teachingFallback: false, level: { id: "level4", order: 4 }, questions: [q] };
const setup = () => { const s=memory();syncMatchingDraftUser("u",s);return s; };
test("Cloze restores partial/complete saved-bank indexes without keys", () => {
  for (const picks of [[5,null,null,null],[5,2,0,null],[5,2,0,7]]) {
    const s=setup();assert(writeQuestionDraft("u",a,{...q,correctAnswer:[1,2,3,4],review:{explanation:"secret"}},picks,s));
    reconcileMatchingDrafts("u",a,s);assert.deepEqual(readQuestionDraft("u",structuredClone(a),structuredClone(q),s),picks);
    const key=s.key(1);assert(key.startsWith(CLOZE_DRAFT_PREFIX));const value=JSON.parse(s.getItem(key));
    assert.deepEqual(Object.keys(value).sort(),["version","userId","attemptId","questionId","levelId","snapshot","picks","updatedAt"].sort());assert(!JSON.stringify(value).includes("secret"));
  }
});
test("Cloze user, attempt, question, segments and bank order are binding", () => {
  for (const changed of [{...q,id:"other-q"},{...q,payload:{...q.payload,segments:[...q.payload.segments].reverse()}},{...q,payload:{...q.payload,bank:[...q.payload.bank].reverse()}}]) {
    const s=setup();writeQuestionDraft("u",a,q,[0,null,null,null],s);assert.equal(readQuestionDraft("u",a,changed,s),null);
  }
  const s=setup();writeQuestionDraft("u",a,q,[0,null,null,null],s);assert.equal(readQuestionDraft("other",a,q,s),null);assert.equal(readQuestionDraft("u",{...a,id:"other"},q,s),null);
  syncMatchingDraftUser("other",s);assert.equal(s.length,1);assert.equal(writeQuestionDraft("u",a,q,[0,null,null,null],s),false);
});
test("Cloze saved server answers, completion and replacement beat local drafts", () => {
  for (const next of [{...a,status:"COMPLETED"},{...a,id:"replacement"},{...a,questions:[{...q,answer:[5,2,0,7]}]}]) {
    const s=setup();writeQuestionDraft("u",a,q,[0,null,null,null],s);reconcileMatchingDrafts("u",next,s);assert.equal(s.length,1);
  }
  const s=setup();assert.equal(writeQuestionDraft("u",a,{...q,answer:[5,2,0,7]},[0,null,null,null],s),false);
  assert.equal(readQuestionDraft("u",a,{...q,answer:[5,2,0,7]},s),null);
  assert.equal(supportsClozeDraft({...a,status:"COMPLETED"},q),false);
});
test("Cloze and Matching drafts share auth cleanup, not question namespaces", () => {
  const s=setup();writeQuestionDraft("u",a,q,[0,null,null,null],s);
  const mq={...q,type:"MATCHING",payload:{left:["a","b","c","d"],right:["d","a","b","c"]}};
  const ma={...a,level:{id:"level3",order:3}};writeQuestionDraft("u",ma,mq,[0,null,null,null],s);
  assert.equal(s.length,3);assert.deepEqual(readQuestionDraft("u",a,q,s),[0,null,null,null]);
  removeMatchingDraft("u",a.id,q.id,s);assert.equal(s.length,1);writeQuestionDraft("u",a,q,[0,null,null,null],s);clearMatchingDrafts(s);assert.equal(s.length,0);
});
test("Cloze rejects malformed/stale drafts and degrades safely when storage is unavailable", () => {
  const s=setup();for(const picks of [[0,0,null,null],[8,null,null,null],[0,1,2],["0",null,null,null]])assert.equal(writeQuestionDraft("u",a,q,picks,s),false);
  writeQuestionDraft("u",a,q,[0,null,null,null],s,100);assert.equal(readQuestionDraft("u",a,q,s,86400101),null);
  const denied={getItem(){throw Error("denied");}};assert.equal(writeQuestionDraft("u",a,q,[0,null,null,null],denied),false);assert.equal(readQuestionDraft("u",a,q,denied),null);
  assert.equal(s.getItem(MATCHING_DRAFT_OWNER),"u");
});
