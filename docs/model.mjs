import { decisions, repairChoices, quiz } from './content.mjs';

export function createSession() { return { stage: 'intro', index: 0, records: [], repairLog: [], pendingRepair: false, quizAnswers: {}, startedAt: null, endedAt: null }; }
export function start(session, now = Date.now()) {
  if (session.stage !== 'intro') throw new Error('Session already started');
  session.stage = 'decision'; session.startedAt = now;
}
export function answer(session, choiceId) {
  if (session.stage !== 'decision') throw new Error('Not accepting a decision');
  const decision = decisions[session.index];
  const choice = decision.choices.find(c => c.id === choiceId);
  if (!choice) throw new Error('Unknown choice');
  session.records.push({ decisionId: decision.id, choiceId, correct: choice.correct, critical: Boolean(choice.critical) });
  session.pendingRepair = Boolean(choice.critical);
  session.stage = 'feedback';
  return choice;
}
export function advance(session) {
  if (session.stage !== 'feedback') throw new Error('Feedback must be reviewed first');
  if (session.pendingRepair) { session.stage = 'repair'; return; }
  session.index += 1;
  session.stage = session.index < decisions.length ? 'decision' : 'quiz';
}
export function repair(session, choiceId) {
  if (session.stage !== 'repair') throw new Error('No correction pending');
  const choice = repairChoices.find(c => c.id === choiceId);
  if (!choice) throw new Error('Unknown correction');
  session.repairLog.push({ afterDecision: decisions[session.index].id, choiceId, correct: choice.correct });
  if (choice.correct) { session.pendingRepair = false; session.stage = 'feedback'; }
  return choice;
}
export function answerQuiz(session, questionId, option) {
  if (session.stage !== 'quiz') throw new Error('Quiz not active');
  const question = quiz.find(q => q.id === questionId);
  if (!question || !Number.isInteger(option) || option < 0 || option >= question.options.length) throw new Error('Invalid quiz answer');
  session.quizAnswers[questionId] = option;
}
export function finish(session, now = Date.now()) {
  if (session.stage !== 'quiz' || session.pendingRepair || session.records.length !== decisions.length || quiz.some(q => !Object.hasOwn(session.quizAnswers, q.id))) throw new Error('Session incomplete');
  session.stage = 'complete'; session.endedAt = now;
  return report(session);
}
export function report(session) {
  if (session.stage !== 'complete') throw new Error('Report requires completion');
  return {
    schemaVersion: '1.0', moduleId: 'customer-delay-ar-pilot', contentVersion: '1.0.0',
    syntheticTrainingScenario: true, completion: 'completed',
    scenarioScore: session.records.filter(r => r.correct).length, scenarioMaximum: decisions.length,
    quizScore: quiz.filter(q => session.quizAnswers[q.id] === q.correct).length, quizMaximum: quiz.length,
    decisions: session.records.map(r => ({ ...r })), corrections: session.repairLog.map(r => ({ ...r })),
    elapsedSeconds: Math.max(0, Math.round((session.endedAt - session.startedAt) / 1000)),
    scope: 'Local practice record only; no identity verification, LMS transmission, certification or measured workplace outcome.'
  };
}
