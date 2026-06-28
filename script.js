/**
 * Happy Birthday Website — script.js
 * Handles: particles, section transitions, typewriter, cake, quiz, results, confetti, gift
 */

/* ══════════════════════════════════════════════════════
   STATE
══════════════════════════════════════════════════════ */
const state = {
  currentSection: 'section-letter',
  q3Wrong: false,       // Track Q3 result for Q4 logic
  score: 100,           // Start at 100, deduct per wrong
  currentQ: 1,         // Which question we're on (1-4)
  candlesOut: 0,
  totalCandles: 5,
};

/* ══════════════════════════════════════════════════════
   PARTICLE BACKGROUND
══════════════════════════════════════════════════════ */
(function initParticles() {
  const canvas = document.getElementById('particleCanvas');
  const ctx = canvas.getContext('2d');
  let particles = [];
  let W, H;

  function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  function createParticle() {
    return {
      x: Math.random() * W,
      y: Math.random() * H,
      r: Math.random() * 1.8 + 0.3,
      dx: (Math.random() - 0.5) * 0.3,
      dy: -Math.random() * 0.4 - 0.1,
      alpha: Math.random() * 0.6 + 0.1,
      color: ['#c9836a','#e8d5b7','#d4a853','#f4b8b0','#8b5cf6','#ffffff'][Math.floor(Math.random()*6)],
    };
  }

  for (let i = 0; i < 120; i++) particles.push(createParticle());

  function tick() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach((p, i) => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = p.alpha;
      ctx.fill();
      p.x += p.dx;
      p.y += p.dy;
      if (p.y < -5 || p.x < -5 || p.x > W + 5) {
        particles[i] = createParticle();
        particles[i].y = H + 5;
        particles[i].x = Math.random() * W;
      }
    });
    ctx.globalAlpha = 1;
    requestAnimationFrame(tick);
  }
  tick();
})();

/* ══════════════════════════════════════════════════════
   SECTION TRANSITIONS
══════════════════════════════════════════════════════ */
function goToSection(targetId) {
  const current = document.getElementById(state.currentSection);
  const target  = document.getElementById(targetId);

  if (!target) return;

  current.classList.add('exit-up');
  current.classList.remove('active');

  setTimeout(() => {
    current.classList.remove('exit-up');
    target.classList.add('active');
    state.currentSection = targetId;

    // Scroll to top of new section
    target.scrollTop = 0;
  }, 400);
}

/* ══════════════════════════════════════════════════════
   SECTION 1 – ENVELOPE & TYPEWRITER LETTER
══════════════════════════════════════════════════════ */
const letterFull = `Happy Birthday to my best friend 🫂

Whenever I think about our friendship, my mind always goes back to our Gavi and Thanjavur trips. The long rides, random conversations, laughs, photos, food stops, tired moments, and all the fun memories we made together still feel so special to me. Honestly, those trips wouldn't have been the same without you.

Thank you for being someone who makes even normal moments memorable. No matter how much we roast each other or act crazy, I truly value our friendship a lot.

I hope this year brings you happiness, peace, success, and many more beautiful memories. Keep smiling, keep being the amazing person you are, and never change.

And honestly… yes, this letter is made with ChatGPT 😭 But the feelings are real, and you are truly my best friend.

Happy Birthday once again 🎂✨`;

// For "fake friend" rewrite — stored for reset
const letterFakeModified = true;

function openEnvelope() {
  const envWrap  = document.getElementById('envelope-wrap');
  const letWrap  = document.getElementById('letter-wrap');

  // Pop envelope away
  envWrap.style.transition = 'all 0.4s ease';
  envWrap.style.transform  = 'scale(0) rotate(-10deg)';
  envWrap.style.opacity    = '0';

  setTimeout(() => {
    envWrap.classList.add('hidden');
    letWrap.classList.remove('hidden');
    typewriteLetter(letterFull, document.getElementById('letter-text'), () => {
      // Show signature
      const sig = document.getElementById('letter-signature');
      const btn = document.getElementById('letter-continue');
      sig.classList.remove('hidden');
      setTimeout(() => btn.classList.remove('hidden'), 600);
    });
  }, 400);
}

