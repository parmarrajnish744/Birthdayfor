// Athereal Luxury Birthday Experience - App Engine

document.addEventListener('DOMContentLoaded', () => {
  initAmbientShader();
  initSparkleCanvas();
  initAudioPlayer();
  initInteractions();
});

// 1. WebGL Ambient Gradient Shader
function initAmbientShader() {
  const canvas = document.getElementById('ambient-shader-canvas');
  if (!canvas) return;

  function syncSize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
  }
  syncSize();
  window.addEventListener('resize', syncSize);

  const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
  if (!gl) return;

  const vs = `
    attribute vec2 a_position;
    varying vec2 v_texCoord;
    void main() {
      v_texCoord = a_position * 0.5 + 0.5;
      gl_Position = vec4(a_position, 0.0, 1.0);
    }
  `;

  const fs = `
    precision highp float;
    uniform float u_time;
    uniform vec2 u_resolution;

    void main() {
      vec2 uv = gl_FragCoord.xy / u_resolution.xy;
      float t = u_time * 0.15;

      // Soft Luxury Color Palette
      vec3 color1 = vec3(0.98, 0.90, 0.93); // Rose Tinted White
      vec3 color2 = vec3(0.97, 0.78, 0.86); // Soft Pastel Pink
      vec3 color3 = vec3(0.88, 0.82, 0.95); // Dreamy Lavender
      vec3 color4 = vec3(0.99, 0.94, 0.87); // Warm Champagne Gold

      float n1 = sin(uv.x * 2.5 + t) * 0.5 + 0.5;
      float n2 = sin(uv.y * 1.8 - t * 1.2) * 0.5 + 0.5;
      float n3 = cos((uv.x + uv.y) * 2.0 + t * 0.7) * 0.5 + 0.5;

      vec3 mixed = mix(color1, color2, n1);
      mixed = mix(mixed, color3, n2 * 0.55);
      mixed = mix(mixed, color4, n3 * 0.35);

      gl_FragColor = vec4(mixed, 1.0);
    }
  `;

  function createShader(type, src) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    return shader;
  }

  const program = gl.createProgram();
  gl.attachShader(program, createShader(gl.VERTEX_SHADER, vs));
  gl.attachShader(program, createShader(gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(program);
  gl.useProgram(program);

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

  const posLoc = gl.getAttribLocation(program, 'a_position');
  gl.enableVertexAttribArray(posLoc);
  gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

  const uTime = gl.getUniformLocation(program, 'u_time');
  const uRes = gl.getUniformLocation(program, 'u_resolution');

  function render(time) {
    syncSize();
    gl.viewport(0, 0, canvas.width, canvas.height);
    if (uTime) gl.uniform1f(uTime, time * 0.001);
    if (uRes) gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    requestAnimationFrame(render);
  }
  requestAnimationFrame(render);
}

// 2. Interactive Sparkles & Golden Stars Layer
function initSparkleCanvas() {
  const canvas = document.getElementById('sparkle-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  const particles = [];
  const particleCount = 45;

  class Sparkle {
    constructor() {
      this.reset();
    }
    reset() {
      this.x = Math.random() * canvas.width;
      this.y = Math.random() * canvas.height;
      this.size = Math.random() * 3 + 1;
      this.alpha = Math.random() * 0.7 + 0.1;
      this.speedY = -(Math.random() * 0.4 + 0.1);
      this.speedX = (Math.random() - 0.5) * 0.3;
      this.pulseSpeed = Math.random() * 0.02 + 0.01;
      this.color = Math.random() > 0.5 ? '#d4af37' : '#ffffff';
    }
    update() {
      this.y += this.speedY;
      this.x += this.speedX;
      this.alpha += Math.sin(Date.now() * this.pulseSpeed) * 0.01;

      if (this.y < -10 || this.alpha <= 0) {
        this.reset();
        this.y = canvas.height + 10;
      }
    }
    draw() {
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, this.alpha));
      ctx.fillStyle = this.color;
      ctx.shadowBlur = 8;
      ctx.shadowColor = this.color;

      // Draw 4-point sparkle star
      ctx.beginPath();
      for (let i = 0; i < 4; i++) {
        ctx.lineTo(
          this.x + Math.cos((i * Math.PI) / 2) * this.size * 2,
          this.y + Math.sin((i * Math.PI) / 2) * this.size * 2
        );
        ctx.lineTo(
          this.x + Math.cos((i * Math.PI) / 2 + Math.PI / 4) * (this.size * 0.6),
          this.y + Math.sin((i * Math.PI) / 2 + Math.PI / 4) * (this.size * 0.6)
        );
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  for (let i = 0; i < particleCount; i++) {
    particles.push(new Sparkle());
  }

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach((p) => {
      p.update();
      p.draw();
    });
    requestAnimationFrame(animate);
  }
  animate();
}

// 3. Audio Controller (With Web Audio Synthesizer fallback)
let audioCtx = null;
let isPlaying = false;

function initAudioPlayer() {
  const musicBtn = document.getElementById('music-toggle');
  if (!musicBtn) return;

  musicBtn.addEventListener('click', () => {
    isPlaying = !isPlaying;
    if (isPlaying) {
      musicBtn.classList.add('playing');
      musicBtn.innerHTML = '<span class="material-symbols-outlined">music_note</span>';
      playChimeMelody();
    } else {
      musicBtn.classList.remove('playing');
      musicBtn.innerHTML = '<span class="material-symbols-outlined">music_off</span>';
      if (audioCtx) audioCtx.suspend();
    }
  });
}

function playChimeMelody() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }

  // Soft romantic chime chords synthesizer
  const notes = [261.63, 329.63, 392.0, 523.25, 440.0, 349.23, 392.0, 523.25];
  let noteIndex = 0;

  function triggerNote() {
    if (!isPlaying) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(notes[noteIndex], audioCtx.currentTime);

    gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 1.8);

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start();
    osc.stop(audioCtx.currentTime + 1.8);

    noteIndex = (noteIndex + 1) % notes.length;
    setTimeout(triggerNote, 800);
  }
  triggerNote();
}

