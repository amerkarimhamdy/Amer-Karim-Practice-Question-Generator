import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import P from '../lib.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..');
const libSource = readFileSync(path.join(root, 'lib.js'), 'utf8');
const pageSource = readFileSync(path.join(root, 'index.html'), 'utf8');

test('the same seed always gives the same question', () => {
  const a = P.question(42);
  const b = P.question(42);
  assert.equal(a.prompt, b.prompt);
  assert.equal(a.answer, b.answer);
  assert.equal(a.key, b.key);
});

test('different seeds give different questions', () => {
  const prompts = [1, 2, 3, 4, 5].map((s) => P.question(s).prompt);
  assert.equal(new Set(prompts).size, 5);
});

test('the seed cycles through every template', () => {
  const keys = [0, 1, 2, 3, 4].map((s) => P.question(s).key);
  assert.equal(new Set(keys).size, P.templates.length);
});

test('the ohm template computes current from voltage and resistance', () => {
  const q = P.question(3, 'ohm');
  assert.equal(q.key, 'ohm');
  const parts = q.prompt.match(/(\d+) أوم.*?(\d+) فولت/);
  assert.ok(parts, q.prompt);
  const r = Number(parts[1]);
  const v = Number(parts[2]);
  assert.ok(Math.abs(q.answer - v / r) < 1e-12);
});

test('the power template multiplies voltage by current', () => {
  const q = P.question(5, 'power');
  const parts = q.prompt.match(/تيار ([\d.]+) أمبير.*?جهده (\d+) فولت/);
  assert.ok(parts, q.prompt);
  assert.ok(Math.abs(q.answer - Number(parts[1]) * Number(parts[2])) < 1e-9);
});

test('the moles template divides mass by molar mass', () => {
  const q = P.question(7, 'moles');
  const parts = q.prompt.match(/كتلة ([\d.]+) جرام.*?المولية ([\d.]+)/);
  assert.ok(parts, q.prompt);
  assert.ok(Math.abs(q.answer - Number(parts[1]) / Number(parts[2])) < 1e-9);
});

test('a rounded answer is accepted and a wrong one is not', () => {
  const q = P.question(11);
  const near = P.check(11, q.answer * 1.001);
  assert.ok(near.correct, 'within half a percent');
  const wrong = P.check(11, q.answer + 1);
  assert.ok(!wrong.correct);
});

test('every template produces a prompt, an answer and a worked solution', () => {
  P.templates.forEach((t) => {
    const q = P.question(1, t.key);
    assert.ok(q.prompt.length > 10, t.key);
    assert.ok(isFinite(q.answer), t.key);
    assert.ok(q.working.includes(String(q.answer.toFixed(3))), t.key);
  });
});

test('every refusal carries its Arabic message', () => {
  assert.throws(() => P.question('x'), /رقم السؤال لازم يكون رقم/);
  assert.throws(() => P.question(1, 'nope'), /نوع السؤال غير معروف/);
  assert.throws(() => P.check(1, 'abc'), /الإجابة لازم تكون رقم/);
});

test('the library works in a bare context with no module object', () => {
  const sandbox = {};
  vm.createContext(sandbox);
  vm.runInContext(libSource, sandbox);
  assert.ok(sandbox.Practice);
  assert.equal(sandbox.Practice.question(42).prompt, P.question(42).prompt);
});

test('the page loads the same library the tests run', () => {
  const tags = pageSource.match(/<script src="lib\.js[^"]*"><\/script>/g) || [];
  assert.equal(tags.length, 1);
  assert.ok(pageSource.includes('Practice.question'));
  assert.ok(pageSource.includes('Practice.check'));
  assert.ok(!/pick\(rand/.test(pageSource), 'the page must not carry its own question templates');
  assert.ok(!/Math\.imul/.test(pageSource), 'the page must not carry its own generator');
  assert.ok(/[\u0600-\u06FF]/.test(libSource), 'the messages the page shows are Arabic');
});
