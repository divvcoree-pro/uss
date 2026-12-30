/* =====================================================
   SUMIYA ♡
   Scene navigation, decorations, interactions and effects
===================================================== */

const scenes = [...document.querySelectorAll('.scene')];

let currentScene = 1;

let soundEnabled = true;
let musicEnabled = false;

let audioContext;

let typingTimer;

let fireworksRunning = false;
let fireworksFrame;

let particles = [];

let proposalHeartTimer; 
let celebrationHeartTimer;
let scene4HeartTimer;
let decorationTimer;


/* =====================================================
   AUDIO
===================================================== */

const bgMusic = document.getElementById('bgMusic');

const musicToggle = document.getElementById('musicToggle');
const soundToggle = document.getElementById('soundToggle');

function playSfx(type = 'pop') {

  if (!soundEnabled) return;

  try {

    audioContext ||= new (
      window.AudioContext ||
      window.webkitAudioContext
    )();

    if (audioContext.state === 'suspended') {
      audioContext.resume();
    }

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    const frequencies = {
      pop: 550,
      sparkle: 900,
      chime: 660,
      celebration: 1200
    };

    oscillator.frequency.value = frequencies[type] || 550;

    oscillator.type = 'sine';

    gain.gain.setValueAtTime(.0001,audioContext.currentTime);

    gain.gain.exponentialRampToValueAtTime(
      .06,
      audioContext.currentTime + .03
    );

    gain.gain.exponentialRampToValueAtTime(
      .0001,
      audioContext.currentTime + .32
    );

    oscillator.start();

    oscillator.stop(audioContext.currentTime + .34);

  } catch (error) {
    /* Optional sound */
  }

}


/* =====================================================
   MUSIC BUTTON
===================================================== */

musicToggle.addEventListener('click',async () => {

  musicEnabled = !musicEnabled;

  if (musicEnabled) {

    try {
      await bgMusic.play();
    } catch (error) {
      musicEnabled = false;
    }

  } else {

    bgMusic.pause();

  }

  musicToggle.textContent =
    musicEnabled ? '♫ Music ON' : '♫ Music OFF';

  playSfx('pop');

});


soundToggle.addEventListener('click',() => {

  soundEnabled = !soundEnabled;

  soundToggle.textContent =
    soundEnabled ? '✦ Sounds ON' : '✦ Sounds OFF';

});


/* =====================================================
   SCENE NAVIGATION
===================================================== */

function showScene(number) {

  clearTimeout(typingTimer);

  clearInterval(decorationTimer);
  clearInterval(proposalHeartTimer);
  clearInterval(celebrationHeartTimer);
  clearInterval(scene4HeartTimer);

  stopFireworks();

  currentScene = number;

  scenes.forEach(scene => {

    scene.classList.remove('active');

    scene.scrollTop = 0;

  });

  const target = document.getElementById(`scene${number}`);

  target.classList.add('active');

  target.scrollTop = 0;

  /* Only the current page gets floating decorations. */

  startSceneDecor(target);

  playSfx('chime');

  if (number === 3) {
    revealPhotos();
  }

  if (number === 4) {
    revealPosterPhotos();
    startScene4Hearts();
  }

  if (number === 5) {
    startProposalHearts();
  }

  if (number === 6) {
    startCelebration();
  }

}

/* BACK BUTTONS */

document.querySelectorAll('[data-back]').forEach(button => {

  button.addEventListener('click', () => {

    const previousScene = button.dataset.back;

    const sceneNumber = Number(
      previousScene.replace('scene', '')
    );

    showScene(sceneNumber);

  });

});

/* =====================================================
   PAGE-SPECIFIC FLOATING HEARTS AND STARS
===================================================== */

