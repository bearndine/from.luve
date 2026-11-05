(function () {
  document.title = '404 Not Found';
  document.querySelectorAll('link[rel~="icon"]').forEach(function (l) { l.remove(); });

  /* sembunyikan semua isi website di belakangnya, jadi tidak bisa diklik atau di-Tab */
  Array.prototype.forEach.call(document.body.children, function (el) {
    el.style.display = 'none';
    el.setAttribute('inert', '');
  });

  var layer = document.createElement('div');
  layer.id = 'prank-layer';
  layer.style.cssText =
    'position:fixed;top:0;left:0;right:0;bottom:0;z-index:2147483647;' +
    'background:#fff;color:#000;overflow:hidden;padding:8px;box-sizing:border-box;' +
    'font-family:"Times New Roman",Times,serif;font-size:16px;line-height:normal;' +
    'user-select:none;-webkit-user-select:none;cursor:default;';

  layer.innerHTML =
    '<div style="text-align:center;">' +
      '<h1 style="font-family:inherit;font-size:32px;font-weight:bold;margin:21px 0;color:#000;text-transform:none;letter-spacing:normal;">404 Not Found</h1>' +
    '</div>' +
    '<hr style="border:0;border-top:1px solid #9a9a9a;border-bottom:1px solid #eee;height:0;margin:8px 0;">' +
    '<div style="text-align:center;">nginx</div>';

  document.body.appendChild(layer);
  document.body.style.overflow = 'hidden';
  document.body.style.background = '#fff';
  document.documentElement.style.background =
