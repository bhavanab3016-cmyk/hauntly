const PET_SPECIES = [
  { id: 'bunny', name: 'Biscuit', title: 'the Bunny', img: 'art/pet_bunny.png', tint: 'none' },
  { id: 'kitten', name: 'Luna', title: 'the Kitten', img: 'art/pet_kitten_witch.png', tint: 'none' },
  { id: 'puppy', name: 'Noodles', title: 'the Puppy', img: 'art/pet_puppy_pumpkin.png', tint: 'none' },
  { id: 'lion', name: 'Leo', title: 'the Lion Cub', img: 'art/pet_puppy_pumpkin.png', tint: 'sepia(0.35) saturate(1.4)' },
  { id: 'duckling', name: 'Pip', title: 'the Duckling', img: 'art/pet_bunny.png', tint: 'sepia(0.5) hue-rotate(-15deg) saturate(1.8)' },
  { id: 'tortoise', name: 'Shellby', title: 'the Tortoise', img: 'art/pet_bunny.png', tint: 'hue-rotate(65deg) saturate(1.2)' },
  { id: 'chick', name: 'Sunny', title: 'the Chick', img: 'art/pet_bunny.png', tint: 'sepia(0.45) saturate(1.7)' }
];

const state = {
  user: null,
  goals: [],
  freeHours: 4,
  targetDays: 30,
  restDay: 'Sunday',
  startTime: '09:00',
  apiKey: '',
  summary: '',
  tasks: [],
  weekNumber: 1,
  eggDay: 1,
  unlockedPets: ['bunny'],
  activePetId: 'bunny',
  costume: 'none',
  berries: 3,
  cookies: 2,
  happy: 85,
  water: 75,
  energy: 80,
  jumpscaresOn: true
};

let scareIndex = 0;

window.addEventListener('DOMContentLoaded', () => {
  startWednesdayRainEngine();
  startLightningLoop();

  const overlay = document.getElementById('splash-overlay');
  const splashGhost = document.getElementById('splash-ghost');
  const cornerGhost = document.getElementById('corner-ghost');
  cornerGhost.style.opacity = '0';

  setTimeout(() => splashGhost.classList.add('wink'), 550);
  setTimeout(() => {
    splashGhost.classList.remove('wink');
    splashGhost.classList.add('fly-to-corner');
    overlay.classList.add('fade-out');
  }, 1500);
  setTimeout(() => {
    cornerGhost.style.opacity = '1';
    overlay.classList.add('hidden');
  }, 2350);

  loadSavedState();
  bindEvents();
});

