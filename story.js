const $ = selector => document.querySelector(selector);
const dialog = $('dialog');
const main = $('main');
const counts = [14,12,4,4,0,0,0,1]; // HIDS team commits, UTC author dates, 13–20 April
const graph = {
  start: {
    name: 'Start', tag: 'Inside my mind · 2026', title: ['My story.', 'Your choice.'], art: 'fork',
    text: 'I’m Max. Follow a thought from the first thing I notice to the moment I change my mind.',
    edges: [
      ['inner', 'The inner world', 'Patterns & imagination', 'eye'],
      ['world', 'The world I build', 'Experiments & ideas', 'cube']
    ]
  },
  inner: {
    name: 'The inner world', tag: 'The inner world · A memory', title: ['Behind the', 'screen.'], art: 'memory',
    text: 'At seven, I was playing PC games and wondering what made them work. Looking back, I can see two ways of following that curiosity.',
    note: 'I could look closer at what was there. Or picture something that wasn’t there yet.',
    edges: [['notice','Observation','Look for a pattern'], ['picture','Imagination','Picture another world']]
  },
  world: {
    name: 'The world I build', tag: 'The world I build · The first build', title: ['Take the', 'side panel off.'], art: 'project',
    text: 'Building my first gaming PC gave me a way to test an idea. I could change a part, start a game and look for a difference.',
    note: 'In my Linux lab, that became two questions. Can I make it work? And how will I know if I’m right?',
    edges: [['test','Experimentation','Build a test'],['rethink','Reflection','Challenge a claim']]
  },
  observe: {
    name: 'A field of lights', tag: 'Observe · April 2026', title: ['Where does', 'your eye go?'], art: 'stars',
    text: 'Every light here is one commit, a set of changes saved to our team’s Linux security project. I scattered the lights across the page.',
    note: 'I see little clusters. I also know I chose the positions. What happens when the dates decide where each light belongs?',
    flow: 'count'
  },
  count: {
    name: 'Counting', tag: 'Model · Counting', title: ['Give each light', 'a date.'], art: 'count',
    text: 'Our team recorded 35 commits over eight days. When I sorted them by date, 26 landed in just the first two days.',
    note: 'Now, before I look for a pattern, I ask what put the points next to each other.',
    impact: 'Counting by day taught me to check how a picture was arranged before trusting the pattern.',
    find: ['Group by date','26 commits in the first two days. Three dates with none.','Look at April 17, 18 and 19. Three empty columns opened a different question for me.'],
    edges: [['observer','Follow the pattern'],['evidence','Question the gaps', 'What’s missing?',null,'count']]
  },
  imagine: {
    name: 'Two roads', tag: 'Observe · December 2026', title: ['One road.', 'Two readings.'], art: 'fork',
    text: 'I wanted my portfolio to feel like an interactive film. When I pictured a road dividing in the mountains, I saw a way to draw a choice.',
    note: 'Follow those same lines back toward the foreground. Now two paths are meeting.',
    flow: 'imagery'
  },
  imagery: {
    name: 'Mental imagery', tag: 'Model · My Choice', title: ['A picture', 'you can enter.'], art: 'imagery',
    text: 'In December I took the fork from that image and made it the first decision on this page. The two roads became two ways into my year.',
    note: 'It changed how I think about illustration. A drawing can suggest what a visitor gets to do next.',
    impact: 'Turning the fork into navigation made me look for actions inside my sketches.',
    find: ['Trace the idea','One image became two destinations.','A useful test for the idea was whether each road could lead somewhere the other didn’t.'],
    edges: [['visionary','Stay with the idea'],['experiment','Put it to the test','Cross into the lab',null,'imagery']]
  },
  experiment: {
    name: 'Inside the lab', tag: 'Model · April 2026', title: ['A file has', 'two stories.'], art: 'project',
    text: 'A file can keep its name while every word inside it changes. In April, I worked on HIDS, a team project that monitors a Linux computer.',
    note: 'I used Bash to compare the current state with a saved baseline. First I had to decide what “the same” meant.',
    context: {imagery:'The fork gave a drawing a job. In the lab, I needed a model that could do a job too.'},
    flow: 'hids'
  },
  hids: {
    name: 'HIDS project', tag: 'Test · File integrity', title: ['Same name.', 'Different file?'], art: 'diff',
    text: 'Here’s a small example of the check. Save a fingerprint of a file’s contents, edit one line, then compare the fingerprints.',
    note: 'That answers a narrow question. Did the contents change?',
    impact: 'Writing the check helped me separate what I could detect from what I could explain.',
    find: ['Change one line','The name stayed the same. The contents changed.','The comparison catches the edit. The reason for it is still an open question.'],
    edges: [['reports','Follow the alert'],['psychology','Question the alert','What did I assume?',null,'hids']]
  },
  reports: {
    name: 'Clearer reports', tag: 'Refine · April 2026', title: ['After the', 'alert.'], art: 'report',
    text: 'I cut down noisy checks and rewrote parts of the HIDS reports. I wanted the person reading an alert to know what had changed and where to look.',
    note: 'I used to think about whether a check would fire. I started thinking about the next decision a person would have to make.',
    impact: 'Rewriting alerts moved my attention from the code to the person reading its output.',
    flow: 'builder'
  },
  reflect: {
    name: 'Behind a click', tag: 'Observe · December 2026', title: ['How much can', 'a click say?'], art: 'memory',
    text: 'While making My Choice, I had a tempting idea. Could the first path you took tell me what kind of person you are?',
    note: 'Maybe the words drew you in. Maybe you liked the picture. I can see the choice. I can’t see the motive.',
    impact: 'Designing the endings taught me to describe a route without claiming to know the visitor.',
    flow: 'psychology'
  },
  psychology: {
    name: 'Two explanations', tag: 'Model · An interpretation', title: ['A convincing', 'explanation.'], art: 'claims',
    text: 'Imagine asking an AI to explain a blank stretch in our April project history. “The team took a break” sounds plausible. So does “They spent days fixing one bug.”',
    note: 'I try to hold both possibilities in mind long enough to ask what evidence could separate them.',
    context: {hids:'A changed file could be a planned edit or a mistake. That same uncertainty turns up in the team’s history.'},
    flow: 'evidence'
  },
  evidence: {
    name: 'Evidence', tag: 'Test · April 2026', title: ['Three quiet', 'days.'], art: 'chart',
    text: 'Our HIDS history shows no commits on April 17, 18 or 19. Select any day to see what the record actually contains.',
    note: 'If I wanted to know how those days were spent, I’d need another source. A count of commits can’t answer a question about hours.',
    context: {count:'You found a gap by grouping the lights. Now try to explain it without adding facts.'},
    impact: 'The gaps in the record reminded me to separate an observation from my explanation for it.',
    flow: 'thinker'
  },
  observer: {name:'The Observer', meaning:'Finding structure in complexity.', question:'What pattern would disappear if you arranged the same details another way?', again:'imagine'},
  visionary: {name:'The Visionary', meaning:'Creating possibilities.', question:'What else on this page could turn into a choice?', again:'observe'},
  builder: {name:'The Builder', meaning:'Turning ideas into reality.', question:'What would you change after watching someone use what you built?', again:'reflect'},
  thinker: {name:'The Thinker', meaning:'Questioning assumptions.', question:'Which explanation did you believe first? What could change your mind?', again:'experiment'}
};

