import assert from 'node:assert/strict';
import test from 'node:test';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { buildSync } from 'esbuild';

const require = createRequire(import.meta.url);
const Module = require('node:module');

function loadComponent(relativePath) {
  const filename = resolve(dirname(fileURLToPath(import.meta.url)), relativePath);
  const output = buildSync({ entryPoints: [filename], bundle: true, write: false,
    platform: 'node', format: 'cjs', jsx: 'automatic', external: ['react', 'react/jsx-runtime'] });
  const compiled = new Module(filename);
  compiled.filename = filename;
  compiled.paths = Module._nodeModulePaths(dirname(filename));
  compiled._compile(output.outputFiles[0].text, filename);
  return compiled.exports.default;
}

test('Level and Boss result screens display the exact awarded Coin', () => {
  const ResultModal = loadComponent('./ui/ResultModal.jsx');
  const level = (coinsEarned, coinReason) => renderToStaticMarkup(React.createElement(ResultModal, {
    stars: 3, maxStars: 3, correctCount: 10, totalQuestions: 10, score: 100,
    passed: true, coinsEarned, coinReason, isWeekendBoost: false,
  }));
  assert.match(level(0, 'ALREADY_CLAIMED'), /\+0/);
  assert.match(level(10, 'FIRST_PERFECT'), /\+10/);
  const BossResult = loadComponent('./boss/BossResult.jsx');
  const boss = coinAwarded => renderToStaticMarkup(React.createElement(BossResult, {
    boss: { name: 'Guardian' }, result: { passed: true, stars: 3, score: 10,
      coinAwarded, coinReason: coinAwarded ? 'FIRST_PERFECT' : 'ALREADY_CLAIMED' },
  }));
  assert.match(boss(0), /\+0 Coin/);
  assert.match(boss(60), /\+60 Coin/);
});

test('completed fill review shows the accepted contraction and keeps the submitted wording', () => {
  const AnswerReviewQuestion = loadComponent('./quiz/AnswerReviewQuestion.jsx');
  const markup = renderToStaticMarkup(React.createElement(AnswerReviewQuestion, {
    question: { id: 'snapshot', position: 1, type: 'FILL_BLANK', prompt: 'Điền cụm phủ định của like.',
      payload: { sentence: 'Lena ___ spicy food.' }, answer: 'DOESN’T LIKE',
      review: { isCorrect: true, correctAnswer: 'does not like', acceptedAnswers: ['does not like', "doesn't like"],
        explanation: 'Sau does dùng động từ nguyên mẫu.' } },
  }));
  assert.match(markup, /DOESN’T LIKE/);
  assert.match(markup, /Các cách viết được chấp nhận/);
  assert.match(markup, /does not like \/ doesn&#x27;t like/);
  assert.match(markup, /Chính xác/);
});
