/* ============================================================
   NUL LearnMate AI — Front-end logic v2
   Vanilla JS · No framework dependency · Bandwidth-conscious
   ============================================================ */

/* ---------- Routing ---------- */
const navItems = document.querySelectorAll('.nav-item');
const views = document.querySelectorAll('.view');

function switchView(target) {
    navItems.forEach(n => {
        const active = n.dataset.view === target;
        n.classList.toggle('active', active);
        if (active) n.setAttribute('aria-current', 'page');
        else n.removeAttribute('aria-current');
    });
    views.forEach(v => v.classList.toggle('active', v.dataset.view === target));
    const titles = {
        dashboard: 'Dashboard', assistant: 'AI Assistant', planner: 'Study Planner',
        quizzes: 'Adaptive Quiz', flashcards: 'Flashcards', focus: 'Focus Timer',
        collab: 'Collab Spaces', campus: 'Campus Hub', library: 'AI Library',
        career: 'Career', analytics: 'Insights', wellness: 'Wellness'
    };
    document.title = `${titles[target]} · NUL LearnMate AI`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    closePalette();
}

navItems.forEach(n => n.addEventListener('click', () => switchView(n.dataset.view)));

/* ---------- Theme ---------- */
const themeBtn = document.getElementById('themeToggle');
const stored = localStorage.getItem('nul-theme');
if (stored === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark');
    themeBtn.textContent = '☀';
}
themeBtn.addEventListener('click', () => {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    if (isDark) {
        document.documentElement.removeAttribute('data-theme');
        themeBtn.textContent = '☾';
        localStorage.setItem('nul-theme', 'light');
        showToast('☀', 'Light mode on — easier on the eyes by day.');
    } else {
        document.documentElement.setAttribute('data-theme', 'dark');
        themeBtn.textContent = '☀';
        localStorage.setItem('nul-theme', 'dark');
        showToast('☾', 'Dark mode on — perfect for late-night sessions.');
    }
});

/* ---------- Onboarding ---------- */
const onboarding = document.getElementById('onboarding');
if (localStorage.getItem('nul-onboarded')) onboarding.classList.add('closed');
function closeOnboarding() {
    onboarding.classList.add('closed');
    localStorage.setItem('nul-onboarded', '1');
    showToast('✦', 'Welcome aboard! Press ⌘K to open the command palette.');
}

/* ---------- Toasts ---------- */
const toastStack = document.getElementById('toastStack');
function showToast(icon, text, title = 'LearnMate AI') {
    const t = document.createElement('div');
    t.className = 'toast';
    t.innerHTML = `<div class="toast-icon">${icon}</div><div><strong>${title}</strong><p>${text}</p></div>`;
    toastStack.appendChild(t);
    setTimeout(() => {
        t.classList.add('removing');
        setTimeout(() => t.remove(), 300);
    }, 3800);
}

/* ---------- Chat (simulated Claude with typing indicator) ---------- */
const chat = document.getElementById('chat');
const chatBox = document.getElementById('chatBox');

function appendMsg(html, role = 'ai') {
    const wrap = document.createElement('div');
    wrap.className = `msg ${role}`;
    wrap.innerHTML = `
        <div class="msg-avatar ${role === 'ai' ? 'ai-av' : 'user-av'}">${role === 'ai' ? '✦' : 'TM'}</div>
        <div class="msg-body">${html}</div>
    `;
    chat.appendChild(wrap);
    chat.scrollTop = chat.scrollHeight;
    return wrap;
}

function appendTyping() {
    const wrap = document.createElement('div');
    wrap.className = 'msg ai typing';
    wrap.innerHTML = `
        <div class="msg-avatar ai-av">✦</div>
        <div class="msg-body"><div class="typing-dots"><span></span><span></span><span></span></div></div>
    `;
    chat.appendChild(wrap);
    chat.scrollTop = chat.scrollHeight;
    return wrap;
}

