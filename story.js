const $ = selector => document.querySelector(selector);
const story = $('#story');
const visual = $('#visual');
const dialog = $('dialog');
const chapters = ['Start', 'Story', 'Guess', 'Reveal'];
const source = 'https://github.com/MaxCIoan/HIDS-Project';
const sharedPath = () => /^#([mp][abs][rfs])$/.exec(location.hash)?.[1] || '';
let friend = sharedPath();
const counts = [14, 12, 4, 4, 0, 0, 0, 1]; // UTC author dates, 13–20 April
let path = '';
const icons = {
  memory: '<path d="M8 5h8c3 0 4 2 5 6l1 5c.6 3.3-2.5 4.5-4.3 2.5L15 16H9l-2.7 2.5C4.5 20.5 1.4 19.3 2 16l1-5c1-4 2-6 5-6Z"/><path d="M6 11h4m-2-2v4m7-1h.1m2-2h.1"/>',
  project: '<rect x="2" y="4" width="20" height="16" rx="3"/><path d="m6 9 3 3-3 3m6 0h5"/>',
  arrow: '<path d="M3 12h17m-6-6 6 6-6 6"/>',
  replay: '<path d="M3 5v6h6M3 11a9 9 0 1 1 2 7"/>'
};
const svg = key => `<svg aria-hidden="true" viewBox="0 0 24 24">${icons[key]}</svg>`;
const choose = (key, label, icon, caption) => `
  <button class="choice" data-choice="${key}">
    ${icon ? svg(icon) : ''}<span>${label}${caption ? `<small>${caption}</small>` : ''}</span>${svg('arrow')}
  </button>`;
const heading = (tag, line, accent) => `<div class="tag">${tag}</div>
  <h1 id="title" tabindex="-1">${line}<br><em>${accent}</em></h1>`;
const skip = '<div class="subtle"><button data-back>← Back</button><button data-choice="s">Skip this guess →</button></div>';
const projectLink = `<a href="${source}" target="_blank" rel="noopener">Explore HIDS on GitHub ↗</a>`;

function intro() {
  story.innerHTML = heading('An interactive portfolio', 'My story.', 'Your choice.') + `
    <p>${friend ? 'A trail was shared with you. Choose your own path, then see where the two of you agree.' :
      'A childhood memory. A project built from curiosity.<br>Where would you like to begin?'}</p>
    <div class="actions">
      ${choose('m', 'The memory', 'memory', 'How it started')}
      ${choose('p', 'The project', 'project', 'What I built')}
    </div>`;
}

function render(focus = true) {
  const step = path.length;
  const memory = path[0] === 'm';
  document.body.dataset.view = ['start', memory ? 'memory' : 'project', 'chart', 'result'][step];
  visual.hidden = step < 2;
  visual.replaceChildren();
  [intro, firstGuess, evidence, results][step](memory);
  $('#count').innerHTML = `<b>0${step+1}</b> / 04`;
  $('#progress').innerHTML = chapters.map((name,i) =>
    `<button data-step="${i}" aria-label="${name}" ${i > step ? 'disabled' : ''} ${i === step ? 'aria-current="step"' : ''}><span>${name}</span></button>`
  ).join('<i></i>');
  if (focus) {
    $('#title').focus({preventScroll:true});
    window.scrollTo(0,0);
  }
}

function travel(next) {
  dialog.close();
  path = next;
  history.pushState({path}, '', location.href);
  render();
  chime();
}
history.replaceState({path}, '', location.href);
window.addEventListener('popstate', e => {
  dialog.close();
  friend = sharedPath();
  path = e.state?.path || '';
  render();
});
window.addEventListener('hashchange', () => {
  if (friend !== sharedPath()) {
    friend = sharedPath();
    path = '';
    render();
  }
});

function openDialog(title, html) {
  $('#dialog-title').textContent = title;
  $('#content').innerHTML = html;
  dialog.showModal();
}
$('#close').onclick = () => dialog.close();
$('#trail').onclick = () => {
  const names = labels(path);
  openDialog('Your trail', `<p>Revisit a step to choose again.</p>${chapters.map((chapter, i) =>
    `<button class="stop" data-step="${i}" ${i > path.length ? 'disabled' : ''}>
      <span>0${i+1} &nbsp; ${chapter}</span>${i < path.length ? names[i] : i === path.length ? 'You are here' : 'Ahead'}
    </button>`).join('')}`);
};

