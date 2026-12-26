/* Arabic Tafqeet — numbers to Arabic words for invoices and contracts.
   Egyptian usage: جنيه / قرش, "فقط ... لا غير".
   Works in the browser (window.Tafqeet) and in Node (module.exports) for tests. */

(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Tafqeet = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var ONES = ['', 'واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'ثمانية', 'تسعة'];
  var TEENS = ['عشرة', 'أحد عشر', 'اثنا عشر', 'ثلاثة عشر', 'أربعة عشر', 'خمسة عشر', 'ستة عشر', 'سبعة عشر', 'ثمانية عشر', 'تسعة عشر'];
  var TENS = ['', '', 'عشرون', 'ثلاثون', 'أربعون', 'خمسون', 'ستون', 'سبعون', 'ثمانون', 'تسعون'];
  var HUNDREDS = ['', 'مئة', 'مئتان', 'ثلاثمئة', 'أربعمئة', 'خمسمئة', 'ستمئة', 'سبعمئة', 'ثمانمئة', 'تسعمئة'];

  var SCALES = [
    { one: '', two: '', plural: '', accusative: '' },
    { one: 'ألف', two: 'ألفان', plural: 'آلاف', accusative: 'ألفاً', dual: 'ألفا' },
    { one: 'مليون', two: 'مليونان', plural: 'ملايين', accusative: 'مليوناً', dual: 'مليونا' },
    { one: 'مليار', two: 'ملياران', plural: 'مليارات', accusative: 'ملياراً', dual: 'مليارا' },
    { one: 'ترليون', two: 'ترليونان', plural: 'ترليونات', accusative: 'ترليوناً', dual: 'ترليونا' }
  ];

  var PRESETS = {
    egp: { name: 'جنيه مصري', forms: { singular: 'جنيه', dual: 'جنيهان', plural: 'جنيهات', accusative: 'جنيهاً' }, fraction: { name: 'قرش', singular: 'قرش', dual: 'قرشان', plural: 'قروش', accusative: 'قرشاً' } },
    usd: { name: 'دولار أمريكي', forms: { singular: 'دولار', dual: 'دولاران', plural: 'دولارات', accusative: 'دولاراً' }, fraction: { name: 'سنت', singular: 'سنت', dual: 'سنتان', plural: 'سنتات', accusative: 'سنتاً' } },
    sar: { name: 'ريال سعودي', forms: { singular: 'ريال', dual: 'ريالان', plural: 'ريالات', accusative: 'ريالاً' }, fraction: { name: 'هللة', singular: 'هللة', dual: 'هللتان', plural: 'هللات', accusative: 'هللة' } },
    aed: { name: 'درهم إماراتي', forms: { singular: 'درهم', dual: 'درهمان', plural: 'دراهم', accusative: 'درهماً' }, fraction: { name: 'فلس', singular: 'فلس', dual: 'فلسان', plural: 'فلوس', accusative: 'فلساً' } },
    eur: { name: 'يورو', forms: { singular: 'يورو', dual: 'يوروان', plural: 'يوروات', accusative: 'يورو' }, fraction: { name: 'سنت', singular: 'سنت', dual: 'سنتان', plural: 'سنتات', accusative: 'سنتاً' } },
    kwd: { name: 'دينار كويتي', forms: { singular: 'دينار', dual: 'ديناران', plural: 'دنانير', accusative: 'ديناراً' }, fraction: { name: 'فلس', singular: 'فلس', dual: 'فلسان', plural: 'فلوس', accusative: 'فلساً' } }
  };

  function below1000(value) {
    var parts = [];
    var hundreds = Math.floor(value / 100);
    var rest = value % 100;
    if (hundreds) parts.push(HUNDREDS[hundreds]);
    if (rest) {
      if (rest < 10) {
        parts.push(ONES[rest]);
      } else if (rest < 20) {
        parts.push(TEENS[rest - 10]);
      } else {
        var ones = rest % 10;
        var tens = Math.floor(rest / 10);
        parts.push(ones ? ONES[ones] + ' و' + TENS[tens] : TENS[tens]);
      }
    }
    return parts.join(' و');
  }

  function groupWords(value, scaleIndex) {
    if (value === 0) return '';
    var scale = SCALES[scaleIndex];
    if (scaleIndex === 0) return below1000(value);
    if (value === 1) return scale.one;
    if (value === 2) return scale.two;
    if (value <= 10) return ONES[value] + ' ' + scale.plural;
    var last = value % 100;
    if (value >= 100 && last === 2) return below1000(value) + ' ' + scale.one;
    if (last >= 11 && last <= 99) return below1000(value) + ' ' + scale.accusative;
    if (last >= 3 && last <= 10) return below1000(value) + ' ' + scale.plural;
    return below1000(value) + ' ' + scale.one;
  }

  /** Integer -> Arabic words. Supports 0 .. 999,999,999,999,999. */
  function integerWords(value) {
    var number = Math.floor(Math.abs(Number(value) || 0));
    if (number === 0) return 'صفر';
    if (number > 999999999999999) throw new Error('too-large');
    var groups = [];
    var index = 0;
    var remaining = number;
    while (remaining > 0 && index < SCALES.length) {
      var chunk = remaining % 1000;
      if (chunk) groups.unshift(groupWords(chunk, index));
      remaining = Math.floor(remaining / 1000);
      index += 1;
    }
    return groups.join(' و');
  }

  /** True when the amount is exactly 2 x 1000^k (2, 2000, 2,000,000 ...). */
  function exactDual(number) {
    if (number < 2000 || number % 2000 !== 0) return false;
    var rest = number;
    var steps = 0;
    while (rest > 1 && rest % 1000 === 0) {
      rest = rest / 1000;
      steps += 1;
    }
    return rest === 2 && steps >= 1;
  }

  /** Pick the currency form that agrees with the count. */
  function agree(number, forms) {
    if (!forms) return '';
    var last = number % 100;
    if (number > 0 && last === 0) return forms.singular;
    if (last === 1) return forms.singular;
    if (last === 2) return forms.dual;
    if (last >= 3 && last <= 10) return forms.plural;
    if (last >= 11 && last <= 99) return forms.accusative;
    return forms.singular;
  }

  function joinWords(parts) {
    return parts.filter(function (part) { return part && String(part).trim(); }).join(' و');
  }

  function normalizeInput(raw) {
    if (raw === null || raw === undefined) return '';
    var text = String(raw).trim();
    if (!text) return '';
    var arabicDigits = '٠١٢٣٤٥٦٧٨٩';
    var persianDigits = '۰۱۲۳۴۵۶۷۸۹';
    text = text.replace(/[٠-٩]/g, function (d) { return String(arabicDigits.indexOf(d)); });
    text = text.replace(/[۰-۹]/g, function (d) { return String(persianDigits.indexOf(d)); });
    text = text.replace(/٫/g, '.').replace(/٬/g, '').replace(/,/g, '');
    text = text.replace(/\u00a0/g, '').replace(/\s/g, '');
    return text;
  }

  /**
   * The main API.
   * options: { currency, fraction, fractionDigits, forms, fractionForms, wrapper, classical, decimalSeparator }
   */
  function words(rawAmount, options) {
    var settings = options || {};
    var currencyName = settings.currency || 'جنيه مصري';
    var fractionName = settings.fraction || 'قرش';
    var digits = typeof settings.fractionDigits === 'number' ? settings.fractionDigits : 2;
    var forms = settings.forms || null;
    var fractionForms = settings.fractionForms || null;
    if (!forms && currencyName === PRESETS.egp.name) forms = PRESETS.egp.forms;
    if (!fractionForms && fractionName === PRESETS.egp.fraction.name) fractionForms = PRESETS.egp.fraction;
    var wrapper = settings.wrapper !== false;
    var classical = settings.classical !== false;

    var text = normalizeInput(rawAmount);
    if (!text) return '';
    var negative = false;
    if (text.charAt(0) === '-') {
      negative = true;
      text = text.slice(1);
    }
    if (!/^\d*\.?\d*$/.test(text) || !/\d/.test(text)) return '';

    var parts = text.split('.');
    var whole = parts[0] || '0';
    var fractionRaw = parts[1] || '';
    var amount = parseInt(whole, 10) || 0;

    var fractionValue = 0;
    if (digits > 0) {
      var scaled = fractionRaw.slice(0, digits).padEnd(digits, '0');
      fractionValue = parseInt(scaled, 10) || 0;
    }

    var wholeWords = integerWords(amount);
    var wholePart;

    if (classical && forms) {
      if (amount === 0) {
        wholePart = fractionValue > 0 ? '' : 'صفر ' + currencyName;
      } else if (amount === 2) {
        wholePart = forms.dual;
      } else if (exactDual(amount)) {
        var scale = SCALES[0];
        var power = 0;
        var probe = amount;
        while (probe > 1 && probe % 1000 === 0) {
          probe = probe / 1000;
          power += 1;
        }
        scale = SCALES[power] || SCALES[SCALES.length - 1];
        wholePart = scale.dual + ' ' + forms.singular;
      } else if (amount === 1) {
        wholePart = forms.singular + ' واحد';
      } else {
        wholePart = wholeWords + ' ' + agree(amount, forms);
      }
    } else {
      wholePart = wholeWords + ' ' + currencyName;
    }

    var pieces = [wholePart];

    if (fractionValue > 0) {
      var fractionWords = integerWords(fractionValue);
      if (classical && fractionForms) {
        if (fractionValue === 1) pieces.push(fractionForms.singular + ' واحد');
        else if (fractionValue === 2) pieces.push(fractionForms.dual);
        else pieces.push(fractionWords + ' ' + agree(fractionValue, fractionForms));
      } else {
        pieces.push(fractionWords + ' ' + fractionName);
      }
    }

    var body = joinWords(pieces);
    if (negative) body = 'سالب ' + body;
    return wrapper ? 'فقط ' + body + ' لا غير' : body;
  }

  return {
    words: words,
    integerWords: integerWords,
    below1000: below1000,
    agree: agree,
    presets: PRESETS,
    normalizeInput: normalizeInput
  };
});