/**
 * Typewriter animation
 * @param {string} text  - full text to type
 * @param {HTMLElement} el - target element
 * @param {Function} done - callback when finished
 */
function typewriteLetter(text, el, done) {
  el.innerHTML = '';
  let cursor = document.createElement('span');
  cursor.className = 'cursor';
  el.appendChild(cursor);

  let i = 0;
  const speed = 28; // ms per char

  function type() {
    if (i < text.length) {
      const char = text[i];
      const textNode = document.createTextNode(char === '\n' ? '' : '');
      if (char === '\n') {
        el.insertBefore(document.createElement('br'), cursor);
        el.insertBefore(document.createElement('br'), cursor);
      } else {
        el.insertBefore(document.createTextNode(char), cursor);
      }
      i++;
      setTimeout(type, char === '\n' ? speed * 3 : speed);
    } else {
      cursor.remove();
      if (done) done();
    }
  }
  type();
}

/* ══════════════════════════════════════════════════════
   SECTION 2 – MEMORY WALL MODAL
══════════════════════════════════════════════════════ */
function openModal(src, caption) {
  const modal = document.getElementById('photo-modal');
  document.getElementById('modal-img').src = src;
  document.getElementById('modal-caption').textContent = caption;
  modal.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  document.getElementById('photo-modal').classList.remove('open');
  document.body.style.overflow = '';
}

/* ══════════════════════════════════════════════════════
   SECTION 3 – CAKE / WISH PORTAL
══════════════════════════════════════════════════════ */
function blowCandle(index) {
  const flame = document.getElementById(`flame-${index}`);
  if (!flame || flame.classList.contains('out')) return;

  flame.classList.add('out');
  state.candlesOut++;

  // Tiny smoke puff
  showSmoke(flame);

  if (state.candlesOut === state.totalCandles) {
    setTimeout(allCandlesOut, 600);
  }
}

function showSmoke(flameEl) {
  const puff = document.createElement('div');
  puff.style.cssText = `
    position:absolute;
    font-size:1.2rem;
    pointer-events:none;
    animation:smokePuff 1s ease forwards;
    z-index:100;
  `;
  puff.textContent = '💨';
  const rect = flameEl.getBoundingClientRect();
  puff.style.left = rect.left + 'px';
  puff.style.top  = rect.top  + 'px';
  puff.style.position = 'fixed';
  document.body.appendChild(puff);

  // Inject keyframe if not present
  if (!document.getElementById('smoke-kf')) {
    const style = document.createElement('style');
    style.id = 'smoke-kf';
    style.textContent = `@keyframes smokePuff{0%{opacity:1;transform:translateY(0) scale(0.8)}100%{opacity:0;transform:translateY(-40px) scale(1.5)}}`;
    document.head.appendChild(style);
  }
  setTimeout(() => puff.remove(), 1000);
}

function allCandlesOut() {
  const msgEl = document.getElementById('wish-message');
  msgEl.classList.remove('hidden');

  const steps = [
    { text: 'Close your eyes... 👁️', delay: 0 },
    { text: 'Make a wish... ✨',       delay: 2000 },
    { text: 'Done? 😊',               delay: 5000 },
  ];

  steps.forEach(({ text, delay }) => {
    setTimeout(() => {
      msgEl.style.animation = 'none';
      msgEl.offsetHeight; // reflow
      msgEl.style.animation = '';
      msgEl.textContent = text;
      msgEl.style.animation = 'fadeGlow 0.8s ease';
    }, delay);
  });

  setTimeout(() => {
    document.getElementById('wish-continue').classList.remove('hidden');
  }, 7000);
}

/* ══════════════════════════════════════════════════════
   SECTION 4 – QUIZ
══════════════════════════════════════════════════════ */

/* Disable all options in a container */
function lockOptions(containerId) {
  document.querySelectorAll(`#${containerId} button`).forEach(b => b.disabled = true);
}

