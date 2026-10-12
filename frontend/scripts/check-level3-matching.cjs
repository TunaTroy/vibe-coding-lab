// Local headless Chrome component check. Uses offline fixtures and makes no API/database calls.
// Run after `npm run build`: node scripts/check-level3-matching.cjs
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const { pathToFileURL } = require('url');
const { buildSync } = require('esbuild');
const frontend = path.resolve(__dirname, '..');
const workspace = path.resolve(frontend, '..');
const output = path.join(workspace, '.local-backups', 'level3-browser');
fs.mkdirSync(output, { recursive: true });
const bank = JSON.parse(fs.readFileSync(path.join(workspace, 'docs/curriculum/present-simple-level3-draft.json'), 'utf8'));
const script = `
import React from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import MatchingQuestion from './src/components/quiz/type/MatchingQuestion.jsx';
import AnswerReviewQuestion from './src/components/quiz/AnswerReviewQuestion.jsx';
import { describeAnswer } from './src/components/quiz/answerReview.js';
const bank = ${JSON.stringify(bank)};
const container = document.getElementById('root');
const root = createRoot(container);
const render = element => flushSync(() => root.render(element));
const ensure = (condition, message) => { if (!condition) throw new Error(message); };
const buttons = () => [...container.querySelectorAll('button')];
const click = index => flushSync(() => buttons()[index].click());
const fits = () => ensure(container.scrollWidth <= container.clientWidth + 1, 'Horizontal overflow');
function snapshot(q) {
  const leftOrder = [2, 0, 3, 1], rightOrder = [1, 3, 0, 2];
  return { id:q.code, position:1, type:q.type, prompt:q.prompt,
    payload:{left:leftOrder.map(i=>q.payload.left[i]),right:rightOrder.map(i=>q.payload.right[i])},
    review:{correctAnswer:leftOrder.map(i=>rightOrder.indexOf(q.correctAnswer[i])),isCorrect:true,explanation:q.payload.explanation} };
}
try {
  // Check both a narrow card and a wide card using the actual production CSS.
  for (const width of [360, 1000]) {
    container.style.width = width + 'px';
    const completed = snapshot(bank.questions[39]);
    const {review, ...active} = completed;
    let saved;
    render(null);
    render(<MatchingQuestion question={active} onSelect={value => {saved=value;}} />);
    ensure(container.textContent.includes('Câu cần ghép'), 'Sentence label missing');
    ensure(!container.textContent.includes(review.explanation), 'Explanation exposed before completion');
    fits();
    click(4 + (review.correctAnswer[0] + 1) % 4);
    ensure(!saved, 'Incomplete answer committed');
    click(0);
    click(4 + review.correctAnswer[0]);
    click(4 + review.correctAnswer[1]);
    click(4 + review.correctAnswer[2]);
    ensure(!saved, 'Three pairs committed as complete');
    click(4 + review.correctAnswer[3]);
    ensure(JSON.stringify(saved) === JSON.stringify(review.correctAnswer), 'Wrong saved indices after changing a pair');
    fits();
    render(null);
    render(<MatchingQuestion question={active} selected={saved} locked onSelect={()=>{throw new Error('Locked answer changed');}} />);
    ensure(buttons().every(button=>button.disabled), 'Saved question not locked');
    active.payload.left.forEach((_,i)=>ensure(buttons()[i].textContent.includes(active.payload.right[saved[i]]), 'Resume lost a saved pairing'));
    fits();
    for (const q of bank.questions) {
      const reviewQuestion = snapshot(q);
      reviewQuestion.answer = [...reviewQuestion.review.correctAnswer];
      [reviewQuestion.answer[0],reviewQuestion.answer[1]] = [reviewQuestion.answer[1],reviewQuestion.answer[0]];
      reviewQuestion.review.isCorrect = false;
      render(<AnswerReviewQuestion question={reviewQuestion} />);
      ensure(container.textContent.includes(describeAnswer(reviewQuestion, reviewQuestion.review.correctAnswer)), q.code + ': correct pairings absent');
      ensure(container.textContent.includes(describeAnswer(reviewQuestion, reviewQuestion.answer)), q.code + ': submitted pairings absent');
      ensure(container.textContent.includes(q.payload.explanation), q.code + ': Vietnamese explanation absent');
      ensure(container.querySelector('.whitespace-pre-line'), 'Explanation line breaks not preserved');
      fits();
    }
  }
  // Shared component must still allow historical many-to-one Boss/teaching answers.
  let legacySaved, changes = 0;
  render(null);
  render(<MatchingQuestion question={{prompt:'Legacy fixture',payload:{left:['I','She','They','He'],right:['go','goes']}}}
    draftMode onSelect={value=>{legacySaved=value;changes++;}} />);
  click(4); ensure(legacySaved[1] === null, 'Boss draft stopped reporting partial state');
  click(5); click(4); click(5);
  ensure(JSON.stringify(legacySaved) === '[0,1,0,1]' && changes === 4, 'Legacy repeated selections changed');
  document.body.dataset.smoke = 'PASS';
  document.body.dataset.checks = '40 reviews at 2 widths; interaction; correction; incomplete; resume; legacy Boss';
} catch (error) {
  document.body.dataset.smoke = 'FAIL';
  document.body.append(String(error));
}
`;
const bundle = buildSync({ stdin: { contents: script, resolveDir: frontend, loader: 'jsx' },
  bundle: true, write: false, jsx: 'automatic' });
const assets = path.join(frontend, 'dist', 'assets');
const css = fs.readdirSync(assets).filter(name => name.endsWith('.css'))
  .map(name => fs.readFileSync(path.join(assets, name), 'utf8')).join('\n');
const html = path.join(output, 'check.html');
fs.writeFileSync(html, '<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
  '<style>' + css + '</style><body><main id="root" style="padding:16px"></main><script>' +
  bundle.outputFiles[0].text.replace(/<\/script/gi, '<\\/script') + '</script></body></html>');
const chrome = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const result = spawnSync(chrome, ['--headless', '--disable-gpu', '--disable-background-networking', '--no-first-run',
  '--user-data-dir=' + path.join(output, 'profile'), '--window-size=1200,900', '--virtual-time-budget=2000',
  '--dump-dom', pathToFileURL(html).href], { encoding: 'utf8', timeout: 30000, maxBuffer: 15 * 1024 * 1024, windowsHide: true });
if (result.error || result.status !== 0 || !result.stdout.includes('data-smoke="PASS"')) {
  fs.writeFileSync(path.join(output, 'failure.txt'), String(result.error || result.stderr) + '\n' + result.stdout);
  throw new Error('Matching browser check failed; see .local-backups/level3-browser/failure.txt');
}
console.log('PASS Chrome: 40 shuffled reviews at 360px and 1000px, all pairings/explanations, no overflow, tap matching, correction, incomplete answers, saved resume and legacy Boss duplicates. No API/database calls.');