function openShare() {
  const url = new URL(location.href);
  url.hash = path.length === 3 ? path : '';
  if (url.protocol === 'file:') {
    url.href = 'https://maxcioan.github.io/Mychoice/' + url.hash;
  }
  openDialog(path.length === 3 ? 'Share your trail' : 'Share the story',
    `<p>${path.length === 3 ? 'This link includes your choices. Your friend can compare them with theirs at the end.' : 'Invite someone to choose their own path. You can share your answers after the reveal.'}</p>
    <input aria-label="Share link" readonly>
    <div class="actions"><button class="choice" id="copy">Copy link</button>
    ${navigator.share ? '<button class="choice" id="send">Share via…</button>' : ''}</div>`);
  const input = $('dialog input');
  input.value = url.href;
  input.onclick = () => input.select();
  $('#copy').onclick = async () => {
    try {
      await navigator.clipboard.writeText(url.href);
      $('#copy').textContent = 'Copied ✓';
    } catch {
      input.select();
      $('#copy').textContent = 'Select and copy the link';
    }
  };
  if ($('#send')) $('#send').onclick = async () => {
    try { await navigator.share({title:document.title, url:url.href}); }
    catch (e) { if (e.name !== 'AbortError') input.select(); }
  };
}
$('#share').onclick = openShare;

