# Arabic customer-service training simulation

An original Arabic workplace-training sample by **medenh**. A learner handles an angry customer's delayed-order complaint, makes four decisions, corrects unsupported promises when needed, and answers three knowledge-check questions.

**[Try the Arabic activity](https://medenh.github.io/arabic-training-simulation/) · [English buyer brief](https://medenh.github.io/arabic-training-simulation/buyer.html) · [Test source](tests/session.test.mjs) · [Executed test output](evidence/node-tests.txt)**

## Training sample

- A fictional store and explicit operational policy; all decision feedback is grounded in that policy.
- Four skills: listening, facts vs assumptions, a commitment the employee can fulfil, and clear escalation.
- A recovery branch after an unsupported delivery claim or compensation approval.
- First-choice scores remain unchanged when the learner corrects a mistake.
- Three separate knowledge checks and an optional local JSON practice record.
- No names, account connection, backend, analytics, LMS transmission or API key.

The scenario uses accessible conversational Arabic. It is not a real retailer's policy, a client case, a certification or evidence of measured workplace improvement. AI assistance was used to prepare the scenario, text and code; digital review does not replace a subject-matter reviewer or learner pilot.

## Run it

Node 20+ for the tests, Python 3 for a local preview. No package installation is needed.

```sh
node --test tests/session.test.mjs
python3 -m http.server 4195 --bind 127.0.0.1 --directory site
```

Open `http://127.0.0.1:4195/`. The editable source is in `site/`; `docs/` is the identical copy served by GitHub Pages. A reload or restart clears the in-memory attempt. The expandable local JSON record contains fixed decision IDs, scores and elapsed seconds, not a learner name or employee identifier.

## A scoped pilot for training teams

One short, custom scenario based on the buyer's approved content: a decision map, interactive Arabic activity, feedback, source and verification/handoff notes. Audience, dialect, content rights, data handling, acceptance check and delivery date are agreed before work. A quote follows review of the material; no paid project is implied by this public sample.

Use [the pilot scope brief](buyer/PILOT-SCOPE.txt) to define a potential project, or [request a non-confidential scope check](https://github.com/medenh/arabic-training-simulation/issues/new?template=pilot-scope.yml). GitHub issues are public. Do not share employee records, private procedures or credentials. Agree a private transfer channel and AI-processing restrictions before sharing source.

SCORM/xAPI, LMS tracking, certification, hosting and ongoing support are outside this standalone sample. They require a separately agreed implementation and actual verification in the target environment.

## Reuse

This original demonstration is MIT licensed; retain the notice. The license does not cover a future customer's content, trademarks or private materials. See [LICENSE](LICENSE).
