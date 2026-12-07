import { decisions, repairChoices, quiz } from './content.mjs';
import { createSession, start, answer, advance, repair, answerQuiz, finish, report } from './model.mjs';
let session = createSession();
const screen = document.querySelector('#screen');
const main = document.querySelector('main');
let lastRepairFeedback = '';
function node(tag, text, className) { const e = document.createElement(tag); if (text !== undefined) e.textContent = text; if (className) e.className = className; return e; }
function add(parent, ...children) { parent.append(...children); return parent; }
function button(text, action, cls = 'primary') { const e = node('button', text, cls); e.type = 'button'; e.addEventListener('click', action); return e; }
function head(kicker, title, description) { const e = node('div', undefined, 'screen-head'); add(e, node('p', kicker, 'eyebrow'), node('h2', title)); if (description) e.append(node('p', description, 'description')); return e; }
function message(text, who = 'العميل') { const box = node('div', undefined, 'message'); add(box, node('span', who, 'message-who'), node('p', text)); return box; }
function updateProgress() { document.querySelectorAll('#progress li').forEach((el, i) => { const current = session.stage === 'intro' ? -1 : Math.min(session.index, 4); el.classList.toggle('active', i === current); el.classList.toggle('done', i < current || session.stage === 'complete'); if (i === current) el.setAttribute('aria-current', 'step'); else el.removeAttribute('aria-current'); }); document.querySelector('#restart').hidden = session.stage === 'intro'; }
function render(focus = true) {
  screen.replaceChildren(); updateProgress();
  if (session.stage === 'intro') intro();
  else if (session.stage === 'decision') decision();
  else if (session.stage === 'feedback') feedback();
  else if (session.stage === 'repair') correction();
  else if (session.stage === 'quiz') assessment();
  else results();
  if (focus) main.focus();
}
function intro() {
  screen.append(head('قبل أن تبدأ', 'الطلب متأخر. العميل غاضب. ما خطوتك؟', 'ستلعب دور موظف خدمة عملاء في متجر خيالي. اختر ردًا، وشاهد أثره، ثم انتقل إلى الخطوة التالية.'));
  const policy = node('section', undefined, 'policy');
  add(policy, node('h3', 'بطاقة الموقف — اعتمد هذه المعلومات فقط'));
  const list = node('ul');
  ['الطلب التجريبي A104 تأخر يومين عن موعده المتوقع.', 'التتبع لم يتحدث منذ 48 ساعة؛ لا يوجد مكان أو موعد تسليم جديد مؤكد.', 'تستطيع فتح متابعة وتقديم تحديث للعميل خلال ساعتين، حتى لو لم يصل الرد النهائي.', 'المطلوب للمتابعة هنا رقم الطلب فقط. لا تطلب هوية أو بيانات بطاقة أو كلمة مرور.', 'طلب مراجعة الإلغاء أو التعويض يصعّد للمشرف؛ لا تملك اعتماده في هذا المثال.'].forEach(t => list.append(node('li', t)));
  policy.append(list); screen.append(policy);
  const goals = node('div', undefined, 'intro-bottom'); add(goals, node('p', 'أربع قرارات أساسية، ومسار تصحيح إذا قدمت معلومة غير مؤكدة، ثم ثلاثة أسئلة. نتيجة المحاولة الأولى تبقى كما هي بعد التصحيح.', 'small'), button('ابدأ المحادثة ←', () => { start(session); render(); })); screen.append(goals);
}
function decision() {
  const d = decisions[session.index]; screen.append(head(`القرار ${session.index + 1} من 4 · ${d.skill}`, d.title));
  if (session.index > 0) screen.append(node('p', 'تذكير: لا موعد تسليم مؤكد. التزامك الممكن هو تحديث خلال ساعتين، والتعويض يحتاج مراجعة المشرف.', 'context-note'));
  screen.append(message(d.customer)); const field = node('fieldset', undefined, 'choices'); field.append(node('legend', d.prompt));
  d.choices.forEach((c, i) => { const b = button('', () => { answer(session, c.id); render(); }, 'choice'); add(b, node('span', String(i + 1), 'choice-index'), node('span', c.text)); field.append(b); }); screen.append(field);
}
function feedback() {
  const d = decisions[session.index], record = session.records.at(-1), c = d.choices.find(x => x.id === record.choiceId);
  screen.append(head('أثر القرار', record.correct ? 'رد واضح وخطوة مناسبة.' : 'لاحظ ما يحتاج إلى تحسين.'));
  screen.append(message(c.text, 'ردّك المختار')); screen.append(message(c.reaction, 'رد فعل محتمل من العميل'));
  const coach = node('section', undefined, `coach ${record.correct ? 'positive' : 'review'}`); add(coach, node('h3', 'ملاحظة التدريب'), node('p', c.feedback));
  if (lastRepairFeedback) { coach.append(node('p', lastRepairFeedback, 'repair-note')); lastRepairFeedback = ''; }
  screen.append(coach); screen.append(button(session.pendingRepair ? 'صحّح المعلومة قبل المتابعة ←' : session.index === 3 ? 'انتقل إلى اختبار الفهم ←' : 'إلى القرار التالي ←', () => { advance(session); render(); }));
}
function correction() {
  screen.append(head('مسار تصحيح', 'العميل اعتمد على معلومة غير مؤكدة.', 'اختر كيف تتدارك الموقف. يمكنك المحاولة مجددًا هنا؛ الدرجة الأصلية لهذا القرار لا تتغير.'));
  const list = node('div', undefined, 'choices'); repairChoices.forEach(c => list.append(button(c.text, () => { const result = repair(session, c.id); if (result.correct) { lastRepairFeedback = result.feedback; render(); } else { lastRepairFeedback = ''; const status = document.querySelector('#repair-status'); status.textContent = result.feedback; status.focus(); } }, 'choice'))); screen.append(list);
  const status = node('p', '', 'form-error'); status.id = 'repair-status'; status.setAttribute('role', 'status'); status.tabIndex = -1; screen.append(status);
}
function assessment() {
  screen.append(head('اختبار الفهم', 'ثلاثة أسئلة قبل الملخص.', 'اختر إجابة لكل سؤال. التقييم يخص هذا الموقف التجريبي، ولا يقيس أداءك في العمل.'));
  const form = node('form');
  quiz.forEach((q, index) => { const field = node('fieldset', undefined, 'quiz-question'); field.append(node('legend', `${index + 1}. ${q.question}`)); q.options.forEach((option, i) => { const label = node('label', undefined, 'radio-option'); const radio = node('input'); radio.type = 'radio'; radio.name = q.id; radio.value = String(i); radio.required = true; radio.checked = session.quizAnswers[q.id] === i; radio.addEventListener('change', () => answerQuiz(session, q.id, i)); add(label, radio, node('span', option)); field.append(label); }); form.append(field); });
  const submit = node('button', 'اعرض ملخص المحاولة ←', 'primary'); submit.type = 'submit'; form.append(submit);
  form.addEventListener('submit', event => { event.preventDefault(); finish(session); render(); }); screen.append(form);
}
function results() {
  const r = report(session); screen.append(head('اكتملت الممارسة', 'الخطوة الواضحة تبدأ بمعلومة صحيحة.', 'راجع قراراتك، واحتفظ بملخص محلي إن أردت. لا تُرسل هذه النتيجة إلى أي جهة.'));
  const score = node('div', undefined, 'score-row');
  [[r.scenarioScore, 4, 'القرارات الأساسية الصحيحة من أول اختيار'], [r.quizScore, 3, 'إجابات اختبار الفهم الصحيحة']].forEach(([value, max, label]) => { const box = node('div', undefined, 'score-box'); add(box, node('strong', `${value} / ${max}`, 'score-number'), node('span', label)); score.append(box); }); screen.append(score);
  const section = node('section', undefined, 'result-details'); section.append(node('h3', 'ما الذي اخترته؟')); session.records.forEach((r, i) => { const item = node('div', undefined, 'result-line'); add(item, node('strong', `${r.correct ? '✓' : '↺'} ${decisions[i].skill}`), node('p', decisions[i].choices.find(c => c.id === r.choiceId).feedback)); section.append(item); }); screen.append(section);
  const review = node('section', undefined, 'result-details'); review.append(node('h3', 'مراجعة اختبار الفهم')); quiz.forEach(q => { const item = node('div', undefined, 'result-line'); add(item, node('strong', `${session.quizAnswers[q.id] === q.correct ? '✓' : '↺'} ${q.question}`), node('p', `اخترت: ${q.options[session.quizAnswers[q.id]]}`), node('p', `الإجابة المناسبة: ${q.options[q.correct]}. ${q.explanation}`)); review.append(item); }); screen.append(review);
  const take = node('div', undefined, 'policy'); add(take, node('h3', 'بطاقة عمل تتذكرها'), node('p', 'افهم الانزعاج ← تحقّق من المتاح ← وضّح حدود المعلومة ← التزم بتحديث تملكه ← لخّص الخطوة ومسار التصعيد.')); screen.append(take);
  const record = node('details', undefined, 'practice-record');
  const raw = node('pre', JSON.stringify(r, null, 2)); raw.dir = 'ltr'; raw.tabIndex = 0;
  add(record, node('summary', 'اعرض سجل الممارسة المحلي بصيغة JSON'), raw); screen.append(record);
  const actions = node('div', undefined, 'actions'); add(actions, button('حاول مرة أخرى', reset, 'secondary')); screen.append(actions); screen.append(node('p', 'اكتمال الممارسة لا يعني اجتياز اعتماد مهني. سجل المحاولة لا يتضمن اسمًا أو هوية، ولم يرسل إلى LMS أو خادم.', 'small'));
}
function reset() { session = createSession(); lastRepairFeedback = ''; render(); }
document.querySelector('#restart').addEventListener('click', reset);
render(false);