document.addEventListener('click', event => {
  const el = event.target.closest('button');
  if (!el) return;
  const data = el.dataset;
  if (data.choice) travel(path + data.choice);
  else if (data.step !== undefined) travel(path.slice(0,Number(data.step)));
  else if ('back' in data) travel(path.slice(0,-1));
  else if ('reset' in data) travel('');
  else if ('share' in data) openShare();
  else if (data.day !== undefined) showDay(Number(data.day));
});
document.addEventListener('keydown', e => {
  if (dialog.open || e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
  if (e.key === 'ArrowLeft' && path && !e.target.closest('.bars')) travel(path.slice(0,-1));
  if (['1','2'].includes(e.key)) story.querySelectorAll('[data-choice]')[Number(e.key)-1]?.click();
});

let audio;
let sound = false;
function chime() {
  if (!sound) return;
  [220,330,440,554.37].slice(0, path.length+1).forEach((freq,i) => {
    const tone = audio.createOscillator();
    const volume = audio.createGain();
    const start = audio.currentTime + i*.12;
    tone.frequency.value = freq;
    volume.gain.setValueAtTime(0,start);
    volume.gain.linearRampToValueAtTime(.055,start+.04);
    volume.gain.exponentialRampToValueAtTime(.0001,start+1.6);
    tone.connect(volume).connect(audio.destination);
    tone.start(start);
    tone.stop(start+1.7);
  });
}
if (!window.AudioContext) $('#sound').style.visibility = 'hidden';
$('#sound').onclick = () => {
  audio ??= new AudioContext();
  sound = !sound;
  if (sound) audio.resume();
  $('#sound').setAttribute('aria-pressed',sound);
  $('#sound span').textContent = sound ? 'Sound on' : 'Sound off';
  chime();
};
for (let i=0;i<80;i++) {
  const star = document.createElement('i');
  star.style.cssText = `left:${Math.random()*100}%;top:${Math.random()*100}%;opacity:${Math.random()*.55};animation-delay:-${Math.random()*12}s`;
  $('#dust').append(star);
}

function firstGuess(memory) {
  story.innerHTML = memory ?
    heading('The memory', 'Behind the', 'screen.') + `
    <p>Playing PC games made me wonder what was happening behind the screen. Eventually, I built my own gaming PC.</p>
    <p><strong>How old was I when games first got me curious?</strong></p>
    <div class="actions">${choose('a','Seven')}${choose('b','Thirteen')}</div>` + skip :
    heading('The project · HIDS', 'What changed', 'overnight?') + `
    <p>I built a Linux monitor that remembers what files looked like and flags changes. The tricky part was making the alerts worth reading.</p>
    <p><strong>How many changes did I commit to GitHub over eight days?</strong></p>
    <div class="actions">${choose('a','Eight')}${choose('b','Thirty-five')}</div>` + skip;
}

function evidence(memory) {
  const correct = path[1] === (memory ? 'a' : 'b');
  const message = path[1] === 's' ? 'The answer' : correct ? 'You got it' : 'A surprise';
  story.innerHTML = (memory ?
    heading(message, 'I was', 'seven.') + `<p>Games led me to Raspberry Pi experiments, then Linux. In April 2026 I built HIDS, a tool that spots changes on a Linux computer.</p>` :
    heading(message, 'Thirty-five', 'commits.') + `<p>That’s eight days of project history. The curiosity behind it goes back to playing PC games at seven and later building my first gaming PC.</p>`) + `
    <p><strong>Is there a real person behind this story?</strong></p>
    <div class="actions">${choose('r','A real person')}${choose('f','A fictional character')}</div>${skip}`;
  visual.innerHTML = `<div class="panel">
    <div class="caps">HIDS · April 2026</div>
    <h2>35 commits in 8 days</h2>
    <div class="bars" aria-label="Daily commits in April">
    ${counts.map((n,i) => `<button data-day="${i}" aria-label="April ${i+13}, ${n} commits" aria-pressed="${!i}">
      <i style="height:${n/14*75}%"></i>${i+13}</button>`).join('')}
    </div>
    <output id="day" aria-live="polite"></output>
    <p>Each commit records a saved change. A quiet day could mean hours of debugging.</p>
    <a target="_blank" rel="noopener" href="${source}/commits/178ad91733ea434d935f4f3abbe2bd22d231f9dd/">View commit history ↗</a>
  </div>`;
  showDay(0);
}

function showDay(i) {
  for (const bar of visual.querySelectorAll('button')) bar.setAttribute('aria-pressed', Number(bar.dataset.day) === i);
  $('#day').textContent = `April ${13+i} · ${counts[i] || 'No'} commit${counts[i] === 1 ? '' : 's'}`;
}

function labels(code) {
  return [
    code[0] === 'm' ? 'Memory' : 'Project',
    code[1] === 's' ? 'Skipped' : (code[0] === 'm' ? {a:'Age 7', b:'Age 13'} : {a:'8 commits', b:'35 commits'})[code[1]],
    {r:'Real', f:'Fictional', s:'Skipped'}[code[2]]
  ];
}

function results() {
  const you = labels(path);
  const other = friend && labels(friend);
  const conclusion = {r:'You guessed right',f:'A twist',s:'The reveal'}[path[2]];
  story.innerHTML = heading(conclusion, 'I’m real.', 'I’m Max.') + `
    <p>The boy who wondered how games worked grew up to build a tool that asks what changed. These illustrations are imagined. The project is mine.</p>
    <p>${friend ? (friend[0] === path[0] ? 'You started on the same path.' : 'You took different paths, so you saw different clues.') :
    'The chart tells you when I saved my work. It took a memory to tell you why I started.'}</p>
    <div class="actions">
      <button class="choice" data-share>Share my trail ${svg('arrow')}</button>
      <button class="choice" data-reset>${svg('replay')} Start over</button>
    </div>
    <div class="subtle"><button data-back>← Back</button>${projectLink}</div>`;
  visual.innerHTML = `<div class="panel">
    <div class="caps">${friend ? 'Trail comparison' : 'Your trail'}</div>
    <table><thead><tr><th>Step</th><th>You</th>${other ? '<th>Shared trail</th>' : ''}</tr></thead>
    <tbody>${['Start','First guess','Identity'].map((label,i)=> `<tr><th>${label}</th><td>${you[i]}</td>${other ? `<td>${other[i]}</td>` : ''}</tr>`).join('')}</tbody></table>
    <p>${friend ? 'Skipped guesses stay unanswered.' : 'Share your link with a friend. They’ll see your picks alongside theirs after the reveal.'}</p>
    <div id="community"></div>
  </div>`;
  community(path);
}

async function community(code) {
  const panel = $('#community');
  if (!document.body.dataset.poll) return;
  const key = 'mychoice-v1-submitted';
  let voted = false;
  try { voted = !!localStorage.getItem(key); } catch {}
  const report = document.createElement('div');
  report.setAttribute('role','status');
  panel.append(report);
  const submit = document.createElement('button');
  submit.className = 'choice';
  submit.textContent = 'Include my trail anonymously';
  if (!voted) panel.append(submit);
  async function load(save) {
    submit.disabled = true;
    try {
      const request = save ? {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({code})} : {};
      const response = await fetch('./api/trails', request);
      if (!response.ok) throw Error();
      const stats = await response.json();
      if (save) {
        submit.remove();
        try { localStorage.setItem(key,'yes'); } catch {}
      }
      report.replaceChildren();
      if (stats.total) {
        const same = code[0] === 'm' ? stats.memory : stats.total - stats.memory;
        const bar = document.createElement('meter');
        bar.max = stats.total;
        bar.value = same;
        bar.setAttribute('aria-label','Same starting point');
        report.append(`${same} of ${stats.total} submitted trails started like yours.`, bar);
        const answered = stats.real + stats.fictional;
        if (answered >= 5 && code[2] !== 's') {
          const matches = code[2] === 'r' ? stats.real : stats.fictional;
          const identity = document.createElement('p');
          identity.textContent = `${matches} of ${answered} identity guesses matched yours. Skips are excluded.`;
          report.append(identity);
        }
      } else {
        report.textContent = 'Group results appear after five shared responses.';
      }
    } catch { report.textContent = 'Group results are unavailable. Your trail still works.'; }
    finally { submit.disabled = false; }
  }
  submit.onclick = () => load(true);
  await load(false);
}

render(false);
