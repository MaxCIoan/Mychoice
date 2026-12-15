// Each move has its own lens, interpretation, story destination and optional follow-up.
function move(label, lens, role, meaning, story, next) {
  return {label, lens, role, meaning, story, next};
}

const activities = {
  notice: {
    name:'Observation', prompt:'What do you notice first?', theme:'Attention and patterns',
    icon:'<path d="M2 12Q12 -3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    question:'What do you see?', skip:'observe',
    mine:'In the HIDS lab, I needed a picture of “normal” before a single change could stand out.',
    moves:[
      move('A repeating pattern','Structure','Architect','You saw the rhythm of four rows.','observe','reason'),
      move('A difference','Contrast','Analyst','One diamond broke the pattern.','experiment','test'),
      move('A collection of objects','Counting','Explorer','Seven across, four down. You saw 28 objects.','count','interpret')
    ]
  },
  interpret: {
    name:'Interpretation', prompt:'What meaning do you give it?', theme:'Information and meaning',
    icon:'<path d="M3 8V3h5m8 0h5v5M3 16v5h5m8 0h5v-5M4 12q8-11 16 0-8 11-16 0Z"/><circle cx="12" cy="12" r="2"/>',
    question:'What could this line represent?', skip:'psychology',
    mine:'When I look at our April commit history, I need to know what each mark represents before I can explain a peak.',
    moves:[
      move('A mountain range','Association','Creator','The peaks became a landscape.','imagine','picture'),
      move('A chart of activity','Measurement','Analyst','You added axes. The labels are still unknown.','observe','rethink'),
      move('A route through a map','Direction','Explorer','You turned peaks into stops along a route.','imagery','reason')
    ]
  },
  picture: {
    name:'Imagination', prompt:'What could this become?', theme:'Possibilities and creativity',
    icon:'<path d="M9 18c0-5-4-5-4-10a7 7 0 0 1 14 0c0 5-4 5-4 10ZM10 21h4"/>',
    question:'Connect these five lights.', skip:'imagine',
    mine:'For My Choice, I imagined two roads in a landscape. The fork became the way you entered this story.',
    moves:[
      move('Draw a constellation','Association','Creator','One line gave five lights a shape.','imagine','interpret'),
      move('Draw two paths','Branching','Architect','One light became a crossing.','imagery','reason'),
      move('Build a network','Connections','Integrator','The outer loop keeps the lights connected.','experiment','test')
    ]
  },
  reason: {
    name:'Reasoning', prompt:'How would you approach the problem?', theme:'Logic and relationships',
    icon:'<path d="M12 4q-5-5-7 2-6 5 0 10 0 6 7 4 7 2 7-4 6-5 0-10-2-7-7-2v16M5 6l3 3m11-3-3 3M5 16l3-3m11 3-3-3"/>',
    question:'Where would you put the next light?', skip:'experiment',
    mine:'When writing a check in Bash, I have to state the rule clearly enough for a computer to repeat it.',
    moves:[
      move('On the left','Sequence','Analyst','One more quarter turn puts it on the left.','experiment','test'),
      move('Back at the top','Repetition','Architect','A three-frame loop brings it back to the top.','observe','notice'),
      move('I need another clue','Uncertainty','Explorer','Another frame could separate a loop from a rotation.','psychology','rethink')
    ]
  },
  test: {
    name:'Experimentation', prompt:'How would you test your idea?', theme:'Evidence and implementation',
    icon:'<path d="M8 3h8m-6 0v7L3 20q0 1 2 1h14q2 0 2-1l-7-10V3M7 15h10"/>',
    question:'Two copies of a file. What would you compare?', skip:'experiment',
    mine:'In HIDS I used a saved fingerprint of the contents. A file can keep its name and size after an edit.',
    moves:[
      move('Their names','Identity','Explorer','Same name. The contents are still unknown.','experiment','notice'),
      move('Their sizes','Measurement','Analyst','“One” and “two” take up the same space.','hids','reason'),
      move('Their contents','Direct comparison','Builder','You found the edit. “One” became “two”.','hids','rethink')
    ]
  },
  rethink: {
    name:'Reflection', prompt:'Would you reconsider your conclusion?', theme:'Learning and adaptation',
    icon:'<circle cx="6" cy="5" r="3"/><circle cx="18" cy="19" r="3"/><path d="M6 8v7q0 4 4 4h5M18 16V9q0-4-4-4h-1"/>',
    question:'Three days without commits. What might have happened?', skip:'reflect',
    mine:'The team history records when we saved changes. I can’t reconstruct anyone’s working hours from that alone.',
    moves:[
      move('The team took a break','Hypothesis','Explorer','A break and unsaved work look the same here.','reflect','interpret'),
      move('One difficult bug took time','Alternative explanation','Creator','The chart has no record of debugging.','psychology','test'),
      move('The chart can’t tell me','Limits of evidence','Analyst','You’d need another source to explain the gap.','evidence','reason')
    ]
  }
};

