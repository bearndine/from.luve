(function () {
  var TEKS = 'WEBSITE HACKED';
  var TEKS_KECIL = 'your website has been hacked'; // kosongkan '' kalau tidak mau

  var layer = document.createElement('div');
  layer.id = 'prank-layer';
  layer.style.cssText =
    'position:fixed;top:0;left:0;right:0;bottom:0;z-index:2147483647;' +
    'background:#d00000;color:#fff;display:flex;flex-direction:column;' +
    'align-items:center;justify-content:center;text-align:center;padding:20px;' +
    'font-family:Arial,Helvetica,sans-serif;';

  layer.innerHTML =
    '<div style="font-size:clamp(32px,9vw,90px);font-weight:bold;letter-spacing:2px;">' + TEKS + '</div>' +
    (TEKS_KECIL ? '<div style="margin-top:16px;font-size:clamp(14px,3vw,24px);">' + TEKS_KECIL + '</div>' : '');

  document.body.appendChild(layer);
  document.body.style.overflow = 'hidden';
})();