// 4. UI Interactions & Smooth Scroll
function initInteractions() {
  const openBtn = document.getElementById('open-surprise-btn');
  const scrollIndicator = document.getElementById('scroll-indicator');
  const readMoreBtn = document.getElementById('read-more-btn');
  const expandableNote = document.getElementById('expandable-note');

  if (openBtn) {
    openBtn.addEventListener('click', () => {
      createBurstEffect(openBtn);
      const target = document.getElementById('section-message');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  }

  if (scrollIndicator) {
    scrollIndicator.addEventListener('click', () => {
      const target = document.getElementById('section-message');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      } else {
        window.scrollBy({ top: window.innerHeight * 0.8, behavior: 'smooth' });
      }
    });
  }

  if (readMoreBtn && expandableNote) {
    readMoreBtn.addEventListener('click', () => {
      const isExpanded = expandableNote.classList.contains('expanded');
      if (isExpanded) {
        expandableNote.classList.remove('expanded');
        readMoreBtn.innerHTML = '<span>Read More</span><span>💖</span>';
      } else {
        expandableNote.classList.add('expanded');
        readMoreBtn.innerHTML = '<span>Show Less</span><span>💕</span>';
        createBurstEffect(readMoreBtn);
      }
    });
  }

  initGalleryModal();
}

// 5. Memory Gallery Lightbox Modal
function initGalleryModal() {
  const polaroids = document.querySelectorAll('.polaroid-card');
  const modal = document.getElementById('memory-modal');
  const modalImg = document.getElementById('modal-img');
  const modalTitle = document.getElementById('modal-title');
  const modalSubtitle = document.getElementById('modal-subtitle');
  const modalClose = document.getElementById('modal-close');
  const modalLike = document.getElementById('modal-like-btn');
  const likeCountSpan = document.getElementById('like-count');

  if (!modal) return;

  polaroids.forEach((card) => {
    card.addEventListener('click', () => {
      const img = card.querySelector('.polaroid-img').src;
      const title = card.dataset.title;
      const desc = card.dataset.desc;

      modalImg.src = img;
      modalTitle.textContent = title;
      modalSubtitle.textContent = desc;

      modal.classList.add('active');
      createBurstEffect(card);
    });
  });

  if (modalClose) {
    modalClose.addEventListener('click', () => {
      modal.classList.remove('active');
    });
  }

  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      modal.classList.remove('active');
    }
  });

  if (modalLike) {
    let likes = 99;
    modalLike.addEventListener('click', () => {
      likes++;
      if (likeCountSpan) likeCountSpan.textContent = likes;
      createBurstEffect(modalLike);
    });
  }

  initTimeline();
  initCandlesAndAudio();
}