/* Show next-question button */
function showNextBtn(label = 'Next →') {
  const wrap = document.getElementById('quiz-next-wrap');
  const btn  = document.getElementById('quiz-next-btn');
  wrap.classList.remove('hidden');
  btn.textContent = label;
}

/* Advance to next question or result */
function advanceQuiz() {
  document.getElementById('quiz-next-wrap').classList.add('hidden');

  const qMap = { 1: 'q1', 2: 'q2', 3: 'q3', 4: 'q4' };
  const curr = document.getElementById(qMap[state.currentQ]);
  if (curr) {
    curr.classList.remove('active-question');
    curr.classList.add('hidden-question');
  }

  state.currentQ++;

  if (state.currentQ <= 4) {
    const next = document.getElementById(qMap[state.currentQ]);
    if (next) {
      next.classList.remove('hidden-question');
      next.classList.add('active-question');
      // Entrance animation
      next.style.animation = 'none';
      next.offsetHeight;
      next.style.animation = 'feedbackIn 0.4s ease';
    }
  } else {
    showResult();
  }
}

/* ── Q1: Birthday ── */
function answerQ1(choice) {
  lockOptions('q1-options');
  const feedback = document.getElementById('q1-feedback');
  feedback.classList.remove('hidden');

  if (choice === 'December 15') {
    feedback.className = 'q-feedback good';
    feedback.innerHTML = `✅ Correct! You actually remembered. I'm impressed (barely).`;
    document.querySelector('#q1-options button:nth-child(2)').classList.add('correct');
  } else {
    state.score--;
    feedback.className = 'q-feedback bad';
    feedback.innerHTML = `Interesting...<br/>We haven't even started and you've already disappointed me.<br/><strong>-1 Friendship Point</strong> 💔`;
    // highlight wrong choice
    document.querySelectorAll('#q1-options button').forEach(b => {
      if (b.textContent === choice)          b.classList.add('wrong');
      if (b.textContent === 'December 15') b.classList.add('correct');
    });
  }
  showNextBtn();
}

/* ── Q2: Mind Reading ── */
function answerQ2(num) {
  // Lock all number cards
  document.querySelectorAll('#number-cards button').forEach(b => {
    b.disabled = true;
    if (parseInt(b.textContent) === num) {
      b.classList.add(num === 4 ? 'correct' : 'wrong');
    }
    if (num !== 4 && parseInt(b.textContent) === 4) b.classList.add('correct');
  });

  const feedback = document.getElementById('q2-feedback');
  feedback.classList.remove('hidden');

  if (num === 4) {
    feedback.className = 'q-feedback good';
    feedback.innerHTML = `🔮 Whoa. You actually read my mind. Lucky guess? Maybe. But I'll allow it.`;
  } else {
    state.score--;
    feedback.className = 'q-feedback bad';
    feedback.innerHTML = `Seriously?<br/>You couldn't even read my mind?<br/>You are really a fake friend.<br/><strong>-1 Friendship Point</strong> 💔`;
  }
  showNextBtn();
}

/* ── Q3: Best Friend ── */
function answerQ3(choice) {
  lockOptions('q3-options');
  const feedback = document.getElementById('q3-feedback');
  feedback.classList.remove('hidden');

  if (choice === 'Anshad') {
    feedback.className = 'q-feedback good';
    feedback.innerHTML = `Correct.<br/>At least you still have common sense. 🧠`;
    document.querySelector('#q3-options button').classList.add('correct');
    state.q3Wrong = false;
  } else {
    state.score--;
    state.q3Wrong = true;
    // Highlight selection & correct
    document.querySelectorAll('#q3-options button').forEach(b => {
      if (b.textContent === choice)        b.classList.add('wrong');
      if (b.textContent === 'Me (Anshad)') b.classList.add('correct');
    });
    feedback.className = 'q-feedback dramatic';
    feedback.innerHTML = `
      <div class="friendship-alert-title">🚨 FRIENDSHIP ALERT</div>
      <p>Updating relationship...</p>
      <div class="downgrade-chain">
        Best Friend<br/>↓<br/>Friend<br/>↓<br/>Known Person<br/>↓<br/>Random Human
      </div>
      <p style="margin-top:.6rem"><strong>-1 Friendship Point</strong> 💔</p>
    `;
  }
  showNextBtn();
}

