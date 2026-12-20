const stage = document.getElementById('stage');
const taskNav = document.getElementById('task-nav');
const sceneCounter = document.getElementById('scene-counter');
const fullscreenBtn = document.getElementById('fullscreen-btn');
const trayDate = document.getElementById('tray-date');

let DATA = null;
let sceneIndex = 0;
let animating = false;
let skipCurrent = () => {};
let timers = [];

function clearTimers() {
  timers.forEach(t => clearTimeout(t));
  timers = [];
}

function after(ms, fn) {
  const id = setTimeout(fn, ms);
  timers.push(id);
  return id;
}

fetch('data.json')
  .then(r => r.json())
  .then(json => {
    DATA = json;
    buildTaskNav();
    renderScene(0);
  })
  .catch(err => {
    stage.innerHTML = `<div class="window" style="max-width:520px;">
      <div class="titlebar"><span>Error</span></div>
      <div class="win-body">Could not load <code>data.json</code>. Serve this folder over GitHub Pages or a local server.<br><br>${err}</div>
    </div>`;
  });

function buildTaskNav() {
  taskNav.innerHTML = '';
  const labels = ['Start', '1. Backstory', '2. Access', '3. Plant Code', '4. Waiting', '5. Trigger', '6. Explorer', '7. Aftermath'];
  DATA.scenes.forEach((s, i) => {
    const btn = document.createElement('button');
    btn.className = 'task-pill';
    btn.textContent = labels[i] || s.id;
    btn.onclick = () => jumpToScene(i);
    taskNav.appendChild(btn);
  });
}

function updateTaskNav() {
  [...taskNav.children].forEach((b, i) => {
    b.classList.toggle('active', i === sceneIndex);
  });
}

function jumpToScene(i) {
  if (!DATA || i < 0 || i >= DATA.scenes.length) return;
  sceneIndex = i;
  renderScene(sceneIndex);
}

function goNext() {
  if (!DATA) return;
  if (animating) { skipCurrent(); return; }
  if (sceneIndex < DATA.scenes.length - 1) {
    sceneIndex++;
    renderScene(sceneIndex);
  }
}

function goPrev() {
  if (!DATA) return;
  if (sceneIndex > 0) {
    sceneIndex--;
    renderScene(sceneIndex);
  }
}

document.addEventListener('keydown', e => {
  if (['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;
  if (['ArrowRight', ' ', 'Enter'].includes(e.key)) { e.preventDefault(); goNext(); }
  if (e.key === 'ArrowLeft') goPrev();
  if (e.key === 'f' || e.key === 'F') toggleFullscreen();
});

fullscreenBtn.addEventListener('click', toggleFullscreen);
function toggleFullscreen() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen().catch(() => {});
  } else {
    document.exitFullscreen();
  }
}

