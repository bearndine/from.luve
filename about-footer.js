document.addEventListener('DOMContentLoaded', () => {
  const html = `
    PASTE_BLOK_DI_SINI
  `;
  const footer = document.querySelector('footer');
  if (footer) footer.insertAdjacentHTML('afterbegin', html);
  else document.body.insertAdjacentHTML('beforeend', html);
});
