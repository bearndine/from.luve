window.addEventListener('load', () => {
  if (document.getElementById('footer-about')) return;
  const html = `
  <div id="footer-about" class="wrap">
    <h2>A Little World Full of Color</h2>
    <p>from.luve started from one simple idea: a small accessory can make your day feel a little happier. We sell cute keychains, bracelets, and stickers that are easy to mix and match.</p>
    <p>Every piece is chosen to look sweet, feel comfortable, and fit right in your pocket.</p>
    <p style="margin-top:22px"><a class="btn" href="/catalog.html">See products</a></p>
  </div>
  `;
  const footer = document.querySelector('footer');
  if (footer) footer.insertAdjacentHTML('afterbegin', html);
  else document.body.insertAdjacentHTML('beforeend', html);
});
