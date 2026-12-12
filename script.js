/**
 * AFTER HOURS — Horizontal 3-Destination Portfolio
 * 0 = About (Swipe Right from Main)
 * 1 = Main (Center Record)
 * 2 = Work (Swipe Left from Main)
 */
(function () {
  const track = document.getElementById("stage-track");
  const topBar = document.getElementById("top-bar");
  const activeLabel = document.getElementById("active-label");
  const viewport = document.getElementById("viewport");
  const vinylBtn = document.getElementById("vinyl-toggle");

  const LABELS = {
    0: "About",
    1: "Main",
    2: "Work",
  };

  let currentIndex = 1;

  function goToPanel(index) {
    const clamped = Math.max(0, Math.min(2, index));
    currentIndex = clamped;
    track.style.transform = `translateX(-${clamped * 100}vw)`;

    if (activeLabel) {
      activeLabel.textContent = LABELS[clamped];
    }

    if (topBar) {
      topBar.classList.toggle("is-light", clamped === 0);
    }
  }

  document.querySelectorAll("[data-target]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = Number(btn.getAttribute("data-target"));
      if (!Number.isNaN(target)) {
        goToPanel(target);
      }
    });
  });

  window.addEventListener("keydown", (e) => {
    const tag = document.activeElement?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA") return;

    if (e.key === "ArrowLeft") {
      goToPanel(currentIndex - 1);
    } else if (e.key === "ArrowRight") {
      goToPanel(currentIndex + 1);
    } else if (e.key === "Escape" && currentIndex !== 1) {
      goToPanel(1);
    }
  });

  let touchStartX = 0;
  let touchStartY = 0;

  viewport.addEventListener(
    "touchstart",
    (e) => {
      if (e.touches.length !== 1) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    },
    { passive: true }
  );

  viewport.addEventListener(
    "touchend",
    (e) => {
      if (e.changedTouches.length !== 1) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;

      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        if (dx < 0) {
          goToPanel(currentIndex + 1);
        } else {
          goToPanel(currentIndex - 1);
        }
      }
    },
    { passive: true }
  );

  if (vinylBtn) {
    vinylBtn.addEventListener("click", () => {
      const isPaused = vinylBtn.classList.toggle("is-paused");
      vinylBtn.setAttribute("aria-pressed", String(!isPaused));
    });
  }

  // =========================================================================
  // ABOUT PAGE — LISTENING ROOM PLAYER (User-initiated, Web Audio API)
  // =========================================================================
  const lrVinylBtn = document.getElementById("lr-vinyl-btn");
  const lrPlayBtn = document.getElementById("lr-play-btn");
  const lrProgressBar = document.getElementById("lr-progress-bar");
  const lrVolume = document.getElementById("lr-volume");

  let audioCtx = null;
  let masterGain = null;
  let isPlaying = false;
  let chordTimer = null;
  let progressTimer = null;
  let progress = 0;
  let chordStep = 0;

  // Warm late-night jazz voicings (Cmaj7 -> A7 -> Dm7 -> G7)
  const CHORDS = [
    [261.63, 329.63, 392.0, 493.88],
    [220.0, 277.18, 329.63, 392.0],
    [293.66, 349.23, 440.0, 523.25],
    [196.0, 246.94, 293.66, 349.23],
  ];

  function playChord(freqs) {
    if (!audioCtx || !masterGain) return;
    const now = audioCtx.currentTime;
    freqs.forEach((freq) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.06, now + 0.35);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 3.2);

      osc.connect(gain);
      gain.connect(masterGain);
      osc.start(now);
      osc.stop(now + 3.3);
    });
  }

  function startListeningRoom() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!audioCtx && AudioContextClass) {
      audioCtx = new AudioContextClass();
      masterGain = audioCtx.createGain();
      masterGain.gain.value = lrVolume ? Number(lrVolume.value) * 0.45 : 0.27;
      masterGain.connect(audioCtx.destination);
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume();
    }

    isPlaying = true;
    lrVinylBtn?.classList.add("is-playing");
    lrVinylBtn?.setAttribute("aria-pressed", "true");
    if (lrPlayBtn) lrPlayBtn.textContent = "Pause";

    playChord(CHORDS[chordStep % CHORDS.length]);
    chordStep += 1;

    chordTimer = window.setInterval(() => {
      playChord(CHORDS[chordStep % CHORDS.length]);
      chordStep += 1;
    }, 3200);

    progressTimer = window.setInterval(() => {
      progress = (progress + 1.5) % 100;
      if (lrProgressBar) {
        lrProgressBar.style.width = `${progress}%`;
      }
    }, 300);
  }

  function stopListeningRoom() {
    isPlaying = false;
    lrVinylBtn?.classList.remove("is-playing");
    lrVinylBtn?.setAttribute("aria-pressed", "false");
    if (lrPlayBtn) lrPlayBtn.textContent = "Play";

    if (chordTimer) {
      clearInterval(chordTimer);
      chordTimer = null;
    }
    if (progressTimer) {
      clearInterval(progressTimer);
      progressTimer = null;
    }
    if (audioCtx && audioCtx.state === "running") {
      audioCtx.suspend();
    }
  }

  function toggleListeningRoom() {
    if (isPlaying) {
      stopListeningRoom();
    } else {
      startListeningRoom();
    }
  }

  lrVinylBtn?.addEventListener("click", toggleListeningRoom);
  lrPlayBtn?.addEventListener("click", toggleListeningRoom);

  lrVolume?.addEventListener("input", (e) => {
    if (masterGain && audioCtx) {
      masterGain.gain.setValueAtTime(
        Number(e.target.value) * 0.45,
        audioCtx.currentTime
      );
    }
  });

  goToPanel(1);
})();
