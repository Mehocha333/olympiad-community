(() => {
  "use strict";

  const STORAGE_KEY = "olympiad-audio-enabled";
  const button = document.createElement("button");
  button.className = "audio-toggle";
  button.type = "button";
  button.setAttribute("aria-pressed", "false");
  button.innerHTML = '<span class="audio-led" aria-hidden="true"></span><span class="audio-label">تشغيل الصوت</span><span class="audio-meta">AUDIO / OFF</span>';
  button.title = "تشغيل الموسيقى والمؤثرات الصوتية";
  document.body.append(button);

  let context = null;
  let master = null;
  let music = null;
  let sfx = null;
  let padBus = null;
  let arpBus = null;
  let reverb = null;
  let feedback = null;
  let chordTimer = null;
  let arpTimer = null;
  let chordIndex = 0;
  let arpIndex = 0;
  let enabled = false;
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
  }

  function midiFrequency(note) {
    return 440 * Math.pow(2, (note - 69) / 12);
  }

  function makeReverb(ctx) {
    const length = Math.floor(ctx.sampleRate * 2.8);
    const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let channel = 0; channel < 2; channel++) {
      const data = impulse.getChannelData(channel);
      for (let i = 0; i < length; i++) {
        const fade = Math.pow(1 - i / length, 3.5);
        data[i] = (Math.random() * 2 - 1) * fade * 0.22;
      }
    }
    const convolver = ctx.createConvolver();
    convolver.buffer = impulse;
    return convolver;
  }

  function setupAudio() {
    if (context) return true;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      button.disabled = true;
      setButton(false, "الصوت غير مدعوم");
      return false;
    }

    context = new AudioContextClass();
    master = context.createGain();
    music = context.createGain();
    sfx = context.createGain();
    padBus = context.createGain();
    arpBus = context.createGain();
    const padFilter = context.createBiquadFilter();
    const arpFilter = context.createBiquadFilter();

    master.gain.value = 0.72;
    music.gain.value = 0.0001;
    sfx.gain.value = 0.68;
    padBus.gain.value = 0.8;
    arpBus.gain.value = 0.23;

    padFilter.type = "lowpass";
    padFilter.frequency.value = 1150;
    padFilter.Q.value = 0.45;
    arpFilter.type = "lowpass";
    arpFilter.frequency.value = 2600;
    arpFilter.Q.value = 0.6;

    reverb = makeReverb(context);
    feedback = context.createGain();
    const delay = context.createDelay(1.2);
    const wet = context.createGain();
    delay.delayTime.value = 0.38;
    feedback.gain.value = 0.18;
    wet.gain.value = 0.22;

    padBus.connect(padFilter);
    padFilter.connect(music);
    arpBus.connect(arpFilter);
    arpFilter.connect(music);
    arpFilter.connect(delay);
    delay.connect(reverb);
    reverb.connect(wet);
    wet.connect(music);
    music.connect(master);
    sfx.connect(master);
    master.connect(context.destination);
    return true;
  }

  function playPadChord() {
    if (!context || !enabled) return;
    const now = context.currentTime;
    const chord = chords[chordIndex % chords.length];
    chordIndex++;

    chord.forEach((note, index) => {
      const osc = context.createOscillator();
      const voiceGain = context.createGain();
      const pan = context.createStereoPanner ? context.createStereoPanner() : null;
      const baseFreq = midiFrequency(note);
      osc.type = index === 0 ? "sine" : "triangle";
      osc.frequency.setValueAtTime(baseFreq, now);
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
    arpIndex++;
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
    if (!context || !enabled) return;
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
    if (!setupAudio()) return;
    try {
      await context.resume();
      enabled = true;
      try { localStorage.setItem(STORAGE_KEY, "on"); } catch (_) {}
      startMusic();
      setButton(true);
      playClick();
    } catch (_) {
      setButton(false, "تعذّر تشغيل الصوت");
    }
  }

  function disableAudio() {
    enabled = false;
    try { localStorage.setItem(STORAGE_KEY, "off"); } catch (_) {}
    stopMusic();
    setButton(false);
  }

  button.addEventListener("click", () => {
    if (enabled) {
      disableAudio();
    } else {
      enableAudio();
    }
  });

  document.addEventListener("pointerover", event => {
    if (!enabled || event.pointerType === "touch") return;
    const target = event.target.closest("a,button,summary,select");
    if (!target || target === button || target.contains(event.relatedTarget)) return;
    const now = performance.now();
    if (now - lastHoverAt < 95) return;
    lastHoverAt = now;
    playHover();
  });

  document.addEventListener("click", event => {
    if (!enabled || event.target.closest(".audio-toggle")) return;
    if (event.target.closest("a,button,summary")) playClick();
  });

  let savedPreference = true;
  try { savedPreference = localStorage.getItem(STORAGE_KEY) !== "off"; } catch (_) {}
  setButton(false, savedPreference ? "جارٍ تشغيل الصوت…" : "تشغيل الصوت");

  async function attemptAutomaticPlayback() {
    if (!savedPreference || !setupAudio()) {
      if (!savedPreference) setButton(false, "تشغيل الصوت");
      return;
    }
    try {
      await context.resume();
      if (context.state === "running") {
        enabled = true;
        try { localStorage.setItem(STORAGE_KEY, "on"); } catch (_) {}
        startMusic();
        setButton(true);
        return;
      }
    } catch (_) {}
    setButton(false, "اضغط لتفعيل الصوت");
  }

  function unlockOnFirstGesture() {
    if (!savedPreference || enabled) return;
    enableAudio();
  }

  document.addEventListener("pointerdown", unlockOnFirstGesture, { capture: true });
  document.addEventListener("keydown", unlockOnFirstGesture, { capture: true });
  document.addEventListener("touchstart", unlockOnFirstGesture, { capture: true, passive: true });

  attemptAutomaticPlayback();
})();