const icons = {
  eye: '<path d="M2 12Q12 -3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  cube: '<path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5m-9 5v10M7.5 4.5l9 5"/>',
  arrow: '<path d="M3 12h17m-6-6 6 6-6 6"/>'
};
const svg = key => `<svg aria-hidden="true" viewBox="0 0 24 24">${icons[key]}</svg>`;
const captions = {
  fork: 'Two golden paths winding away from a figure under the moon.',
  memory: 'A child playing a game set in the same mountains.',
  imagery: 'The paths rise from an open sketchbook as a paper landscape.',
  project: 'A shield of golden light above a laptop.'
};

function lights(grouped) {
  let index = 0;
  const points = counts.flatMap((n,day) => Array.from({length:n}, (_,row) => {
    const k = ++index;
    const angle = k * 2.4;
    const radius = Math.sqrt(k)*6.9;
    const x = 50 + radius*Math.cos(angle) + 4*Math.sin(k);
    const y = 49 + radius*Math.sin(angle) + 4*Math.cos(k*3);
    return `<i style="--x:${x}%;--y:${y}%;--column:${(day+.5)*12.5}%;--row:${86-row*5.7}%;--delay:${k*9}ms"></i>`;
  })).join('');
  return `<div class="lights ${grouped?'grouped':''}" role="img" aria-label="35 team commits">
    ${points}<div class="axis">${counts.map((_,i)=>`<span>${i+13}</span>`).join('')}</div>
  </div>`;
}