const activityIds = Object.keys(activities);
function gameVisual(id, pick) {
  const shape = (label,content) => `<svg class="stimulus" viewBox="0 0 420 184" role="img" aria-label="${label}">${content}</svg>`;
  const dot = (x,y) => `<circle cx="${x}" cy="${y}" r="6" class="lit"/>`;
  if (id === 'notice') {
    const diamonds = Array.from({length:28},(_,i) => {
      const x=36+i%7*58, y=24+Math.floor(i/7)*45;
      return `<rect x="-11" y="-11" width="22" height="22" rx="1" transform="translate(${x} ${y}) rotate(45)" class="${i===17?'lit':''}"/>`;
    });
    const overlay = [
      [24,69,114,159].map(y=>`<path d="M12 ${y}h396" opacity=".5"/>`).join(''),
      '<circle cx="210" cy="114" r="22"/>',
      '<text x="210" y="98" class="total">7 × 4 = 28</text>'
    ][pick] || '';
    return shape('Four rows of seven diamonds. A single one is gold.', `<g opacity="${pick === 2 ? .18 : 1}">${diamonds.join('')}</g>${overlay}`);
  }
  if (id === 'interpret') {
    const line = 'M34 134 107 59 147 91 230 24 316 120 355 86 392 134';
    const overlay = [
      `<path d="${line}H34Z" fill="currentColor" opacity=".2"/><circle cx="308" cy="41" r="19" class="lit"/>`,
      '<path d="M26 16V156H404M20 50h6m-6 40h6m-6 40h6m60 26v6m80-6v6m80-6v6m80-6v6"/>',
      dot(34,134)+dot(392,134)+'<text x="35" y="164">A</text><text x="392" y="164">B</text>'
    ][pick] || '';
    return shape('An unlabeled line rises and falls in a series of peaks.',`<path d="${line}" stroke-width="3"/>${overlay}`);
  }
  if (id === 'picture') {
    const points = [[92,42],[332,42],[210,92],[128,152],[292,152]];
    const paths = ['M92 42 292 152 210 92 128 152 332 42 92 42','M92 42 210 92 292 152M332 42 210 92 128 152','M92 42 332 42 292 152 128 152Z M92 42 210 92 332 42M128 152 210 92 292 152'];
    return shape('Five lights surround a central crossing.',(paths[pick]?`<path class="draw" pathLength="1" d="${paths[pick]}"/>`:'')+points.map(p=>dot(...p)).join(''));
  }
  if (id === 'reason') {
    const turns = [[0,-24],[24,0],[0,24],[-24,0]];
    const frames = [0,1,2,[3,0,null][pick]].map((turn,i) =>
      `<g transform="translate(${60+i*100} 91)"><rect x="-35" y="-35" width="70" height="70" rx="6"/>
      ${turn==null?'<text y="7">?</text>':dot(...turns[turn])}</g>`);
    return shape('The light appears at the top, then the right, then the bottom. The fourth frame is open.',frames.join(''));
  }
  if (id === 'test') {
    const files = ['A','B'].map((name,i)=>`<g transform="translate(${110+i*200} 91)">
      <path d="M-65 -70H32L65 -37V70H-65Z M32 -70v33h33"/>
      <text y="-15">${name}</text><text y="31">${['notes.txt','3 bytes',i?'two':'one'][pick] || '···'}</text></g>`);
    return shape('Two sample files, A and B.',files.join(''));
  }
  const bars = counts.map((n,i)=>`<rect class="lit" x="${23+i*49}" y="${136-n*7}" width="23" height="${n*7 || 1}"/>
    <text x="${34+i*49}" y="161">${i+13}</text>`).join('');
  return shape('HIDS team commits, April 13 to 20. No commits from the 17th to the 19th.',bars+
    '<rect x="208" y="30" width="140" height="110" stroke-dasharray="4 5"/><text x="278" y="88">?</text>');
}

