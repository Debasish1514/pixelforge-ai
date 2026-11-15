(() => {
  const popup = document.getElementById('planPopup');
  const dialog = popup?.querySelector('.plan-dialog');
  const close = document.getElementById('closePlanPopup');
  const dismiss = document.getElementById('dismissPlanPopup');
  const view = document.getElementById('viewPlansButton');
  if (!popup || !dialog || !close || !dismiss || !view) return;
  const key = 'pixelforge-plan-intro-v1';
  let previousFocus = null;
  let shownThisSession = false;
  function seen() { try { return localStorage.getItem(key) === 'seen'; } catch { return shownThisSession; } }
  function markSeen() { shownThisSession = true; try { localStorage.setItem(key, 'seen'); } catch {} }
  function open() {
    previousFocus = document.activeElement;
    popup.hidden = false;
    document.body.style.overflow = 'hidden';
    close.focus();
  }
  function hide() {
    popup.hidden = true;
    document.body.style.overflow = '';
    markSeen();
    if (previousFocus?.focus) previousFocus.focus();
  }
  close.addEventListener('click',hide);
  dismiss.addEventListener('click',hide);
  view.addEventListener('click',open);
  popup.addEventListener('click',event => { if(event.target === popup) hide(); });
  document.addEventListener('keydown',event => {
    if (popup.hidden) return;
    if(event.key === 'Escape') { event.preventDefault(); hide(); }
    if(event.key === 'Tab') {
      const focusable = [...dialog.querySelectorAll('button:not([disabled]),a[href],input:not([disabled])')];
      if (!focusable.length) return;
      const first = focusable[0], last = focusable[focusable.length - 1];
      if(event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if(!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  });
  // Present plan choices without pretending a checkout or accepting payment.
  document.querySelectorAll('.choose-plan').forEach(button => {
    button.addEventListener('click', () => {
      const plan = button.dataset.plan === 'pro' ? '₹15 / 24-hour Pro' : '₹10 / 5-hour Basic';
      const notice = popup.hidden ? document.getElementById('purchaseStatus') : document.getElementById('popupPurchaseStatus');
      if (!notice) return;
      notice.textContent = `${plan} selected. Purchases are not available yet. No payment has been taken. Please use the free editor for now.`;
      notice.hidden = false;
      notice.scrollIntoView({block:'nearest', behavior:'smooth'});
    });
  });
  // Show once on a visitor's first browser visit; no repeated nagging on sign-in.
  if (!seen()) window.addEventListener('load', () => { if(!seen()) open(); }, {once:true});
})();