function artwork(id,found) {
  const {art} = graph[id];
  if (captions[art]) {
    const sketch = art === 'imagery' && found;
    return `<div class="picture ${sketch?'sketch':''}">
      <img src="assets/${art}.webp" alt="${captions[art]}">
      ${sketch ? '<div class="fork-map"><span>The inner world</span><span>The world I build</span></div>' : ''}
    </div>`;
  }
  if (art === 'stars') return lights(false);
  let body;
  switch (art) {
    case 'count':
      body = `<div class="caps">HIDS · 35 team commits</div>${lights(found)}<p>${found?'April 13–20, 2026 · UTC':'One light per commit · Positions imagined'}</p>`;
      break;
    case 'chart':
      body = `<div class="caps">HIDS · Team history</div><h2>35 commits in 8 days</h2>
      <div class="bars">${counts.map((n,i)=>`<button data-day="${i}" aria-label="April ${i+13}, ${n} commits" aria-pressed="${i===4}"><i style="height:${n/14*75}%"></i>${i+13}</button>`).join('')}</div>
      <output aria-live="polite">April 17 · No commits</output>`;
      break;
    case 'diff':
      body = `<div class="caps">Illustration · File comparison</div>
      <div class="sample">Saved · notes.txt<code>chapter = one</code></div>
      <div class="sample">Current · notes.txt<code>chapter = <em>${found?'two':'one'}</em></code></div>
      <output>${found?'Contents differ':'Contents match'}</output>`;
      break;
    case 'report':
      body = `<div class="caps">Illustration · Report wording</div>
        <div class="sample">Before<h2>Change detected</h2></div>
        <div class="sample">After<h2>notes.txt changed</h2><p>Compare the current file with its saved copy. The cause is unknown.</p></div>`;
      break;
    case 'claims':
      body = `<div class="caps">A thought experiment</div><h2>No commits</h2>
        <div class="split">${svg('arrow')}${svg('arrow')}</div>
        <div class="possibilities"><span>Time off?</span><span>Debugging?</span></div><p>Two guesses about the same three days.</p>`;
      break;
  }
  return `<div class="panel">${body}</div>`;
}

graph.games = {name:'Six activities', edges:activityIds.map(id=>[id,activities[id].name])};
graph.start.edges.push(['games','Explore the six activities']);
for (const id of activityIds) graph[id] = {name:activities[id].name, game:true};
// Accept routes shared before activities were added.
const oldExits = {inner:['observe','imagine'],world:['experiment','reflect']};

