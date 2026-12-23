(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = document.documentElement.classList.contains('calm');
  const fine = matchMedia('(pointer: fine)').matches;

  $('#yr').textContent = new Date().getFullYear();

  // load choreography
  const start = () => {
    const go = () => document.body.classList.add('loaded');
    if (document.documentElement.classList.contains('intro-run')) addEventListener('introdone', go, { once: true });
    else go();
  };
  document.readyState === 'complete' ? start() : addEventListener('load', start);
  setTimeout(start, 1800);

  // nav state and scroll progress
  const nav = $('#nav'), bar = $('.progress');
  const tl = $('#timeline'), fill = $('#fill'), ck = $('#clock'), mh = $('#mh'), hh = $('#hh');
  let queued = false;
  const onScroll = () => {
    queued = false;
    const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
    nav.classList.toggle('stuck', y > 30);
    bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    const r = tl.getBoundingClientRect();
    if (r.bottom < -200 || r.top > innerHeight + 200) return;
    const p = Math.min(1, Math.max(0, (innerHeight * 0.6 - r.top) / r.height));
    fill.style.clipPath = `inset(0 0 ${((1 - p) * 100).toFixed(2)}% 0)`;
    ck.style.transform = `translateY(${(p * Math.max(0, r.height - 17)).toFixed(1)}px)`;
    ck.classList.toggle('on', p > 0.004 && p < 0.985);
    mh.style.transform = `rotate(${-p * 4320}deg)`;
    hh.style.transform = `rotate(${-p * 360}deg)`;
  };
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  // mobile menu
  const burger = $('#burger'), links = $('#links');
  const setMenu = open => {
    links.classList.toggle('open', open);
    document.body.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  addEventListener('keydown', e => { if (e.key === 'Escape' && links.classList.contains('open')) { setMenu(false); burger.focus(); } });
  matchMedia('(min-width: 901px)').addEventListener('change', e => { if (e.matches) setMenu(false); });
  burger.addEventListener('click', () => setMenu(!links.classList.contains('open')));
  $$('#links a').forEach(a => a.addEventListener('click', () => setMenu(false)));

  // reveal on scroll
  const io = new IntersectionObserver(es => es.forEach(e => {
    // tall cards count as seen once a strip of them shows, or phones would face an empty screen
    if (!e.isIntersecting || (e.intersectionRatio < 0.15 && e.intersectionRect.height < 90)) return;
    e.target.classList.add('in');
    if (e.target.matches('.stat')) countUp($('b', e.target));
    io.unobserve(e.target);
  }), { threshold: [0, 0.03, 0.08, 0.15], rootMargin: '0px 0px -6% 0px' });
  $$('.reveal').forEach(el => { if (!el.closest('.hero')) io.observe(el); });

  // shipment flow: replays each time it scrolls into view, a plane rides the fill
  const fw = $('#flowWrap');
  if (fw) {
    const lis = $$('.flow li', fw);
    let raf = 0, run = 0;
    const set = p => {
      fw.style.setProperty('--p', p);
      const W = $('.flow', fw).offsetWidth;
      lis.forEach(li => li.classList.toggle('lit', p * W >= li.offsetLeft - 1));
    };
    const play = () => {
      cancelAnimationFrame(raf);
      const id = ++run;
      fw.style.setProperty('--po', 1);
      fw.classList.remove('done');
      if (reduce) { set(1); fw.classList.add('done'); return; }
      const t0 = performance.now(), dur = 4400;
      const tick = t => {
        if (id !== run) return;
        const k = Math.min(1, (t - t0) / dur);
        set(1 - Math.pow(1 - k, 1.6));
        if (k < 1) raf = requestAnimationFrame(tick);
        else { fw.style.setProperty('--po', 0); fw.classList.add('done'); }
      };
      set(0);
      raf = requestAnimationFrame(tick);
    };
    const reset = () => { run++; fw.classList.remove('done'); cancelAnimationFrame(raf); fw.style.setProperty('--po', 0); set(0); };
    new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? play() : reset()), { threshold: 0.6 }).observe(fw);
  }

  // counters
  function countUp(el) {
    const to = +el.dataset.count;
    el.parentElement.classList.add('on');
    if (reduce) { el.textContent = to; return; }
    const t0 = performance.now(), dur = 1400;
    const tick = t => {
      const k = Math.min(1, (t - t0) / dur);
      el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  // active section link
  const secs = ['about', 'help', 'now', 'personal', 'work', 'journey', 'craft', 'contact'].map(id => $('#' + id));
  const so = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) $$('.links a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  secs.forEach(s => s && so.observe(s));

  // "See it in" links: light up the card they lead to, once it has scrolled into view
  let arrive, dim;
  $$('.proof a').forEach(a => a.addEventListener('click', () => {
    const card = $(a.getAttribute('href'));
    if (!card) return;
    if (arrive) arrive.disconnect();
    clearTimeout(dim);
    $$('.spot').forEach(c => c.classList.remove('spot'));
    arrive = new IntersectionObserver(es => {
      if (!es.some(e => e.isIntersecting)) return;
      arrive.disconnect();
      card.classList.add('spot');
      dim = setTimeout(() => card.classList.remove('spot'), 3000);
    }, { threshold: 0.5, rootMargin: '-70px 0px 0px' });
    arrive.observe(card);
  }));

  // looping animations run only in the section on screen
  const live = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('live', e.isIntersecting)), { rootMargin: '120px 0px' });
  $$('.sec, .hero, .ticker, .contact').forEach(s => live.observe(s));

  // project clips: fetched when they come near, played only while visible
  if (!reduce && !(navigator.connection && navigator.connection.saveData)) {
    const near = new IntersectionObserver(es => es.forEach(e => {
      const v = e.target;
      if (!e.isIntersecting) return v.pause();
      if (!v.src) { v.src = v.dataset.src; v.addEventListener('playing', () => v.classList.add('on'), { once: true }); }
      v.play().catch(() => {});
    }), { rootMargin: '80px 0px', threshold: 0.15 });
    $$('video[data-src]').forEach(v => near.observe(v));
  }

  // live demo: why an average (a partial dependence plot) can hide what every single case does. Synthetic data.
  // 12 bargain hunters gain 20% to 60% in sales at the biggest discount, and 12 premium buyers mirror them exactly,
  // so the average is flat. Offer the discount to the first group only and the average rises to +20%.
  const demo = $('#demo');
  if (demo) {
    const NS = 'http://www.w3.org/2000/svg', HALF = 12, X0 = 34, X1 = 508, MID = 143, SPAN = 165;
    const val = $('#demoV'), say = $('#demoSay'), ask = $('#demoAsk'), text = $('#demoText'), steps = $$('.lab-steps i', demo), pdp = $('.pdp', demo), who = $('.who', demo), ice = $('.ice', demo), grid = $('.grid', demo);
    const add = (host, tag, at) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); host.append(e); return e; };
    [-0.6, -0.3, 0, 0.3, 0.6].forEach(v => add(grid, 'path', { d: `M${X0} ${MID - v * SPAN}H${X1}` }));
    const cases = Array.from({ length: HALF * 2 }, (_, i) => {
      const up = i < HALF, k = i % HALF, sign = up ? 1 : -1;
      return { up, start: sign * ((k * 5) % HALF - 5.5) * 0.008, gain: sign * (0.2 + 0.4 * k / (HALF - 1)), el: add(ice, 'path', { class: up ? 'up' : 'down' }) };
    });
    const xs = Array.from({ length: 17 }, (_, i) => i / 16);
    const path = f => 'M' + xs.map(x => `${(X0 + x * (X1 - X0)).toFixed(1)} ${(MID - f(x) * SPAN).toFixed(1)}`).join('L');
    // open: how far the customers have come out of the average. only: how far the discount is limited to bargain hunters
    let open = 0, only = 0, run = 0;
    const draw = () => {
      const f = c => x => open * (c.start + c.gain * (c.up ? 1 : 1 - only) * Math.pow(x, 1.25));
      const all = cases.map(f), mean = x => all.reduce((s, g) => s + g(x), 0) / all.length;
      cases.forEach((c, i) => c.el.setAttribute('d', path(all[i])));
      pdp.setAttribute('d', path(mean));
      ice.style.opacity = Math.min(1, open * 3);
      who.style.opacity = Math.max(0, open * 2 - 1);
      const pct = Math.round(mean(1) * 100);
      val.textContent = (pct > 0 ? '+' : '') + (pct || 0) + '%';
    };
    const to = (o, n) => {
      const id = ++run, o0 = open, n0 = only, t0 = performance.now();
      const step = t => {
        if (id !== run) return;
        const k = reduce ? 1 : Math.min(1, Math.max(0, (t - t0) / 1300)), e = 1 - Math.pow(1 - k, 3);
        open = o0 + (o - o0) * e; only = n0 + (n - n0) * e;
        draw();
        if (k < 1) requestAnimationFrame(step);
      };
      step(t0);
    };
    // the story plays by itself while the panel is on screen, and starts over each time it comes back
    const story = [
      [0, 0, 4500, 'This discount changed nothing.', 'On average, customers buy as much as they did at full price.'],
      [1, 0, 7500, 'Now look behind the average.', 'Half buy more. The other half buy less, because a big discount makes the product look cheap. Together they cancel out.'],
      [1, 1, 6000, 'Offer it to bargain hunters only.', 'Same discount, and average sales go up 20%.'],
      [1, 1, 6500, 'The average hid the answer.', 'A chart that explains an AI model can hide it the same way.']];
    let timer = 0, playing = false, at = 0;
    const scene = i => {
      const [o, n, ms, title, line] = story[at = i];
      clearTimeout(timer);
      to(o, n);
      ask.textContent = title; say.textContent = line;
      steps.forEach((el, k) => { el.className = k < i ? 'done' : k === i ? 'now' : ''; el.style.setProperty('--t', ms + 'ms'); });
      if (reduce) return;
      text.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 500, easing: 'ease-out' });
      timer = setTimeout(() => { text.removeAttribute('aria-live'); scene((i + 1) % story.length); }, ms);
    };
    // the arrows step through by hand, and the story plays on from there; only then are captions read out
    const go = d => { playing = true; text.setAttribute('aria-live', 'polite'); scene((at + d + story.length) % story.length); };
    $('#demoPrev').addEventListener('click', () => go(-1));
    $('#demoNext').addEventListener('click', () => go(1));
    if (reduce) scene(1);
    else {
      open = 0; draw();
      ask.textContent = story[0][3]; say.textContent = story[0][4];
      new IntersectionObserver(es => {
        const e = es[es.length - 1];
        if (!e.isIntersecting) { playing = false; clearTimeout(timer); run++; }
        else if (!playing && e.intersectionRatio >= 0.4) { playing = true; scene(0); }
      }, { threshold: [0, 0.4] }).observe(demo);
    }
  }

  // copy the email address; if the browser blocks copying, select it instead
  const copy = $('#copy');
  if (copy && navigator.clipboard) copy.addEventListener('click', () => {
    const say = t => { copy.textContent = t; setTimeout(() => { copy.textContent = 'Copy'; }, 1800); };
    navigator.clipboard.writeText('singhchetan9924@gmail.com').then(() => say('Copied'), () => {
      getSelection().selectAllChildren($('.mail'));
      say('Selected');
    });
  });
  else if (copy) copy.hidden = true;

  // motion switch: remembers the choice and reloads into it
  const mt = $('#motionT');
  mt.hidden = false;
  mt.setAttribute('aria-pressed', !reduce);
  $('b', mt).textContent = reduce ? 'off' : 'on';
  mt.addEventListener('click', () => {
    try { localStorage.setItem('motion', reduce ? 'on' : 'off'); sessionStorage.setItem('introSeen', '1'); } catch (e) { return; }
    location.reload();
  });

  // background pops: icons for the work, planes for logistics (hidden on phones)
  if (!reduce && innerWidth > 760) {
    const host = $('#pops');
    const I = {
      iot: ['IoT', '<rect x="7" y="7" width="10" height="10" rx="2"/><path d="M9 3v4M15 3v4M9 17v4M15 17v4M3 9h4M3 15h4M17 9h4M17 15h4"/>'],
      ai: ['AI', '<path d="M11 3l1.8 4.7 4.7 1.8-4.7 1.8L11 16l-1.8-4.7L4.5 9.5l4.7-1.8z"/><path d="M18 14.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>'],
      data: ['Data Science', '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6"/>'],
      node: ['Node', '<path d="M12 2.5l8 4.6v9.8l-8 4.6-8-4.6V7.1z"/><path d="M9.5 15.5v-7l5 7v-7"/>'],
      python: ['Python', '<path d="M12 3c-3.3 0-4 1.4-4 3v2.5h4.2v1H6.5c-1.7 0-3 1.5-3 4s1.2 4 3 4H8v-2.2c0-1.5 1.3-2.8 2.8-2.8h4c1.2 0 2.2-1 2.2-2.2V6c0-1.6-1.6-3-5-3z"/><path d="M12 21c3.3 0 4-1.4 4-3v-2.5h-4.2v-1h5.7c1.7 0 3-1.5 3-4s-1.2-4-3-4H16v2.2"/><circle cx="9.7" cy="6" r=".6"/><circle cx="14.3" cy="18" r=".6"/>'],
      logistics: ['Logistics', '<path d="M3.5 7.5L12 3l8.5 4.5v9L12 21l-8.5-4.5z"/><path d="M3.5 7.5L12 12l8.5-4.5M12 12v9"/>'],
      linkedin: ['Automation', '<rect x="2.5" y="2.5" width="12.5" height="12.5" rx="2.4"/><path d="M6.2 8.8v4M8.9 12.8V8.8M8.9 10.4c0-.9.7-1.6 1.7-1.6s1.7.7 1.7 1.7v2.3"/><circle cx="6.2" cy="6.3" r=".4"/><circle cx="17.8" cy="17.8" r="2.4"/><circle cx="17.8" cy="17.8" r=".8"/><path d="M17.8 13.6v1.1M17.8 20.9v1.1M13.6 17.8h1.1M20.9 17.8h1.1M14.8 14.8l.8.8M20 20l.8.8M20.8 14.8l-.8.8M15.6 20l-.8.8"/>'],
      research: ['Research', '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21M7.8 12.5l2-2 1.6 1.6 2.3-3"/>']
    };
    const BLOCK = '.pop,h1,h2,h3,h4,p,li,time,.btn,.eyebrow,.card,.panel,.feature,.stats,.skill,.help-i,.hero-art,.chip,.ticker,.links-row,.mail,.socials,.foot,.nav';
    const keys = Object.keys(I);
    const maxLive = 8;
    let bag = [], last = '';
    const shown = new Set();
    const next = () => {
      if (!bag.length) bag = keys.slice().sort(() => Math.random() - 0.5);
      for (let n = 0; n < bag.length; n++) {
        const k = bag[bag.length - 1 - n];
        if (!shown.has(k) && k !== last) { bag.splice(bag.length - 1 - n, 1); return (last = k); }
      }
      return null;
    };
    const rnd = (a, b) => a + Math.random() * (b - a);
    const spawn = () => {
      if (document.hidden || host.classList.contains('away') || host.querySelectorAll('.pop').length >= maxLive) return;
      const k = next();
      if (!k) return;
      const el = document.createElement('div');
      el.className = 'pop';
      const sz = Math.round(rnd(48, 70));
      const bw = sz + 40, bh = sz + 24;
      const blockers = $$(BLOCK).map(n => n.getBoundingClientRect()).filter(r => r.bottom > 0 && r.top < innerHeight && r.width && r.height);
      let spot = null;
      for (let n = 0; n < 16 && !spot; n++) {
        const x = rnd(8, innerWidth - bw - 8), y = rnd(70, innerHeight - bh - 8);
        const hit = blockers.some(r => x < r.right + 10 && x + bw > r.left - 10 && y < r.bottom + 10 && y + bh > r.top - 10);
        if (!hit) spot = [x, y];
      }
      if (!spot) { bag.push(k); return; }
      shown.add(k);
      el.style.cssText = `left:${spot[0].toFixed(0)}px;top:${spot[1].toFixed(0)}px;--sz:${sz}px;--life:${rnd(6, 9).toFixed(1)}s`;
      el.innerHTML = `<i><svg viewBox="0 0 24 24">${I[k][1]}</svg></i><b>${I[k][0]}</b>`;
      el.addEventListener('animationend', () => { shown.delete(k); el.remove(); });
      host.appendChild(el);
    };
    // while the page scrolls the layer fades out, so icons and planes never slide through a heading
    let idle;
    addEventListener('scroll', () => {
      host.classList.add('away');
      clearTimeout(idle);
      idle = setTimeout(() => {
        host.replaceChildren();
        shown.clear();
        host.classList.remove('away');
      }, 500);
    }, { passive: true });
    const plane = () => {
      if (document.hidden || host.classList.contains('away')) return;
      const el = document.createElement('div');
      el.className = 'plane';
      const w = innerWidth, h = innerHeight;
      // pick a path clear of the headings on screen; if there is none, skip this flight
      const heads = $$('h1,h2,h3').map(n => n.getBoundingClientRect()).filter(r => r.bottom > 0 && r.top < h);
      let y0, dy, clear = false;
      for (let n = 0; n < 24 && !clear; n++) {
        y0 = rnd(h * 0.12, h * 0.8); dy = rnd(-h * 0.1, h * 0.1);
        clear = !heads.some(r => r.bottom > Math.min(y0, y0 + dy) - 30 && r.top < Math.max(y0, y0 + dy) + 50);
      }
      if (!clear) return;
      const x0 = w + 30, x1 = -440;
      const ang = -Math.atan2(dy, x0 - x1) * 180 / Math.PI;
      el.style.cssText = `--x0:${x0}px;--x1:${x1}px;--y0:${y0}px;--y1:${y0 + dy}px;--rot:${ang}deg;--life:${rnd(13, 17).toFixed(1)}s`;
      el.innerHTML = '<svg viewBox="0 0 24 24"><path d="M3 12h16M10 12L6 5h2.5l6 7-6 7H6zM4 12L2.5 9H5l1.8 3-1.8 3H2.5z"/></svg><span class="rope"></span><span class="banner">International Logistics</span>';
      el.addEventListener('animationend', () => el.remove());
      host.appendChild(el);
    };
    setTimeout(() => { spawn(); setInterval(spawn, 1200); }, 900);
    setTimeout(() => { plane(); setInterval(plane, 11000); }, 3500);
  }

  if (reduce || !fine) return;

  // portrait tilt
  const art = $('#art');
  const hero = $('.hero');
  hero.addEventListener('pointermove', e => {
    const r = hero.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    art.style.transform = `perspective(1000px) rotateY(${x * 7}deg) rotateX(${-y * 5}deg) translate3d(${x * 10}px,${y * 8}px,0)`;
  });
  hero.addEventListener('pointerleave', () => { art.style.transform = ''; });

  // magnetic buttons
  $$('.magnetic').forEach(el => {
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.22}px,${(e.clientY - r.top - r.height / 2) * 0.3}px)`;
    });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  });

  // card spotlight
  $$('.card').forEach(c => c.addEventListener('pointermove', e => {
    const r = c.getBoundingClientRect();
    c.style.setProperty('--cx', e.clientX - r.left + 'px');
    c.style.setProperty('--cy', e.clientY - r.top + 'px');
  }));
})();