/* ── Q4: Whose Priority ── */
function answerQ4(choice) {
  lockOptions('q4-options');
  const feedback = document.getElementById('q4-feedback');
  feedback.classList.remove('hidden');

  const isCorrect = choice === 'You';

  // Highlight
  document.querySelectorAll('#q4-options button').forEach(b => {
    if (b.textContent === choice)   b.classList.add(isCorrect ? 'correct' : 'wrong');
    if (!isCorrect && b.textContent === 'You') b.classList.add('correct');
  });

  if (state.q3Wrong && isCorrect) {
    /* Case A: Q3 wrong, Q4 correct */
    state.score--;
    feedback.className = 'q-feedback bad';
    feedback.innerHTML = `
      <div class="case-a-response">
        Wait...<br/>
        So I'M not your best friend...<br/>
        But YOU know you're my priority?<br/>
        That's even more heartbreaking.<br/><br/>
        You know how much you mean to me...<br/>
        But I don't mean the same to you?<br/><br/>
        <strong>-1 Friendship Point</strong> 💔
      </div>
    `;
  } else if (!isCorrect) {
    /* Case B: Q4 wrong (regardless of Q3) */
    state.score--;
    feedback.className = 'q-feedback bad';
    feedback.innerHTML = `
      <div class="case-b-response">
        Interesting...<br/>
        Do you know why I even chose "Me" as an option...<br/>
        when you were supposed to be there?<br/>
        I expected only one correct answer.<br/>
        Apparently...<br/>
        I expected too much.<br/><br/>
        <strong>-1 Friendship Point</strong> 💔
      </div>
    `;
  } else {
    /* Case C: Both Q3 and Q4 correct */
    feedback.className = 'q-feedback good';
    feedback.innerHTML = `
      <div style="text-align:center">
        ✅ Friendship Verified.<br/>
        No objections. 💚
      </div>
    `;
    // Little green sparkle
    spawnHearts('#22c55e', 8);
  }

  // Last question — show "See Result" button
  const btn = document.getElementById('quiz-next-btn');
  btn.textContent = 'See Result 🎯';
  document.getElementById('quiz-next-wrap').classList.remove('hidden');
}

/* ══════════════════════════════════════════════════════
   SECTION 5 – RESULT
══════════════════════════════════════════════════════ */
function showResult() {
  goToSection('section-result');
  const inner = document.getElementById('result-inner');
  inner.innerHTML = '';

  if (state.score >= 100) {
    showPassResult(inner);
  } else {
    showFailResult(inner);
  }

  // Show gift box after result
  setTimeout(() => {
    document.getElementById('gift-box').classList.remove('hidden');
  }, 3000);
}

/* ── PASS RESULT ── */
function showPassResult(container) {
  launchFireworks();
  startConfetti();

  container.innerHTML = `
    <div class="result-pass">
      <div class="fireworks-banner">🎆 Friendship Approved! 🎆</div>
      <div class="certificate" id="cert-el">
        <p class="cert-header">✦ Official Document ✦</p>
        <h2 class="cert-official">Friendship Certificate</h2>
        <div class="cert-divider"></div>
        <p class="cert-awarded-to">Awarded To</p>
        <div class="cert-name">Shahana Jasmin</div>
        <div class="cert-divider"></div>
        <p class="cert-score-label">Friendship Score</p>
        <div class="cert-score">100%</div>
        <p class="cert-status">Certified Real Best Friend 👑</p>
        <div class="cert-divider"></div>
        <p class="cert-signed-label">Signed by</p>
        <div class="cert-signed">Anshad</div>
        <div class="cert-stamp">✦</div>
      </div>
      <button class="btn-download" onclick="downloadCertificate()">⬇ Download Certificate</button>
    </div>
  `;
}