const opening = () => [{id:'start'}];
let trail = opening();
let current = 0;
let showingQuestion = false;
const discovered = (steps,id) => steps.some(step=>step.id === id && step.found);
function exits(steps) {
  const {id,pick} = steps.at(-1);
  const node = graph[id];
  if (node.game) {
    if (pick == null) return [];
    const game = activities[id];
    const move = game.moves[pick];
    const story = move?.story || game.skip;
    const next = [move?.next,...activityIds].find(key=>key && !steps.some(step=>step.id===key));
    const edges = [[story,graph[story].name,storyTeasers[story]]];
    if (next) edges.push([next,activities[next].name,activities[next].prompt]);
    return edges;
  }
  return (node.edges || []).filter(edge => !edge[4] || discovered(steps,edge[4]));
}

const storyTeasers = {
  observe:'Watch the same details make a different pattern.',
  count:'See what emerges when the lights line up.',
  imagine:'Follow an image into a possible world.',
  imagery:'See how a picture became a choice.',
  experiment:'Take this idea into the Linux lab.',
  hids:'See how the file comparison works.',
  reflect:'Ask what a click can really tell us.',
  psychology:'Put two explanations side by side.',
  evidence:'Read what the April record can tell us.'
};

function decode(hash) {
  if (!hash.startsWith('#trail=') || hash.length > 240) return null;
  const steps = [];
  for (const token of hash.slice(7).split('.')) {
    const match = /^([a-z]+)(?:-([012s]))?(~)?$/.exec(token);
    if (!match) return null;
    const id = match[1];
    const pick = match[2] && (match[2] === 's' ? 's' : Number(match[2]));
    const found = !!match[3];
    const previous = graph[steps.at(-1)?.id];
    if (!Object.hasOwn(graph,id) || (found && !graph[id].find) || !!graph[id].game !== (pick != null)) return null;
    const legacy = oldExits[steps.at(-1)?.id]?.includes(id);
    if (activities[id] && steps.some(step=>step.id===id)) return null;
    if (!previous ? id !== 'start' : !legacy && previous.flow !== id && !exits(steps).some(edge => edge[0] === id)) return null;
    steps.push({id,found,pick});
  }
  return graph[steps.at(-1)?.id]?.meaning ? steps : null;
}

function pathList(steps,interactive = false) {
  return `<ol class="route-list">${steps.map(({id,found,pick},i) => {
    const node = graph[id];
    const label = interactive ? `<button data-index="${i}">${node.name}</button>` : node.name;
    const detail = found ? node.find[1] : pick === 's' ? 'Skipped' : activities[id]?.moves[pick]?.label;
    return `<li>${label}${detail ? `<small>${detail}</small>` : ''}</li>`;
  }).join('')}</ol>`;
}

function answer(index,raw) {
  const step = trail[index];
  const pick = raw === 'skip' ? 's' : Number(raw);
  if (step.pick !== pick) {
    trail = [...trail.slice(0,index), {...step,pick}];
  }
  go(index, {phase:'reveal'});
  chime();
}

function portfolio(steps) {
  const entries = steps.filter(s => activities[s.id]?.moves[s.pick]);
  if (!entries.length) return '<p>Thank you for following my story. Your trail is a record of what you explored.</p>';
  const votes = {};
  const reflections = entries.map(({id,pick})=>{
    const game = activities[id];
    const move = game.moves[pick];
    votes[move.role] = (votes[move.role] || 0) + 1;
    return `<article class="pair">
      <div class="caps">${game.name} · ${move.role}</div>
      <p><strong>You · ${move.lens}</strong><br>${move.meaning}</p>
      <p><strong>Max · ${projects[id].title}</strong><br>${projects[id].thought}</p>
    </article>`;
  }).join('');
  const leaders = Object.keys(votes).filter(role=>votes[role] === Math.max(...Object.values(votes)));
  const title = leaders.length === 1 ? leaders[0] : 'Integrator';
  const lenses = entries.map(({id,pick})=>
    `<span><svg viewBox="0 0 24 24" aria-hidden="true">${activities[id].icon}</svg>${activities[id].moves[pick].lens}</span>`).join('');
  return `<div class="personal">
    <div class="caps">Your portfolio · Trail title</div>
    <h3>The ${title}</h3>
    <div class="lenses">${lenses}</div>
    <p>${leaders.length>1 ? 'A tie between different approaches gives this trail the title Integrator.' : 'The most frequent approach in your choices gives this trail its title.'} Skips don’t count.</p>
    <details><summary>Compare our perspectives</summary>${reflections}</details>
    <p>Thank you for exploring my year with me.</p>
  </div>`;
}

