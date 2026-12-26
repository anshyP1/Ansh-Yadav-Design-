(() => {
  const root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- Scroll reveal: sheets drop onto the page ----------
  const reveals = [...document.querySelectorAll('.reveal')];
  if ('IntersectionObserver' in window && reveals.length) {
    root.classList.add('js');
    let batch = 0;
    let batchTimer;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const el = e.target;
        el.style.setProperty('--rd', (batch++ % 4) * 90 + 'ms');
        clearTimeout(batchTimer);
        batchTimer = setTimeout(() => { batch = 0; }, 120);
        el.classList.add('is-in');
        setTimeout(() => el.style.removeProperty('--rd'), 1400);
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach((el) => io.observe(el));
  }

  // ---------- Home note stack: follows the mouse, tap for the next note ----------
  const stack = document.querySelector('[data-notes]');
  if (stack) {
    if (!calm && matchMedia('(hover: hover) and (pointer: fine)').matches) {
      let raf = 0;
      window.addEventListener('pointermove', (e) => {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
          stack.style.setProperty('--mx', ((e.clientX / innerWidth) * 2 - 1).toFixed(3));
          stack.style.setProperty('--my', ((e.clientY / innerHeight) * 2 - 1).toFixed(3));
        });
      }, { passive: true });
    }
    const notes = [...stack.querySelectorAll('.snote')];
    const count = document.querySelector('.note-hint__count');
    const ready = () => stack.classList.add('is-ready');
    const first = stack.querySelector('.snote[data-pos="0"]');
    first.addEventListener('animationend', ready, { once: true });
    // Page flip: a recorded flip (assets/audio/page-flip.wav), with a synthesized swish as fallback
    let flipAC = null;
    let flipBuf = null;
    let flipLoad = null;
    let flipEl = null;
    const flipURL = new URL('../audio/page-flip.wav', document.currentScript ? document.currentScript.src : location.href).href;
    const loadFlip = (ac) => {
      if (!flipLoad) {
        flipLoad = fetch(flipURL)
          .then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
          .then((b) => new Promise((res, rej) => ac.decodeAudioData(b, res, rej)))
          .then((buf) => { flipBuf = buf; })
          .catch(() => { flipBuf = false; });
      }
      return flipLoad;
    };
    const playFlip = () => {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        flipAC = flipAC || new AC();
        const ac = flipAC;
        if (ac.state === 'suspended') ac.resume();
        if (flipBuf !== false) {
          const go = () => {
            if (!flipBuf) return;
            const src = ac.createBufferSource();
            src.buffer = flipBuf;
            src.playbackRate.value = 0.94 + Math.random() * 0.12; // slight variation each flip
            const g = ac.createGain();
            g.gain.value = 0.8;
            src.connect(g).connect(ac.destination);
            src.start();
          };
          if (flipBuf) go(); else loadFlip(ac).then(() => (flipBuf ? go() : playFlip()));
          return;
        }
        // fetch can't read the file (e.g. page opened from the folder as file://): play it with an <audio> element
        if (flipEl !== false) {
          flipEl = flipEl || new Audio(flipURL);
          const a = flipEl.cloneNode();
          a.volume = 0.8;
          a.play().catch(() => { flipEl = false; });
          return;
        }
        const t = ac.currentTime;
        const len = Math.floor(ac.sampleRate * 0.28);
        const buf = ac.createBuffer(1, len, ac.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (0.5 + 0.5 * Math.random());
        const src = ac.createBufferSource();
        src.buffer = buf;
        src.playbackRate.value = 0.9 + Math.random() * 0.2;
        const bp = ac.createBiquadFilter();
        bp.type = 'bandpass';
        bp.Q.value = 0.7;
        bp.frequency.setValueAtTime(3200, t);
        bp.frequency.exponentialRampToValueAtTime(700, t + 0.24);
        const g = ac.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.28, t + 0.03);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.26);
        src.connect(bp).connect(g).connect(ac.destination);
        src.start(t);
        // the note landing on the stack
        const o = ac.createOscillator();
        const og = ac.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(160, t + 0.2);
        o.frequency.exponentialRampToValueAtTime(70, t + 0.3);
        og.gain.setValueAtTime(0.0001, t + 0.2);
        og.gain.exponentialRampToValueAtTime(0.12, t + 0.21);
        og.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);
        o.connect(og).connect(ac.destination);
        o.start(t + 0.2);
        o.stop(t + 0.34);
      } catch (e) { /* sound is optional */ }
    };
    // warm the sound up on the first press so the first flip is not late
    const warmFlip = () => {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        flipAC = flipAC || new AC();
        loadFlip(flipAC);
      } catch (e) { /* sound is optional */ }
    };
    stack.addEventListener('pointerdown', warmFlip, { once: true });
    stack.addEventListener('keydown', warmFlip, { once: true });
    let busy = false;
    const next = () => {
      if (busy) return;
      ready();
      busy = true;
      playFlip();
      const front = notes.find((n) => n.dataset.pos === '0');
      notes.forEach((n) => { n.dataset.pos = String((+n.dataset.pos + notes.length - 1) % notes.length); });
      if (!calm) {
        front.classList.add('is-tucking');
        setTimeout(() => { front.classList.remove('is-tucking'); busy = false; }, 820);
      } else {
        busy = false;
      }
      const now = notes.find((n) => n.dataset.pos === '0');
      if (count) count.textContent = `${notes.indexOf(now) + 1} / ${notes.length}`;
      // the last note ("go through my work") is up: let it be read, then glide down to the featured projects
      if (now === notes[notes.length - 1]) {
        const work = document.getElementById('work');
        if (work) setTimeout(() => work.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' }), calm ? 600 : 1400);
      }
    };
    stack.addEventListener('click', next);
    stack.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); next(); }
    });
  }

  // ---------- About: drag the studio polaroids around ----------
  const board = document.querySelector('[data-board]');
  if (board && matchMedia('(min-width: 721px)').matches) {
    let top = 10;
    board.querySelectorAll('.pol').forEach((pol) => {
      let sx = 0, sy = 0, ox = 0, oy = 0, dragging = false;
      pol.addEventListener('pointerdown', (e) => {
        if (e.button !== 0) return;
        dragging = true;
        pol.setPointerCapture(e.pointerId);
        pol.classList.add('is-dragging');
        pol.style.zIndex = ++top;
        sx = e.clientX; sy = e.clientY;
        ox = parseFloat(pol.style.getPropertyValue('--dx')) || 0;
        oy = parseFloat(pol.style.getPropertyValue('--dy')) || 0;
      });
      pol.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        pol.style.setProperty('--dx', ox + e.clientX - sx + 'px');
        pol.style.setProperty('--dy', oy + e.clientY - sy + 'px');
      });
      const drop = () => { dragging = false; pol.classList.remove('is-dragging'); };
      pol.addEventListener('pointerup', drop);
      pol.addEventListener('pointercancel', drop);
    });
  }

  // ---------- Headline: split into words for the intro ----------
  if (root.classList.contains('intro')) {
    document.querySelectorAll('[data-intro]').forEach((el) => {
      let i = 0;
      const walk = (node) => {
        [...node.childNodes].forEach((child) => {
          if (child.nodeType === Node.TEXT_NODE) {
            const frag = document.createDocumentFragment();
            child.textContent.split(/(\s+)/).forEach((part) => {
              if (!part) return;
              if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
              const w = document.createElement('span');
              w.className = 'w';
              w.style.setProperty('--i', i++);
              w.textContent = part;
              frag.appendChild(w);
            });
            child.replaceWith(frag);
          } else if (child.nodeType === Node.ELEMENT_NODE) {
            walk(child);
          }
        });
      };
      walk(el);
    });
  }
  const playIntro = () => {
    if (root.classList.contains('intro')) root.classList.add('intro-play');
  };

  // ---------- Sticky-note entry: peel the note to open ----------
  // Peel sound: a recorded tape rip (assets/audio/tape-peel.wav), preloaded; synthesized swish as fallback
  let peelEl = null;
  if (document.querySelector('.gate')) {
    try {
      peelEl = new Audio(new URL('../audio/tape-peel.wav', document.currentScript ? document.currentScript.src : location.href).href);
      peelEl.preload = 'auto';
      peelEl.volume = 0.85;
      peelEl.addEventListener('error', () => { peelEl = null; }, { once: true });
      peelEl.load();
    } catch (e) { peelEl = null; }
  }
  const playPeel = () => {
    if (peelEl) {
      peelEl.play().catch(() => { peelEl = null; playPeel(); });
      return;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const ac = new AC();
      // A short burst of filtered noise that sweeps up: paper peeling off a desk
      const len = Math.floor(ac.sampleRate * 0.45);
      const buf = ac.createBuffer(1, len, ac.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (0.6 + 0.4 * Math.random());
      const src = ac.createBufferSource();
      src.buffer = buf;
      const bp = ac.createBiquadFilter();
      bp.type = 'bandpass';
      bp.Q.value = 0.9;
      bp.frequency.setValueAtTime(900, ac.currentTime);
      bp.frequency.exponentialRampToValueAtTime(4200, ac.currentTime + 0.4);
      const g = ac.createGain();
      g.gain.setValueAtTime(0.0001, ac.currentTime);
      g.gain.exponentialRampToValueAtTime(0.35, ac.currentTime + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + 0.45);
      src.connect(bp).connect(g).connect(ac.destination);
      src.start();
      setTimeout(() => ac.close(), 800);
    } catch (e) { /* sound is optional */ }
  };

  const gate = document.querySelector('.gate');
  if (gate && root.classList.contains('gate-on')) {
    const outside = [...document.body.children].filter((el) => el !== gate && el.tagName !== 'SCRIPT');
    outside.forEach((el) => { el.inert = true; });
    const sticky = gate.querySelector('.gate__sticky');
    sticky.focus();

    let opened = false;
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      root.classList.remove('gate-on');
      gate.remove();
      outside.forEach((el) => { el.inert = false; });
      playIntro();
    };
    const open = (animated) => {
      if (opened) return;
      opened = true;
      try { sessionStorage.setItem('ay-seen', '1'); } catch (e) { /* ignore */ }
      if (!animated) { finish(); return; }
      gate.classList.add('is-leaving');
      gate.addEventListener('transitionend', finish, { once: true });
      setTimeout(finish, 1200);
    };

    sticky.addEventListener('click', () => {
      if (gate.classList.contains('is-peeling')) return;
      gate.classList.add('is-peeling');
      playPeel();
      setTimeout(() => open(true), 850);
    });
    gate.querySelector('.gate__skip').addEventListener('click', (e) => { e.preventDefault(); open(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') open(false); });
  } else {
    playIntro();
  }

  // Case study: highlight the current section in the side nav
  const links = [...document.querySelectorAll('.case__sidenav-item')];
  if (links.length) {
    const targets = links
      .map((a) => document.getElementById(a.getAttribute('href').slice(1)))
      .filter(Boolean);
    const setActive = () => {
      const y = window.scrollY + window.innerHeight * 0.3;
      let current = targets[0];
      targets.forEach((t) => { if (t.offsetTop <= y) current = t; });
      links.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === '#' + current.id));
    };
    setActive();
    window.addEventListener('scroll', setActive, { passive: true });
  }

  // ---------- About: "Based in" map (hover with a mouse, tap on touch) ----------
  const place = document.querySelector('[data-place]');
  if (place) {
    const open = (on) => place.classList.toggle('is-open', on);
    place.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') open(true); });
    place.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') open(false); });
    place.addEventListener('click', (e) => { if (e.pointerType === 'touch' || e.pointerType === 'pen') open(); });
  }

  // ---------- About: Tools note, one tool at a time ----------
  const tools = document.querySelector('[data-tools]');
  if (tools) {
    const items = [...tools.querySelectorAll('li')];
    let at = 0;
    const next = () => {
      items.forEach((li) => li.classList.remove('is-out'));
      items[at].classList.replace('is-on', 'is-out');
      at = (at + 1) % items.length;
      items[at].classList.add('is-on');
    };
    setInterval(next, 2000);
  }

  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
