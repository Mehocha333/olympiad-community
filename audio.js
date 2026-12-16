(() => {
  "use strict";

  const STORAGE_KEY = "olympiad-audio-enabled";
  const button = document.createElement("button");
  button.className = "audio-toggle";
  button.type = "button";
  button.setAttribute("aria-pressed", "false");
  button.innerHTML = '<span class="audio-led" aria-hidden="true"></span><span class="audio-label">تشغيل الصوت</span><span class="audio-meta">AUDIO / OFF</span>';
  button.title = "تشغيل الموسيقى والمؤثرات الصوتية";
  button.setAttribute("aria-label", "تشغيل الموسيقى والمؤثرات الصوتية");
  document.body.append(button);

  let context = null;
  let master = null;
  let music = null;
  let sfx = null;
  let padBus = null;
  let arpBus = null;
  let chordTimer = null;
  let arpTimer = null;
  let chordIndex = 0;
  let arpIndex = 0;
  let enabled = false;
  let enabling = false;
  let savedPreference = true;
  let lastHoverAt = 0;

  const chords = [
    [45, 52, 57, 59, 64],
    [41, 48, 53, 55, 60],
    [38, 45, 50, 52, 57],
    [43, 50, 55, 57, 62]
  ];
  const arpPattern = [0, 2, 3, 1, 4, 2, 3, 2];

  function setButton(isOn, message) {
    button.classList.toggle("is-on", isOn);
    button.setAttribute("aria-pressed", String(isOn));
    button.querySelector(".audio-label").textContent = message || (isOn ? "إيقاف الصوت" : "تشغيل الصوت");
    button.querySelector(".audio-meta").textContent = isOn ? "AUDIO / ON" : "AUDIO / OFF";
    button.setAttribute("aria-label", message || (isOn ? "إيقاف الموسيقى والمؤثرات الصوتية" : "تشغيل الموسيقى والمؤثرات الصوتية"));
  }

  function savePreference(value) {
    savedPreference = value;
    try { localStorage.setItem(STORAGE_KEY, value ? "on" : "off"); } catch (_) {}
  }

  function midiFrequency(note) {
    return 440 * Math.pow(2, (note - 69) / 12);
  }

  function setupAudio() {
    if (context) return true;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      button.disabled = true;
      setButton(false, "الصوت غير مدعوم");
      return false;
    }

    try {
      context = new AudioContextClass();
      master = context.createGain();
      music = context.createGain();
      sfx = context.createGain();
      padBus = context.createGain();
      arpBus = context.createGain();

      const padFilter = context.createBiquadFilter();
      const arpFilter = context.createBiquadFilter();
      padFilter.type = "lowpass";
      padFilter.frequency.value = 1150;
      padFilter.Q.value = 0.45;
      arpFilter.type = "lowpass";
      arpFilter.frequency.value = 2600;
      arpFilter.Q.value = 0.6;

      master.gain.value = 0.72;
      music.gain.value = 0.0001;
      sfx.gain.value = 0.68;
      padBus.gain.value = 0.8;
      arpBus.gain.value = 0.23;

      const delay = context.createDelay(1.2);
      const feedback = context.createGain();
      const wet = context.createGain();
      const convolver = context.createConvolver();
      const impulseLength = Math.floor(context.sampleRate * 2.8);
      const impulse = context.createBuffer(2, impulseLength, context.sampleRate);
      for (let channel = 0; channel < 2; channel += 1) {
        const data = impulse.getChannelData(channel);
        for (let i = 0; i < impulseLength; i += 1) {
          data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / impulseLength, 3.5) * 0.22;
        }
      }
      convolver.buffer = impulse;
      delay.delayTime.value = 0.38;
      feedback.gain.value = 0.18;
      wet.gain.value = 0.22;

      padBus.connect(padFilter);
      padFilter.connect(music);
      arpBus.connect(arpFilter);
      arpFilter.connect(music);
      arpFilter.connect(delay);
      delay.connect(feedback);
      feedback.connect(delay);
      delay.connect(convolver);
      convolver.connect(wet);
      wet.connect(music);
      music.connect(master);
      sfx.connect(master);
      master.connect(context.destination);
      return true;
    } catch (error) {
      try { if (context && context.close) context.close(); } catch (_) {}
      context = master = music = sfx = padBus = arpBus = null;
      setButton(false, "تعذّر تهيئة الصوت");
      return false;
    }
  }

  function playPadChord() {
    if (!context || !enabled) return;
    const now = context.currentTime;
    const chord = chords[chordIndex % chords.length];
    chordIndex += 1;

    chord.forEach((note, index) => {
      const osc = context.createOscillator();
      const voiceGain = context.createGain();
      const pan = context.createStereoPanner ? context.createStereoPanner() : null;
      osc.type = index === 0 ? "sine" : "triangle";
      osc.frequency.setValueAtTime(midiFrequency(note), now);
      osc.detune.setValueAtTime(index % 2 ? -4 : 4, now);
      voiceGain.gain.setValueAtTime(0.0001, now);
      voiceGain.gain.linearRampToValueAtTime(index === 0 ? 0.045 : 0.024, now + 2.3);
      voiceGain.gain.setValueAtTime(index === 0 ? 0.045 : 0.024, now + 6.1);
      voiceGain.gain.exponentialRampToValueAtTime(0.0001, now + 8.2);
      osc.connect(voiceGain);
      if (pan) {
        pan.pan.value = (index - 2) * 0.17;
        voiceGain.connect(pan);
        pan.connect(padBus);
      } else {
        voiceGain.connect(padBus);
      }
      osc.start(now);
      osc.stop(now + 8.25);
    });
  }

  function playPluck() {
    if (!context || !enabled) return;
    const chord = chords[(chordIndex + chords.length - 1) % chords.length];
    const note = chord[arpPattern[arpIndex % arpPattern.length]] + 12 + (arpIndex % 8 === 4 ? 12 : 0);
    arpIndex += 1;
    const now = context.currentTime;
    const osc = context.createOscillator();
    const env = context.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(midiFrequency(note), now);
    osc.frequency.exponentialRampToValueAtTime(midiFrequency(note) * 0.995, now + 0.48);
    env.gain.setValueAtTime(0.0001, now);
    env.gain.exponentialRampToValueAtTime(0.075, now + 0.025);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 1.2);
    osc.connect(env);
    env.connect(arpBus);
    osc.start(now);
    osc.stop(now + 1.22);
  }

  function startMusic() {
    if (!context || chordTimer || !enabled) return;
    chordIndex = 0;
    arpIndex = 0;
    const now = context.currentTime;
    music.gain.cancelScheduledValues(now);
    music.gain.setValueAtTime(Math.max(0.0001, music.gain.value), now);
    music.gain.exponentialRampToValueAtTime(0.62, now + 2.6);
    playPadChord();
    chordTimer = window.setInterval(playPadChord, 8200);
    arpTimer = window.setInterval(playPluck, 720);
    window.setTimeout(playPluck, 550);
  }

  function stopMusic() {
    if (chordTimer) window.clearInterval(chordTimer);
    if (arpTimer) window.clearInterval(arpTimer);
    chordTimer = null;
    arpTimer = null;
    if (context && music) {
      const now = context.currentTime;
      music.gain.cancelScheduledValues(now);
      music.gain.setTargetAtTime(0.0001, now, 0.18);
    }
  }

  function tone(frequency, duration, volume, sweep, wave) {
    if (!context || !enabled || context.state !== "running" || !sfx) return;
    const now = context.currentTime;
    const osc = context.createOscillator();
    const env = context.createGain();
    osc.type = wave || "sine";
    osc.frequency.setValueAtTime(frequency, now);
    if (sweep) osc.frequency.exponentialRampToValueAtTime(Math.max(1, sweep), now + duration);
    env.gain.setValueAtTime(0.0001, now);
    env.gain.exponentialRampToValueAtTime(volume, now + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(env);
    env.connect(sfx);
    osc.start(now);
    osc.stop(now + duration + 0.025);
  }

  function playHover() {
    tone(720, 0.085, 0.016, 1040, "sine");
  }

  function playClick() {
    tone(510, 0.105, 0.03, 310, "triangle");
    window.setTimeout(() => tone(860, 0.12, 0.012, 690, "sine"), 38);
  }

  async function enableAudio() {
    if (enabled || enabling) return enabled;
    if (!setupAudio()) return false;
    enabling = true;
    try {
      await context.resume();
      if (context.state !== "running") {
        setButton(false, "اضغط لتفعيل الصوت");
        return false;
      }
      enabled = true;
      savePreference(true);
      startMusic();
      setButton(true);
      playClick();
      return true;
    } catch (_) {
      setButton(false, "اضغط لتفعيل الصوت");
      return false;
    } finally {
      enabling = false;
    }
  }

  function disableAudio() {
    enabled = false;
    savePreference(false);
    stopMusic();
    setButton(false);
  }

  async function toggleAudio() {
    if (enabled) disableAudio();
    else await enableAudio();
  }

  button.addEventListener("click", toggleAudio);

  document.addEventListener("pointerover", event => {
    if (!enabled || event.pointerType === "touch" || !(event.target instanceof Element)) return;
    const target = event.target.closest("a,button,summary,select");
    if (!target || target === button || target.contains(event.relatedTarget)) return;
    const now = performance.now();
    if (now - lastHoverAt < 95) return;
    lastHoverAt = now;
    playHover();
  });

  document.addEventListener("click", event => {
    if (!enabled || !(event.target instanceof Element) || event.target.closest(".audio-toggle")) return;
    if (event.target.closest("a,button,summary")) playClick();
  });

  try { savedPreference = localStorage.getItem(STORAGE_KEY) !== "off"; } catch (_) {}
  setButton(false, savedPreference ? "اضغط لتفعيل الصوت" : "تشغيل الصوت");

  async function attemptAutomaticPlayback() {
    if (!savedPreference || !setupAudio()) return;
    try {
      await context.resume();
      if (context.state === "running" && savedPreference) {
        enabled = true;
        startMusic();
        setButton(true);
      } else {
        setButton(false, "اضغط لتفعيل الصوت");
      }
    } catch (_) {
      setButton(false, "اضغط لتفعيل الصوت");
    }
  }

  function unlockOnFirstGesture(event) {
    if (!savedPreference || enabled || enabling) return;
    if (event.target instanceof Element && event.target.closest(".audio-toggle")) return;
    enableAudio();
  }

  document.addEventListener("pointerdown", unlockOnFirstGesture, { capture: true, passive: true });
  document.addEventListener("keydown", unlockOnFirstGesture, { capture: true });

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && enabled && context && context.state === "suspended") {
      context.resume().then(() => {
        if (context.state === "running") startMusic();
      }).catch(() => {});
    }
  });

  attemptAutomaticPlayback();
})();