function ending(steps) {
  const outcome = graph[steps.at(-1).id];
  const shared = decode(location.hash);
  const impacts = steps.map(step => graph[step.id].impact).filter(Boolean);
  const project = steps.findLast(step => activities[step.id])?.id || 'test';
  return `<div class="copy">
    <div class="tag">Your ending</div>
    <h2 class="display">The <em>${outcome.name.slice(4)}</em></h2>
    <p class="meaning">${outcome.meaning}</p>
    ${portfolio(steps)}
    <div class="actions">
      <button class="choice" data-share>Share my trail ${svg('arrow')}</button>
      <button class="choice" data-map>Explore route map ${svg('arrow')}</button>
    </div>
    <div class="subtle"><button data-reset>↺ Start over</button>${shared?'<button data-compare>Compare trails →</button>':''}<button data-library>All projects ↗</button></div>
  </div>
  <div class="panel recap">${routeMap(steps)}</div>
  <div class="final-project">
    <div class="caps">Max’s portfolio</div>
    ${projectCard(project)}
    <details class="reflection"><summary>What I took from this path</summary>
    ${impacts.map(impact => `<p>${impact}</p>`).join('')}
    <p>${outcome.question}</p></details>
  </div>`;
}

function routeMap(steps, expand = false) {
  const lastDecision = steps.findLastIndex((step,index)=>activities[step.id] ||
    exits(steps.slice(0,index+1)).length > 1);
  return `<div class="route-map">
    <div class="caps">Your route</div>
    <p class="map-key"><span>◆ Taken</span><span>◇ Available alternatives</span></p>
    <ol>${steps.map((step,index)=>{
      const {id,pick,found} = step;
      const node = graph[id];
      const game = activities[id];
      const detail = found ? node.find[1] : pick === 's' ? 'Skipped' : game?.moves[pick]?.label;
      const exitsHere = exits(steps.slice(0,index+1)).filter(([target])=>target !== steps[index+1]?.id);
      const paths = exitsHere.map(([target,title])=>
        `<li><button data-fork="${index}" data-again="${target}">${title} <span aria-hidden="true">→</span></button></li>`);
      if (game) {
        game.moves.forEach((move,answerIndex)=>{
          if (pick !== answerIndex) paths.push(`<li><button data-map-answer="${answerIndex}" data-from="${index}">${move.label} <small>${graph[move.story].name}</small></button></li>`);
        });
      }
      const alternatives = paths.length ? `<details ${expand && index === lastDecision ? 'open' : ''}><summary>${paths.length} other ${paths.length === 1 ? 'path' : 'paths'}</summary>
        <ul>${paths.join('')}</ul></details>` : '';
      return `<li class="map-stop">
        <button data-index="${index}" class="map-node"><span>${node.name}</span>${detail?`<small>${detail}</small>`:''}</button>
        ${alternatives}
      </li>`;
    }).join('')}</ol>
  </div>`;
}

function options(steps) {
  const node = graph[steps.at(-1).id];
  if (node.flow) return `<button class="continue" data-next>${graph[node.flow].name} &nbsp; →</button>`;
  const games = node === graph.start ? '<button class="continue" data-to="games">Explore six visual activities &nbsp; →</button>' : '';
  return `<div class="actions">${exits(steps).filter(([id])=>id!=='games').map(([id,title,caption,icon])=>`
    <button class="choice" data-to="${id}">${icon?svg(icon):''}
      <span>${title}${caption?`<small>${caption}</small>`:''}</span>${svg('arrow')}
    </button>`).join('')}</div>${games}`;
}

