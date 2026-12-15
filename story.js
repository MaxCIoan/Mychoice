const $ = selector => document.querySelector(selector);
const story = $('#story');
const visual = $('#visual');
const dialog = $('dialog');
const chapters = ['Start', 'Guess', 'Topic', 'Explore', 'Identity', 'Reveal'];
const lastStep = chapters.length - 1;
const source = 'https://github.com/MaxCIoan/HIDS-Project';
// Earlier shared links contain only the opening choice, first guess and identity.
const sharedPath = () => /^#([mp](?:[abcs][abc][abcs]|[abs])[rfs])$/.exec(location.hash)?.[1] || '';
let friend = sharedPath();
const counts = [14, 12, 4, 4, 0, 0, 0, 1]; // UTC author dates, 13–20 April
let path = '';
const icons = {
  memory: '<path d="M8 5h8c3 0 4 2 5 6l1 5c.6 3.3-2.5 4.5-4.3 2.5L15 16H9l-2.7 2.5C4.5 20.5 1.4 19.3 2 16l1-5c1-4 2-6 5-6Z"/><path d="M6 11h4m-2-2v4m7-1h.1m2-2h.1"/>',
  trophy: '<path d="M6 3h12v5a6 6 0 0 1-12 0ZM6 5H2v2a5 5 0 0 0 5 5m11-7h4v2a5 5 0 0 1-5 5m-5 2v4m-5 3h10m-8 0 1-3h4l1 3"/>',
  arrow: '<path d="M3 12h17m-6-6 6 6-6 6"/>'
};
const svg = key => `<svg aria-hidden="true" viewBox="0 0 24 24">${icons[key]}</svg>`;
const choose = (key, label, icon, caption) => `
  <button class="choice" data-choice="${key}">
    ${icon ? svg(icon) : ''}<span>${label}${caption ? `<small>${caption}</small>` : ''}</span>${svg('arrow')}
  </button>`;
const heading = (tag, line, accent) => `<div class="tag">${tag}</div>
  <h1 id="title" tabindex="-1">${line}<br><em>${accent}</em></h1>`;
const skip = '<div class="subtle"><button data-back>← Back</button><button data-choice="s">Skip →</button></div>';
const projectLink = `<a href="${source}" target="_blank" rel="noopener">Explore HIDS on GitHub ↗</a>`;

function intro() {
  story.innerHTML = heading('An interactive portfolio', 'My story.', 'Your choice.') + `
    <p>${friend ? 'A friend shared their trail. Choose your own path and compare your answers at the end.' :
      'Would you like to see how I got into computers or what I’ve built since then?'}</p>
    <div class="actions">
      ${choose('m', 'Memory', 'memory', 'Games & my first PC')}
      ${choose('p', 'Achievements', 'trophy', 'My Linux security lab')}
    </div>`;
}

