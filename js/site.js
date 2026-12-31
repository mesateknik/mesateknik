// Ana sayfadaki bina çizimi: seçilen sistemi öne çıkarır
document.querySelectorAll('[data-pick]').forEach(function (button) {
  button.addEventListener('click', function () {
    var key = button.dataset.pick;
    document.querySelector('.kesit').dataset.sel = key;
    document.querySelectorAll('[data-pick]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b === button));
    });
    document.querySelectorAll('[data-for]').forEach(function (p) {
      p.hidden = p.dataset.for !== key;
    });
  });
});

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
    var timer = setTimeout(function () { stop.abort(); }, 20000);
    fetch(form.action.replace('formsubmit.co/', 'formsubmit.co/ajax/'), {
      method: 'POST',
      signal: stop.signal,
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({
        _subject: 'Web sitesi: ' + get('tur') + ', ' + get('sistem'),
        _template: 'table',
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
