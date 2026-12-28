{
  // sayfa kayınca üst menü beyaza, logo kartvizitteki renklerine döner
  const head = document.querySelector('header'), paint = () => head.classList.toggle('beyaz', scrollY > 24);
  addEventListener('scroll', paint, { passive: true }); paint();
  const PHONE = '905528777725';
  const wa = (t) => `https://wa.me/${PHONE}?text=${encodeURIComponent(t)}`;
  for (const a of document.querySelectorAll('[data-ask]')) {
    a.href = wa(`Merhaba, DemirDöküm ${a.dataset.ask} ${a.dataset.kind || 'kombi'} için fiyat ve stok bilgisi alabilir miyim?`);
    a.target = '_blank'; a.rel = 'noopener';
    a.setAttribute('aria-label', `${a.dataset.ask} için WhatsApp’tan fiyat sorun`);
  }
  document.getElementById('form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    window.open(wa(`Merhaba, ben ${f.get('ad')}.\nKonu: ${f.get('konu')}\n${f.get('mesaj')}`), '_blank', 'noopener');
  });
  // değişen başlık: ekranda değilken ve üzerinde durulunca bekler, "hareketi azalt" açıksa hiç değişmez
  const turn = document.querySelector('.turn'), calm = matchMedia('(prefers-reduced-motion: reduce)');
  if (turn) {
    const lines = [...turn.children];
    let i = 0, seen = false;
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(turn);
    setInterval(() => {
      if (!seen || calm.matches || document.hidden || turn.matches(':hover')) return;
      lines.forEach((l) => l.classList.remove('off'));
      lines[i].className = 'off';
      i = (i + 1) % lines.length;
      lines[i].className = 'on';
    }, 4500);
  }
  // harita izni: Google haritası yalnızca kabul edilirse yüklenir, seçim bu tarayıcıda saklanır
  const frame = document.querySelector('.frame'), KEY = 'harita';
  const store = { get: () => { try { return localStorage.getItem(KEY); } catch { return null; } }, set: (v) => { try { v ? localStorage.setItem(KEY, v) : localStorage.removeItem(KEY); } catch { /* saklanamazsa yeniden sorulur */ } } };
  function map(v) {
    if (!frame) return;
    frame.querySelector('iframe')?.remove();
    if (v === 'evet') {
      const f = document.createElement('iframe');
      f.title = 'Dükkânın haritadaki yeri'; f.referrerPolicy = 'no-referrer'; f.allowFullscreen = true; f.src = frame.dataset.src;
      frame.append(f);
    }
    frame.querySelector('.ask').hidden = !!v;
    frame.querySelector('.no').hidden = v !== 'hayir';
    document.querySelector('.undo').hidden = v !== 'evet';
  }
  map(store.get());
  for (const b of document.querySelectorAll('[data-map]')) b.addEventListener('click', () => {
    const v = b.dataset.map === 'sil' ? null : b.dataset.map, note = document.getElementById('durum');
    store.set(v); map(v);
    if (note) note.textContent = 'Sıfırlandı. Konum sayfasında yeniden sorulacak.';
  });
}