function startSceneDecor(scene) {

  const layer = scene.querySelector('.scene-fx');

  if (!layer) return;

  layer.innerHTML = '';

  const symbols = [
  '♡',
  '♥',
  '✦',
  '✧',
  '⋆',
  '✿',
  '★',
  '✧',
  '✦',
  '✴'
];

  function spawn() {

    if (
      currentScene !==
      Number(scene.id.replace('scene',''))
    ) {
      return;
    }

    const item = document.createElement('span');

    const isStar = ['★', '✧', '✦', '✴'].includes(item.textContent);

item.className = isStar
  ? 'ambient-item golden-star'
  : 'ambient-item';

    item.textContent =
      symbols[Math.floor(Math.random() * symbols.length)];

item.style.left = `${Math.random() * 100}%`;

item.style.top = `${Math.random() * window.innerHeight}px`;

    item.style.fontSize =
      `${16 + Math.random() * 30}px`;

    item.style.animationDuration =
      `${5 + Math.random() * 7}s`;

    layer.appendChild(item);

    setTimeout(() => item.remove(),14000);

  }

    /* More decorations */

  for (let i = 0; i < 35; i++) {
    setTimeout(spawn, i * 100);
  }

  decorationTimer = setInterval(spawn, 150);

}


/* =====================================================
   PAGE 1
===================================================== */

document.getElementById('startBtn').addEventListener('click',async () => {

  if (!bgMusic.paused) {

    musicEnabled = true;

  } else {

    try {

      await bgMusic.play();

      musicEnabled = true;

    } catch (error) {

      musicEnabled = false;

    }

  }

  musicToggle.textContent =
    musicEnabled ? '♫ Music ON' : '♫ Music';

  showScene(2);

});


/* =====================================================
   PAGE 2 — RUNAWAY NO BUTTON
   Inspired by the code supplied by the user.
===================================================== */

(() => {

  const yesButton = document.getElementById('loveYesButton');

  const noButton = document.getElementById('loveNoButton');

  const buttonsArea = document.getElementById('loveQuestionButtons');

  const answerMessage = document.getElementById('loveAnswerMessage');

  if (!yesButton || !noButton || !buttonsArea || !answerMessage) {
    return;
  }

  let noHasEscaped = false;

  function moveNoButton(event) {

    if (answerMessage.hidden === false) {
      return;
    }

    if (
      event &&
      event.type === 'pointerenter' &&
      event.pointerType !== 'mouse'
    ) {
      return;
    }

    const margin = 12;

    const maxX = Math.max(
      margin,
      window.innerWidth - noButton.offsetWidth - margin
    );

    const maxY = Math.max(
      margin,
      window.innerHeight - noButton.offsetHeight - margin
    );

    let x;
    let y;

    let attempts = 0;

    do {

      x = margin + Math.random() * (maxX - margin);

      y = margin + Math.random() * (maxY - margin);

      attempts++;

    } while (

      attempts < 30 &&

      Math.abs(x - noButton.getBoundingClientRect().left) < 150 &&

      Math.abs(y - noButton.getBoundingClientRect().top) < 100

    );

    noButton.classList.add('running-away');

    noHasEscaped = true;

    noButton.style.left = `${x}px`;

    noButton.style.top = `${y}px`;

    playSfx('pop');

  }


  noButton.addEventListener('pointerenter',event => {

    if (event.pointerType === 'mouse') {
      moveNoButton(event);
    }

  });


  noButton.addEventListener('pointerdown',event => {

    event.preventDefault();

    moveNoButton(event);

  });


  noButton.addEventListener('click',event => {

    event.preventDefault();

    moveNoButton(event);

  });


  yesButton.addEventListener('click',() => {

    answerMessage.hidden = false;

    yesButton.hidden = true;

    noButton.hidden = true;

    buttonsArea.style.minHeight = '0';

    playSfx('sparkle');

    answerMessage.scrollIntoView({
      behavior: 'smooth',
      block: 'center'
    });

  });


  window.addEventListener('resize',() => {

    if (!noHasEscaped || noButton.hidden) {
      return;
    }

    const margin = 12;

    const maxX = Math.max(
      margin,
      window.innerWidth - noButton.offsetWidth - margin
    );

    const maxY = Math.max(
      margin,
      window.innerHeight - noButton.offsetHeight - margin
    );

    const rect = noButton.getBoundingClientRect();

    noButton.style.left =
      `${Math.min(Math.max(margin,rect.left),maxX)}px`;

    noButton.style.top =
      `${Math.min(Math.max(margin,rect.top),maxY)}px`;

  });


  /* YES -> NEXT */

  document.getElementById('scene2Next').addEventListener('click',() => {

    resetSurpriseButtons();

    showScene(3);

  });


  function resetSurpriseButtons() {

    noButton.classList.remove('running-away');

    noButton.style.left = '';

    noButton.style.top = '';

    noButton.hidden = false;

    yesButton.hidden = false;

    answerMessage.hidden = true;

    buttonsArea.style.minHeight = '';

    noHasEscaped = false;

  }


  /* Replay reset */

  document.getElementById('replayBtn').addEventListener('click',() => {

    resetSurpriseButtons();

  });

})();


