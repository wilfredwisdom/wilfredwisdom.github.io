{
  // Paste the Web3Forms access key here once the tutoring Gmail exists.
  const ACCESS_KEY = '53c74cab-97b4-4d80-b05b-5b0a20f1181b';
  const TO_EMAIL = document.getElementById('mail').textContent.trim();

  const COURSES = {
    'High school': ['Chemistry', 'Honors Chemistry', 'AP Chemistry', 'Biology', 'Honors Biology', 'AP Biology', 'Other'],
    'College': ['General Chemistry I', 'General Chemistry II', 'Organic Chemistry I', 'Organic Chemistry II', 'Biochemistry', 'Intro Biology', 'Other']
  };
  const GC = ['Stoichiometry', 'Atomic structure', 'Bonding & Lewis structures', 'Gases', 'Thermochemistry', 'Solutions', 'Kinetics', 'Equilibrium', 'Acids & bases', 'Electrochemistry'];
  const BIO = ['Cells', 'Cell energy (respiration & photosynthesis)', 'Genetics', 'DNA, RNA & proteins', 'Evolution', 'Ecology', 'Body systems'];
  const TOPICS = {
    'Chemistry': GC.slice(0, 8), 'Honors Chemistry': GC, 'AP Chemistry': ['Atomic structure', 'Molecular structure', 'Intermolecular forces', 'Reactions & stoichiometry', 'Kinetics', 'Thermodynamics', 'Equilibrium', 'Acids & bases', 'Electrochemistry', 'Free-response practice'],
    'Biology': BIO, 'Honors Biology': BIO, 'AP Biology': ['Chemistry of life', 'Cell structure', 'Cellular energetics', 'Cell communication & cycle', 'Heredity', 'Gene expression', 'Natural selection', 'Ecology', 'Free-response practice'],
    'General Chemistry I': GC.slice(0, 6), 'General Chemistry II': ['Kinetics', 'Equilibrium', 'Acids & bases', 'Buffers & titrations', 'Solubility', 'Thermodynamics', 'Electrochemistry', 'Nuclear chemistry'],
    'Organic Chemistry I': ['Nomenclature', 'Resonance', 'Acids & bases', 'Stereochemistry', 'Conformations', 'SN1 / SN2', 'E1 / E2', 'Alkenes & alkynes', 'Mechanisms & arrows'],
    'Organic Chemistry II': ['IR / NMR / Mass spec', 'Conjugation & Diels–Alder', 'Aromaticity & EAS', 'Alcohols & ethers', 'Aldehydes & ketones', 'Carboxylic acids & derivatives', 'Enolates, aldol & Claisen', 'Amines', 'Multistep synthesis'],
    'Biochemistry': ['Amino acids & proteins', 'Enzymes & kinetics', 'Carbohydrates', 'Lipids & membranes', 'Glycolysis & gluconeogenesis', 'TCA cycle', 'Electron transport & ATP', 'Fatty acid metabolism', 'DNA, RNA & gene expression'],
    'Intro Biology': BIO, 'Other': []
  };
  const SLOTS = ['Sat morning', 'Sat afternoon', 'Sun morning', 'Sun afternoon', 'Mon evening', 'Tue evening', 'Wed evening', 'Thu evening'];
  const PRICE = {'High school': [55, 199], 'AP': [65, 235], 'College': [65, 235], 'Orgo': [75, 270]};
  const tier = () => { const c = $('course') ? $('course').value : ''; if (/^AP /.test(c)) return 'AP'; if (/Organic|Biochem/.test(c)) return 'Orgo'; return st.level === 'College' ? 'College' : 'High school'; };

  const $ = id => document.getElementById(id);
  const form = $('intake');
  const st = {who: '', level: '', help: '', contactBy: '', topics: new Set(), avail: new Set(), plan: ''};
  let step = 1;

  const esc = t => String(t).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const chip = (v, on) => `<button type="button" data-v="${esc(v)}" aria-pressed="${on}">${esc(v)}</button>`;

  function renderPlans() {
    const p = PRICE[tier()];
    const opts = [['Single session', `$${p[0]}`, 'per hour'], ['4-session package', `$${p[1]}`, `saves $${p[0] * 4 - p[1]}`], ['Not sure yet', 'Free call', "we'll figure it out"]];
    $('plans').innerHTML = opts.map(o => `<button type="button" data-v="${esc(o[0])}" aria-pressed="${st.plan === o[0]}"><b>${esc(o[1])}</b>${esc(o[0])}<br><small>${esc(o[2])}</small></button>`).join('');
  }
  function renderTopics() {
    const list = TOPICS[$('course').value] || [];
    $('topics').innerHTML = list.length ? list.map(t => chip(t, st.topics.has(t))).join('') : '<span class="hint">Write your topics in the box below.</span>';
  }
  $('avail').innerHTML = SLOTS.map(s => chip(s, false)).join('');
  // ad tracking: ?src=flyer etc. (kept for the visit, pre-picks "How did you hear about me?")
  const SRC = (() => { try { const v = (new URLSearchParams(location.search).get('src') || sessionStorage.getItem('src') || '').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 30); if (v) sessionStorage.setItem('src', v); return v; } catch (e) { return ''; } })();
  { const m = {friend: 'A friend', referral: 'A friend', facebook: 'Facebook', fbgroup: 'Facebook', nextdoor: 'Nextdoor', insta: 'Instagram or TikTok', tiktok: 'Instagram or TikTok', school: 'My school', college: 'My school', google: 'Google'}; if (m[SRC]) $('heard').value = m[SRC]; }
  { const t = new Date(); $('exam').min = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`; }

  // segmented single-choice buttons
  for (const seg of form.querySelectorAll('.seg')) {
    seg.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      st[seg.dataset.name] = b.dataset.v;
      for (const x of seg.children) x.setAttribute('aria-pressed', x === b);
      if (seg.dataset.name === 'level') {
        const c = $('course');
        c.disabled = false;
        c.innerHTML = '<option value="">Choose your course</option>' + COURSES[st.level].map(x => `<option>${esc(x)}</option>`).join('');
        st.topics.clear(); renderPlans();
      }
      syncPeople();
    });
  }
  $('course').addEventListener('change', () => { st.topics.clear(); $('courseOtherQ').hidden = $('course').value !== 'Other'; renderTopics(); });
  $('topics').addEventListener('click', e => toggle(e, st.topics));
  $('avail').addEventListener('click', e => toggle(e, st.avail));
  $('plans').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    st.plan = b.dataset.v;
    for (const x of $('plans').children) x.setAttribute('aria-pressed', x === b);
  });
  function toggle(e, set) {
    const b = e.target.closest('button'); if (!b) return;
    const v = b.dataset.v;
    set.has(v) ? set.delete(v) : set.add(v);
    b.setAttribute('aria-pressed', set.has(v));
  }
  function syncPeople() {
    const hsStudent = st.who === 'Student' && st.level === 'High school';
    $('parentRow').hidden = !hsStudent;
    $('kidRow').hidden = st.who !== 'Parent';
    $('name').previousElementSibling.textContent = st.who === 'Parent' ? "Your name (parent)" : 'Your name';
  }

  function check(n) {
    if (n === 1) {
      if (!st.who) return 'Pick who is filling this out.';
      if (!st.level) return 'Pick high school or college.';
      if (!$('course').value) return 'Choose a course.';
      if ($('course').value === 'Other' && !$('courseOther').value.trim()) return 'Type the name of the course.';
    }
    if (n === 2) {
      if (!st.topics.size && !$('topicOther').value.trim() && !$('hard').value.trim()) return 'Pick at least one topic, or tell me what\'s going on.';
      if (!st.help) return 'Pick what kind of help you want.';
      if ($('exam').value && $('exam').value < $('exam').min) return 'That exam date already passed. Pick an upcoming one, or leave it blank.';
    }
    if (n === 3) {
      if (!st.avail.size) return 'Tap at least one time you\'re usually free.';
      if (!st.plan) return 'Pick an option (not sure yet is fine).';
    }
    if (n === 4) {
      if (!$('name').value.trim()) return 'Add your name.';
      if (!/^\S+@\S+\.\S+$/.test($('email').value.trim())) return 'Add a valid email.';
      if (!st.contactBy) return 'Pick email or text.';
      if (st.contactBy === 'Text' && !$('phone').value.trim()) return 'Add a phone number so I can text you.';
      if ($('phone').value.trim() && $('phone').value.replace(/\D/g, '').length < 10) return 'That phone number looks too short. Include the area code.';
      if (!$('parentRow').hidden && !/^\S+@\S+\.\S+$/.test($('pemail').value.trim())) return 'High school students: add a parent\'s email.';
      if (!$('age').checked) return 'Please check the box about age and parent permission.';
    }
    return '';
  }
  function show(n) {
    step = n;
    for (const f of form.querySelectorAll('.step')) f.hidden = +f.dataset.step !== n;
    $('bar').style.width = (n * 25) + '%';
    $('stepn').textContent = `Step ${n} of 4`;
    $('back').hidden = n === 1;
    $('next').hidden = n === 4;
    $('send').hidden = n !== 4;
    $('err').textContent = '';
    if (n === 3) renderPlans();
    form.scrollIntoView({block: 'start'});
  }
  $('next').addEventListener('click', () => { const m = check(step); if (m) { $('err').textContent = m; return; } if (step === 1) renderTopics(); show(step + 1); });
  $('back').addEventListener('click', () => show(step - 1));

  function collect() {
    const course = $('course').value === 'Other' ? $('courseOther').value.trim() : $('course').value;
    const d = {
      'Filled out by': st.who, 'Level': st.level, 'Course': course,
      'Topics': [...st.topics].join(', ') || '(none picked)', 'Other topics': $('topicOther').value.trim(),
      'Kind of help': st.help, 'Next exam': $('exam').value, 'School': $('school').value.trim(),
      'Hardest part': $('hard').value.trim(), 'Free times': [...st.avail].join(', '), 'Option': st.plan,
      'Name': $('name').value.trim(), 'Student name': $('student').value.trim(), 'Email': $('email').value.trim(),
      'Phone': $('phone').value.trim(), 'Contact by': st.contactBy, 'Parent name': $('pname').value.trim(),
      'Parent email': $('pemail').value.trim(), 'Heard about me': $('heard').value, 'Referred by': $('ref').value.trim(), 'Link source': SRC
    };
    for (const k of Object.keys(d)) if (!d[k]) delete d[k];
    return d;
  }
  function finish(d, sent) {
    form.hidden = true;
    $('done').hidden = false;
    const course = d['Course'] || 'your class';
    const topic = (d['Topics'] || '').split(',')[0].trim();
    $('callQ').textContent = `Want to set up your free 15-minute call to talk about ${topic ? topic + ' in ' + course : course} and make a plan?`;
    $('yesCall').onclick = () => {
      const f = $('bookFrame'); if (!f.src) f.src = f.dataset.src;
      $('askCall').hidden = true; $('laterMsg').hidden = true; $('bookWrap').hidden = false;
      $('bookWrap').scrollIntoView({block: 'start'});
    };
    $('noCall').onclick = () => { $('askCall').hidden = true; $('laterMsg').hidden = false; };
    $('sum').innerHTML = Object.entries(d).map(([k, v]) => `<li><b>${esc(k)}:</b> ${esc(v)}</li>`).join('');
    const text = Object.entries(d).map(([k, v]) => `${k}: ${v}`).join('\n');
    $('mailSum').href = `mailto:${TO_EMAIL}?subject=${encodeURIComponent('Tutoring request: ' + (d['Course'] || ''))}&body=${encodeURIComponent(text)}`;
    $('mailSum').hidden = sent;
    $('copySum').hidden = sent;
    if (!sent) document.querySelector('#done h3').textContent = 'Almost there!';
    if (!sent) $('doneMsg').textContent = `One more step: tap "Email it to me instead" (or copy it and email ${TO_EMAIL}) so I get your request.`;
    $('copySum').onclick = async () => { try { await navigator.clipboard.writeText(text); $('sumMsg').textContent = 'Copied.'; } catch (e) { $('sumMsg').textContent = 'Select the list above and copy it.'; } };
    $('done').scrollIntoView({block: 'start'});
  }
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const m = check(4); if (m) { $('err').textContent = m; return; }
    if ($('botcheck').value) return;
    const d = collect();
    if (!ACCESS_KEY) { finish(d, false); return; }
    $('send').disabled = true; $('send').textContent = 'Sending…';
    try {
      const r = await fetch('https://api.web3forms.com/submit', {method: 'POST', headers: {'Content-Type': 'application/json', Accept: 'application/json'},
        body: JSON.stringify({access_key: ACCESS_KEY, subject: `New tutoring request: ${d['Course']} (${d['Level']})`, from_name: 'Wil Wisdom Tutoring site', name: d['Name'], email: d['Email'], ...d})});
      const j = await r.json();
      finish(d, !!j.success);
    } catch (err) { finish(d, false); }
  });
}
