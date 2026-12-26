const test = require('node:test');
const assert = require('node:assert');
const Tafqeet = require('../tafqeet.js');

const int = (n) => Tafqeet.integerWords(n);

test('integers: units and teens', () => {
  assert.equal(int(0), 'صفر');
  assert.equal(int(1), 'واحد');
  assert.equal(int(2), 'اثنان');
  assert.equal(int(9), 'تسعة');
  assert.equal(int(10), 'عشرة');
  assert.equal(int(11), 'أحد عشر');
  assert.equal(int(12), 'اثنا عشر');
  assert.equal(int(19), 'تسعة عشر');
});

test('integers: tens and hundreds', () => {
  assert.equal(int(20), 'عشرون');
  assert.equal(int(21), 'واحد وعشرون');
  assert.equal(int(99), 'تسعة وتسعون');
  assert.equal(int(100), 'مئة');
  assert.equal(int(200), 'مئتان');
  assert.equal(int(101), 'مئة وواحد');
  assert.equal(int(345), 'ثلاثمئة وخمسة وأربعون');
  assert.equal(int(999), 'تسعمئة وتسعة وتسعون');
});

test('integers: thousands, millions, billions', () => {
  assert.equal(int(1000), 'ألف');
  assert.equal(int(2000), 'ألفان');
  assert.equal(int(3000), 'ثلاثة آلاف');
  assert.equal(int(11000), 'أحد عشر ألفاً');
  assert.equal(int(100000), 'مئة ألف');
  assert.equal(int(1234567), 'مليون ومئتان وأربعة وثلاثون ألفاً وخمسمئة وسبعة وستون');
  assert.equal(int(1000000000), 'مليار');
  assert.equal(int(2000000), 'مليونان');
});

test('currency words: Egyptian invoice style', () => {
  assert.equal(Tafqeet.words(0), 'فقط صفر جنيه مصري لا غير');
  assert.equal(Tafqeet.words(1), 'فقط جنيه واحد لا غير');
  assert.equal(Tafqeet.words(2), 'فقط جنيهان لا غير');
  assert.equal(Tafqeet.words(3), 'فقط ثلاثة جنيهات لا غير');
  assert.equal(Tafqeet.words(11), 'فقط أحد عشر جنيهاً لا غير');
  assert.equal(Tafqeet.words(100), 'فقط مئة جنيه لا غير');
  assert.equal(Tafqeet.words(2000), 'فقط ألفا جنيه لا غير');
  assert.equal(Tafqeet.words(2500), 'فقط ألفان وخمسمئة جنيه لا غير');
  assert.equal(Tafqeet.words(1500), 'فقط ألف وخمسمئة جنيه لا غير');
});

test('fractions: piasters', () => {
  assert.equal(Tafqeet.words('250.75'), 'فقط مئتان وخمسون جنيهاً وخمسة وسبعون قرشاً لا غير');
  assert.equal(Tafqeet.words('1.25'), 'فقط جنيه واحد وخمسة وعشرون قرشاً لا غير');
  assert.equal(Tafqeet.words('0.50'), 'فقط خمسون قرشاً لا غير');
  assert.equal(Tafqeet.words('10.02'), 'فقط عشرة جنيهات وقرشان لا غير');
  assert.equal(Tafqeet.words('10.00'), 'فقط عشرة جنيهات لا غير');
});

test('input cleaning: separators, Arabic-Indic digits, negatives', () => {
  assert.equal(Tafqeet.words('1,234.50'), Tafqeet.words('1234.50'));
  assert.equal(Tafqeet.words('١٢٣٤'), Tafqeet.words(1234));
  assert.equal(Tafqeet.words('-5'), 'فقط سالب خمسة جنيهات لا غير');
  assert.equal(Tafqeet.words(''), '');
  assert.equal(Tafqeet.words('abc'), '');
});

test('options: custom currency, plain mode, no wrapper', () => {
  assert.equal(
    Tafqeet.words(1234.5, { currency: 'دولار أمريكي', fraction: 'سنت', forms: Tafqeet.presets.usd.forms, fractionForms: Tafqeet.presets.usd.fraction }),
    'فقط ألف ومئتان وأربعة وثلاثون دولاراً وخمسون سنتاً لا غير'
  );
  assert.equal(Tafqeet.words(5, { wrapper: false }), 'خمسة جنيهات');
  assert.equal(
    Tafqeet.words(5, { classical: false, currency: 'كرتونة', wrapper: false }),
    'خمسة كرتونة'
  );
  assert.equal(Tafqeet.words('1234.567', { fractionDigits: 3, fraction: 'ملّيم' }), 'فقط ألف ومئتان وأربعة وثلاثون جنيهاً وخمسمئة وسبعة وستون ملّيم لا غير');
});

test('large amounts and limits', () => {
  assert.match(int(999999999999999), /ترليون/);
  assert.throws(() => int(1000000000000000), /too-large/);
});
