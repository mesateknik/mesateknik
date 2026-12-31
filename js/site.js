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

// Servis talebi formu: WhatsApp ve e-posta mesajını hazırlar, kendisi göndermez
var form = document.getElementById('talep-formu');
if (form) {
  var update = function () {
    var get = function (name) { return form.elements[name].value.trim(); };
    var kind = get('tur');
    var lines = ['Merhaba, ' + kind.toLocaleLowerCase('tr') + ' için yazıyorum.', 'Sistem: ' + get('sistem')];
    if (get('ilce')) lines.push('İlçe: ' + get('ilce'));
    if (get('cihaz')) lines.push('Cihaz: ' + get('cihaz'));
    if (get('sorun')) lines.push('Açıklama: ' + get('sorun'));
    var text = lines.join('\n');
    document.getElementById('mesaj').textContent = text;
    document.getElementById('wa').href = 'https://wa.me/905055188083?text=' + encodeURIComponent(text);
    document.getElementById('posta').href = 'mailto:mevlut.sahin@mesateknikhizmetler.com?subject=' +
      encodeURIComponent(kind + ': ' + get('sistem')) + '&body=' + encodeURIComponent(text);
  };
  form.addEventListener('input', update);
  form.addEventListener('change', update);
  form.addEventListener('submit', function (event) { event.preventDefault(); });
  update();
}
