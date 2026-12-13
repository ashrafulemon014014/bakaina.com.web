/* ==========================================================================
   Dashboard → 🛍️ পণ্য → 🚀 Landing: a one-page sales page for one product,
   for Facebook ads. The page uses the product's photos, price, benefits and
   how-to, plus the fields here. Saved to the "Landing" sheet by Code.gs.
   Opened from admin-products.js via window.BKLanding.open(root, product, back).
   ========================================================================== */
(function () {
  'use strict';
  var W = window.WL || {}, C = window.CONFIG || {};
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var all = null, root = null, prod = null, st = null, back = null;

  function token() { try { return sessionStorage.getItem('adminToken'); } catch (e) { return null; } }
  function api(action, data) {
    return fetch(C.appsScriptUrl || W.appsScriptUrl, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(Object.assign({ action: action, token: token() }, data || {})) })
      .then(function (r) { return r.json(); })
      .then(function (res) { if (!res.ok) throw new Error(res.error || 'সমস্যা হয়েছে'); return res; });
  }
  function resize(file) {
    return new Promise(function (ok, bad) {
      var img = new Image(), url = URL.createObjectURL(file);
      img.onload = function () {
        var m = 1400, w = img.naturalWidth, h = img.naturalHeight, k = Math.min(1, m / Math.max(w, h));
        var c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k);
        var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url); ok(c.toDataURL('image/jpeg', 0.85));
      };
      img.onerror = function () { URL.revokeObjectURL(url); bad(new Error('ছবিটি খোলা যায়নি।')); };
      img.src = url;
    });
  }
  function pageUrl() { return location.origin + location.pathname.replace(/admin\.html$/, '') + '?view=lp&id=' + encodeURIComponent(prod.id === 'pad-pink' ? 'belt' : prod.id); }

  // Starting text for a page that was never saved
  function blank() {
    return { enabled: false, badge: 'আজকের অফার', headline: prod.name, subline: prod.blurb || '', heroImg: '', video: '',
      problemTitle: '', problems: [], solutionTitle: '', solutionText: prod.description || '', gallery: [],
      offerTitle: 'আজই অর্ডার করুন', offerNote: 'সারাদেশে ফ্রি ডেলিভারি · পণ্য হাতে পেয়ে টাকা দিন', urgency: '',
      reviews: [], reviewImgs: [], guarantees: ['১০০% অরিজিনাল পণ্য', 'পণ্য দেখে তারপর টাকা দিন', 'WhatsApp-এ সবসময় সাপোর্ট'], faq: [], cta: 'এখনই অর্ডার করুন' };
  }

  var area = function (name, label, val, rows, hint) { return '<div class="field"><label>' + label + '</label><textarea name="' + name + '" rows="' + (rows || 3) + '">' + esc(val) + '</textarea>' + (hint ? '<small class="hint">' + hint + '</small>' : '') + '</div>'; };
  var inp = function (name, label, val, extra) { return '<div class="field"><label>' + label + '</label><input name="' + name + '" value="' + esc(val) + '"' + (extra || '') + '></div>'; };
  function imgs(kind, list, max) {
    return '<div class="lpa-imgs">' + list.map(function (u, i) { return '<figure><img src="' + esc(u) + '" alt=""><button type="button" data-lpa-del="' + kind + ':' + i + '" aria-label="ছবি সরান">✕</button></figure>'; }).join('') +
      (list.length < max ? '<label class="btn sm outline">+ ছবি<input type="file" accept="image/jpeg,image/png,image/webp"' + (max > 1 ? ' multiple' : '') + ' data-lpa-file="' + kind + '" hidden></label>' : '') +
      '<small class="hint" data-lpa-msg="' + kind + '"></small></div>';
  }

  function draw() {
    var on = st.enabled;
    root.innerHTML = '<form class="panel pm-form lpa" data-lpa-form novalidate>' +
      '<div class="lpa-head"><div><h3>🚀 Landing page: ' + esc(prod.name) + '</h3><p class="hint">Facebook ad-এর জন্য এক পাতার বিক্রির page। দাম, ছবি, সুবিধা আর ব্যবহারবিধি পণ্য থেকে নিজে আসে। যে ঘর খালি থাকবে, সেই অংশ page-এ দেখাবে না।</p></div>' +
        '<button class="btn sm outline" type="button" data-lpa-back>← পণ্যের তালিকা</button></div>' +
      '<label class="lpa-on"><input type="checkbox" name="enabled"' + (on ? ' checked' : '') + '> <b>Landing page চালু</b> <span class="hint">(বন্ধ থাকলে link-এ গেলে সাধারণ product page খুলবে)</span></label>' +
      (on ? '<div class="lpa-link"><span>Ad-এ এই link দিন:</span><code data-lpa-url>' + esc(pageUrl()) + '</code><button class="btn sm outline" type="button" data-lpa-copy>Copy</button><a class="btn sm outline" href="' + esc(pageUrl()) + '" target="_blank" rel="noopener">দেখুন ↗</a></div>' : '') +

      '<h4 class="ws-h">১. উপরের অংশ</h4><div class="panel ws-card"><div class="ws-grid"><div class="ws-photo">' +
        (st.heroImg || prod.images[0] ? '<img src="' + esc(st.heroImg || prod.images[0]) + '" alt="">' : '<span class="ws-noimg">ছবি নেই</span>') +
        '<label class="btn sm outline">📷 বড় ছবি বদলান<input type="file" accept="image/jpeg,image/png,image/webp" data-lpa-file="hero" hidden></label><small class="hint" data-lpa-msg="hero">' + (st.heroImg ? '' : 'এখন পণ্যের মূল ছবি দেখাচ্ছে') + '</small></div><div>' +
        inp('badge', 'ছোট ব্যাজ (যেমন "আজকের অফার")', st.badge, ' maxlength="40"') +
        inp('headline', 'বড় শিরোনাম *', st.headline, ' maxlength="120"') +
        area('subline', 'শিরোনামের নিচের লাইন', st.subline, 2) +
        inp('video', 'ভিডিও link (YouTube বা Facebook, ঐচ্ছিক)', st.video, ' type="url" placeholder="https://www.youtube.com/watch?v=…"') +
        inp('cta', 'বাটনের লেখা', st.cta, ' maxlength="30"') +
      '</div></div></div>' +

      '<h4 class="ws-h">২. সমস্যা → সমাধান</h4><div class="panel ws-card">' +
        inp('problemTitle', 'সমস্যার শিরোনাম', st.problemTitle, ' maxlength="100" placeholder="এই সমস্যাগুলো কি আপনার আছে?"') +
        area('problems', 'সমস্যাগুলো (প্রতি লাইনে একটি, সর্বোচ্চ ৬টি)', (st.problems || []).join('\n'), 4) +
        inp('solutionTitle', 'সমাধানের শিরোনাম', st.solutionTitle, ' maxlength="100" placeholder="সমাধান: ' + esc(prod.name) + '"') +
        area('solutionText', 'সমাধানের লেখা', st.solutionText, 4) +
        '<div class="field"><label>সমাধান অংশের ছবি (সর্বোচ্চ ৮টি; খালি থাকলে পণ্যের ছবি)</label>' + imgs('gallery', st.gallery, 8) + '</div>' +
      '</div>' +

      '<h4 class="ws-h">৩. রিভিউ ও ভরসা</h4><div class="panel ws-card">' +
        area('reviews', 'ক্রেতার রিভিউ (প্রতি লাইনে: নাম | রিভিউ)', (st.reviews || []).map(function (r) { return (r.name ? r.name + ' | ' : '') + r.text; }).join('\n'), 4, 'শুধু সত্যিকারের ক্রেতার রিভিউ দিন। বানানো রিভিউ দিলে Facebook ad বাতিল করতে পারে।') +
        '<div class="field"><label>রিভিউর screenshot (সর্বোচ্চ ৮টি)</label>' + imgs('reviewImgs', st.reviewImgs, 8) + '</div>' +
        area('guarantees', 'ভরসার লাইন (প্রতি লাইনে একটি, সর্বোচ্চ ৪টি)', (st.guarantees || []).join('\n'), 3) +
      '</div>' +

      '<h4 class="ws-h">৪. অফার ও অর্ডার ফর্ম</h4><div class="panel ws-card">' +
        inp('offerTitle', 'অর্ডার অংশের শিরোনাম', st.offerTitle, ' maxlength="100"') +
        inp('offerNote', 'অফারের লেখা', st.offerNote, ' maxlength="200"') +
        inp('urgency', 'জরুরি লাইন (ঐচ্ছিক, যেমন "স্টক সীমিত")', st.urgency, ' maxlength="120"') +
        '<p class="hint">দাম আর আগের দাম পণ্যের তথ্য থেকে আসে। বদলাতে পণ্যের তালিকায় যান। শুধু সত্যি কথা লিখুন: স্টক সীমিত না হলে "স্টক সীমিত" লিখবেন না।</p>' +
      '</div>' +

      '<h4 class="ws-h">৫. সাধারণ প্রশ্ন (FAQ)</h4><div class="panel ws-card">' +
        area('faq', 'প্রতি লাইনে: প্রশ্ন | উত্তর (সর্বোচ্চ ৮টি)', (st.faq || []).map(function (f) { return f.q + ' | ' + f.a; }).join('\n'), 5, 'যেমন: ডেলিভারি কতদিনে পাব? | ঢাকায় ১–২ দিন, ঢাকার বাইরে ২–৪ দিন।') +
      '</div>' +

      '<div class="ws-foot"><p class="form-error" data-lpa-err hidden></p><span class="hint" data-lpa-ok></span><button class="btn" type="submit">✓ সেভ ও Publish</button></div></form>';
  }

  function collect() {
    var f = $('[data-lpa-form]', root); if (!f) return;
    var v = function (n) { return f.elements[n] ? f.elements[n].value.trim() : ''; };
    var lines = function (n) { return v(n).split(/\r?\n/).map(function (x) { return x.trim(); }).filter(Boolean); };
    var pairs = function (n) { return lines(n).map(function (x) { var i = x.indexOf('|'); return i < 0 ? ['', x] : [x.slice(0, i).trim(), x.slice(i + 1).trim()]; }); };
    st.enabled = f.elements.enabled.checked;
    ['badge', 'headline', 'subline', 'video', 'cta', 'problemTitle', 'solutionTitle', 'solutionText', 'offerTitle', 'offerNote', 'urgency'].forEach(function (k) { st[k] = v(k); });
    st.problems = lines('problems'); st.guarantees = lines('guarantees');
    st.reviews = pairs('reviews').map(function (p) { return { name: p[0], text: p[1] }; }).filter(function (r) { return r.text; });
    st.faq = pairs('faq').map(function (p) { return { q: p[0], a: p[1] }; }).filter(function (q) { return q.q && q.a; });
  }

  function bind() {
    root.addEventListener('click', function (e) {
      if (!$('[data-lpa-form]', root)) return;
      var t = e.target.closest('button'); if (!t) return;
      if (t.hasAttribute('data-lpa-back')) { e.stopPropagation(); if (back) back(); }
      else if (t.hasAttribute('data-lpa-copy')) { var u = $('[data-lpa-url]', root).textContent; (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { t.textContent = 'Copied ✓'; }).catch(function () {}); }
      else if (t.hasAttribute('data-lpa-del')) { collect(); var p = t.getAttribute('data-lpa-del').split(':'); st[p[0]].splice(+p[1], 1); draw(); }
    });
    root.addEventListener('change', function (e) {
      if (e.target.name === 'enabled' && $('[data-lpa-form]', root)) { collect(); draw(); return; }
      var kind = e.target.getAttribute && e.target.getAttribute('data-lpa-file'); if (!kind) return;
      var files = Array.prototype.slice.call(e.target.files || []), msg = $('[data-lpa-msg="' + kind + '"]', root);
      if (kind !== 'hero') files = files.slice(0, Math.max(0, 8 - st[kind].length));
      var n = 0, chain = Promise.resolve();
      files.forEach(function (file) {
        chain = chain.then(function () { msg.textContent = 'আপলোড হচ্ছে ' + (++n) + '/' + files.length + '…'; return resize(file); })
          .then(function (data) { return api('uploadImage', { data: data, name: 'lp-' + prod.id + '-' + kind }); })
          .then(function (res) { collect(); if (kind === 'hero') st.heroImg = res.url; else st[kind].push(res.url); });
      });
      chain.then(function () { draw(); var m = $('[data-lpa-msg="' + kind + '"]', root); if (m) m.textContent = 'ছবি যোগ হয়েছে ✓ — সেভ চাপুন'; })
        .catch(function (x) { msg.textContent = 'আপলোড হয়নি: ' + x.message; });
    });
    root.addEventListener('submit', function (e) {
      if (!e.target.matches('[data-lpa-form]')) return;
      e.preventDefault(); e.stopPropagation(); collect();
      var err = $('[data-lpa-err]', root), btn = e.target.querySelector('[type=submit]');
      err.hidden = true;
      if (st.enabled && !st.headline) { err.textContent = 'বড় শিরোনাম দিন।'; err.hidden = false; return; }
      btn.disabled = true; btn.textContent = 'সেভ হচ্ছে…';
      api('saveLanding', { id: prod.id, landing: st }).then(function (res) {
        st = res.landing; all[prod.id] = st; draw();
        $('[data-lpa-ok]', root).textContent = st.enabled ? '✓ সেভ হয়েছে, page live (কয়েক সেকেন্ডের মধ্যে)।' : '✓ সেভ হয়েছে (page বন্ধ আছে)।';
      }).catch(function (x) { btn.disabled = false; btn.textContent = '✓ সেভ ও Publish'; err.textContent = x.message; err.hidden = false; });
    }, true);
  }

  var bound = {};
  window.BKLanding = {
    open: function (el, product, onBack) {
      root = el; prod = product; back = onBack;
      if (!bound[el.id || 'x']) { bind(); bound[el.id || 'x'] = 1; }
      root.innerHTML = '<p class="hint">লোড হচ্ছে…</p>';
      (all ? Promise.resolve() : api('adminLanding').then(function (res) { all = res.landing || {}; }))
        .then(function () { st = Object.assign(blank(), all[prod.id] || {}); draw(); })
        .catch(function (e) { root.innerHTML = '<div class="form-error">Landing page আনা যায়নি: ' + esc(e.message) + '<br>Code.gs-এর নতুন ভার্সন deploy করা হয়েছে কি না দেখুন।</div><button class="btn sm outline" type="button" data-lpa-back2>← পণ্যের তালিকা</button>'; var b = $('[data-lpa-back2]', root); if (b) b.onclick = onBack; });
    }
  };
})();