const projects = {
  notice: {
    title:'Listening for a response', label:'Networking · Python',
    work:'A Python tool for studying network responses.',
    thought:'A timeout leaves the result open.'
  },
  interpret: {
    title:'What are we protecting?', label:'NIST · CIS · CIA',
    work:'A map of security controls and the risks they address.',
    thought:'Start with what needs protecting.'
  },
  picture: {
    title:'Draw the route', label:'Cisco Packet Tracer · Team project',
    work:'A model of how devices connect across a network.',
    thought:'Draw the path to explain where it breaks.'
  },
  reason: {
    title:'Who gets in?', label:'Active Directory · Windows',
    work:'A lab for planning domains and organizing identities.',
    thought:'Write down dependencies so the setup can be repeated.'
  },
  test: {
    title:'What changed overnight?', label:'HIDS · Bash & Linux',
    work:'A Linux monitor that compares files with a saved baseline.',
    thought:'Catch the edit. Make the alert readable.'
  },
  rethink: {
    title:'A record of learning', label:'Learning journal',
    work:'A journal of lessons and milestones.',
    thought:'Record what changed my mind.'
  }
};

function projectCard(id) {
  const project = projects[id];
  return `<article class="showcase">
    <div class="caps project-label"><svg viewBox="0 0 24 24" aria-hidden="true">${activities[id].icon}</svg>${project.label}</div>
    <h3>${project.title}</h3>
    <p>${project.work}</p>
    <p class="lesson">${project.thought}</p>
    ${id === 'test' ? `<button class="library" data-history>Explore ${commitTotal} commits ↗</button>` : ''}
  </article>`;
}

function activityMenu() {
  return `<div class="menu-title"><div class="tag">Inside my mind · Six activities</div>
    <h2>Choose a <em>starting point.</em></h2></div>
    <div class="tiles">${activityIds.map(id=>{
      const game = activities[id];
      return `<button data-to="${id}" class="tile">
        <svg viewBox="0 0 24 24" aria-hidden="true">${game.icon}</svg>
        <strong>${game.name}</strong><span>${game.prompt}</span>
      </button>`;
    }).join('')}</div>
    <button class="library" data-library>View all six projects ↗</button>`;
}

function hidsStory() {
  const steps = [
    'Find the baseline.',
    'An edit leaves a clue.',
    'Picture two almost identical files.',
    'Compare the contents.',
    'Test the check in Bash.',
    'Write an alert someone can act on.'
  ];
  return `${artwork('evidence')}
    <ul class="hids-lenses">${activityIds.map((id,i)=>`<li><strong>${activities[id].name}</strong><span>${steps[i]}</span></li>`).join('')}</ul>`;
}

function gameView(id, pick) {
  const game = activities[id];
  return `<div class="play">
    <div class="tag">${game.name}</div>
    <h2>${game.question}</h2>
    <div class="board">${gameVisual(id,pick)}</div>
    <div class="answers">${game.moves.map((item,i)=>`<button data-answer="${i}" aria-pressed="${pick===i}">${item.label}<span>${pick===i?'✓':'→'}</span></button>`).join('')}</div>
    <button class="pass" data-answer="skip">Skip to project →</button>
  </div>`;
}

function reveal(steps) {
  const {id,pick} = steps.at(-1);
  const game = activities[id];
  const move = game.moves[pick];
  return `<div class="play result-play">
    <div class="tag">${game.name} · ${move ? 'Your perspective' : 'Project reveal'}</div>
    <h2>${move?.label || game.question}</h2>
    <div class="board">${gameVisual(id,pick)}</div>
    ${move ? `<p class="interpretation">${move.meaning}</p>` : ''}
  </div>
  <div class="response">
    <div class="caps">From Max’s portfolio</div>
    ${projectCard(id)}
    <div class="actions">${exits(steps).map(([target,title,caption])=>`<button class="choice" data-to="${target}"><span>${title}<small>${caption}</small></span>${svg('arrow')}</button>`).join('')}</div>
    <div class="subtle"><button data-question>Change answer</button><button data-library>All projects ↗</button></div>
  </div>`;
}
