# Amer Karim · Practice Questions

A question generator with fresh numbers on every press, over five templates from the Thanawiya syllabus: Ohm's law, electrical power, density, moles, and the equations of motion. The answer is checked with a rounding allowance and the worked solution is shown. In Arabic.

**Live:** https://amerkarimhamdy.github.io/Amer-Karim-Practice-Question-Generator/

## What it does

1. **A question.** Every press of "سؤال جديد" moves to the next seed, which changes both the template and the numbers inside it. The same seed always gives the same question, so a question can be quoted back to someone.
2. **The check.** An answer within half a percent of the exact value counts as right, which allows for rounding to three significant figures. A wrong answer shows the right one and how far off it was.
3. **The solution.** The full working for the question, built from the same numbers that were asked.
4. **The score.** Right answers out of attempts, with the percentage.

## The library

`lib.js` is a UMD module: the page loads it with a `<script>` tag and the tests import the same file.

```js
Practice.question(42)            // the same question every time
Practice.question(1, 'ohm')      // forced template
Practice.check(1, 1.5)           // correct, answer, gap, allowed
Practice.templates               // the five templates
```

The seed also chooses the template, cycling through all five, so consecutive presses never repeat the same type. The numbers inside each question come from a seeded generator, not from `Math.random`, which is what makes a question reproducible.

Every refusal throws with an Arabic message the page shows as it is: a non-numeric seed, an unknown template, and a non-numeric answer.

## Tests

```bash
npm test
```

Eleven tests with the built-in `node:test` runner: the same seed giving the same question, different seeds giving different questions, the seed cycling through every template, the Ohm, power and moles templates recomputed from the numbers in their own prompts, a rounded answer accepted and a wrong one rejected, every template carrying a prompt, an answer and a worked solution, three refusals with their Arabic messages, the library in a bare `vm` context, and the page loading that same library without its own generator.

CI runs the suite on Node 18, 20 and 22 on every push.

MIT © Amer Karim
