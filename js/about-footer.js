(function () {
  const html = `
<div id="footer-about" class="wrap" style="padding:0 0 24px;margin-top:-30px;color:#fff;border-bottom:1px solid rgba(255,255,255,.35);margin-bottom:24px;">
  <h2 style="color:#fff;font-size:34px;margin:0 0 20px;">A Little World Full of Color</h2>
  <p style="font-size:18px;line-height:1.6;margin:0 0 12px;">from.luve started from one simple idea: a small accessory can make your day feel a little happier. We sell cute keychains, bracelets, and stickers that are easy to mix and match.</p>
  <p style="font-size:18px;line-height:1.6;margin:0;">Every piece is chosen to look sweet, feel comfortable, and fit right in your pocket.</p>
</div>
`;

  function insert() {
    if (document.getElementById('footer-about')) return true;
    const host =
      document.querySelector('#site-footer footer') ||
      document.querySelector('footer') ||
      document.querySelector('#site-footer');
    if (!host || !host.children.length) return false;
    host.insertAdjacentHTML('afterbegin', html);
    return true;
  }

  let tries = 0;
  const timer = setInterval(() => {
    if (insert() || ++tries > 30) clearInterval(timer);
  }, 100);
})();
