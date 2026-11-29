(() => {
  if (window.__cvtShoppingPopup) return;
  window.__cvtShoppingPopup = true;
  const key = 'cvt-shopping-dismissed-v1';
  const week = 7 * 24 * 60 * 60 * 1000;
  const preview = new URLSearchParams(location.search).get('popup') === 'preview';
  let dismissed = 0;
  try { dismissed = Number(localStorage.getItem(key)); } catch {}
  if (!preview && dismissed > 0 && Date.now() - dismissed < week) return;
  const dialog = document.createElement('dialog');
  dialog.className = 'cvt-shop-popup';
  dialog.setAttribute('aria-labelledby', 'cvt-shop-title');
  dialog.innerHTML = `
    <h2 id="cvt-shop-title" class="cvt-shop-sr">H�m nay, b?n th�ch v? g�?</h2>
    <img class="cvt-shop-art" src="/assets/cvt-shopping-popup.png" alt="Ch?n v? h?p gu, m? g�i gi�n vui. Nam huong v? khoai m�n CVT." width="1536" height="1024">
    <button class="cvt-shop-close cvt-shop-hotspot" type="button" aria-label="D�ng popup"><span>D�ng</span></button>
    <div class="cvt-shop-actions">
      <a class="cvt-shop-shopee cvt-shop-hotspot" href="https://shopee.vn/boyo.vn" target="_blank" rel="noopener noreferrer"><span>Mua tr�n Shopee</span></a>
      <a class="cvt-shop-tiktok cvt-shop-hotspot" href="https://www.tiktok.com/@ly.lyhu" target="_blank" rel="noopener noreferrer"><span>Mua tr�n TikTok</span></a>
      <button class="cvt-shop-continue cvt-shop-hotspot" type="button"><span>Ti?p t?c kh�m ph�</span></button>
    </div>`;
  document.body.append(dialog);
  let previousFocus;
  let previousOverflow;
  const dismiss = () => {
    try { localStorage.setItem(key, String(Date.now())); } catch {}
    dialog.close();
  };
  dialog.querySelector('.cvt-shop-close').addEventListener('click', dismiss);
  dialog.querySelector('.cvt-shop-continue').addEventListener('click', dismiss);
  dialog.addEventListener('cancel', (event) => { event.preventDefault(); dismiss(); });
  dialog.addEventListener('close', () => {
    document.body.style.overflow = previousOverflow;
    if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true });
  });
  // Marketplace anchors intentionally do not dismiss or persist dismissal.
  // Returning from another tab leaves the dialog and its state untouched.
  const show = () => {
    if (document.visibilityState === 'hidden' || document.querySelector('dialog[open]')) {
      setTimeout(show, 500);
      return;
    }
    previousFocus = document.activeElement;
    previousOverflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = 'hidden';
    dialog.querySelector('.cvt-shop-close').focus({ preventScroll: true });
  };
  setTimeout(show, preview ? 0 : 10000);
})();