const aiKnowledge = {
    'sql joins': `<p>Great question! A <strong>JOIN</strong> combines rows from two tables.</p>
        <p>Think of <code>Students</code> and <code>Enrollments</code>:</p>
        <ul style="margin: 8px 0 8px 20px;">
            <li><strong>INNER JOIN</strong> — only students who are enrolled</li>
            <li><strong>LEFT JOIN</strong> — all students, plus enrollment if it exists</li>
            <li><strong>RIGHT JOIN</strong> — opposite direction</li>
            <li><strong>FULL OUTER</strong> — everything from both sides</li>
        </ul>
        <p>Want me to give you 3 practice queries to try?</p>`,
    '3nf': `<p>Third Normal Form eliminates <strong>transitive dependencies</strong>. A table is in 3NF if it is in 2NF <em>and</em> every non-key attribute depends only on the key.</p>
        <p>Example violation: storing a student's department <em>name</em> in their record — the name depends on the department ID, not the student.</p>
        <p>Want to try normalising a sample table together?</p>`,
    'indexing': `<p>Indexes are like the index at the back of a book — they let the database skip the slow scan.</p>
        <p>A <strong>B-Tree index</strong> on <code>student_id</code> turns an O(n) search into <strong>O(log n)</strong>. But indexes cost space and slow down writes.</p>
        <p>Want to look at when an index helps vs hurts?</p>`,
    'quiz': `<p>Excellent — generating a 5-question adaptive quiz on Database Systems now. Questions get harder if you do well.</p>
        <p>Tap <strong>◈ Adaptive Quizzes</strong> in the sidebar to start.</p>`,
    'summarise': `<p>Here's a summary of yesterday's DB lecture:</p>
        <ol style="margin: 8px 0 0 20px;">
            <li>Normalisation forms 1NF → 3NF reviewed</li>
            <li>Transitive dependencies identified with examples</li>
            <li>Trade-offs: normalisation vs. read performance</li>
            <li>Homework: normalise the bookstore schema (page 142)</li>
        </ol>`,
    'flashcards': `<p>Created a <strong>12-card deck</strong> from your DB Systems notes covering normalisation, joins, and indexing.</p>
        <p>Tap <strong>⛁ Flashcards</strong> to begin.</p>`,
    'eli12': `<p>Think of a database like a school filing cabinet 📂.</p>
        <ul style="margin: 8px 0 0 20px;">
            <li>A <strong>table</strong> is one drawer of folders</li>
            <li>A <strong>row</strong> is one folder (a student)</li>
            <li>A <strong>JOIN</strong> is when you grab two drawers and match folders by ID</li>
        </ul>`,
    'essay': `<p>I'll help you outline — but you'll write the essay. What's the topic and word count?</p>
        <p>Once I know, I'll suggest: thesis, 3 key arguments, and credible sources to read.</p>`,
    'default': `<p>Interesting question! Remember, my role is to help you think — not to do the work for you.</p>
        <p>Let me break this down. What part feels least clear? I can walk you through it step by step, or generate a practice question to test your understanding.</p>`
};

function sendMsg(text) {
    appendMsg(`<p>${text}</p>`, 'user');
    const typing = appendTyping();
    setTimeout(() => {
        typing.remove();
        const key = Object.keys(aiKnowledge).find(k => text.toLowerCase().includes(k));
        appendMsg(aiKnowledge[key] || aiKnowledge.default);
    }, 900 + Math.random() * 600);
}

function handleSend() {
    const text = chatBox.value.trim();
    if (!text) return;
    chatBox.value = '';
    sendMsg(text);
}

/* ---------- Voice (simulated) ---------- */
let voiceOn = false;
function toggleVoice() {
    const btn = document.getElementById('voiceBtn');
    voiceOn = !voiceOn;
    btn.classList.toggle('recording', voiceOn);
    if (voiceOn) {
        showToast('⏺', 'Listening… (simulated). In production this uses Web Speech API.');
        setTimeout(() => {
            voiceOn = false;
            btn.classList.remove('recording');
            chatBox.value = 'Explain how indexing works';
            chatBox.focus();
        }, 2500);
    }
}

