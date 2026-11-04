(function () {
  var GAMBAR = '/assets/hero-poster.jpg';

  var layer = document.createElement('div');
  layer.id = 'prank-layer';
  layer.style.cssText =
    'position:fixed;top:0;left:0;right:0;bottom:0;z-index:2147483647;' +
    'background:#000 url("' + GAMBAR + '") center / contain no-repeat;';
  document.body.appendChild(layer);
  document.body.style.overflow = 'hidden';
})();