function scene(steps) {
  const {id,found} = steps.at(-1);
  const node = graph[id];
  const section = document.createElement('section');
  section.id = id;
  section.tabIndex = -1;
  section.setAttribute('aria-label',node.name);
  if (id === 'games') {
    section.innerHTML = activityMenu();
    return section;
  }
  if (node.game) {
    const {pick} = steps.at(-1);
    section.className = 'activity';
    section.classList.toggle('revealed',pick != null && !showingQuestion);
    section.innerHTML = pick == null || showingQuestion ? gameView(id,pick) : reveal(steps);
    return section;
  }
  if (node.meaning) {
    section.className = 'conclusion';
    section.innerHTML = ending(steps);
    return section;
  }
  const context = Object.keys(node.context || {}).find(key=>discovered(steps,key));
  const heading = id === 'start' ? 'h1' : 'h2';
  section.innerHTML = `<div class="copy">
    <div class="tag">${node.tag}</div>
    <${heading} class="display">${node.title[0]}<br><em>${node.title[1]}</em></${heading}>
    ${context ? `<p class="context">${node.context[context]}</p>` : ''}
    <p>${node.text}</p>${node.note ? `<p>${node.note}</p>` : ''}
    ${node.find ? `<div class="discovery" aria-live="polite">${found?`<p>${node.find[2]}</p>`:`<button data-discover>＋ ${node.find[0]}</button>`}</div>`:''}
    <div class="directions">${options(steps)}</div>
    ${id === 'start' ? '<p class="motif">Observe → Model → Test → Refine</p>' : ''}
    ${id === 'start' && decode(location.hash) ? '<p class="context">A friend shared a trail. Compare it with yours at the end.</p>' : ''}
  </div>
  <div class="visual">${artwork(id,found)}</div>`;
  return section;
}

function updateControls() {
  const recent = trail.slice(Math.max(0,current-2),current+1);
  $('#trail-preview').textContent = current > 0 ? recent.map(({id})=>graph[id].name).join(' → ') : 'Visit scenes to build your route.';
  $('#position').textContent = graph[trail[current].id].name;
  $('#back').disabled = current === 0;
}

function render(direction = 'forward') {
  const activeSection = scene(trail.slice(0,current+1));
  activeSection.dataset.transition = direction;
  main.replaceChildren(activeSection);
  main.scrollTop = 0;
  const next = trail[current+1]?.id;
  for (const button of activeSection.querySelectorAll('[data-to]')) {
    button.setAttribute('aria-pressed',button.dataset.to === next);
  }
  updateControls();
  activeSection.focus({preventScroll:true});
}

function go(index, {phase, record = true} = {}) {
  if (!trail[index]) return;
  dialog.close();
  const direction = index < current || phase === 'question' ? 'back' : 'forward';
  current = index;
  showingQuestion = phase === 'question';
  if (record) history.pushState({trail,index,showingQuestion},'');
  render(direction);
}

function branch(index,id) {
  const prefix = trail.slice(0,index+1);
  const node = graph[prefix.at(-1)?.id];
  if (!node || (node.flow !== id && !exits(prefix).some(edge=>edge[0] === id))) return;
  if (trail[index+1]?.id !== id) trail = [...prefix,{id}];
  go(index+1);
  chime();
}

function discover(index) {
  const step = trail[index];
  trail = trail.map((item,position) => position === index ? {...item,found:true} : item);
  const section = main.firstElementChild;
  const node = graph[step.id];
  if (step.id === 'count') {
    section.querySelector('.lights').classList.add('grouped');
    section.querySelector('.panel p').textContent = 'April 13–20, 2026 · UTC';
  } else section.querySelector('.visual').innerHTML = artwork(step.id,true);
  section.querySelector('.discovery').innerHTML = `<p>${node.find[2]}</p>`;
  section.querySelector('.directions').innerHTML = options(trail.slice(0,index+1));
  history.replaceState({trail,index},'');
  section.querySelector('.discovery p').tabIndex = -1;
  section.querySelector('.discovery p').focus();
  chime();
}