function escapeHtml(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function winHeader(title, dark = false) {
  return `<div class="titlebar ${dark ? 'dark' : ''}">
    <span>${title}</span>
    <div class="win-controls">
      <button onclick="goPrev()" title="Previous">‹</button>
      <button onclick="goNext()" title="Next">›</button>
      <button class="close-btn" onclick="jumpToScene(0)" title="Restart">×</button>
    </div>
  </div>`;
}

function winFooter(leftText, nextLabel = 'Next →') {
  return `<div class="dialog-footer">
    <span style="font-size:11.5px; color:#555;">${leftText}</span>
    <div style="display:flex; gap:8px;">
      <button class="win-btn" onclick="goPrev()">← Back</button>
      <button class="win-btn primary-btn" onclick="goNext()">${nextLabel}</button>
    </div>
  </div>`;
}

function renderScene(i) {
  clearTimers();
  animating = false;
  const scene = DATA.scenes[i];
  sceneCounter.textContent = `${i + 1} / ${DATA.scenes.length}`;
  updateTaskNav();

  const renderers = {
    title: renderTitle,
    chat: renderChat,
    terminal: renderTerminal,
    code: renderCode,
    timelapse: renderTimelapse,
    alert: renderAlert,
    detonation: renderDetonation,
    aftermath: renderAftermath
  };
  (renderers[scene.type] || renderTitle)(scene);
}

/* 1. TITLE */
function renderTitle() {
  trayDate.textContent = '2026-12-21';
  stage.innerHTML = `<div class="window title-window">
    ${winHeader('OPS-FILE-02 — Security Incident Walkthrough')}
    <div class="win-body">
      <div class="scene-heading">CYBER SECURITY SEMINAR DEMO</div>
      <div class="title-main">${DATA.meta.title}</div>
      <div class="title-tagline">${DATA.meta.subtitle}</div>
      <div class="btn-row">
        <button class="win-btn primary-btn" id="start-btn">Begin Simulation</button>
        <button class="win-btn" onclick="toggleFullscreen()">Fullscreen (F)</button>
      </div>
      <div class="title-disclaimer">${DATA.meta.disclaimer}</div>
    </div>
  </div>`;
  document.getElementById('start-btn').onclick = () => {
    toggleFullscreen();
    after(150, goNext);
  };
}

/* 2. CHAT (Teams-style) */
function renderChat(scene) {
  stage.innerHTML = `<div class="window">
    ${winHeader(scene.windowTitle || 'Microsoft Teams')}
    <div class="win-body">
      <div class="scene-heading">${scene.heading}</div>
      <div class="scene-sub">${scene.sub}</div>
      <div class="chat-feed" id="feed"></div>
    </div>
    ${winFooter('Press Space / Next to fast-forward or continue')}
  </div>`;

  const feed = document.getElementById('feed');
  const labels = {
    manager: DATA.characters.manager.name,
    employee: DATA.characters.employee.name,
    system: 'SYSTEM LOG'
  };
  animating = true;
  let idx = 0;

  function addOne() {
    if (idx >= scene.messages.length) { animating = false; return; }
    const m = scene.messages[idx];
    const div = document.createElement('div');
    div.className = 'msg ' + m.from;
    div.innerHTML = m.from !== 'system' ? `<span class="tag">${labels[m.from]}</span>${m.text}` : m.text;
    feed.appendChild(div);
    feed.scrollTop = feed.scrollHeight;
    idx++;
    after(800, addOne);
  }

  skipCurrent = () => {
    clearTimers();
    feed.innerHTML = '';
    scene.messages.forEach(m => {
      const div = document.createElement('div');
      div.className = 'msg ' + m.from;
      div.innerHTML = m.from !== 'system' ? `<span class="tag">${labels[m.from]}</span>${m.text}` : m.text;
      feed.appendChild(div);
    });
    animating = false;
  };
  after(200, addOne);
}

/* 3. ACCESS (Interactive Login + Ticket Terminal) */
function renderTerminal(scene) {
  stage.innerHTML = `<div class="window">
    ${winHeader(scene.windowTitle || 'IT Helpdesk Portal')}
    <div class="url-bar">${scene.url || 'https://intranet.ops.local/helpdesk'}</div>
    <div class="win-body">
      <div class="scene-heading">${scene.heading}</div>
      <div class="scene-sub">${scene.sub}</div>
      <div id="login-gate" class="login-box">
        <div class="form-row">
          <label>IT Support Username</label>
          <input type="text" id="acc-user" placeholder="arjun.support" autocomplete="off" />
        </div>
        <div class="form-row">
          <label>Password</label>
          <input type="password" id="acc-pass" placeholder="Enter password" />
        </div>
        <div class="login-error" id="acc-err"></div>
        <div class="btn-row" style="margin-top:8px;">
          <button class="win-btn primary-btn" id="acc-submit">Sign in</button>
          <span style="font-size:11.5px; color:#666;">Demo: <code>${scene.loginUser}</code> / <code>${scene.loginPass}</code></span>
        </div>
      </div>
      <div id="term-wrap" style="display:none;">
        <div class="cmd-body" id="term-body"></div>
      </div>
    </div>
    ${winFooter('Authorized helpdesk access — not a Hollywood hack')}
  </div>`;

  const submitBtn = document.getElementById('acc-submit');
  const startTerminal = () => {
    document.getElementById('login-gate').style.display = 'none';
    document.getElementById('term-wrap').style.display = 'block';
    const body = document.getElementById('term-body');
    animating = true;
    let idx = 0;

    function addOne() {
      if (idx >= scene.lines.length) { animating = false; return; }
      const l = scene.lines[idx];
      const div = document.createElement('div');
      div.className = 'term-line ' + l.type + (l.class ? ' ' + l.class : '');
      div.textContent = l.text;
      body.appendChild(div);
      body.scrollTop = body.scrollHeight;
      idx++;
      after(l.type === 'note' ? 200 : 450, addOne);
    }

    skipCurrent = () => {
      clearTimers();
      body.innerHTML = '';
      scene.lines.forEach(l => {
        const div = document.createElement('div');
        div.className = 'term-line ' + l.type + (l.class ? ' ' + l.class : '');
        div.textContent = l.text;
        body.appendChild(div);
      });
      animating = false;
    };
    after(150, addOne);
  };

  submitBtn.onclick = () => {
    const u = document.getElementById('acc-user').value.trim();
    const p = document.getElementById('acc-pass').value;
    if (u === scene.loginUser && p === scene.loginPass) {
      startTerminal();
    } else {
      document.getElementById('acc-err').textContent = `Try ${scene.loginUser} / ${scene.loginPass}`;
    }
  };
}

/* 4. PLANT (Notepad-style PowerShell script) */
function renderCode(scene) {
  stage.innerHTML = `<div class="window">
    ${winHeader(scene.windowTitle || 'maintenance_cleanup.ps1 — Notepad')}
    <div class="menubar">
      <span>File</span><span>Edit</span><span>Format</span><span>View</span>
      <span id="save-trigger" style="color:#005a9e; font-weight:600; cursor:pointer;">Save Script (Ctrl+S)</span>
    </div>
    <div class="win-body">
      <div class="scene-heading">${scene.heading}</div>
      <div class="scene-sub">${scene.sub}</div>
      <div class="notepad-body" id="code-body"></div>
      <div class="info-note">${scene.note}</div>
    </div>
    <div class="statusbar">
      <span id="np-status">${scene.filePath || 'maintenance_cleanup.ps1'} | Typing script...</span>
      <button class="win-btn primary-btn" onclick="goNext()">Save &amp; Continue →</button>
    </div>
  </div>`;

  const body = document.getElementById('code-body');
  const status = document.getElementById('np-status');
  animating = true;
  let idx = 0;

  function classify(line) {
    if (line.trim().startsWith('#')) return 'comment';
    if (line.includes('payload') || line.includes('hidden') || line.includes('Check-TriggerCondition')) return 'hl';
    return '';
  }

  function addOne() {
    if (idx >= scene.code.length) {
      animating = false;
      status.textContent = `${scene.filePath} | Ready — Click Save & Continue`;
      return;
    }
    const line = scene.code[idx];
    const row = document.createElement('div');
    row.className = 'code-line';
    row.innerHTML = `<span class="ln">${idx + 1}</span><span class="code-text ${classify(line)}">${escapeHtml(line) || ' '}</span>`;
    body.appendChild(row);
    body.scrollTop = body.scrollHeight;
    idx++;
    after(80, addOne);
  }

  skipCurrent = () => {
    clearTimers();
    body.innerHTML = '';
    scene.code.forEach((line, i) => {
      const row = document.createElement('div');
      row.className = 'code-line';
      row.innerHTML = `<span class="ln">${i + 1}</span><span class="code-text ${classify(line)}">${escapeHtml(line) || ' '}</span>`;
      body.appendChild(row);
    });
    status.textContent = `${scene.filePath} | Saved`;
    animating = false;
  };

  document.getElementById('save-trigger').onclick = () => {
    status.textContent = `${scene.filePath} | Saved successfully!`;
  };
  after(150, addOne);
}

/* 5. WAITING (MANUAL Task Scheduler Timelapse) */
function renderTimelapse(scene) {
  stage.innerHTML = `<div class="window">
    ${winHeader(scene.windowTitle || 'Windows Task Scheduler')}
    <div class="win-body">
      <div class="scene-heading">${scene.heading}</div>
      <div class="scene-sub">${scene.sub} — click buttons or timeline labels to step manually</div>
      <div class="timeline-track"><div class="timeline-fill" id="fill"></div></div>
      <div class="timeline-labels" id="labels"></div>
      <div class="day-status" id="day-status"></div>
      <div class="manual-controls">
        <button class="win-btn" id="day-prev">← Previous Day</button>
        <span id="day-counter" style="font-family:Consolas,monospace; font-size:12px; color:#555;"></span>
        <button class="win-btn primary-btn" id="day-next">Advance Day →</button>
      </div>
    </div>
    ${winFooter('Manual control active — advance at your own speaking pace', 'Trigger Alert →')}
  </div>`;

  const labelsEl = document.getElementById('labels');
  const fill = document.getElementById('fill');
  const statusEl = document.getElementById('day-status');
  const dayCounter = document.getElementById('day-counter');
  const prevBtn = document.getElementById('day-prev');
  const nextBtn = document.getElementById('day-next');

  let currentStep = 0;

  scene.days.forEach((d, i) => {
    const span = document.createElement('span');
    span.textContent = d;
    span.onclick = () => showStep(i);
    labelsEl.appendChild(span);
  });

  function showStep(i) {
    currentStep = Math.max(0, Math.min(scene.days.length - 1, i));
    fill.style.width = `${((currentStep + 1) / scene.days.length) * 100}%`;
    [...labelsEl.children].forEach((s, idx) => s.classList.toggle('active', idx === currentStep));
    const dateStr = scene.dates && scene.dates[currentStep] ? ` (${scene.dates[currentStep]})` : '';
    statusEl.innerHTML = `<span class="day-num">${scene.days[currentStep]}${dateStr}</span>${scene.status[currentStep]}`;
    dayCounter.textContent = `Step ${currentStep + 1} of ${scene.days.length}`;
    if (scene.dates && scene.dates[currentStep]) trayDate.textContent = scene.dates[currentStep];
    prevBtn.disabled = currentStep === 0;
    nextBtn.disabled = currentStep === scene.days.length - 1;
  }

  prevBtn.onclick = () => showStep(currentStep - 1);
  nextBtn.onclick = () => showStep(currentStep + 1);
  showStep(0);
}

/* 6. TRIGGER (Windows Error Alert Dialog) */
function renderAlert(scene) {
  stage.innerHTML = `<div class="window alert-window">
    ${winHeader(scene.windowTitle || 'System Alert')}
    <div class="win-body">
      <div class="error-dialog">
        <div class="err-icon">!</div>
        <div>
          <strong style="font-size:16px; color:#c50f1f;">${scene.heading}</strong>
          <div class="alert-code">${scene.message}</div>
          <p style="margin-top:10px; font-size:13px; color:#444;">${scene.sub}</p>
        </div>
      </div>
    </div>
    ${winFooter('Trigger evaluated TRUE', 'Open Server Folder →')}
  </div>`;
}

/* 7. DETONATION (Windows File Explorer — files vanishing one by one) */
function renderDetonation(scene) {
  const total = scene.files.length;
  stage.innerHTML = `<div class="window">
    ${winHeader(scene.windowTitle || '\\OPS-FILE-02\Operations_Share — File Explorer')}
    <div class="explorer-toolbar">
      <div class="explorer-nav-btns">← → ↑</div>
      <div class="explorer-path">${scene.path || 'This PC > OPS-FILE-02 > Operations_Share'}</div>
      <div class="explorer-search">Search Operations_Share</div>
    </div>
    <div class="explorer-body">
      <table class="explorer-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Date modified</th>
            <th>Type</th>
            <th style="text-align:right;">Size</th>
          </tr>
        </thead>
        <tbody id="explorer-tbody"></tbody>
      </table>
      <div class="empty-folder" id="empty-folder">
        This folder is empty.
        <div style="font-size:12px; color:#999; margin-top:6px;">All ${total} files were removed by maintenance_cleanup.ps1 (simulated).</div>
      </div>
    </div>
    <div class="explorer-alert-strip">
      <span id="exp-status">${total} items remaining — unauthorized deletion in progress...</span>
      <span style="display:flex; gap:6px;">
        <button class="win-btn" id="exp-restore" style="padding:2px 10px; font-size:11px;">Restore Preview</button>
        <button class="win-btn danger-btn" id="exp-step-del" style="padding:2px 10px; font-size:11px;">Pause / Skip</button>
      </span>
    </div>
    ${winFooter('Simulated server share — 0 real files touched', 'View Incident Report →')}
  </div>`;

  const tbody = document.getElementById('explorer-tbody');
  const emptyFolder = document.getElementById('empty-folder');
  const expStatus = document.getElementById('exp-status');
  const restoreBtn = document.getElementById('exp-restore');
  const skipBtn = document.getElementById('exp-step-del');

  function populateRows() {
    tbody.innerHTML = '';
    emptyFolder.classList.remove('show');
    scene.files.forEach(f => {
      const name = typeof f === 'string' ? f : f.name;
      const type = typeof f === 'string' ? 'File' : f.type;
      const size = typeof f === 'string' ? '—' : f.size;
      const date = typeof f === 'string' ? '2027-03-22' : f.date;
      const icon = typeof f === 'string' ? '📄' : f.icon;

      const tr = document.createElement('tr');
      tr.className = 'explorer-row';
      tr.innerHTML = `<td>${icon} &nbsp;${escapeHtml(name)}</td><td style="color:#555;">${date}</td><td style="color:#555;">${type}</td><td style="text-align:right; color:#555;">${size}</td>`;
      tbody.appendChild(tr);
    });
  }

  let idx = 0;

  function runDeletion() {
    animating = true;
    idx = 0;
    expStatus.textContent = `${total} items remaining — unauthorized deletion in progress...`;

    function vanishNext() {
      if (idx >= total) {
        animating = false;
        emptyFolder.classList.add('show');
        expStatus.textContent = `0 items — all ${total} files missing from \\OPS-FILE-02\Operations_Share`;
        return;
      }
      const row = tbody.children[idx];
      const fName = typeof scene.files[idx] === 'string' ? scene.files[idx] : scene.files[idx].name;
      row.classList.add('deleting');
      expStatus.textContent = `Deleting: ${fName} (${total - idx - 1} remaining)...`;

      after(420, () => {
        row.classList.add('vanished');
        after(300, () => {
          row.classList.add('gone');
          idx++;
          vanishNext();
        });
      });
    }
    after(500, vanishNext);
  }

  skipCurrent = () => {
    clearTimers();
    [...tbody.children].forEach(r => r.classList.add('gone'));
    emptyFolder.classList.add('show');
    expStatus.textContent = `0 items — all ${total} files missing from \\OPS-FILE-02\Operations_Share`;
    animating = false;
  };

  skipBtn.onclick = skipCurrent;
  restoreBtn.onclick = () => {
    clearTimers();
    populateRows();
    runDeletion();
  };

  populateRows();
  runDeletion();
}

/* 8. AFTERMATH (Incident Report) */
function renderAftermath(scene) {
  stage.innerHTML = `<div class="window">
    ${winHeader(scene.windowTitle || 'Incident Response Report')}
    <div class="win-body">
      <div class="scene-heading">${scene.heading}</div>
      <div class="scene-sub">${scene.sub}</div>
      <ul class="point-list" id="points"></ul>
      <div class="lesson-box">
        <strong>KEY TAKEAWAY</strong>
        ${scene.lesson}
      </div>
    </div>
    ${winFooter('End of simulation', 'Restart Demo ↺')}
  </div>`;

  const pointsEl = document.getElementById('points');
  scene.points.forEach(p => {
    const li = document.createElement('li');
    li.textContent = `• ${p}`;
    pointsEl.appendChild(li);
  });

  const nextBtn = stage.querySelector('.dialog-footer .primary-btn');
  if (nextBtn) nextBtn.onclick = () => jumpToScene(0);
}
