/*
 * Practice questions with fresh numbers: a seeded generator, an answer check and a worked solution.
 * Every number on the page comes from this file, and the tests run this file.
 * Amer Karim - MIT
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.Practice = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function fail(message) {
    throw new Error(message);
  }

  // A small deterministic generator, so the same seed always gives the same question.
  function random(seed) {
    var s = (Number(seed) >>> 0) || 1;
    return function () {
      s = (s + 0x6D2B79F5) >>> 0;
      var t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function pick(rand, list) {
    return list[Math.floor(rand() * list.length) % list.length];
  }

  var TEMPLATES = [
    {
      key: 'ohm',
      label: 'قانون أوم',
      build: function (rand) {
        var r = pick(rand, [4, 5, 8, 10, 12, 20]);
        var v = pick(rand, [6, 12, 24, 36, 48]);
        return {
          prompt: 'مقاومة قيمتها ' + r + ' أوم موصولة بمصدر جهده ' + v + ' فولت. احسب شدة التيار بالأمبير.',
          answer: v / r,
          unit: 'A',
          working: 'من قانون أوم: التيار = الجهد ÷ المقاومة = ' + v + ' ÷ ' + r + ' = ' + (v / r).toFixed(3) + ' أمبير.'
        };
      }
    },
    {
      key: 'power',
      label: 'القدرة الكهربية',
      build: function (rand) {
        var i = pick(rand, [0.5, 1, 2, 2.5, 4]);
        var v = pick(rand, [6, 12, 24, 120, 240]);
        return {
          prompt: 'جهاز بيسحب تيار ' + i + ' أمبير من مصدر جهده ' + v + ' فولت. احسب القدرة بالوات.',
          answer: v * i,
          unit: 'W',
          working: 'القدرة = الجهد × التيار = ' + v + ' × ' + i + ' = ' + (v * i).toFixed(3) + ' وات.'
        };
      }
    },
    {
      key: 'density',
      label: 'الكثافة',
      build: function (rand) {
        var v = pick(rand, [10, 20, 25, 40, 50]);
        var rho = pick(rand, [0.8, 2.7, 7.9, 8.9, 11.3]);
        var mass = v * rho;
        return {
          prompt: 'جسم كتلته ' + mass.toFixed(1) + ' جرام وحجمه ' + v + ' سم³. احسب كثافته بالجرام لكل سنتيمتر مكعب.',
          answer: mass / v,
          unit: 'g/cm³',
          working: 'الكثافة = الكتلة ÷ الحجم = ' + mass.toFixed(1) + ' ÷ ' + v + ' = ' + (mass / v).toFixed(3) + ' جرام لكل سنتيمتر مكعب.'
        };
      }
    },
    {
      key: 'moles',
      label: 'عدد المولات',
      build: function (rand) {
        var mr = pick(rand, [18, 40, 44, 58.5, 98, 100]);
        var n = pick(rand, [0.25, 0.5, 1, 1.5, 2, 2.5]);
        var mass = mr * n;
        return {
          prompt: 'كتلة ' + mass + ' جرام من مادة كتلتها المولية ' + mr + ' جرام/مول. احسب عدد المولات.',
          answer: mass / mr,
          unit: 'mol',
          working: 'عدد المولات = الكتلة ÷ الكتلة المولية = ' + mass + ' ÷ ' + mr + ' = ' + (mass / mr).toFixed(3) + ' مول.'
        };
      }
    },
    {
      key: 'motion',
      label: 'معادلات الحركة',
      build: function (rand) {
        var u = pick(rand, [0, 5, 10, 15]);
        var a = pick(rand, [2, 3, 4, 5]);
        var t = pick(rand, [2, 3, 4, 5, 6]);
        var v = u + a * t;
        return {
          prompt: 'جسم بدأ بسرعة ' + u + ' م/ث بعجلة ' + a + ' م/ث²، وبعد فترة وصلت سرعته لـ ' + v + ' م/ث. احسب الزمن بالثواني.',
          answer: (v - u) / a,
          unit: 's',
          working: 'من v = u + a t: الزمن = (v − u) ÷ a = (' + v + ' − ' + u + ') ÷ ' + a + ' = ' + ((v - u) / a).toFixed(3) + ' ثانية.'
        };
      }
    }
  ];

  function byKey(key) {
    for (var i = 0; i < TEMPLATES.length; i += 1) {
      if (TEMPLATES[i].key === key) return TEMPLATES[i];
    }
    fail('نوع السؤال غير معروف: ' + key);
  }

  // The question for a seed. The same seed always gives the same question.
  function question(seed, templateKey) {
    var n = Number(seed);
    if (!isFinite(n)) fail('رقم السؤال لازم يكون رقم');
    var rand = random(n);
    // The seed itself cycles the template, so consecutive seeds never repeat the same type.
    var index = ((Math.floor(n) % TEMPLATES.length) + TEMPLATES.length) % TEMPLATES.length;
    var template = templateKey ? byKey(templateKey) : TEMPLATES[index];
    var built = template.build(rand);
    return {
      seed: n,
      key: template.key,
      label: template.label,
      prompt: built.prompt,
      answer: built.answer,
      unit: built.unit,
      working: built.working
    };
  }

  // Whether a typed answer is right, allowing for rounding.
  function check(seed, typed, templateKey) {
    var q = question(seed, templateKey);
    var value = Number(typed);
    if (!isFinite(value)) fail('الإجابة لازم تكون رقم');
    var gap = Math.abs(value - q.answer);
    var allowed = Math.max(1e-6, Math.abs(q.answer) * 0.005);
    return { correct: gap <= allowed, answer: q.answer, gap: gap, allowed: allowed, question: q };
  }

  return {
    templates: TEMPLATES,
    byKey: byKey,
    random: random,
    question: question,
    check: check
  };
});