// 6. Interactive Timeline Milestones
function initTimeline() {
  const cards = document.querySelectorAll('.timeline-card');
  cards.forEach((card) => {
    card.addEventListener('click', () => {
      createBurstEffect(card);
    });
  });
}

// 7. Make a Wish & Candle Blowing Engine
function initCandlesAndAudio() {
  const blowBtn = document.getElementById('blow-candles-btn');
  const flames = document.querySelectorAll('.candle-flame');
  const smokeParticles = document.querySelectorAll('.smoke-particle');
  const inlinePlayBtn = document.getElementById('inline-play-btn');
  const inlineAudioDisc = document.getElementById('inline-audio-disc');
  let isBlownOut = false;

  if (blowBtn) {
    blowBtn.addEventListener('click', () => {
      isBlownOut = !isBlownOut;

      flames.forEach((flame, idx) => {
        if (isBlownOut) {
          flame.classList.add('extinguished');
          if (smokeParticles[idx]) {
            smokeParticles[idx].classList.add('active');
            setTimeout(() => smokeParticles[idx].classList.remove('active'), 1400);
          }
        } else {
          flame.classList.remove('extinguished');
        }
      });

      if (isBlownOut) {
        blowBtn.innerHTML = '<span>Wish Granted for Keyu!</span> <span>✨</span>';
        createBurstEffect(blowBtn);
        // Play celebratory chime melody
        if (!isPlaying) {
          const musicBtn = document.getElementById('music-toggle');
          if (musicBtn) musicBtn.click();
        }
      } else {
        blowBtn.innerHTML = '<span>Blow Candles, Keyu</span> <span>🪄</span>';
      }
    });
  }

  if (inlinePlayBtn) {
    inlinePlayBtn.addEventListener('click', () => {
      const musicBtn = document.getElementById('music-toggle');
      if (musicBtn) musicBtn.click();
      
      if (isPlaying) {
        inlinePlayBtn.innerHTML = '<span class="material-symbols-outlined">pause</span>';
        if (inlineAudioDisc) inlineAudioDisc.style.animation = 'pulseBeat 1.5s infinite ease-in-out';
      } else {
        inlinePlayBtn.innerHTML = '<span class="material-symbols-outlined">play_arrow</span>';
        if (inlineAudioDisc) inlineAudioDisc.style.animation = 'none';
      }
    });
  }

  initGiftUnboxing();
  initFinaleSection();
}

// 9. Grand Finale Section Interactions
function initFinaleSection() {
  const foreverBtn = document.getElementById('forever-friends-btn');
  const neonSkyCard = document.getElementById('neon-sky-card');

  if (foreverBtn && neonSkyCard) {
    foreverBtn.addEventListener('click', () => {
      triggerConfettiBurst();
      createBurstEffect(foreverBtn);
      neonSkyCard.scrollIntoView({ behavior: 'smooth' });
    });
  }
}