function render(focus = true) {
  const step = path.length;
  const memory = path[0] === 'm';
  document.body.dataset.route = step ? (memory ? 'memory' : 'achievements') : '';
  const chart = !memory && (step === 4 || (step === 3 && path[2] === 'b'));
  document.body.dataset.view = step === 0 ? 'start' : step === lastStep ? 'result' :
    chart ? 'chart' : memory ? 'memory' : 'project';
  visual.hidden = !chart && step !== lastStep;
  visual.replaceChildren();
  [intro, firstGuess, fork, explore, identity, results][step](memory);
  if (chart) drawChart();
  $('#count').innerHTML = `<b>0${step+1}</b> / 0${chapters.length}`;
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
  const complete = path.length === lastStep;
  url.hash = complete ? path : '';
  if (!['http:', 'https:'].includes(url.protocol) || ['localhost','127.0.0.1'].includes(url.hostname)) {
    url.href = 'https://maxcioan.github.io/Mychoice/' + url.hash;
  }
  openDialog(complete ? 'Share your trail' : 'Share the story',
    `<p>${complete ? 'This link includes your choices. Your friend can compare them with theirs at the end.' : 'Invite someone to choose their own path. You can share your answers after the reveal.'}</p>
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
  if (data.route) travel(data.route);
  else if (data.choice) travel(path + data.choice);
  else if (data.step !== undefined) travel(path.slice(0,Number(data.step)));
  else if ('back' in data) travel(path.slice(0,-1));
  else if ('reset' in data) travel('');
  else if ('share' in data) openShare();
  else if (data.day !== undefined) showDay(Number(data.day));
});
document.addEventListener('keydown', e => {
  if (dialog.open || e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
  if (e.key === 'ArrowLeft' && path && !e.target.closest('.bars')) travel(path.slice(0,-1));
  if (['1','2','3'].includes(e.key)) story.querySelectorAll('.actions [data-choice]')[Number(e.key)-1]?.click();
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

const routes = {
  m: {
    name: 'Memory', title: ['My first', 'games.'],
    intro: 'I came for the games. I stayed because I wanted to know what made them run.',
    question: 'How old was I when I started wondering how computers worked?',
    options: ['Age 7', 'Age 13', 'Age 16'], correct: 'a',
    reveal: ['I was', 'seven.'],
    detail: 'That question followed me from building my first gaming PC to experimenting with a computer small enough to fit in my hand.',
    fork: 'Which memory should we open?', choices: ['My gaming PC', 'Raspberry Pi', 'Favorite film'],
    topics: {
      a: {
        title: ['My first', 'PC build.'],
        intro: 'Building my own PC turned “make it faster” into a much better question. Which part is slowing me down?',
        question: 'Imagine a game runs smoothly but takes forever to load from a hard drive. What would you upgrade first?',
        options: ['Graphics card', 'Storage', 'Cooling'], correct: 'b',
        reveal: ['A faster', 'drive.'],
        detail: 'I’d try a solid-state drive. The clue was the wait before the game started. Once it loaded, the graphics were fine.',
        ending: 'You followed me inside my first gaming PC. I still like that moment when a vague problem becomes a question I can actually test.'
      },
      b: {
        title: ['A tiny', 'computer.'],
        intro: 'The Raspberry Pi gave me a place to try things, break them and start again. Even installing the operating system became an experiment.',
        question: 'Which operating system also became the home of my security lab?',
        options: ['Windows', 'macOS', 'Linux'], correct: 'c',
        reveal: ['I chose', 'Linux.'],
        detail: 'With Linux I could watch files and services change as I worked. Later, I built a tool to keep track of those changes.',
        ending: 'You picked the little board that let me experiment. The same curiosity led me to build a Linux monitor of my own.'
      },
      c: {
        title: ['A film', 'I remember.'],
        intro: 'Games got me interested in computers. One film put a question about identity at the center of that interest.',
        question: 'Which tech film did I pick as my favorite?',
        options: ['Who Am I', 'The Matrix', 'Tron'], correct: 'a',
        reveal: ['Who', 'Am I?'],
        detail: 'My favorite is “Who Am I: No System Is Safe.” It leaves me wondering how much a screen can tell you about someone.',
        ending: 'You reached my favorite film and its question about identity. My memories are real, even when the scenes on screen are imagined.'
      }
    }
  },
  p: {
    name: 'Achievements', title: ['My Linux', 'monitor.'],
    intro: 'I built HIDS, a tool that spots changes on a Linux computer. Each time I saved a set of changes to GitHub, it left a record called a commit.',
    question: 'How many commits did I make from April 13 to 20, 2026?',
    options: ['8 commits', '35 commits', '60 commits'], correct: 'b',
    reveal: ['35 commits', 'in 8 days.'],
    detail: 'I made the alerts easier to read and cut down on noise. The history of the build tells another story about how the work unfolded.',
    fork: 'Which part would you like to explore?', choices: ['Better alerts', 'Commit chart', 'Time spent'],
    topics: {
      a: {
        title: ['An alert', 'worth reading.'],
        intro: 'I wanted my monitor to tell me when a file changed. Imagine it checks the file at noon and again at midnight.',
        question: 'What should it keep from the first check to spot a change?',
        options: ['File name', 'File fingerprint', 'Folder name'], correct: 'b',
        reveal: ['A digital', 'fingerprint.'],
        detail: 'A file can keep its name even when its contents change. Comparing fingerprints helped me find changes worth reporting.',
        ending: 'You followed the work behind the alerts. The improvement I care about most is how quickly someone can see what changed.'
      },
      b: {
        title: ['Read the', 'chart.'],
        intro: 'Each bar shows how many commits I made that day. Select a date to see its count.',
        question: 'On how many of the eight days did I record at least one commit?',
        options: ['3 days', '5 days', '8 days'], correct: 'b',
        reveal: ['Five days', 'with commits.'],
        detail: 'April 17, 18 and 19 have no commits. The chart can’t tell you if I spent those days debugging or took a break.',
        ending: 'You read the gaps in the chart. Five dates have commits, but the history alone can’t measure the time or effort behind them.'
      },
      c: {
        title: ['What can', 'we measure?'],
        intro: 'A single commit could fix a typo or save an entire day’s work.',
        question: 'What can 35 commits tell you for sure?',
        options: ['Hours worked', 'Bugs fixed', 'Changes saved'], correct: 'c',
        reveal: ['35 sets', 'of changes.'],
        detail: 'The history counts saved versions. It takes a closer look at each one to understand what I improved.',
        ending: 'You explored what the numbers leave out. For me, the achievement was getting a Linux monitor to explain what changed.'
      }
    }
  }
};

function ask(title, text, question, options, keys = 'abc', note = '') {
  const route = routes[path[0]];
  story.innerHTML = heading(route.name + (note ? ' · ' + note : ''), ...title) + `
    <p>${text}</p>
    <p><strong>${question}</strong></p>
    <div class="actions ${options.length === 3 ? 'three' : ''}">
      ${options.map((option,i) => choose(keys[i],option)).join('')}
    </div>${path.length === 2 ? '<div class="subtle"><button data-back>← Back</button></div>' : skip}`;
}

function feedback(answer, correct) {
  return answer === correct ? 'You got it' : 'The answer';
}

function firstGuess() {
  const route = routes[path[0]];
  ask(route.title,route.intro,route.question,route.options);
}

function fork() {
  const route = routes[path[0]];
  ask(route.reveal,route.detail,route.fork,route.choices,'abc',feedback(path[1],route.correct));
}

function explore() {
  const topic = routes[path[0]].topics[path[2]];
  ask(topic.title,topic.intro,topic.question,topic.options);
}

function identity() {
  const topic = routes[path[0]].topics[path[2]];
  ask(topic.reveal,topic.detail,'Is Max a real person or a character invented for this story?',
    ['A real person', 'A character'],'rf',feedback(path[3],topic.correct));
}

function drawChart() {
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

function labels(code, legacy = false) {
  const route = routes[code[0]];
  if (!route) return [];
  const pick = (options,key) => key === 's' ? 'Skipped' : options?.['abc'.indexOf(key)];
  return [
    route.name,
    pick(route.options,code[1]),
    legacy ? '—' : pick(route.choices,code[2]),
    legacy ? '—' : pick(route.topics[code[2]]?.options,code[3]),
    {r:'Real', f:'Character', s:'Skipped'}[legacy ? code[2] : code[4]]
  ];
}

function results(memory) {
  const route = routes[path[0]];
  const you = labels(path);
  const other = friend && labels(friend, friend.length === 3);
  const conclusion = {r:'You guessed right',f:'The answer',s:'The reveal'}[path[4]];
  const next = memory ? 'p' : 'm';
  story.innerHTML = heading(route.name + ' · ' + conclusion, 'I’m real.', 'I’m Max.') + `
    <p>${route.topics[path[2]].ending}</p>
    <p>${friend ? (friend[0] === path[0] ? 'You started on the same path. See where your choices led.' : 'You took different paths, so you saw different questions.') :
    memory ? 'Want to see what I built with that curiosity?' : 'Want to find out where it all started?'}</p>
    <div class="actions">
      <button class="choice" data-share>Share my trail ${svg('arrow')}</button>
      <button class="choice" data-route="${next}">Try ${routes[next].name} ${svg('arrow')}</button>
    </div>
    <div class="subtle"><button data-back>← Back</button><button data-reset>Start over</button>${projectLink}</div>`;
  visual.innerHTML = `<div class="panel">
    <div class="caps">${friend ? 'Trail comparison' : 'Your trail'}</div>
    <table><thead><tr><th>Step</th><th>You</th>${other ? '<th>Shared trail</th>' : ''}</tr></thead>
    <tbody>${['Path','First guess','Topic','Second guess','Identity'].map((label,i)=> `<tr><th>${label}</th><td>${you[i]}</td>${other ? `<td>${other[i]}</td>` : ''}</tr>`).join('')}</tbody></table>
    <p>${friend.length === 3 ? 'A dash means the earlier story didn’t include that question.' : friend ? 'Share your trail to send your choices back.' : 'Share your link with a friend. They’ll see your picks alongside theirs after the reveal.'}</p>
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
        if (answered >= 5 && code.at(-1) !== 's') {
          const matches = code.at(-1) === 'r' ? stats.real : stats.fictional;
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