/* ---------- Notifications ---------- */
const notifPanel = document.getElementById('notifPanel');
function toggleNotif() {
    notifPanel.hidden = !notifPanel.hidden;
}
document.addEventListener('click', (e) => {
    if (!notifPanel.hidden && !e.target.closest('.notif-panel') && !e.target.closest('[aria-label="Notifications"]')) {
        notifPanel.hidden = true;
    }
});

/* ---------- Quiz ---------- */
function checkAnswer(btn, letter) {
    const opts = document.querySelectorAll('.quiz-opt');
    opts.forEach(o => o.disabled = true);
    const correct = btn.dataset.correct === 'true';
    btn.classList.add(correct ? 'correct' : 'wrong');
    if (!correct) opts.forEach(o => { if (o.dataset.correct === 'true') o.classList.add('correct'); });

    const fb = document.getElementById('quizFeedback');
    fb.hidden = false;
    fb.innerHTML = correct
        ? `<strong>✓ Correct!</strong> A LEFT OUTER JOIN preserves every row from the left table. Since you're doing well, the next question will step up in difficulty.<br><br><em>AI tip: remember "LEFT keeps the left, RIGHT keeps the right".</em><br><br>+15 XP earned 🎯`
        : `<strong>Not quite.</strong> The right answer is <strong>B — LEFT OUTER JOIN</strong>. You chose ${letter}, which suggests a small mix-up with INNER vs OUTER joins.<br><br>I've added a 3-minute visual explainer to your planner. Want to try a similar question again?`;
    if (correct) showToast('🎯', '+15 XP earned!');
}

/* ---------- Planner ---------- */
function regeneratePlan() {
    const blocks = document.querySelectorAll('.block');
    blocks.forEach((b, i) => {
        b.style.opacity = '0.2';
        setTimeout(() => { b.style.opacity = '1'; }, 200 + i * 50);
    });
    setTimeout(() => showToast('✦', 'Plan rebuilt — your hardest tasks now sit on Tue/Thu mornings (your peak hours).'), 800);
}

/* ---------- Flashcards ---------- */
function generateFlashcards() {
    showToast('⛁', 'Claude analysed your notes and generated 8 new cards. Refreshing deck…');
}

/* ---------- Focus timer ---------- */
let focusInterval = null;
let focusSecondsLeft = 25 * 60;
let focusTotalSeconds = 25 * 60;
let focusRunning = false;

function updateFocusDisplay() {
    const m = Math.floor(focusSecondsLeft / 60).toString().padStart(2, '0');
    const s = (focusSecondsLeft % 60).toString().padStart(2, '0');
    document.getElementById('focusTime').textContent = `${m}:${s}`;
    const ring = document.getElementById('focusRingCircle');
    const total = 660;
    const offset = total - (total * (focusSecondsLeft / focusTotalSeconds));
    ring.style.strokeDashoffset = offset;
}

function toggleFocus() {
    const btn = document.getElementById('focusBtn');
    const label = document.getElementById('focusLabel');
    if (focusRunning) {
        clearInterval(focusInterval);
        focusRunning = false;
        btn.innerHTML = '▶ Resume';
        label.textContent = 'Paused';
    } else {
        focusRunning = true;
        btn.innerHTML = '⏸ Pause';
        label.textContent = 'Focusing… 🧠';
        focusInterval = setInterval(() => {
            focusSecondsLeft--;
            updateFocusDisplay();
            if (focusSecondsLeft <= 0) {
                clearInterval(focusInterval);
                focusRunning = false;
                btn.innerHTML = '▶ Start';
                label.textContent = 'Session complete! 🎉';
                showToast('🎉', 'Session complete — +25 XP and a 5-min break suggested.');
                focusSecondsLeft = focusTotalSeconds;
                updateFocusDisplay();
            }
        }, 1000);
    }
}

