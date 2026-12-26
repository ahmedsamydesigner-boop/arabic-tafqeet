# Arabic Tafqeet — تفقيط

Convert a number into correct Arabic words for invoices, contracts and cheques. Egyptian usage by default: جنيه مصري / قرش, wrapped as **فقط … لا غير**.

![Screenshot](docs/screenshot.png)

## Examples

| Amount | Output |
| --- | --- |
| `1` | فقط جنيه واحد لا غير |
| `2` | فقط جنيهان لا غير |
| `3` | فقط ثلاثة جنيهات لا غير |
| `11` | فقط أحد عشر جنيهاً لا غير |
| `1,250.50` | فقط ألف ومئتان وخمسون جنيهاً وخمسون قرشاً لا غير |
| `23,450` | فقط ثلاثة وعشرون ألفاً وأربعمئة وخمسون جنيهاً لا غير |
| `2,000` | فقط ألفا جنيه لا غير |
| `1,234,567` | فقط مليون ومئتان وأربعة وثلاثون ألفاً وخمسمئة وسبعة وستون جنيهاً لا غير |

## What it does

- Grammatically correct number words: units, teens, tens, hundreds, then thousands / millions / billions / trillions, with the right agreement for each group (٣–١٠ take the plural, ١١–٩٩ take the singular accusative, ١٠٠+ take the singular).
- Currency agreement: dual (جنيهان), plural (ثلاثة جنيهات), accusative (أحد عشر جنيهاً), and ألفا/مليونا for exact doubles.
- Fractions: 2 decimals by default (قرشان / قروش / قرشاً), switchable to 0 or 3, with the fraction name configurable.
- Currency presets: جنيه مصري، دولار أمريكي، ريال سعودي، درهم إماراتي، يورو، دينار كويتي — plus a fully custom currency and fraction name.
- Accepts Arabic-Indic digits (`١٢٣٤`), thousands separators, `٫` and negative amounts.
- Options: invoice wrapper («فقط … لا غير») on or off, classical currency agreement on or off.

## Run it

Open `index.html`. To use the converter in code:

```js
const Tafqeet = require('./tafqeet.js');
Tafqeet.words(1234.5);                       // فقط ألف ومئتان وأربعة وثلاثون جنيهاً وخمسون قرشاً لا غير
Tafqeet.words('1234.5', { wrapper: false }); // ألف ومئتان وأربعة وثلاثون جنيهاً وخمسون قرشاً
Tafqeet.words(99, { currency: 'دولار أمريكي', fraction: 'سنت', forms: Tafqeet.presets.usd.forms, fractionForms: Tafqeet.presets.usd.fraction });
```

## How it was tested

`node --test test/tafqeet.test.js` — 8 test groups covering units, teens, tens, hundreds, thousands/millions/billions, currency agreement, fractions, input cleaning, options and the size limit. The UI was driven in Chromium (6 checks): live conversion, currency switching, custom currency, wrapper toggle and the copy button.

## Publishing checklist

Nothing paid. It is a single static page; host it anywhere or keep it as a local file. Same engine can be dropped into an ERPNext/Frappe print format later — `tafqeet.js` has no DOM dependency.

## بالعربي

تحويل الأرقام إلى كلمات عربية صحيحة للفواتير والعقود: يراعي المثنى وجمع ٣–١٠ والمفرد المنصوب من ١١–٩٩، ويطبّق مطابقة العملة (جنيهان، ثلاثة جنيهات، أحد عشر جنيهاً)، ويقبل الأرقام العربية والفواصل والكسور. العملة والكسر قابلان للتغيير، والصيغة الافتراضية «فقط … لا غير». يعمل داخل المتصفح بدون أي مكتبات خارجية، ويمكن استخدام نفس الملف `tafqeet.js` في أي نظام آخر.
