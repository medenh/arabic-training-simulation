import test from 'node:test';
import assert from 'node:assert/strict';
import { createSession, start, answer, advance, repair, answerQuiz, finish, report } from '../site/model.mjs';
import { decisions, quiz } from '../site/content.mjs';
const best = ['empathy', 'known', 'update', 'summary'];
function play(choices = best) {
  const s = createSession(); start(s, 1000);
  for (const id of choices) { answer(s, id); advance(s); if (s.stage === 'repair') { repair(s, 'correct-record'); advance(s); } }
  return s;
}
test('complete best path yields four supported decisions and three quiz answers', () => {
  const s = play(); quiz.forEach(q => answerQuiz(s, q.id, q.correct));
  const result = finish(s, 121000);
  assert.equal(result.scenarioScore, 4); assert.equal(result.quizScore, 3); assert.equal(result.elapsedSeconds, 120);
  assert.equal(result.decisions.length, 4); assert.equal(result.corrections.length, 0);
});
test('premature completion and reporting are blocked', () => {
  const s = createSession(); assert.throws(() => finish(s)); assert.throws(() => report(s)); start(s);
  assert.throws(() => finish(s));
});
test('a repeated answer cannot award extra credit or replace the first decision', () => {
  const s = createSession(); start(s); answer(s, 'deflect');
  assert.throws(() => answer(s, 'empathy')); assert.equal(s.records.length, 1); assert.equal(s.records[0].correct, false);
});
test('an unsupported promise forces a correction, without changing the original score', () => {
  const s = createSession(); start(s); answer(s, 'empathy'); advance(s); answer(s, 'claim-status'); advance(s);
  assert.equal(s.stage, 'repair'); assert.equal(s.pendingRepair, true);
  repair(s, 'hide'); assert.equal(s.stage, 'repair'); assert.throws(() => advance(s));
  repair(s, 'correct-record'); assert.equal(s.pendingRepair, false); advance(s);
  assert.equal(s.index, 2); assert.equal(s.records[1].correct, false); assert.equal(s.repairLog.length, 2);
});
test('every decision choice reaches the quiz through its actual recovery path', () => {
  for (let i = 0; i < decisions.length; i++) for (const c of decisions[i].choices) {
    const path = [...best]; path[i] = c.id; const s = play(path);
    assert.equal(s.stage, 'quiz'); assert.equal(s.records.length, 4); assert.equal(s.pendingRepair, false);
  }
});
test('quiz omissions and invalid answers do not allow completion', () => {
  const s = play(); assert.throws(() => answerQuiz(s, 'missing', 0)); assert.throws(() => answerQuiz(s, quiz[0].id, 9));
  answerQuiz(s, quiz[0].id, 0); assert.throws(() => finish(s)); assert.equal(s.stage, 'quiz');
});
test('wrong scenario choices and wrong quiz answers are reported honestly', () => {
  const s = play(['deflect', 'guess', 'wait', 'vague-close']);
  quiz.forEach(q => answerQuiz(s, q.id, (q.correct + 1) % q.options.length));
  const r = finish(s); assert.equal(r.scenarioScore, 0); assert.equal(r.quizScore, 0); assert.equal(r.completion, 'completed');
});
test('invalid actions do not mutate the current decision', () => {
  const s = createSession(); start(s); assert.throws(() => answer(s, 'invented')); assert.throws(() => advance(s));
  assert.throws(() => start(s)); assert.equal(s.index, 0); assert.equal(s.records.length, 0);
});
