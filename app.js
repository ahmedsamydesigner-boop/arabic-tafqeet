/* Tafqeet UI: live conversion, currency presets, copy. */

const el = {
  amount: document.getElementById('amount'),
  currency: document.getElementById('currency'),
  customWrap: document.getElementById('customWrap'),
  customCurrency: document.getElementById('customCurrency'),
  customFraction: document.getElementById('customFraction'),
  fractionDigits: document.getElementById('fractionDigits'),
  classical: document.getElementById('classical'),
  wrapper: document.getElementById('wrapper'),
  result: document.getElementById('result'),
  error: document.getElementById('error'),
  copy: document.getElementById('copyBtn')
};

let lastText = '';

function formatTyping(value) {
  // Keep the caret predictable: only re-group the integer part when the field is simple.
  const cleaned = value.replace(/[^\d.,-]/g, '');
  return cleaned;
}

function currentOptions() {
  const key = el.currency.value;
  const preset = Tafqeet.presets[key];
  const digits = Number(el.fractionDigits.value);
  if (preset) {
    return {
      currency: preset.name,
      fraction: preset.fraction.name,
      fractionDigits: digits,
      forms: preset.forms,
      fractionForms: preset.fraction,
      classical: el.classical.checked,
      wrapper: el.wrapper.checked
    };
  }
  return {
    currency: el.customCurrency.value.trim() || 'وحدة',
    fraction: el.customFraction.value.trim() || 'جزء',
    fractionDigits: digits,
    classical: false,
    wrapper: el.wrapper.checked
  };
}

function render() {
  const raw = el.amount.value.trim();
  el.error.hidden = true;

  if (!raw) {
    lastText = '';
    el.result.textContent = 'اكتب المبلغ بالأرقام ليظهر كتابةً…';
    el.result.classList.add('empty');
    return;
  }

  let text = '';
  try {
    text = Tafqeet.words(raw, currentOptions());
  } catch (error) {
    text = '';
  }

  if (!text) {
    lastText = '';
    el.result.textContent = '—';
    el.result.classList.add('empty');
    el.error.hidden = false;
    el.error.textContent = 'أدخل رقمًا صحيحًا (مثال: 1250.50).';
    return;
  }

  lastText = text;
  el.result.textContent = text;
  el.result.classList.remove('empty');
}

function copy() {
  if (!lastText) return;
  const done = () => {
    el.copy.textContent = 'تم النسخ';
    el.copy.classList.add('done');
    setTimeout(() => {
      el.copy.textContent = 'نسخ';
      el.copy.classList.remove('done');
    }, 1300);
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(lastText).then(done).catch(() => fallback(done));
  } else {
    fallback(done);
  }
}

function fallback(done) {
  const helper = document.createElement('textarea');
  helper.value = lastText;
  helper.style.position = 'fixed';
  helper.style.opacity = '0';
  document.body.appendChild(helper);
  helper.select();
  try { document.execCommand('copy'); done(); } catch (_) { /* nothing else to try */ }
  helper.remove();
}

function syncCurrency() {
  const isCustom = el.currency.value === 'custom';
  el.customWrap.hidden = !isCustom;
  render();
}

el.amount.addEventListener('input', () => {
  const formatted = formatTyping(el.amount.value);
  if (formatted !== el.amount.value) el.amount.value = formatted;
  render();
});
el.currency.addEventListener('change', syncCurrency);
el.customCurrency.addEventListener('input', render);
el.customFraction.addEventListener('input', render);
el.fractionDigits.addEventListener('change', render);
el.classical.addEventListener('change', render);
el.wrapper.addEventListener('change', render);
el.copy.addEventListener('click', copy);

document.querySelectorAll('.chip').forEach((chip) => {
  chip.addEventListener('click', () => {
    el.amount.value = chip.getAttribute('data-amount');
    render();
    el.amount.focus();
  });
});

syncCurrency();