// 1. Netflix "Wednesday" Button-Colliding Rain & Drips Engine
function startWednesdayRainEngine() {
  const canvas = document.getElementById('rain-fx-canvas');
  const ctx = canvas.getContext('2d');
  let W = (canvas.width = window.innerWidth);
  let H = (canvas.height = window.innerHeight);

  window.addEventListener('resize', () => {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
  });

  let buttonRects = [];
  const wetnessMap = new Map();

  function scanColliders() {
    const els = document.querySelectorAll('button');
    const next = [];
    els.forEach((el, idx) => {
      const r = el.getBoundingClientRect();
      if (r.width > 10 && r.height > 10 && r.bottom > 0 && r.top < H) {
        const key = el.id || `btn_${idx}_${Math.round(r.left)}`;
        next.push({ key, left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width });
      }
    });
    buttonRects = next;
  }
  scanColliders();
  setInterval(scanColliders, 220);

  const drops = Array.from({ length: 150 }, () => ({
    x: Math.random() * W,
    y: Math.random() * H,
    len: 15 + Math.random() * 18,
    vy: 11 + Math.random() * 6,
    vx: -1.35,
    alpha: 0.16 + Math.random() * 0.24
  }));

  const splashes = [];
  const edgeDrips = [];

  function tick() {
    ctx.clearRect(0, 0, W, H);
    ctx.lineCap = 'round';

    for (let i = 0; i < drops.length; i++) {
      const d = drops[i];
      const prevY = d.y;
      d.x += d.vx;
      d.y += d.vy;

      let hit = false;
      for (let j = 0; j < buttonRects.length; j++) {
        const b = buttonRects[j];
        if (d.x >= b.left + 3 && d.x <= b.right - 3 && prevY <= b.top && d.y >= b.top) {
          hit = true;
          wetnessMap.set(b.key, Math.min(1, (wetnessMap.get(b.key) || 0) + 0.18));

          for (let s = 0; s < 3; s++) {
            splashes.push({
              x: d.x,
              y: b.top,
              vx: (Math.random() - 0.5) * 3.4,
              vy: -(1.6 + Math.random() * 2.4),
              life: 1
            });
          }

          if (Math.random() < 0.42 && edgeDrips.length < 48) {
            const dripX = Math.random() < 0.5 ? b.left + 6 : b.right - 6;
            edgeDrips.push({ x: dripX, y: b.bottom - 1, vy: 0.4, stretch: 3 });
          }
          break;
        }
      }

      if (hit || d.y > H || d.x < -20) {
        d.x = Math.random() * (W + 80);
        d.y = -20 - Math.random() * 80;
      } else {
        ctx.strokeStyle = `rgba(196, 210, 254, ${d.alpha})`;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x - d.vx * 1.4, d.y - d.len);
        ctx.stroke();
      }
    }

    buttonRects.forEach(b => {
      const wet = wetnessMap.get(b.key) || 0;
      if (wet > 0.05) {
        ctx.fillStyle = `rgba(224, 231, 255, ${wet * 0.45})`;
        ctx.fillRect(b.left + 8, b.top, b.width - 16, 1.8);
        wetnessMap.set(b.key, wet * 0.985);
      }
    });

    for (let i = splashes.length - 1; i >= 0; i--) {
      const p = splashes[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.28;
      p.life -= 0.06;
      if (p.life <= 0) splashes.splice(i, 1);
      else {
        ctx.fillStyle = `rgba(224, 231, 255, ${p.life * 0.75})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    for (let i = edgeDrips.length - 1; i >= 0; i--) {
      const dr = edgeDrips[i];
      dr.vy = Math.min(8.5, dr.vy + 0.24);
      dr.y += dr.vy;
      dr.stretch = Math.min(11, dr.stretch + 0.35);
      if (dr.y > H) edgeDrips.splice(i, 1);
      else {
        ctx.fillStyle = 'rgba(210, 224, 255, 0.65)';
        ctx.beginPath();
        ctx.ellipse(dr.x, dr.y, 1.7, dr.stretch, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

function startLightningLoop() {
  const flash = document.getElementById('lightning-flash');
  setInterval(() => {
    if (Math.random() < 0.38) {
      flash.classList.add('flash');
      setTimeout(() => flash.classList.remove('flash'), 90);
      setTimeout(() => {
        flash.classList.add('flash');
        setTimeout(() => flash.classList.remove('flash'), 65);
      }, 170);
    }
  }, 6500);
}

// 2. Cinematic Horror Mini-Jumpscares (Using Painterly Porcelain Doll + Horror Film Easter Eggs)
function triggerPlayfulJumpscare(clientX, clientY) {
  if (!state.jumpscaresOn) return;
  const stage = document.getElementById('jumpscare-stage');
  const x = clientX || window.innerWidth * 0.5;
  const y = clientY || window.innerHeight * 0.45;

  const mode = scareIndex % 4;
  scareIndex += 1;

  const visibleCard = document.querySelector('.card:not(.hidden)');
  if (visibleCard) {
    visibleCard.classList.remove('screen-rattle');
    void visibleCard.offsetWidth;
    visibleCard.classList.add('screen-rattle');
  }

  const el = document.createElement('div');

  if (mode === 0) {
    // Eerie Victorian Porcelain Doll emerging from shadow
    el.className = 'scare-pop';
    el.style.left = `${Math.max(20, Math.min(window.innerWidth - 220, x - 95))}px`;
    el.style.top = `${Math.max(20, y - 155)}px`;
    el.innerHTML = `<img src="art/scare_doll.png" alt="" class="scare-doll-img" />`;
    playHorrorStinger(640, 320);
  } else if (mode === 1) {
    // Lights Out: Shadow silhouette & staring eyes
    el.className = 'lights-out-curtain';
    el.innerHTML = `<img src="art/scare_doll.png" alt="" class="scare-doll-img" style="width:260px;height:260px;" />`;
    playHorrorStinger(180, 110);
  } else if (mode === 2) {
    // IT: Glossy Red Balloon rising from behind button
    el.className = 'scare-pop';
    el.style.left = `${Math.max(20, Math.min(window.innerWidth - 170, x - 70))}px`;
    el.style.top = `${Math.max(30, y - 140)}px`;
    el.innerHTML = `
      <svg width="140" height="180" viewBox="0 0 150 190">
        <defs>
          <radialGradient id="itBalloon" cx="35%" cy="30%" r="65%">
            <stop offset="0%" stop-color="#fca5a5"/>
            <stop offset="45%" stop-color="#dc2626"/>
            <stop offset="100%" stop-color="#450a0a"/>
          </radialGradient>
        </defs>
        <path d="M75 118 Q68 145 78 168 T72 188" stroke="#cbd5e1" stroke-width="1.6" fill="none"/>
        <path d="M75 14 C42 14, 24 40, 24 68 C24 96, 54 114, 75 118 C96 114, 126 96, 126 68 C126 40, 108 14, 75 14 Z" fill="url(#itBalloon)"/>
      </svg>
    `;
    playHorrorStinger(520, 740);
  } else {
    // Billowing Ghost Spirit Lunge
    el.className = 'scare-pop';
    el.style.left = `${Math.max(20, Math.min(window.innerWidth - 190, x - 85))}px`;
    el.style.top = `${Math.max(30, y - 140)}px`;
    el.innerHTML = `<img src="art/ghost_mascot.png" alt="" class="scare-doll-img" style="width:170px;height:170px;" />`;
    playHorrorStinger(340, 210);
  }

  stage.appendChild(el);
  setTimeout(() => el.remove(), 840);
}

function playHorrorStinger(startFreq, endFreq) {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(startFreq, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(endFreq, ctx.currentTime + 0.24);
    gain.gain.setValueAtTime(0.04, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.28);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.3);
  } catch (e) {}
}

function loadSavedState() {
  const raw = localStorage.getItem('hauntly_v5_painterly');
  if (!raw) return;
  try {
    Object.assign(state, JSON.parse(raw));
    if (state.user && state.tasks.length > 0) enterMainApp();
    else if (state.user) showSetupScreen();
  } catch (e) {}
}

function saveState() {
  localStorage.setItem('hauntly_v5_painterly', JSON.stringify(state));
}

// 3. Events & 100% Typed Goals
function bindEvents() {
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (btn && !btn.dataset.noScare) {
      triggerPlayfulJumpscare(e.clientX, e.clientY);
    }
  });

  const scareToggle = document.getElementById('btn-toggle-scares');
  scareToggle.addEventListener('click', () => {
    state.jumpscaresOn = !state.jumpscaresOn;
    scareToggle.textContent = `Jumpscares: ${state.jumpscaresOn ? 'ON' : 'OFF'}`;
    scareToggle.classList.toggle('active-scare', state.jumpscaresOn);
    saveState();
  });

  document.getElementById('corner-ghost').addEventListener('click', (e) => {
    triggerPlayfulJumpscare(e.clientX, e.clientY);
    const quotes = [
      "Every finished task cracks your weekly egg closer to hatching.",
      "Zero guilt here—missed tasks simply shift to your next free slot.",
      "Visit Sanctuary and tap Simulate Next Day to watch your egg hatch."
    ];
    const msg = quotes[Math.floor(Math.random() * quotes.length)];
    document.getElementById('ghost-speech').textContent = msg;
    triggerGhostToast('Ghost Whisper', msg);
  });

  document.querySelectorAll('.auth-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      document.getElementById('field-name').classList.toggle('hidden', tab.dataset.authMode !== 'register');
    });
  });

  const gModal = document.getElementById('google-modal');
  document.getElementById('btn-google-signin').addEventListener('click', () => gModal.classList.remove('hidden'));
  document.getElementById('btn-close-gmodal').addEventListener('click', () => gModal.classList.add('hidden'));

  document.querySelectorAll('.google-account-row').forEach(btn => {
    btn.addEventListener('click', () => {
      gModal.classList.add('hidden');
      completeAuth(btn.dataset.gname, btn.dataset.gemail);
    });
  });

  document.getElementById('btn-custom-g').addEventListener('click', () => {
    const name = document.getElementById('custom-g-name').value.trim() || 'Bhavana';
    gModal.classList.add('hidden');
    completeAuth(name, `${name.toLowerCase().replace(/\s+/g, '')}@gmail.com`);
  });

  document.getElementById('auth-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('auth-email').value.trim();
    const name = document.getElementById('auth-name').value.trim() || email.split('@')[0];
    completeAuth(name, email);
  });

  document.getElementById('btn-add-goal-row').addEventListener('click', () => {
    const list = document.getElementById('custom-goals-list');
    const count = list.children.length + 1;
    const row = document.createElement('div');
    row.className = 'typed-goal-row';
    row.innerHTML = `
      <input type="text" class="user-goal-input" placeholder="Goal ${count}" />
      <button type="button" class="btn-remove-row" onclick="this.parentElement.remove()">✕</button>
    `;
    list.appendChild(row);
    row.querySelector('input').focus();
  });

  const hoursSlider = document.getElementById('free-hours');
  hoursSlider.addEventListener('input', () => {
    document.getElementById('hours-label').textContent = `${hoursSlider.value} hrs/day`;
  });

  document.getElementById('btn-generate-roadmap').addEventListener('click', generateRoadmapAndSummary);
  document.getElementById('btn-edit-goals').addEventListener('click', showSetupScreen);

  document.getElementById('btn-test-notif').addEventListener('click', () => {
    const nextTask = state.tasks.find(t => !t.done);
    const msg = nextTask
      ? `Reminder (${nextTask.time}): ${nextTask.title}`
      : `All tasks done today! Visit Sanctuary to celebrate with your pet.`;
    sendBrowserNotification('Hauntly Reminder', msg);
    triggerGhostToast('Scheduled Ghost Alert', msg);
  });

  document.querySelectorAll('.main-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.main-tab').forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.tab-panel').forEach(p => p.classList.add('hidden'));
      tab.classList.add('active');
      document.getElementById(tab.dataset.tab).classList.remove('hidden');
      if (tab.dataset.tab === 'tab-poster') drawPoster();
      if (tab.dataset.tab === 'tab-pet') renderSanctuary();
    });
  });

  document.getElementById('btn-open-pet-tab').addEventListener('click', () => {
    document.querySelector('[data-tab="tab-pet"]').click();
  });
  document.getElementById('mini-egg-canvas').addEventListener('click', () => {
    document.querySelector('[data-tab="tab-pet"]').click();
  });

  document.getElementById('btn-break-mode').addEventListener('click', () => {
    showRescue("Rest Day activated! Your weekly egg stays warm and safe—zero streaks lost.");
  });

  document.getElementById('btn-simulate-day').addEventListener('click', advanceEggDay);

  document.getElementById('btn-feed-berry').addEventListener('click', () => {
    if (state.berries <= 0) return setMochiText("No berries left! Complete a roadmap task to harvest fresh berries.");
    state.berries -= 1;
    state.happy = Math.min(100, state.happy + 10);
    state.energy = Math.min(100, state.energy + 8);
    saveState();
    renderSanctuary(true);
    setMochiText("Sweet berry boost! Your pet is jumping with joy.");
  });

  document.getElementById('btn-feed-milk').addEventListener('click', () => {
    state.water = Math.min(100, state.water + 15);
    state.happy = Math.min(100, state.happy + 5);
    saveState();
    renderSanctuary(true);
    setMochiText("Fresh milk served! Hydration up—take a sip of water yourself too.");
  });

  document.getElementById('btn-feed-cookie').addEventListener('click', () => {
    if (state.cookies <= 0) return setMochiText("Cookie jar is empty! Finish a task to bake more.");
    state.cookies -= 1;
    state.energy = Math.min(100, state.energy + 16);
    state.happy = Math.min(100, state.happy + 8);
    saveState();
    renderSanctuary(true);
    setMochiText("Crunchy honey cookie! Energy zoomed right up.");
  });

  document.getElementById('btn-pet-cheer').addEventListener('click', cuddleActivePet);
  document.getElementById('active-pet-stage').addEventListener('click', cuddleActivePet);

  document.querySelectorAll('#wardrobe-grid .item-tile').forEach(tile => {
    tile.addEventListener('click', () => {
      document.querySelectorAll('#wardrobe-grid .item-tile').forEach(t => t.classList.remove('active'));
      tile.classList.add('active');
      state.costume = tile.dataset.costume;
      saveState();
      renderSanctuary(true);
    });
  });

  document.getElementById('btn-toggle-checkin').addEventListener('click', () => {
    document.getElementById('checkin-drawer').classList.toggle('hidden');
  });

  document.querySelectorAll('.mood-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const replies = {
        forgot: "Hey, how are you feeling? Forgetting happens to everyone—let's do just a 5-minute tiny restart together.",
        overwhelmed: "Take one slow breath. I trimmed today's pressure down to one easy micro-step.",
        tired: "Low-energy days are totally valid. Sip water, rest up, and we'll pick up gently tomorrow.",
        ready: "That's the spirit! Finish one task and watch your weekly egg crack."
      };
      appendChat('user', btn.textContent);
      setTimeout(() => {
        appendChat('pet', replies[btn.dataset.mood]);
        setMochiText(replies[btn.dataset.mood]);
      }, 220);
    });
  });

  document.getElementById('pet-rant-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = document.getElementById('pet-rant-input');
    const text = input.value.trim();
    if (!text) return;
    appendChat('user', text);
    input.value = '';
    setTimeout(() => {
      const reply = "I hear you, and I'm right in your corner. Forget perfection—just one tiny 5-minute win today.";
      appendChat('pet', reply);
      setMochiText(reply);
    }, 260);
  });

  document.getElementById('btn-download-poster').addEventListener('click', () => {
    const link = document.createElement('a');
    link.download = 'Hauntly-Spooky-Poster.png';
    link.href = document.getElementById('poster-canvas').toDataURL('image/png');
    link.click();
  });

  document.getElementById('toast-close').addEventListener('click', () => {
    document.getElementById('ghost-toast').classList.add('hidden');
  });
}

function completeAuth(name, email) {
  state.user = { name, email };
  saveState();
  updateUserHeader();
  if (state.tasks.length > 0) enterMainApp();
  else showSetupScreen();
}

function updateUserHeader() {
  if (!state.user) return;
  document.getElementById('topbar-user').classList.remove('hidden');
  document.getElementById('user-display-name').textContent = state.user.name;
  document.getElementById('user-avatar').textContent = state.user.name.charAt(0).toUpperCase();
}

function showSetupScreen() {
  updateUserHeader();
  document.getElementById('screen-auth').classList.add('hidden');
  document.getElementById('screen-app').classList.add('hidden');
  document.getElementById('screen-setup').classList.remove('hidden');
}

function enterMainApp() {
  updateUserHeader();
  document.getElementById('screen-auth').classList.add('hidden');
  document.getElementById('screen-setup').classList.add('hidden');
  document.getElementById('screen-app').classList.remove('hidden');
  renderRoadmap();
  renderSanctuary();
}

// 4. Feasibility Summary & Roadmap from User's Typed Goals
async function generateRoadmapAndSummary() {
  const typed = [...document.querySelectorAll('.user-goal-input')]
    .map(inp => inp.value.trim())
    .filter(Boolean);

  if (typed.length === 0) {
    alert('Type at least one goal in the box first!');
    return;
  }

  state.goals = typed;
  state.freeHours = Number(document.getElementById('free-hours').value);
  state.targetDays = Number(document.getElementById('target-days').value);
  state.restDay = document.getElementById('rest-day').value;
  state.startTime = document.getElementById('start-time').value || '09:00';
  state.apiKey = document.getElementById('gemini-key').value.trim();

  const btn = document.getElementById('btn-generate-roadmap');
  btn.textContent = 'Summoning feasibility roadmap...';
  btn.disabled = true;

  const activeDays = Math.max(1, Math.round(state.targetDays * (6 / 7)));
  const totalHours = activeDays * state.freeHours;
  const minsPerGoal = Math.max(25, Math.floor((state.freeHours * 60) / typed.length));

  let [startH, startM] = state.startTime.split(':').map(Number);
  state.tasks = typed.map((goal, idx) => {
    const slotH = (startH + Math.floor((startM + idx * (minsPerGoal + 15)) / 60)) % 24;
    const slotM = (startM + idx * (minsPerGoal + 15)) % 60;
    return {
      id: `task_${Date.now()}_${idx}`,
      goal,
      title: `${goal} — focused session (${minsPerGoal}m)`,
      time: `${String(slotH).padStart(2, '0')}:${String(slotM).padStart(2, '0')}`,
      duration: `${minsPerGoal} mins`,
      done: false,
      shiftedTo: null
    };
  });

  let summary = `Over ${state.targetDays} days (${activeDays} active days + ${state.restDay} rest days), your ${state.freeHours} free hrs/day gives you ${totalHours} focused hours—and ${Math.max(2, Math.floor(state.targetDays / 7))} Weekly Pet Eggs. ` +
    `Dedicating ~${minsPerGoal} mins daily to each of your ${typed.length} goal(s) builds steady, sustainable progress without burnout.`;

  if (state.apiKey) {
    try {
      const prompt = `In 2 warm, realistic sentences, summarize what a student can achieve in ${state.targetDays} days with ${state.freeHours} free hours/day across these goals: ${typed.join(', ')}.`;
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(state.apiKey)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
      });
      const data = await res.json();
      const aiText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (aiText) {
        summary = aiText.trim();
        document.getElementById('ai-mode-pill').textContent = 'LIVE GEMINI FEASIBILITY';
      }
    } catch (e) {}
  }

  state.summary = summary;
  saveState();
  btn.textContent = 'Summon Feasibility Summary & Roadmap';
  btn.disabled = false;

  requestBrowserNotifications();
  enterMainApp();
  triggerGhostToast('Roadmap & Egg Ready', `First reminder scheduled for ${state.tasks[0].time}.`);
}

function renderRoadmap() {
  document.getElementById('ai-summary-text').textContent = state.summary || '';
  document.getElementById('goal-breakdown-pills').innerHTML = state.goals.map(g => `<span class="breakdown-pill">${g}</span>`).join('');

  document.getElementById('task-list').innerHTML = state.tasks.map(t => `
    <div class="task-item ${t.done ? 'done' : ''}">
      <div>
        <div class="task-time">${t.time} • ${t.duration} ${t.shiftedTo ? `• Shifted to ${t.shiftedTo}` : ''}</div>
        <div class="task-title">${t.done ? '✓ ' : ''}${t.title}</div>
        <div class="task-meta">Your Goal: ${t.goal}</div>
      </div>
      <div class="task-actions">
        ${t.done
          ? `<button class="btn-chip" onclick="toggleDone('${t.id}')">Undo</button>`
          : `<button class="btn-done" onclick="toggleDone('${t.id}')">Done</button>
             <button class="btn-miss" onclick="missTask('${t.id}')">Missed</button>`}
      </div>
    </div>
  `).join('');

  const days = ['Day 1', 'Day 2', 'Day 3', 'Day 4', 'Day 5', 'Day 6', 'Day 7 Hatch'];
  document.getElementById('week-strip').innerHTML = days.map((d, idx) => {
    const dayNum = idx + 1;
    const isCurrent = dayNum === state.eggDay;
    const passed = dayNum < state.eggDay;
    return `
      <div class="day-box ${isCurrent ? 'today' : ''}">
        <strong>${d}</strong><br/>
        <span>${passed ? 'Cracked' : isCurrent ? 'Active' : 'Locked'}</span>
      </div>
    `;
  }).join('');
}

window.toggleDone = function(id) {
  const task = state.tasks.find(t => t.id === id);
  if (!task) return;
  task.done = !task.done;
  if (task.done) {
    state.berries += 1;
    state.cookies += 1;
    state.happy = Math.min(100, state.happy + 6);
    advanceEggDay();
  }
  saveState();
  renderRoadmap();
  renderSanctuary(true);
};

window.missTask = function(id) {
  const task = state.tasks.find(t => t.id === id);
  if (!task) return;
  task.shiftedTo = 'Tomorrow evening';
  saveState();
  renderRoadmap();
  showRescue(`Zero shame—we shifted "${task.goal}" to tomorrow evening so your streak stays safe.`);
  setMochiText("Hey, how are you feeling? Missing one task never hurts your egg.");
};

function showRescue(msg) {
  const banner = document.getElementById('rescue-banner');
  banner.textContent = msg;
  banner.classList.remove('hidden');
}

// 5. Painterly Egg & Multi-Pet Sanctuary Rendering
function advanceEggDay() {
  if (state.eggDay < 7) {
    state.eggDay += 1;
    if (state.eggDay === 7) {
      const nextSpecies = PET_SPECIES[state.unlockedPets.length % PET_SPECIES.length];
      if (!state.unlockedPets.includes(nextSpecies.id)) state.unlockedPets.push(nextSpecies.id);
      state.activePetId = nextSpecies.id;
      playCelebrationChime();
      triggerGhostToast('Egg Hatched!', `${nextSpecies.name} ${nextSpecies.title} joined your Sanctuary!`);
      setMochiText(`${nextSpecies.name} ${nextSpecies.title} just hatched! Tap Simulate Next Day to start a fresh Weekly Egg.`);
    } else {
      setMochiText(`Day ${state.eggDay} of Week ${state.weekNumber}—the shell is cracking open further!`);
    }
  } else {
    state.weekNumber += 1;
    state.eggDay = 1;
    setMochiText(`A fresh Weekly Egg arrived for Week ${state.weekNumber}!`);
  }
  saveState();
  renderRoadmap();
  renderSanctuary(true);
}

function buildEggHTML(day) {
  const wobble = (day >= 2 && day <= 6) ? 'egg-wobble' : '';
  const src = day >= 5 ? 'art/egg_hatching.png' : 'art/egg_intact.png';
  const glow = day >= 3 ? 'filter: drop-shadow(0 0 22px rgba(251, 191, 36, 0.55));' : '';
  return `<img src="${src}" alt="Weekly Egg" class="painterly-sprite ${wobble}" style="${glow}" />`;
}

function buildPetHTML(speciesId, costume = 'none') {
  const sp = PET_SPECIES.find(p => p.id === speciesId) || PET_SPECIES[0];
  let src = sp.img;
  let filter = sp.tint || 'none';

  // Costume swap using your painterly costume illustrations!
  if (costume === 'witch') {
    src = 'art/pet_kitten_witch.png';
    filter = 'none';
  } else if (costume === 'pumpkin') {
    src = 'art/pet_puppy_pumpkin.png';
    filter = 'none';
  } else if (costume === 'ghost') {
    src = 'art/ghost_mascot.png';
    filter = 'none';
  } else if (costume === 'vampire') {
    filter = 'contrast(1.12) saturate(1.25) drop-shadow(0 0 18px rgba(220, 38, 38, 0.55))';
  } else if (costume === 'crown') {
    filter = 'brightness(1.06) drop-shadow(0 0 18px rgba(251, 191, 36, 0.65))';
  }

  return `<img src="${src}" alt="${sp.name}" class="painterly-sprite" style="filter: ${filter};" />`;
}

function renderSanctuary(animatePet = false) {
  const pct = Math.min(100, Math.round((state.eggDay / 7) * 100));
  const eggHTML = buildEggHTML(state.eggDay);

  document.getElementById('mini-egg-pct').textContent = `Day ${state.eggDay} of 7`;
  document.getElementById('mini-egg-canvas').innerHTML = eggHTML;
  document.getElementById('mini-egg-bar').style.width = `${pct}%`;
  document.getElementById('mini-pet-count').textContent = `${state.unlockedPets.length} / 7 baby pets hatched`;

  document.getElementById('pet-badge').textContent = `Day ${state.eggDay}/7`;
  document.getElementById('egg-title').textContent = `Weekly Egg: ${pct}% Hatched`;
  document.getElementById('week-num').textContent = state.weekNumber;
  document.getElementById('egg-visual-stage').innerHTML = eggHTML;
  document.getElementById('egg-day-label').textContent = state.eggDay === 7
    ? `Week ${state.weekNumber} Complete! New baby hatched!`
    : `Day ${state.eggDay} of Week ${state.weekNumber}`;
  document.getElementById('egg-progress-bar').style.width = `${pct}%`;

  const activePet = PET_SPECIES.find(p => p.id === state.activePetId) || PET_SPECIES[0];
  document.getElementById('active-pet-name').textContent = `${activePet.name} ${activePet.title}`;

  const petStage = document.getElementById('active-pet-stage');
  petStage.innerHTML = buildPetHTML(activePet.id, state.costume);
  if (animatePet) {
    petStage.classList.remove('pop');
    void petStage.offsetWidth;
    petStage.classList.add('pop');
  }

  document.getElementById('bar-happy').style.width = `${state.happy}%`;
  document.getElementById('val-happy').textContent = `${state.happy}%`;
  document.getElementById('bar-water').style.width = `${state.water}%`;
  document.getElementById('val-water').textContent = `${state.water}%`;
  document.getElementById('bar-energy').style.width = `${state.energy}%`;
  document.getElementById('val-energy').textContent = `${state.energy}%`;
  document.getElementById('count-berry').textContent = state.berries;
  document.getElementById('count-cookie').textContent = state.cookies;

  document.getElementById('unlocked-count').textContent = `${state.unlockedPets.length} / 7 Hatched`;
  document.getElementById('sanctuary-carousel').innerHTML = PET_SPECIES.map(sp => {
    const unlocked = state.unlockedPets.includes(sp.id);
    const isSelected = state.activePetId === sp.id;
    return `
      <div class="pet-slot ${isSelected ? 'selected' : ''} ${unlocked ? '' : 'locked'}" onclick="selectSanctuaryPet('${sp.id}')">
        <div class="slot-thumb"><img src="${unlocked ? sp.img : 'art/egg_intact.png'}" alt="" style="filter:${unlocked ? sp.tint : 'none'}" /></div>
        <span class="slot-badge">${unlocked ? 'Baby' : 'Egg'}</span>
        <span class="slot-name">${unlocked ? sp.name : 'Mystery'}</span>
        <span class="slot-sub">${sp.title}</span>
      </div>
    `;
  }).join('');
}

window.selectSanctuaryPet = function(id) {
  if (!state.unlockedPets.includes(id)) return setMochiText("Keep cracking your Weekly Egg to hatch this mystery pet.");
  state.activePetId = id;
  saveState();
  renderSanctuary(true);
};

function cuddleActivePet() {
  state.happy = Math.min(100, state.happy + 5);
  saveState();
  renderSanctuary(true);
  const activePet = PET_SPECIES.find(p => p.id === state.activePetId) || PET_SPECIES[0];
  setMochiText(`${activePet.name} loves the head pats! "You're doing great—keep going!"`);
}

function setMochiText(txt) {
  document.getElementById('mochi-message').textContent = txt;
  document.getElementById('mini-pet-quote').textContent = `"${txt}"`;
}

function appendChat(sender, text) {
  const log = document.getElementById('pet-chat-log');
  const div = document.createElement('div');
  div.className = `chat-msg ${sender}`;
  div.textContent = text;
  log.appendChild(div);
  log.scrollTop = log.scrollHeight;
}

function requestBrowserNotifications() {
  if ('Notification' in window && Notification.permission === 'default') Notification.requestPermission();
}

function sendBrowserNotification(title, body) {
  if (!document.getElementById('notif-toggle').checked) return;
  if ('Notification' in window && Notification.permission === 'granted') new Notification(title, { body });
}

function triggerGhostToast(title, body) {
  document.getElementById('toast-title').textContent = title;
  document.getElementById('toast-body').textContent = body;
  document.getElementById('ghost-toast').classList.remove('hidden');
}

function playCelebrationChime() {
  [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
    setTimeout(() => {
      try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        gain.gain.setValueAtTime(0.06, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.36);
      } catch (e) {}
    }, idx * 110);
  });
}

function drawPoster() {
  const canvas = document.getElementById('poster-canvas');
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#0d0f14';
  ctx.fillRect(0, 0, 720, 960);
  ctx.strokeStyle = '#a78bfa';
  ctx.lineWidth = 4;
  ctx.strokeRect(28, 28, 664, 904);

  ctx.fillStyle = '#fbbf24';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('HAUNTLY • SPOOKY HABIT POSTER', 60, 88);

  ctx.fillStyle = '#f3f4f8';
  ctx.font = 'bold 40px sans-serif';
  ctx.fillText(`${state.user?.name || 'My'}'s ${state.targetDays}-Day Quest`, 60, 148);

  const activePet = PET_SPECIES.find(p => p.id === state.activePetId) || PET_SPECIES[0];
  ctx.fillStyle = '#a78bfa';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText(`Buddy: ${activePet.name} ${activePet.title} • Week ${state.weekNumber}`, 60, 194);

  ctx.fillStyle = '#161821';
  ctx.fillRect(60, 230, 600, 470);

  ctx.fillStyle = '#f3f4f8';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('Today’s Scheduled Roadmap:', 88, 282);

  ctx.font = '21px sans-serif';
  state.tasks.slice(0, 6).forEach((t, i) => {
    ctx.fillStyle = t.done ? '#34d399' : '#e5e7eb';
    ctx.fillText(`${t.done ? '✓' : '•'} [${t.time}] ${t.title.slice(0, 44)}`, 88, 338 + i * 56);
  });

  ctx.fillStyle = '#9ca3af';
  ctx.font = 'italic 22px sans-serif';
  ctx.fillText('"Zero shame. One tiny step cracks the egg."', 60, 775);
}