function resetFocus() {
    clearInterval(focusInterval);
    focusRunning = false;
    focusSecondsLeft = focusTotalSeconds;
    document.getElementById('focusBtn').innerHTML = '▶ Start';
    document.getElementById('focusLabel').textContent = 'Ready to focus';
    updateFocusDisplay();
}

function skipFocus() {
    showToast('⏭', 'Session skipped. Saved your progress.');
    resetFocus();
}

document.querySelectorAll('.ftab').forEach(t => {
    t.addEventListener('click', () => {
        document.querySelectorAll('.ftab').forEach(x => x.classList.remove('active'));
        t.classList.add('active');
        const min = parseInt(t.dataset.min);
        focusTotalSeconds = min * 60;
        focusSecondsLeft = focusTotalSeconds;
        clearInterval(focusInterval);
        focusRunning = false;
        document.getElementById('focusBtn').innerHTML = '▶ Start';
        document.getElementById('focusLabel').textContent = min === 25 ? 'Ready to focus' : 'Break time 🌿';
        updateFocusDisplay();
    });
});

/* ---------- Wellness mood ---------- */
document.querySelectorAll('.mood').forEach(m => {
    m.addEventListener('click', () => {
        document.querySelectorAll('.mood').forEach(x => x.classList.remove('selected'));
        m.classList.add('selected');
        const mood = m.dataset.mood;
        const responses = {
            great: ['🎉', 'Wonderful! Keep that energy. I logged it privately.'],
            good: ['😊', 'Glad to hear it. Logged.'],
            ok: ['👍', 'Okay days matter too. Logged.'],
            low: ['💙', 'I see you. Want a 3-minute breathing exercise?'],
            stressed: ['🌿', 'Stress detected. I can re-balance Friday\'s workload — open Insights?']
        };
        const [icon, msg] = responses[mood];
        showToast(icon, msg);
    });
});

/* ---------- Filter chips ---------- */
document.querySelectorAll('.filter').forEach(f => {
    f.addEventListener('click', () => {
        document.querySelectorAll('.filter').forEach(x => x.classList.remove('active'));
        f.classList.add('active');
    });
});

/* ---------- Assistant modes ---------- */
document.querySelectorAll('.mode').forEach(m => {
    m.addEventListener('click', () => {
        document.querySelectorAll('.mode').forEach(x => x.classList.remove('active'));
        m.classList.add('active');
    });
});

/* ---------- Command palette ---------- */
const palette = document.getElementById('palette');
const paletteInput = document.getElementById('paletteInput');
const paletteResults = document.getElementById('paletteResults');

const paletteItems = [
    { icon: '⌂', title: 'Dashboard', sub: 'Your overview', action: () => switchView('dashboard') },
    { icon: '✦', title: 'Ask Claude', sub: 'Open AI assistant', action: () => switchView('assistant') },
    { icon: '◷', title: 'Study Planner', sub: 'AI-adaptive schedule', action: () => switchView('planner') },
    { icon: '◈', title: 'Adaptive Quizzes', sub: 'Test your understanding', action: () => switchView('quizzes') },
    { icon: '⛁', title: 'Flashcards', sub: 'Spaced repetition', action: () => switchView('flashcards') },
    { icon: '⏱', title: 'Focus Timer', sub: 'Pomodoro deep work', action: () => switchView('focus') },
    { icon: '◉', title: 'Collab Spaces', sub: 'Group study rooms', action: () => switchView('collab') },
    { icon: '◐', title: 'Campus Hub', sub: 'Events & news', action: () => switchView('campus') },
    { icon: '▤', title: 'AI Library', sub: 'Search & cite resources', action: () => switchView('library') },
    { icon: '◆', title: 'Career', sub: 'AI-matched opportunities', action: () => switchView('career') },
    { icon: '◰', title: 'Insights', sub: 'Performance analytics', action: () => switchView('analytics') },
    { icon: '♥', title: 'Wellness', sub: 'Mental wellbeing check-in', action: () => switchView('wellness') },
    { icon: '☾', title: 'Toggle dark mode', sub: 'Switch theme', action: () => themeBtn.click() },
    { icon: '🎯', title: 'Generate practice quiz', sub: 'Quick start', action: () => { switchView('assistant'); sendMsg('Generate a 5-question practice quiz'); } },
    { icon: '📝', title: 'Summarise my notes', sub: 'AI summary', action: () => { switchView('assistant'); sendMsg('Summarise my last lecture notes'); } },
];

