// Shared Supabase client, login screen and data helpers for both pages.
(function () {
  const URL_ = window.SUPABASE_URL, KEY = window.SUPABASE_ANON_KEY;
  const configured = URL_ && KEY && !/YOUR-/.test(URL_ + KEY);
  const libOk = !!(window.supabase && window.supabase.createClient);
  const sb = configured && libOk ? window.supabase.createClient(URL_, KEY) : null;

  const css = document.createElement('style');
  css.textContent = `
  #authov{position:fixed;inset:0;z-index:50;background:var(--bg);display:flex;align-items:center;justify-content:center;padding:16px;overflow:auto}
  #authov .card{width:100%;max-width:380px;margin:0}
  #authov h2{font-size:1.3rem}
  #authov form{display:flex;flex-direction:column;gap:10px}
  #authov .lnk{background:none;border:0;color:var(--ac);font:inherit;cursor:pointer;margin-top:10px;padding:4px;text-decoration:underline}
  #authmsg{margin-top:10px;font-size:.9rem;min-height:1.2em}
  .whoami{display:flex;justify-content:space-between;align-items:center;gap:8px;color:var(--mu);font-size:.85rem;margin-top:14px}
  .whoami button{font:inherit;font-size:.85rem;background:none;border:1px solid var(--ln);color:var(--tx);border-radius:8px;padding:6px 10px;cursor:pointer}`;
  document.head.appendChild(css);

  let userPromise = null;

  function showLogin(note) {
    return new Promise((resolve) => {
      const ov = document.createElement('div');
      ov.id = 'authov';
      ov.innerHTML = `<div class="card"><h2>Sign in</h2>
        <form id="aform">
          <label>Email<input id="aem" type="email" autocomplete="email" required></label>
          <label>Password<input id="apw" type="password" autocomplete="current-password" required></label>
          <button class="pri" type="submit">Sign in</button>
        </form>
        <div id="authmsg" role="alert"></div></div>`;
      document.body.appendChild(ov);
      const $ = (id) => ov.querySelector('#' + id);
      const msg = (x, bad) => { $('authmsg').textContent = x; $('authmsg').style.color = bad ? 'var(--dn)' : 'var(--mu)'; };
      if (note) msg(note, true);
      $('aform').onsubmit = async (e) => {
        e.preventDefault();
        msg('Please wait\u2026');
        const { data, error } = await sb.auth.signInWithPassword({ email: $('aem').value.trim(), password: $('apw').value });
        if (error) return msg(error.message, true);
        ov.remove(); resolve(data.session.user);
      };
    });
  }

  function addWhoami(user) {
    const main = document.querySelector('main');
    if (!main || document.querySelector('.whoami') || (window.APP_EMAIL && window.APP_PASSWORD)) return;
    const d = document.createElement('div');
    d.className = 'whoami';
    const s = document.createElement('span'); s.textContent = user.email;
    const b = document.createElement('button'); b.textContent = 'Sign out';
    b.onclick = async () => { await sb.auth.signOut(); location.reload(); };
    d.append(s, b); main.appendChild(d);
  }

  function requireUser() {
    if (!libOk) return Promise.reject(new Error('Could not load /supabase.js. Make sure public/supabase.js is deployed.'));
    if (!configured) {
      const e = new Error('Supabase is not configured. Edit public/config.js with your project URL and anon key.');
      return Promise.reject(e);
    }
    if (!userPromise) {
      userPromise = sb.auth.getSession().then(async ({ data }) => {
        if (data.session) { addWhoami(data.session.user); return data.session.user; }
        let note = '';
        if (window.APP_EMAIL && window.APP_PASSWORD) {
          const r = await sb.auth.signInWithPassword({ email: window.APP_EMAIL, password: window.APP_PASSWORD });
          if (!r.error) { addWhoami(r.data.session.user); return r.data.session.user; }
          note = 'Automatic sign-in failed: ' + r.error.message;
        }
        const user = await showLogin(note);
        addWhoami(user);
        return user;
      });
    }
    return userPromise;
  }

  const fromRow = (r) => ({ id: r.id, amount: Number(r.amount), date: r.spent_on, cat: r.category, note: r.note || '' });

  // Same call shape the original pages used: api('list' | 'add' | 'delete', body)
  async function api(action, body) {
    await requireUser();
    if (action === 'list') {
      let all = [], from = 0;
      for (;;) {
        const { data, error } = await sb.from('expenses')
          .select('id, amount, spent_on, category, note')
          .order('spent_on').order('id').range(from, from + 999);
        if (error) throw new Error(error.message);
        all = all.concat(data);
        if (data.length < 1000) break;
        from += 1000;
      }
      return { expenses: all.map(fromRow) };
    }
    if (action === 'add') {
      const { data, error } = await sb.from('expenses')
        .insert({ amount: body.amount, spent_on: body.date, category: body.cat, note: (body.note || '').slice(0, 120) })
        .select('id').single();
      if (error) throw new Error(error.message);
      return { id: data.id };
    }
    if (action === 'delete') {
      const { error } = await sb.from('expenses').delete().eq('id', body.id);
      if (error) throw new Error(error.message);
      return { ok: true };
    }
    throw new Error('Unknown action');
  }

  // One-time import of data/seed.json into the signed-in user's own account.
  function offerImport() {
    const main = document.querySelector('main');
    if (!main || document.getElementById('impcard')) return;
    const c = document.createElement('div');
    c.className = 'card'; c.id = 'impcard';
    c.innerHTML = '<h2>Import your previous expenses</h2><div class="sub" style="text-align:left;margin-bottom:10px">Your account is empty. Load your earlier expenses into it (one time only).</div><button class="pri" style="width:100%" id="impbtn">Import now</button><div class="sub" id="impst" style="margin-top:8px"></div>';
    main.insertBefore(c, main.children[1] || null);
    c.querySelector('#impbtn').onclick = async (ev) => {
      const btn = ev.target, st = c.querySelector('#impst');
      btn.disabled = true; st.textContent = 'Importing\u2026';
      try {
        await requireUser();
        const rows = await (await fetch('/data/seed.json')).json();
        const mapped = rows.map(r => ({ amount: r.amount, spent_on: r.date, category: r.cat, note: String(r.note || '').slice(0, 120) }));
        for (let i = 0; i < mapped.length; i += 200) {
          const { error } = await sb.from('expenses').insert(mapped.slice(i, i + 200));
          if (error) throw new Error(error.message);
        }
        location.reload();
      } catch (err) { btn.disabled = false; st.textContent = 'Import failed: ' + err.message; }
    };
  }

  window.api = api;
  window.offerImport = offerImport;
  if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
})();