// 8. Gift Unboxing & Confetti Burst Engine
function initGiftUnboxing() {
  const openGiftBtn = document.getElementById('open-gift-btn');
  const closedGiftBox = document.getElementById('closed-gift-box');
  const revealedCard = document.getElementById('revealed-gift-card');

  if (openGiftBtn && revealedCard) {
    openGiftBtn.addEventListener('click', () => {
      triggerConfettiBurst();
      createBurstEffect(openGiftBtn);

      if (closedGiftBox) {
        closedGiftBox.style.transform = 'scale(0.8) translateY(-20px)';
        closedGiftBox.style.opacity = '0';
        setTimeout(() => {
          closedGiftBox.style.display = 'none';
        }, 400);
      }

      setTimeout(() => {
        revealedCard.classList.add('show');
        revealedCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 350);

      openGiftBtn.innerHTML = '<span>Gift Opened!</span> <span>💝</span>';
    });
  }
}

function triggerConfettiBurst() {
  const canvas = document.getElementById('confetti-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const confettiPieces = [];
  const colors = ['#f8c8dc', '#b76e79', '#d4af37', '#e25875', '#ffffff', '#e1e1f5'];

  for (let i = 0; i < 120; i++) {
    confettiPieces.push({
      x: canvas.width / 2,
      y: canvas.height / 2 + 100,
      w: Math.random() * 10 + 6,
      h: Math.random() * 8 + 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      vx: (Math.random() - 0.5) * 16,
      vy: (Math.random() - 0.8) * 18,
      rotation: Math.random() * 360,
      vRotation: (Math.random() - 0.5) * 12,
      opacity: 1
    });
  }

  function animateConfetti() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let activeCount = 0;

    confettiPieces.forEach((p) => {
      if (p.opacity <= 0) return;
      activeCount++;

      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.35; // Gravity
      p.rotation += p.vRotation;
      p.opacity -= 0.008;

      ctx.save();
      ctx.globalAlpha = Math.max(0, p.opacity);
      ctx.translate(p.x, p.y);
      ctx.rotate((p.rotation * Math.PI) / 180);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    });

    if (activeCount > 0) {
      requestAnimationFrame(animateConfetti);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }
  animateConfetti();
}



// Helper: Element micro-particle burst effect
function createBurstEffect(element) {
  if (!element) return;
  const rect = element.getBoundingClientRect();
  const originX = rect.left + rect.width / 2;
  const originY = rect.top + rect.height / 2;
  triggerCustomConfettiBurst(originX, originY, ['#ffd700', '#f8c8dc', '#b76e79', '#ffffff', '#e25875']);
}

// Grand Fireworks Display Engine
function triggerFireworksDisplay() {
  const canvas = document.getElementById('fireworks-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const particles = [];
  const fireworks = [];
  const colors = ['#ffd700', '#f8c8dc', '#e25875', '#ffffff', '#56ccf2', '#b76e79', '#ff9a9e'];

  // Create 6 firework rockets launching from bottom
  for (let i = 0; i < 6; i++) {
    fireworks.push({
      x: (canvas.width / 7) * (i + 1) + (Math.random() - 0.5) * 40,
      y: canvas.height,
      targetY: canvas.height * (0.2 + Math.random() * 0.35),
      speedY: -(Math.random() * 5 + 11),
      color: colors[i % colors.length],
      exploded: false
    });
  }

  function createExplosion(x, y, color) {
    const sparkCount = 65;
    for (let i = 0; i < sparkCount; i++) {
      const angle = (i / sparkCount) * Math.PI * 2;
      const speed = Math.random() * 7 + 2;
      particles.push({
        x: x,
        y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: Math.random() * 3.5 + 2,
        color: color,
        opacity: 1,
        decay: Math.random() * 0.015 + 0.008,
        gravity: 0.12
      });
    }
  }

  function animate() {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.12)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    let activeCount = 0;

    // Update fireworks rockets
    fireworks.forEach((fw) => {
      if (!fw.exploded) {
        activeCount++;
        fw.y += fw.speedY;

        // Trail particle
        ctx.fillStyle = fw.color;
        ctx.beginPath();
        ctx.arc(fw.x, fw.y, 3, 0, Math.PI * 2);
        ctx.fill();

        if (fw.y <= fw.targetY || fw.speedY >= 0) {
          fw.exploded = true;
          createExplosion(fw.x, fw.y, fw.color);
        }
      }
    });

    // Update explosion sparks
    particles.forEach((p) => {
      if (p.opacity <= 0) return;
      activeCount++;

      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity;
      p.opacity -= p.decay;

      ctx.save();
      ctx.globalAlpha = Math.max(0, p.opacity);
      ctx.fillStyle = p.color;
      ctx.shadowBlur = 10;
      ctx.shadowColor = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    if (activeCount > 0) {
      requestAnimationFrame(animate);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }
  animate();
}

// Floating Glowing Hearts Engine
function triggerFloatingHearts() {
  const container = document.getElementById('floating-hearts-container');
  if (!container) return;

  container.innerHTML = '';
  const heartIcons = ['💖', '💕', '💗', '💓', '✨', '💖'];
  const heartCount = 28;

  for (let i = 0; i < heartCount; i++) {
    const heart = document.createElement('div');
    heart.className = 'floating-heart';
    heart.textContent = heartIcons[i % heartIcons.length];
    heart.style.left = Math.random() * 92 + '%';
    heart.style.animationDuration = 3.5 + Math.random() * 2.5 + 's';
    heart.style.animationDelay = Math.random() * 1.5 + 's';
    heart.style.fontSize = 1.2 + Math.random() * 1.4 + 'rem';
    container.appendChild(heart);

    setTimeout(() => {
      heart.remove();
    }, 6000);
  }
}

// =========================================================
// 10. PAGE 1: GATEKEEPER BALLOON MINIGAME & TRANSITION TO PAGE 2
// =========================================================

document.addEventListener('DOMContentLoaded', () => {
  initBalloonMinigame();
});

let poppedCount = 0;
const totalBalloons = 6;

const toastMessages = [
  "Great! Keep Going Keyu ❤️",
  "Two surprises unlocked for Keyu ✨",
  "Halfway There Keyu 🎂",
  "Almost Done for Keyu 🎁",
  "One More Balloon Keyu ❤️",
  "All 6 Balloons Popped! 🎉 Tap Continue for Keyu's Surprise ✨"
];

const popColorSchemes = [
  ['#ffc0cb', '#f8c8dc', '#e25875', '#ffffff'], // Pop 1: Pink & Rose Gold
  ['#e6e6fa', '#d8b4e2', '#9b51e0', '#ffffff'], // Pop 2: Purple & Lavender
  ['#ffffed', '#fff0b4', '#ffd700', '#f2c94c'], // Pop 3: Gold & Yellow
  ['#e0ffff', '#b4e2f8', '#56ccf2', '#ffffff'], // Pop 4: Sky Blue & White
  ['#ffe4e1', '#e25875', '#ff4500', '#ffffff'], // Pop 5: Hearts & Red
  ['#ffd700', '#f8c8dc', '#b76e79', '#e1e1f5']  // Pop 6: Golden Celebration
];

function initBalloonMinigame() {
  const balloonWrappers = document.querySelectorAll('.balloon-wrapper');
  const counterSpan = document.getElementById('balloon-counter');
  const toastDiv = document.getElementById('balloon-toast');
  const continueBtn = document.getElementById('balloon-continue-btn');
  const balloonCard = document.getElementById('section-balloons');

  balloonWrappers.forEach((wrapper, index) => {
    const handlePop = (e) => {
      if (wrapper.classList.contains('popped')) return;
      if (e && e.cancelable) e.preventDefault();

      wrapper.classList.add('popped', 'popping');
      playPopSound();

      const posX = e.clientX || (e.touches && e.touches[0] ? e.touches[0].clientX : window.innerWidth / 2);
      const posY = e.clientY || (e.touches && e.touches[0] ? e.touches[0].clientY : window.innerHeight / 2);

      // Trigger confetti color burst & particle sparkles
      triggerCustomConfettiBurst(posX, posY, popColorSchemes[index % popColorSchemes.length]);
      createBurstEffect(wrapper);

      poppedCount++;
      if (counterSpan) counterSpan.textContent = `${poppedCount}/${totalBalloons} Balloons Popped`;

      if (toastDiv && toastMessages[poppedCount - 1]) {
        toastDiv.textContent = toastMessages[poppedCount - 1];
        toastDiv.style.transform = 'scale(1.15)';
        setTimeout(() => { toastDiv.style.transform = 'scale(1)'; }, 200);
      }

      setTimeout(() => {
        wrapper.style.visibility = 'hidden';
      }, 350);

      // Once ALL SIX balloons are popped -> Grand Celebration & Unlock Continue Button!
      if (poppedCount >= totalBalloons) {
        // 1. Fireworks, Confetti, Floating Hearts, Glowing Aura
        triggerFireworksDisplay();
        triggerCustomConfettiBurst(window.innerWidth / 2, window.innerHeight / 3, ['#ffd700', '#f8c8dc', '#e25875', '#ffffff']);
        triggerFloatingHearts();

        if (balloonCard) balloonCard.classList.add('celebrating');

        // 2. Enable Continue Button
        if (continueBtn) {
          continueBtn.disabled = false;
          continueBtn.classList.remove('disabled');
          continueBtn.classList.add('unlocked');
          
          const textSpan = document.getElementById('continue-btn-text');
          const iconSpan = document.getElementById('continue-btn-icon');

          if (textSpan) textSpan.textContent = "Continue to Keyu's Birthday Surprise";
          if (iconSpan) iconSpan.textContent = '🔓';
        }

        // Play celebratory chime chord
        playCelebrationChime();
      }
    };

    wrapper.addEventListener('pointerdown', handlePop);
    wrapper.addEventListener('click', handlePop);
  });

  // CONTINUE BUTTON CLICK & RIPPLE HANDLER
  if (continueBtn) {
    continueBtn.addEventListener('click', (e) => {
      // 1. BEFORE ALL BALLOONS ARE POPPED: Button remains locked/disabled
      if (poppedCount < totalBalloons || continueBtn.disabled) {
        continueBtn.classList.add('shake-locked');
        setTimeout(() => continueBtn.classList.remove('shake-locked'), 450);
        if (toastDiv) toastDiv.textContent = "Pop all 6 balloons first! 🎈";
        playPopSound();
        return; // STRICT GATING
      }

      // 2. ALL BALLOONS POPPED + USER CLICKS CONTINUE:
      // a) Play ripple animation at click coordinates
      const rect = continueBtn.getBoundingClientRect();
      const clickX = (e.clientX || (e.touches && e.touches[0] ? e.touches[0].clientX : rect.left + rect.width / 2)) - rect.left;
      const clickY = (e.clientY || (e.touches && e.touches[0] ? e.touches[0].clientY : rect.top + rect.height / 2)) - rect.top;

      const ripple = document.createElement('span');
      ripple.className = 'ripple-wave';
      const diameter = Math.max(rect.width, rect.height) * 2;
      ripple.style.width = ripple.style.height = `${diameter}px`;
      ripple.style.left = `${clickX - diameter / 2}px`;
      ripple.style.top = `${clickY - diameter / 2}px`;

      continueBtn.appendChild(ripple);
      setTimeout(() => ripple.remove(), 700);

      createBurstEffect(continueBtn);

      // b) Show loading animation modal for 2-3 seconds with popup message: "Preparing your special birthday surprise..."
      const loadingOverlay = document.getElementById('loading-overlay');
      const progressBar = document.getElementById('loading-progress-bar');

      if (loadingOverlay) {
        loadingOverlay.classList.remove('hidden');
        // Force reflow
        void loadingOverlay.offsetWidth;
        loadingOverlay.classList.add('active');

        // Animate progress bar across 2.5 seconds (2500ms)
        let progress = 0;
        const intervalTime = 25;
        const increment = 100 / (2500 / intervalTime);

        if (progressBar) progressBar.style.width = '0%';

        const timer = setInterval(() => {
          progress += increment;
          if (progressBar) progressBar.style.width = `${Math.min(100, progress)}%`;

          if (progress >= 100) {
            clearInterval(timer);

            // c) After loading animation finishes -> Open Page 2 with smooth fade-and-zoom transition!
            setTimeout(() => {
              loadingOverlay.classList.remove('active');
              setTimeout(() => loadingOverlay.classList.add('hidden'), 500);

              transitionToSecondPage();
            }, 200);
          }
        }, intervalTime);
      } else {
        transitionToSecondPage();
      }
    });
  }
}

// Page Transition Engine: Smooth Fade-and-Zoom to Second Page
function transitionToSecondPage() {
  const page1 = document.getElementById('page-1');
  const page2 = document.getElementById('page-2');

  if (!page1 || !page2) return;

  const performTransition = () => {
    page1.classList.add('page-exit');
    page1.style.display = 'none';

    page2.classList.remove('locked-page');
    page2.classList.add('page-enter');
    page2.removeAttribute('aria-hidden');

    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Start background music automatically
    const musicBtn = document.getElementById('music-toggle');
    if (musicBtn && !isPlaying) musicBtn.click();
  };

  // Modern View Transitions API with fallback
  if (document.startViewTransition) {
    document.startViewTransition(() => performTransition());
  } else {
    performTransition();
  }
}

// Celebratory Chime Sound
function playCelebrationChime() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.12);

      gain.gain.setValueAtTime(0.3, ctx.currentTime + idx * 0.12);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.12 + 0.6);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(ctx.currentTime + idx * 0.12);
      osc.stop(ctx.currentTime + idx * 0.12 + 0.6);
    });
  } catch (err) {
    console.log('Chime sound fallback');
  }
}