/* ── FAIL RESULT ── */
function showFailResult(container) {
  const lost = 100 - state.score;

  container.innerHTML = `
    <div class="result-fail">
      <p class="fail-score-label">Friendship Score</p>
      <div class="fail-score">${state.score}%</div>
      <p class="fail-tagline">Unfortunately... You lost ${lost} Friendship Point${lost>1?'s':''}.<br/>Those were the important ones.</p>
      <div class="verdict-card">
        <p class="verdict-label">Official Verdict</p>
        <div class="verdict-title">FAKE FRIEND 💔</div>
        <p class="verdict-sub">Friendship License Revoked.</p>
      </div>
    </div>
  `;

  // Dark flash
  document.body.style.transition = 'filter 0.5s';
  document.body.style.filter = 'brightness(0.15)';
  setTimeout(() => { document.body.style.filter = 'brightness(1)'; }, 1200);

  // After drama, animate back to the opening letter with modified text
  setTimeout(() => {
    animateBackToLetter();
  }, 5000);
}

/* Animate back to opening letter with modified text */
function animateBackToLetter() {
  // Switch to letter section
  const result  = document.getElementById('section-result');
  const letter  = document.getElementById('section-letter');

  result.classList.add('exit-up');
  result.classList.remove('active');
  setTimeout(() => {
    result.classList.remove('exit-up');
    letter.classList.add('active');
    state.currentSection = 'section-letter';
    modifyLetterForFakeFriend();
  }, 500);
}

/* Strike through "best friend" and write "fake friend" */
function modifyLetterForFakeFriend() {
  const envWrap = document.getElementById('envelope-wrap');
  const letWrap = document.getElementById('letter-wrap');

  envWrap.classList.add('hidden');
  letWrap.classList.remove('hidden');

  const letterText = document.getElementById('letter-text');
  letterText.innerHTML = `
    <span class="strikethrough-anim">Happy Birthday to my best friend 🫂</span><br/>
    <span class="fake-friend-text">Happy Birthday to my fake friend 💔</span>
  `;

  const sig  = document.getElementById('letter-signature');
  const cont = document.getElementById('letter-continue');
  sig.classList.remove('hidden');
  cont.classList.add('hidden');

  // Add retest button
  setTimeout(() => {
    const retestBtn = document.createElement('button');
    retestBtn.className = 'btn-retest';
    retestBtn.innerHTML = '🔄 Retest Friendship';
    retestBtn.onclick = retestFriendship;
    letterText.after(retestBtn);
  }, 2200);
}

/* Reset only the quiz, not the whole site */
function retestFriendship() {
  // Reset state
  state.score    = 100;
  state.q3Wrong  = false;
  state.currentQ = 1;

  // Reset question cards
  ['q1','q2','q3','q4'].forEach((id, i) => {
    const el = document.getElementById(id);
    el.querySelectorAll('button').forEach(b => {
      b.disabled = false;
      b.classList.remove('correct','wrong');
    });
    el.querySelectorAll('.q-feedback').forEach(f => f.classList.add('hidden'));
    el.classList.remove('active-question','hidden-question');
    el.classList.add(i === 0 ? 'active-question' : 'hidden-question');
  });

  document.getElementById('quiz-next-wrap').classList.add('hidden');
  stopConfetti();

  goToSection('section-quiz');
}