/* =====================================================
   PAGE 3 — COLLAGE
===================================================== */

function revealPhotos() {

  document.querySelectorAll('.memory').forEach((photo,index) => {

    photo.style.animation = 'none';

    void photo.offsetWidth;

    photo.style.animation =
      `photoFade .75s ease ${index * .15}s forwards`;

  });

}


document.getElementById('collageNext').addEventListener('click',() => {

  showScene(4);

});


/* Fallback photos */

document.querySelectorAll('.memory img').forEach((img,index) => {

  img.addEventListener('error',() => {

    const fallback = `photos/p${(index % 4) + 1}.jpg`;

    if (img.src.endsWith(fallback)) {
      return;
    }

    img.src = fallback;

  });

});


/* =====================================================
   PAGE 4 — MUSIC POSTER
===================================================== */

function revealPosterPhotos() {

  document.querySelectorAll('.poster-photo').forEach((photo,index) => {

    photo.style.animation = 'none';

    void photo.offsetWidth;

    photo.style.animation =
      `posterPop .9s ease ${index * .15}s both`;

  });

}


document.getElementById('posterNext').addEventListener('click',() => {

  showScene(5);

});


function startScene4Hearts() {

  clearInterval(scene4HeartTimer);

  scene4HeartTimer = setInterval(() => {

    if (currentScene !== 4) {
      return;
    }

    const heart = document.createElement('span');

    heart.className = 'ambient-item';

    heart.textContent = Math.random() > .5 ? '♡' : '♥';

    heart.style.left = `${Math.random() * 100}%`;

    heart.style.fontSize =
      `${18 + Math.random() * 32}px`;

    heart.style.animationDuration =
      `${5 + Math.random() * 5}s`;

    document.querySelector('#scene4 .scene-fx').appendChild(heart);

    setTimeout(() => heart.remove(),10000);

  },250);

}


/* =====================================================
   PAGE 5 — PROPOSAL
===================================================== */

const proposalYes = document.getElementById('proposalYes');

const proposalNo = document.getElementById('proposalNo');

let proposalClicks = 0;


proposalNo.addEventListener('click',() => {

  proposalClicks++;

  const scale = Math.min(
    1 + proposalClicks * .18,
    2.8
  );

  proposalYes.style.transform = `scale(${scale})`;

  proposalYes.style.zIndex = '5';

  const shift = Math.min(
    proposalClicks * 25,
    160
  );

  const noScale = Math.max(
    1 - proposalClicks * .08,
    .55
  );

  proposalNo.style.transform = `translateX(${shift}px) scale(${noScale})`;

  playSfx('pop');

});


proposalYes.addEventListener('click',() => {

  playSfx('celebration');

  showScene(6);

});


function startProposalHearts() {

  proposalClicks = 0;

  proposalYes.style.transform = 'scale(1)';

  proposalNo.style.transform = 'none';

  const holder = document.querySelector('.proposal-hearts');

  holder.innerHTML = '';

  clearInterval(proposalHeartTimer);

  proposalHeartTimer = setInterval(() => {

    if (currentScene !== 5) {
      return;
    }

    const heart = document.createElement('span');

    heart.className = 'heart-float';

    heart.textContent = Math.random() > .5 ? '♥' : '♡';

    heart.style.left = `${Math.random() * 100}%`;

    heart.style.fontSize =
      `${15 + Math.random() * 24}px`;

    heart.style.animationDuration =
      `${3 + Math.random() * 3}s`;

    holder.appendChild(heart);

    setTimeout(() => heart.remove(),6000);

  },350);

}