function openDialog(title, html) {
  $('#dialog-title').textContent = title;
  $('#content').innerHTML = html;
  dialog.showModal();
}
$('#close').onclick = () => dialog.close();
$('#trail').onclick = () => {
  openDialog('Your trail',routeMap(trail));
};

function openShare(atEnd = false) {
  const url = new URL(location.href);
  const complete = atEnd || graph[trail[current].id].meaning;
  url.hash = complete ? 'trail='+trail.map(step=>step.id+(step.pick != null ? '-'+step.pick : '')+(step.found?'~':'')).join('.') : '';
  if (!['http:', 'https:'].includes(url.protocol) || ['localhost','127.0.0.1'].includes(url.hostname)) {
    url.href = 'https://maxcioan.github.io/Mychoice/' + url.hash;
  }
  openDialog(complete ? 'Share your trail' : 'Share the story',
    `<p>${complete ? 'Your friend can compare your route and discoveries with theirs at the end.' : 'Invite someone to choose their own path. You can share your trail at the end.'}</p>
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
$('#share').onclick = () => openShare();


let audio;
let sound = false;
function chime() {
  if (!sound) return;
  [220,330,440,554.37].slice(0, current+1).forEach((freq,i) => {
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


function restart() {
  trail = opening();
  go(0);
}

document.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  const d = button.dataset;
  const index = current;
  if (d.answer != null) answer(index,d.answer);
  else if (d.mapAnswer != null) {
    dialog.close();
    answer(Number(d.from),d.mapAnswer);
  }
  else if ('question' in d) go(index,{phase:'question'});
  else if ('back' in d) go(index-1);
  else if ('map' in d) openDialog('Explore your route',routeMap(trail,true));
  else if ('library' in d) openDialog('My portfolio',activityIds.map(projectCard).join(''));
  else if ('history' in d) openDialog('Inside HIDS',hidsStory());
  else if (d.to) branch(index,d.to);
  else if ('next' in d) branch(index,graph[trail[index].id].flow);
  else if ('discover' in d) discover(index);
  else if ('index' in d) go(+d.index);
  else if ('fork' in d) branch(+d.fork,d.again);
  else if ('share' in d) openShare(true);
  else if ('reset' in d) restart();
  else if ('compare' in d) {
    const other = decode(location.hash);
    if (other) openDialog('Two trails', `<p>Your route</p>${pathList(trail)}<p>Shared route</p>${pathList(other)}`);
  } else if ('day' in d) {
    const bars = button.closest('.bars');
    for (const bar of bars.children) bar.setAttribute('aria-pressed',bar===button);
    const n = counts[d.day];
    bars.nextElementSibling.textContent = `April ${+d.day+13} · ${n || 'No'} commit${n === 1 ? '' : 's'}`;
  }
});

document.addEventListener('keydown', event => {
  if (dialog.open || event.altKey || event.ctrlKey || event.metaKey || event.repeat) return;
  if (event.key === 'ArrowLeft' && current > 0) go(current-1);
  if (event.key === 'ArrowRight' && current < trail.length-1) go(current+1);
  if (/^[1-6]$/.test(event.key)) {
    const active = main.firstElementChild;
    const options = active.querySelectorAll('.answers button, [data-to]');
    options[+event.key-1]?.click();
  }
});
history.scrollRestoration = 'manual';
window.addEventListener('popstate',event=>{
  trail = event.state?.trail || opening();
  go(event.state?.index || 0,{phase:event.state?.showingQuestion ? 'question' : undefined,record:false});
});
history.replaceState({trail,index:0},'');
render();