/* ══════════════════════════════════════════════════════
   CERTIFICATE DOWNLOAD (HTML2Canvas-free approach)
══════════════════════════════════════════════════════ */
function downloadCertificate() {
  const certHtml = `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8"/>
<style>
  body{margin:0;background:#fffbf0;display:flex;align-items:center;justify-content:center;min-height:100vh;font-family:Georgia,serif;}
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;1,400&family=Dancing+Script:wght@700&display=swap');
  .cert{width:560px;padding:3rem;border:3px solid #d4a853;border-radius:16px;background:linear-gradient(160deg,#fffbf0,#fff8e6);text-align:center;box-shadow:0 20px 60px rgba(212,168,83,.25);position:relative;}
  .cert::before,.cert::after{content:'✦';position:absolute;font-size:4rem;color:rgba(212,168,83,.15);}
  .cert::before{top:-.5rem;left:-.5rem;}
  .cert::after{bottom:-.5rem;right:-.5rem;}
  h3{font-size:.9rem;letter-spacing:.2em;text-transform:uppercase;color:#d4a853;margin-bottom:.5rem;}
  h1{font-family:'Playfair Display',serif;font-size:2rem;color:#2a1f0a;margin-bottom:.5rem;}
  .div{height:2px;background:linear-gradient(to right,transparent,#d4a853,transparent);margin:.8rem 0;}
  .label{font-size:.8rem;letter-spacing:.1em;text-transform:uppercase;color:#6b5a3e;margin-bottom:.3rem;}
  .name{font-family:'Dancing Script',cursive;font-size:3.5rem;color:#c9836a;line-height:1;margin-bottom:1rem;}
  .score{font-family:'Playfair Display',serif;font-size:3.5rem;color:#d4a853;}
  .status{font-style:italic;font-size:1.1rem;color:#3a2a14;margin:.5rem 0 1.2rem;}
  .signed{font-family:'Dancing Script',cursive;font-size:2rem;color:#c9836a;}
  .stamp{position:absolute;bottom:1.5rem;right:2rem;width:70px;height:70px;border:3px solid rgba(212,168,83,.5);border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:2rem;color:rgba(212,168,83,.4);transform:rotate(-15deg);}
</style>
</head>
<body>
<div class="cert">
  <h3>✦ Official Document ✦</h3>
  <h1>Friendship Certificate</h1>
  <div class="div"></div>
  <p class="label">Awarded To</p>
  <div class="name">Shahana Jasmin</div>
  <div class="div"></div>
  <p class="label">Friendship Score</p>
  <div class="score">100%</div>
  <p class="status">Certified Real Best Friend 👑</p>
  <div class="div"></div>
  <p class="label">Signed by</p>
  <div class="signed">Anshad</div>
  <div class="stamp">✦</div>
</div>
</body>
</html>`;

  const blob = new Blob([certHtml], { type: 'text/html' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = 'Shahana_Friendship_Certificate.html';
  a.click();
  URL.revokeObjectURL(url);
}

/* ══════════════════════════════════════════════════════
   GIFT BOX
══════════════════════════════════════════════════════ */
function openGift() {
  const modal = document.getElementById('gift-modal');
  modal.classList.remove('hidden');
  modal.classList.add('open');

  // Sequence of text reveals
  setTimeout(() => {
    document.getElementById('gift-text-1').classList.remove('hidden');
  }, 1200);

  setTimeout(() => {
    document.getElementById('gift-text-1').classList.add('hidden');
    document.getElementById('gift-text-2').classList.remove('hidden');
    startConfetti();
    spawnHearts('#f4b8b0', 20);
    spawnHearts('#c9836a', 15);
    spawnHearts('#fff', 10);
  }, 4500);
}

/* ══════════════════════════════════════════════════════
   FLOATING HEARTS
══════════════════════════════════════════════════════ */
function spawnHearts(color = '#f4b8b0', count = 15) {
  const emojis = ['❤️','💕','💖','💗','🌸','✨'];
  for (let i = 0; i < count; i++) {
    setTimeout(() => {
      const heart = document.createElement('div');
      heart.className = 'floating-heart';
      heart.textContent = emojis[Math.floor(Math.random() * emojis.length)];
      heart.style.left   = Math.random() * 100 + 'vw';
      heart.style.bottom = '0';
      heart.style.animationDuration = (Math.random() * 3 + 2.5) + 's';
      heart.style.fontSize = (Math.random() * 1.5 + 1) + 'rem';
      document.body.appendChild(heart);
      setTimeout(() => heart.remove(), 6000);
    }, i * 120);
  }
}

/* ══════════════════════════════════════════════════════
   CONFETTI
══════════════════════════════════════════════════════ */
let confettiRunning = false;
let confettiAnim   = null;

function startConfetti() {
  confettiRunning = true;
  const canvas = document.getElementById('confettiCanvas');
  const ctx    = canvas.getContext('2d');
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;

  const pieces = [];
  const colors = ['#c9836a','#d4a853','#f0ca7a','#f4b8b0','#fff','#8b5cf6','#22c55e','#06b6d4'];

  for (let i = 0; i < 160; i++) {
    pieces.push({
      x:  Math.random() * canvas.width,
      y:  Math.random() * canvas.height - canvas.height,
      w:  Math.random() * 10 + 5,
      h:  Math.random() * 5 + 3,
      color: colors[Math.floor(Math.random() * colors.length)],
      rot:  Math.random() * Math.PI * 2,
      rotV: (Math.random() - 0.5) * 0.2,
      vx:  (Math.random() - 0.5) * 2,
      vy:  Math.random() * 3 + 1.5,
    });
  }

  function draw() {
    if (!confettiRunning) { ctx.clearRect(0,0,canvas.width,canvas.height); return; }
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    pieces.forEach(p => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = 0.85;
      ctx.fillRect(-p.w/2, -p.h/2, p.w, p.h);
      ctx.restore();
      p.x   += p.vx;
      p.y   += p.vy;
      p.rot += p.rotV;
      if (p.y > canvas.height + 10) {
        p.y = -10;
        p.x = Math.random() * canvas.width;
      }
    });
    confettiAnim = requestAnimationFrame(draw);
  }
  draw();

  // Stop after 8s automatically on pass, but keep for gift
  setTimeout(stopConfetti, 8000);
}

function stopConfetti() {
  confettiRunning = false;
  if (confettiAnim) cancelAnimationFrame(confettiAnim);
  const canvas = document.getElementById('confettiCanvas');
  canvas.getContext('2d').clearRect(0,0,canvas.width,canvas.height);
}

/* ══════════════════════════════════════════════════════
   FIREWORKS
══════════════════════════════════════════════════════ */
function launchFireworks() {
  const canvas = document.getElementById('confettiCanvas');
  const ctx    = canvas.getContext('2d');
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;

  let sparks = [];
  const colors = ['#d4a853','#f4b8b0','#c9836a','#fff','#f0ca7a','#8b5cf6'];

  function burst(x, y) {
    for (let i = 0; i < 60; i++) {
      const angle = (Math.PI * 2 / 60) * i;
      const speed = Math.random() * 5 + 2;
      sparks.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        alpha: 1,
        color: colors[Math.floor(Math.random() * colors.length)],
        r: Math.random() * 3 + 1,
      });
    }
  }

  // Fire several bursts
  const positions = [
    [0.2,0.3],[0.8,0.2],[0.5,0.15],[0.15,0.6],[0.85,0.55],[0.5,0.4],
  ];
  positions.forEach(([xr,yr], i) => {
    setTimeout(() => burst(xr * canvas.width, yr * canvas.height), i * 350);
  });

  let fw = true;
  function draw() {
    if (!fw) return;
    ctx.clearRect(0,0,canvas.width,canvas.height);
    sparks = sparks.filter(s => s.alpha > 0.02);
    sparks.forEach(s => {
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI*2);
      ctx.fillStyle = s.color;
      ctx.globalAlpha = s.alpha;
      ctx.fill();
      s.x += s.vx;
      s.y += s.vy;
      s.vy += 0.08; // gravity
      s.alpha -= 0.015;
    });
    ctx.globalAlpha = 1;
    requestAnimationFrame(draw);
  }
  draw();

  // Hand off to confetti after fireworks
  setTimeout(() => {
    fw = false;
    ctx.clearRect(0,0,canvas.width,canvas.height);
    startConfetti();
  }, 3500);
}

/* ══════════════════════════════════════════════════════
   KEYBOARD: ESC to close modals
══════════════════════════════════════════════════════ */
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    closeModal();
  }
});

/* ══════════════════════════════════════════════════════
   INIT
══════════════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  // Section 1 is already active via HTML class
  console.log('🎂 Happy Birthday Website Ready!');
});