/* =====================================================
   PAGE 6 — ORIGINAL CELEBRATION
===================================================== */

const fireworksCanvas = document.getElementById('fireworks');

const ctx = fireworksCanvas.getContext('2d');


function resizeCanvas() {

  fireworksCanvas.width = innerWidth;

  fireworksCanvas.height = innerHeight;

}

addEventListener('resize',resizeCanvas);

resizeCanvas();


const message = `Every little moment, every silly conversation,
every laugh and every memory means more to me
than words could ever explain.

Thank you for being a part of this little story.
Here's to all the memories we've made
and all the ones still waiting for us.`;


function startCelebration() {

  const loveMessage = document.getElementById('loveMessage');

  const finalLine = document.querySelector('.final-line');

  const replayBtn = document.getElementById('replayBtn');

  loveMessage.textContent = '';

  finalLine.style.opacity = '0';

  replayBtn.style.opacity = '0';

  startFireworks();

  playSfx('celebration');

  startCelebrationHearts();


  /* Typing starts after 2 seconds */

  typingTimer = setTimeout(() => {

    typeMessage(message, loveMessage,() => {

      finalLine.style.opacity = '1';

      finalLine.style.animation =
        'headingReveal 1.5s ease both';

      replayBtn.style.opacity = '1';

      replayBtn.style.animation =
        'headingReveal 1s ease both';

    });

  },2000);

}


function typeMessage(text,element,done) {

  let i = 0;

  function type() {

    if (currentScene !== 6) {
      return;
    }

    element.textContent = text.slice(0,i);

    const scene = document.getElementById('scene6');
    scene.scrollTop = scene.scrollHeight;
    i++;

    if (i <= text.length) {

      typingTimer = setTimeout(type,45);

    } else {

      done();

    }

  }

  type();

}


function startCelebrationHearts() {

  clearInterval(celebrationHeartTimer);

  celebrationHeartTimer = setInterval(() => {

    if (currentScene !== 6) {
      return;
    }

    const heart = document.createElement('span');

    heart.className = 'ambient-item';

    heart.textContent = Math.random() > .5 ? '♥' : '♡';

    heart.style.left = `${Math.random() * 100}%`;

    heart.style.fontSize =
      `${20 + Math.random() * 38}px`;

    heart.style.animationDuration =
      `${5 + Math.random() * 6}s`;

    document.querySelector('#scene6 .scene-fx').appendChild(heart);

    setTimeout(() => heart.remove(),12000);

  },250);

}


/* =====================================================
   FIREWORKS
===================================================== */

function randomGold() {

  return [
    '#e8c780',
    '#f5e6c5',
    '#b9895d',
    '#d6a34f',
    '#fff1b8'
  ][Math.floor(Math.random() * 5)];

}


function burstAt(x,y,count = 75,heart = false) {

  const color = randomGold();

  for (let i = 0; i < count; i++) {

    const a = Math.random() * Math.PI * 2;

    const s = 1.5 + Math.random() * 5;

    particles.push({

      x,
      y,

      vx: Math.cos(a) * s,

      vy: Math.sin(a) * s,

      alpha: 1,

      size: 1.5 + Math.random() * 3.5,

      color,

      gravity: .03 + Math.random() * .04,

      heart

    });

  }

}


function heartBurst(x,y) {

  for (let a = 0; a < Math.PI * 2; a += .25) {

    const hx = 16 * Math.pow(Math.sin(a),3);

    const hy = -(
      13 * Math.cos(a) -
      5 * Math.cos(2*a) -
      2 * Math.cos(3*a) -
      Math.cos(4*a)
    );

    particles.push({

      x,
      y,

      vx: hx * .18,

      vy: hy * .18,

      alpha: 1,

      size: 3,

      color: randomGold(),

      gravity: .01,

      heart: true

    });

  }

}