// Satisfying Synthesized Balloon Pop Audio Effect
function playPopSound() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(160, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(35, ctx.currentTime + 0.09);

    gain.gain.setValueAtTime(0.65, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.09);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.09);
  } catch (err) {
    console.log('Audio pop synth fallback');
  }
}

// Custom Confetti Burst per Balloon
function triggerCustomConfettiBurst(originX, originY, colorPalette) {
  const canvas = document.getElementById('confetti-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const pieces = [];
  for (let i = 0; i < 45; i++) {
    pieces.push({
      x: originX || canvas.width / 2,
      y: originY || canvas.height / 2,
      w: Math.random() * 8 + 4,
      h: Math.random() * 6 + 4,
      color: colorPalette[Math.floor(Math.random() * colorPalette.length)],
      vx: (Math.random() - 0.5) * 14,
      vy: (Math.random() - 0.7) * 14,
      rotation: Math.random() * 360,
      vRotation: (Math.random() - 0.5) * 10,
      opacity: 1
    });
  }

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let active = 0;
    pieces.forEach((p) => {
      if (p.opacity <= 0) return;
      active++;
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.3;
      p.rotation += p.vRotation;
      p.opacity -= 0.015;

      ctx.save();
      ctx.globalAlpha = Math.max(0, p.opacity);
      ctx.translate(p.x, p.y);
      ctx.rotate((p.rotation * Math.PI) / 180);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    });
    if (active > 0) requestAnimationFrame(animate);
    else ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
  animate();
}