function renderPalette(filter = '') {
    const f = filter.toLowerCase();
    const filtered = paletteItems.filter(i =>
        i.title.toLowerCase().includes(f) || i.sub.toLowerCase().includes(f)
    );
    paletteResults.innerHTML = filtered.map((item, i) => `
        <div class="palette-result ${i === 0 ? 'selected' : ''}" data-idx="${paletteItems.indexOf(item)}">
            <div class="pr-icon">${item.icon}</div>
            <div><strong>${item.title}</strong><small>${item.sub}</small></div>
        </div>
    `).join('') || '<div style="padding: 24px; text-align: center; color: var(--text-muted);">No results — ask Claude directly?</div>';
    paletteResults.querySelectorAll('.palette-result').forEach(r => {
        r.addEventListener('click', () => {
            const item = paletteItems[parseInt(r.dataset.idx)];
            item.action();
        });
    });
}

function openPalette() {
    palette.classList.add('open');
    paletteInput.value = '';
    renderPalette();
    setTimeout(() => paletteInput.focus(), 50);
}
function closePalette() { palette.classList.remove('open'); }

paletteInput?.addEventListener('input', e => renderPalette(e.target.value));
paletteInput?.addEventListener('keydown', e => {
    if (e.key === 'Escape') closePalette();
    if (e.key === 'Enter') {
        const first = paletteResults.querySelector('.palette-result');
        first?.click();
    }
});
palette.addEventListener('click', (e) => { if (e.target === palette) closePalette(); });

/* ---------- Keyboard shortcuts ---------- */
document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        openPalette();
    }
    if (e.key === 'Escape') {
        closePalette();
        notifPanel.hidden = true;
    }
    if (e.key === 'Enter' && document.activeElement === chatBox) handleSend();
    if (!['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) {
        const map = ['dashboard','assistant','planner','quizzes','flashcards','focus','collab','campus','library','career','analytics','wellness'];
        const n = parseInt(e.key);
        if (n >= 1 && n <= 9) switchView(map[n-1]);
    }
});

/* ---------- Heatmap generation ---------- */
function buildHeatmap() {
    const hm = document.getElementById('heatmap');
    if (!hm) return;
    const cells = 35 * 5; // 5 weeks of activity
    let html = '';
    for (let i = 0; i < cells; i++) {
        const level = Math.floor(Math.random() * 5);
        html += `<span class="l${level}" title="Level ${level}"></span>`;
    }
    hm.innerHTML = html;
}

/* ---------- Live time greeting ---------- */
function updateGreetingTime() {
    const el = document.getElementById('greetingTime');
    if (!el) return;
    const now = new Date();
    const opts = { weekday: 'long', day: 'numeric', month: 'long' };
    const date = now.toLocaleDateString('en-GB', opts);
    const time = now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
    el.textContent = `${date} · ${time}`;
}

/* ---------- Init ---------- */
window.addEventListener('load', () => {
    buildHeatmap();
    updateGreetingTime();
    setInterval(updateGreetingTime, 30000);
    updateFocusDisplay();

    // Animate KPI bars on load
    document.querySelectorAll('.progress-bar, .bar-fill, .xp-bar > div').forEach(b => {
        const w = b.style.width || b.style.height;
        if (!w) return;
        const prop = b.classList.contains('bar-fill') ? 'height' : 'width';
        b.style[prop] = '0';
        requestAnimationFrame(() => {
            setTimeout(() => { b.style[prop] = w; }, 100);
        });
    });

    // Welcome toast (only after onboarding)
    if (localStorage.getItem('nul-onboarded')) {
        setTimeout(() => showToast('✦', 'Claude has 3 fresh insights for you today.'), 1200);
    }
});