(() => {
  // 1. Add animated HUD corner ticks to main console frames
  const hudTargets = document.querySelectorAll(".site-header, .hero, .page-intro, .network-section");
  hudTargets.forEach((el) => {
    if (el.querySelector(".hud-corner")) return;
    ["hud-tl", "hud-tr", "hud-bl", "hud-br"].forEach((pos) => {
      const tick = document.createElement("span");
      tick.className = `hud-corner ${pos}`;
      tick.setAttribute("aria-hidden", "true");
      el.appendChild(tick);
    });
  });

  // 2. 2Advanced-style subtle UI hover/click micro-chirps (syncs with .audio-toggle.is-on)
  let sfxCtx = null;
  let lastHoverEl = null;

  function isAudioEnabled() {
    const toggle = document.querySelector(".audio-toggle");
    return toggle ? toggle.classList.contains("is-on") : true;
  }

  function playUiSfx(type) {
    if (!isAudioEnabled()) return;
    try {
      if (!sfxCtx) {
        sfxCtx = new (window.AudioContext || window.webkitAudioContext)();
      }
      if (sfxCtx.state === "suspended") sfxCtx.resume();

      const now = sfxCtx.currentTime;
      const osc = sfxCtx.createOscillator();
      const gain = sfxCtx.createGain();

      if (type === "hover") {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(1750, now);
        osc.frequency.exponentialRampToValueAtTime(2350, now + 0.022);
        gain.gain.setValueAtTime(0.022, now);
        gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.028);
        osc.connect(gain);
        gain.connect(sfxCtx.destination);
        osc.start(now);
        osc.stop(now + 0.03);
      } else {
        osc.type = "sine";
        osc.frequency.setValueAtTime(920, now);
        osc.frequency.exponentialRampToValueAtTime(1480, now + 0.045);
        gain.gain.setValueAtTime(0.04, now);
        gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.055);
        osc.connect(gain);
        gain.connect(sfxCtx.destination);
        osc.start(now);
        osc.stop(now + 0.06);
      }
    } catch {
      // Ignore browser autoplay blocks before user interaction
    }
  }

  const interactiveSelector =
    ".nav a, .action-button, .network-link, .portal-card, .paper-file-actions a, .paper-section summary";

  document.addEventListener("pointerover", (e) => {
    const target = e.target.closest(interactiveSelector);
    if (!target || target === lastHoverEl) return;
    lastHoverEl = target;
    playUiSfx("hover");
  });

  document.addEventListener("pointerout", (e) => {
    if (lastHoverEl && !lastHoverEl.contains(e.relatedTarget)) {
      lastHoverEl = null;
    }
  });

  document.addEventListener("pointerdown", (e) => {
    const target = e.target.closest(interactiveSelector);
    if (target) playUiSfx("click");
  });
})();