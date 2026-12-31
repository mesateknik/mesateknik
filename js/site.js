// Ana sayfadaki bina çizimi: seçim yokken bütün sistemler, seçilince yalnızca o sistem çalışır.
// Seçili düğmeye yeniden basmak bütün sistemleri geri açar.
document.querySelectorAll('[data-pick]').forEach(function (button) {
  button.addEventListener('click', function () {
    var secili = button.getAttribute('aria-pressed') === 'true';
    var key = secili ? '' : button.dataset.pick;
    document.querySelector('.kesit').dataset.sel = key;
    document.querySelectorAll('[data-pick]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b === button && !secili));
    });
    document.querySelectorAll('[data-for]').forEach(function (p) {
      p.hidden = p.dataset.for !== key;
    });
  });
});

// Talepleri e-postaya ileten Google Apps Script (mevlut.sahin hesabında, 'Mesa web sitesi talep formu')
var TALEP_ADRESI = 'https://script.google.com/macros/s/AKfycbwUN12xOhqQgBEXEO98FkbJm3bAIFxK94MtkA1HHUo-THVWFEiOcILJYtTr6Smm4aMH/exec';

// Servis talebi formu: talebi e-postaya iletir, aynı metni WhatsApp için de hazırlar
var form = document.getElementById('talep-formu');
if (form) {
  var durum = document.getElementById('durum');
  var button = form.querySelector('button[type=submit]');
  var get = function (name) { return form.elements[name].value.trim(); };
  var update = function () {
    var lines = ['Merhaba, ' + get('tur').toLocaleLowerCase('tr') + ' için yazıyorum.', 'Sistem: ' + get('sistem')];
    [['ad', 'Ad'], ['telefon', 'Telefon'], ['ilce', 'İlçe'], ['cihaz', 'Cihaz'], ['sorun', 'Açıklama']].forEach(function (f) {
      if (get(f[0])) lines.push(f[1] + ': ' + get(f[0]));
    });
    var text = lines.join('\n');
    document.getElementById('mesaj').textContent = text;
    document.getElementById('wa').href = 'https://wa.me/905055188083?text=' + encodeURIComponent(text);
  };
  form.addEventListener('input', update);
  form.addEventListener('change', update);
  form.addEventListener('submit', function (event) {
    event.preventDefault();
    if (button.disabled) return;
    button.disabled = true;
    button.textContent = 'Gönderiliyor…';
    durum.textContent = '';
    var stop = new AbortController();
    var timer = setTimeout(function () { stop.abort(); }, 30000);
    fetch(TALEP_ADRESI, {
      method: 'POST',
      signal: stop.signal,
      headers: { 'Content-Type': 'text/plain;charset=utf-8' }, // Apps Script ön istek (preflight) kabul etmez
      body: JSON.stringify({
        _honey: form.elements._honey.value,
        'Talep türü': get('tur'),
        'Sistem': get('sistem'),
        'Ad': get('ad'),
        'Telefon': get('telefon'),
        'İlçe': get('ilce') || '-',
        'Cihaz': get('cihaz') || '-',
        'Açıklama': get('sorun') || '-',
        'Sayfa': location.pathname
      })
    }).then(function (res) {
      return res.json().then(function (data) {
        // Yalnızca servis talebi kabul ettiğini söylerse başarılı say
        if (!res.ok || String(data.success) !== 'true') throw new Error(data.message);
      });
    }).then(function () {
      form.reset();
      update();
      durum.textContent = 'Talebiniz gönderildi. Telefonla size döneceğiz.';
    }).catch(function () {
      durum.textContent = 'Talep gönderilemedi. Yazdıklarınız duruyor: WhatsApp’tan gönderin veya 0505 518 80 83’ü arayın.';
    }).finally(function () {
      clearTimeout(timer);
      button.disabled = false;
      button.textContent = 'Talebi gönder';
    });
  });
  update();
}
