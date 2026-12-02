/* Warrior — synthesized 8-bit sound effects + generative chiptune (no audio files needed, works offline) */
'use strict';
W.audio = {
  ctx: null, master: null, sfxOn: true, musicOn: false, vol: 0.7, _mt: null, _step: 0, _next: 0, _loop: 0,
  init() {
    if (!this.ctx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AC();
        this.master = this.ctx.createGain(); this.master.gain.value = this.vol; this.master.connect(this.ctx.destination);
        this.musicGain = this.ctx.createGain(); this.musicGain.gain.value = 0.55; this.musicGain.connect(this.master);
      } catch (e) { this.ctx = null; }
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  },
  setVol(v) { this.vol = v; if (this.master) this.master.gain.value = v; },
  tone(f, dur, type = 'square', vol = 0.16, when = 0, slideTo = null, dest = null) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + when;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest || this.master);
    o.start(t); o.stop(t + dur + 0.05);
  },
  noise(dur, vol = 0.15, when = 0, freq = 2000, type = 'lowpass') {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + when, n = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, n, this.ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = this.ctx.createBufferSource(); s.buffer = buf;
    const f = this.ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq;
    const g = this.ctx.createGain(); g.gain.value = vol;
    s.connect(f); f.connect(g); g.connect(this.master); s.start(t);
  },
  seq(notes, step = 0.09, type = 'square', vol = 0.15) {
    notes.forEach((n, i) => { if (n) this.tone(n, step * 1.2, type, vol, i * step); });
  },
  play(name) {
    if (!this.sfxOn) return; this.init(); if (!this.ctx) return;
    const N = { C4: 262, D4: 294, E4: 330, F4: 349, G4: 392, A4: 440, B4: 494, C5: 523, D5: 587, E5: 659, F5: 698, G5: 784, A5: 880, C6: 1047 };
    switch (name) {
      case 'tap': this.tone(660, 0.05, 'square', 0.1); break;
      case 'select': this.seq([N.E5, N.A5], 0.05, 'square', 0.1); break;
      case 'back': this.seq([N.A4, N.E4], 0.05, 'square', 0.1); break;
      case 'open': this.tone(300, 0.14, 'square', 0.1, 0, 900); break;
      case 'close': this.tone(800, 0.12, 'square', 0.1, 0, 300); break;
      case 'eat': for (let i = 0; i < 5; i++) { this.noise(0.05, 0.12, i * 0.2, 1200); this.tone(180 + (i % 2) * 40, 0.06, 'square', 0.07, i * 0.2); } break;
      case 'drink': for (let i = 0; i < 5; i++) this.tone(300 + i * 70 + Math.random() * 60, 0.09, 'sine', 0.14, i * 0.14, 700 + i * 80); break;
      case 'good': this.seq([N.C5, N.E5, N.G5, N.C6], 0.09, 'square', 0.14); this.tone(N.C6, 0.4, 'triangle', 0.12, 0.4); break;
      case 'bad': this.seq([N.E4, N.D4, N.C4], 0.16, 'sawtooth', 0.09); this.tone(110, 0.5, 'triangle', 0.14, 0.45); break;
      case 'hatch': this.seq([N.C5, N.E5, N.G5, N.C6, N.G5, N.C6, N.E5 * 2], 0.11, 'square', 0.14); this.tone(N.C6, 0.6, 'triangle', 0.14, 0.8); break;
      case 'crack': this.noise(0.12, 0.2, 0, 3500, 'highpass'); this.tone(900, 0.06, 'square', 0.08); break;
      case 'level': this.seq([N.C5, N.G4, N.C5, N.E5, N.G5, 0, N.E5, N.G5, N.C6], 0.085, 'square', 0.14); break;
      case 'hurt': this.tone(400, 0.25, 'sawtooth', 0.14, 0, 90); this.noise(0.12, 0.12, 0, 800); break;
      case 'coin': this.seq([988, 1319], 0.07, 'square', 0.12); break;
      case 'heal': this.seq([N.G5, N.A5, N.C6, N.E5 * 2, N.G5 * 2], 0.07, 'sine', 0.16); break;
      case 'alert': this.seq([N.A5, 0, N.A5, 0, N.A5], 0.08, 'square', 0.1); break;
      case 'sleep': this.seq([N.E4, N.G4, N.C5, N.G4, N.E4], 0.2, 'sine', 0.12); break;
      case 'wake': this.seq([N.C5, N.E5, N.G5], 0.08, 'triangle', 0.12); break;
      case 'thunder': this.noise(1.1, 0.35, 0, 350); this.tone(60, 0.8, 'sawtooth', 0.1, 0, 30); break;
      case 'swing': this.noise(0.15, 0.1, 0, 3000, 'bandpass'); this.tone(500, 0.1, 'triangle', 0.05, 0, 150); break;
      case 'hit': this.noise(0.1, 0.18, 0, 1500); this.tone(120, 0.12, 'square', 0.12, 0, 60); break;
      case 'win': this.seq([N.C5, N.E5, N.G5, N.E5, N.G5, N.C6], 0.1, 'square', 0.13); break;
      case 'lose': this.seq([N.G4, N.E4, N.C4], 0.18, 'triangle', 0.14); break;
      case 'wrong': this.tone(140, 0.25, 'sawtooth', 0.12); break;
      case 'step': this.tone(110 + Math.random() * 30, 0.04, 'square', 0.04); break;
      case 'poke': this.tone(500 + Math.random() * 200, 0.08, 'triangle', 0.12, 0, 900); break;
      case 'pet': this.seq([N.E5, N.G5, N.E5], 0.08, 'sine', 0.14); break;
      case 'bubble': for (let i = 0; i < 6; i++) this.tone(500 + Math.random() * 500, 0.07, 'sine', 0.1, i * 0.1, 1200); break;
      case 'dice': for (let i = 0; i < 8; i++) this.tone(260 + Math.random() * 300, 0.04, 'square', 0.08, i * 0.09); break;
      case 'roar': this.tone(180, 0.5, 'sawtooth', 0.14, 0, 60); this.noise(0.4, 0.1, 0, 600); break;
      case 'rune0': this.tone(N.C5, 0.25, 'sine', 0.2); break;
      case 'rune1': this.tone(N.E5, 0.25, 'sine', 0.2); break;
      case 'rune2': this.tone(N.G5, 0.25, 'sine', 0.2); break;
      case 'rune3': this.tone(N.A5, 0.25, 'sine', 0.2); break;
      case 'wipe': this.tone(200, 0.28, 'square', 0.07, 0, 900); break;
      case 'boing': this.tone(200, 0.2, 'sine', 0.16, 0, 700); break;
      case 'equip': this.seq([N.G4, N.C5, N.E5], 0.06, 'square', 0.1); this.noise(0.08, 0.08, 0.1, 5000, 'highpass'); break;
    }
  },
  /* generative chiptune: pentatonic lead over C-Am-F-G, different every loop */
  startMusic() {
    this.init(); if (!this.ctx || this._mt) return;
    this._next = this.ctx.currentTime + 0.1; this._step = 0;
    this._mt = setInterval(() => this._sched(), 120);
  },
  stopMusic() { clearInterval(this._mt); this._mt = null; },
  setMusic(on) { this.musicOn = on; on ? this.startMusic() : this.stopMusic(); },
  _sched() {
    if (!this.ctx) return;
    const bpm = 96, stepDur = 60 / bpm / 2;
    const chords = [[48, 55, 52], [45, 52, 48], [41, 48, 45], [43, 50, 47]];
    const pent = [60, 62, 64, 67, 69, 72, 74, 76];
    const mf = m => 440 * Math.pow(2, (m - 69) / 12);
    while (this._next < this.ctx.currentTime + 0.4) {
      const s = this._step % 32, bar = Math.floor(s / 8) % 4, ch = chords[bar];
      if (s % 8 === 0) { this.tone(mf(ch[0]), stepDur * 3.6, 'triangle', 0.16, this._next - this.ctx.currentTime, null, this.musicGain); }
      if (s % 8 === 4) { this.tone(mf(ch[1]), stepDur * 1.8, 'triangle', 0.1, this._next - this.ctx.currentTime, null, this.musicGain); }
      if (s % 2 === 0 && Math.random() < 0.6) {
        const base = ch[2] + 12; const choices = pent.filter(n => Math.abs(n - base) <= 7);
        const n = W.pick(choices.length ? choices : pent);
        this.tone(mf(n), stepDur * 1.6, 'square', 0.045, this._next - this.ctx.currentTime, null, this.musicGain);
      }
      if (s % 4 === 2) this.noise(0.03, 0.02, this._next - this.ctx.currentTime, 6000, 'highpass');
      this._next += stepDur; this._step++;
    }
  }
};