function startFireworks() {

  stopFireworks();

  fireworksRunning = true;

  particles = [];

  resizeCanvas();

  let lastBurst = 0;


  function animate(timestamp) {

    if (!fireworksRunning || currentScene !== 6) {
      return;
    }

    ctx.clearRect(
      0,
      0,
      fireworksCanvas.width,
      fireworksCanvas.height
    );


    if (timestamp - lastBurst > 650) {

      const x = Math.random() * fireworksCanvas.width;

      const y =
        70 + Math.random() * fireworksCanvas.height * .55;

      burstAt(
        x,
        y,
        65 + Math.floor(Math.random() * 65)
      );

      if (Math.random() > .5) {
        heartBurst(x,y);
      }

      lastBurst = timestamp;

    }


    if (Math.random() < .035) {

      heartBurst(
        Math.random() * fireworksCanvas.width,
        Math.random() * fireworksCanvas.height * .5
      );

    }


    for (let i = particles.length - 1; i >= 0; i--) {

      const p = particles[i];

      p.x += p.vx;

      p.y += p.vy;

      p.vy += p.gravity;

      p.alpha -= .008;


      if (p.alpha <= 0) {

        particles.splice(i,1);

        continue;

      }


      ctx.globalAlpha = p.alpha;

      ctx.fillStyle = p.color;


      if (p.heart) {

        ctx.font = `${p.size * 4}px serif`;

        ctx.fillText('♥',p.x,p.y);

      } else {

        ctx.beginPath();

        ctx.arc(
          p.x,
          p.y,
          p.size,
          0,
          Math.PI * 2
        );

        ctx.fill();

      }

    }


    ctx.globalAlpha = 1;

    fireworksFrame = requestAnimationFrame(animate);

  }


  fireworksFrame = requestAnimationFrame(animate);

}


function stopFireworks() {

  fireworksRunning = false;

  cancelAnimationFrame(fireworksFrame);

  particles = [];

  ctx.clearRect(
    0,
    0,
    fireworksCanvas.width,
    fireworksCanvas.height
  );

}


/* =====================================================
   REPLAY
===================================================== */

document.getElementById('replayBtn').addEventListener('click',() => {

  stopFireworks();

  clearInterval(proposalHeartTimer);

  clearInterval(celebrationHeartTimer);

  clearInterval(scene4HeartTimer);

  proposalClicks = 0;

  proposalYes.style.transform = 'scale(1)';

  proposalNo.style.transform = 'none';

  bgMusic.pause();

  bgMusic.currentTime = 0;

  musicEnabled = false;

  musicToggle.textContent = '♫ Music';

  showScene(1);

});


/* =====================================================
   INITIALIZATION
===================================================== */

musicToggle.textContent = '♫ Music';

soundToggle.textContent = '✦ Sounds';

showScene(1);

/* SECRET MESSAGE */

const secretMessageBtn = document.getElementById('secretMessageBtn');
const secretMessageText = document.getElementById('secretMessageText');

secretMessageBtn.addEventListener('click', () => {
  secretMessageText.hidden = !secretMessageText.hidden;
  secretMessageBtn.textContent = secretMessageText.hidden
    ? '♡ A little secret'
    : '♡ Hide secret';
});

/* PHOTO LIGHTBOX */

const photoLightbox = document.getElementById('photoLightbox');
const lightboxImage = document.getElementById('lightboxImage');
const lightboxClose = document.getElementById('lightboxClose');

document.querySelectorAll(
  '#scene3 .memory img, #scene4 .poster-photo'
).forEach(photo => {
  photo.style.cursor = 'zoom-in';

  photo.addEventListener('click', () => {
    lightboxImage.src = photo.src;
    lightboxImage.alt = photo.alt;
    photoLightbox.hidden = false;
  });
});

lightboxClose.addEventListener('click', () => {
  photoLightbox.hidden = true;
});

photoLightbox.addEventListener('click', event => {
  if (event.target === photoLightbox) {
    photoLightbox.hidden = true;
  }
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    photoLightbox.hidden = true;
  }
});
