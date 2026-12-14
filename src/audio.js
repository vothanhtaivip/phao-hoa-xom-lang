// Ultra-realistic procedural Web Audio Engine for Vietnamese & Chinese Fireworks

export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.sfxGain = null;
    this.noiseBuffer = null;
    this.ambienceStarted = false;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();

      // Master compressor so 100-shot finales sound HUGE without clipping!
      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -10;
      comp.knee.value = 18;
      comp.ratio.value = 6;
      comp.attack.value = 0.004;
      comp.release.value = 0.18;

      this.master = this.ctx.createGain();
      this.master.gain.value = 0.85;
      this.master.connect(comp);
      comp.connect(this.ctx.destination);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.9;
      this.sfxGain.connect(this.master);

      this.noiseBuffer = this._createNoiseBuffer(3.0);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    if (!this.ambienceStarted) {
      this.ambienceStarted = true;
      this._startNightCrickets();
    }
  }

  _createNoiseBuffer(seconds) {
    const sampleRate = this.ctx.sampleRate;
    const length = Math.floor(sampleRate * seconds);
    const buffer = this.ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  _atten(distance, scale = 1.0) {
    const d = Math.max(0, distance * scale);
    return Math.max(0.08, Math.min(1.0, 26 / (26 + d * 0.65)));
  }

  // Lighter click + short fuse spark
  playIgnite() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1850, now);
    osc.frequency.exponentialRampToValueAtTime(380, now + 0.045);
    g.gain.setValueAtTime(0.24, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.055);

    this.playFuseSizzle(0.32, 0.14);
  }

  playPlace() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.exponentialRampToValueAtTime(68, now + 0.08);
    g.gain.setValueAtTime(0.24, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.09);
  }

  playFuseSizzle(duration = 0.22, volume = 0.09) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 5000 + Math.random() * 1800;
    filter.Q.value = 1.6;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(volume, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + duration);

    src.connect(filter);
    filter.connect(g);
    g.connect(this.sfxGain);
    src.start(now, Math.random() * 1.4, duration);
  }

  /**
   * Realistic launch sound differentiated by firework class:
   * - 'mortarSmall': hollow cardboard POOMP + rushing hiss tail
   * - 'mortarMega': deep chest-thumping THOOMP + heavy comet whoosh + low whistle
   * - 'cake': crisp rapid tube PUP! + airy zip / occasional whistle
   * - 'rocket': screeching shrill whistle + pressurized tail hiss
   */
  playLaunch(type, distance = 12, flightTime = 1.2) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const att = this._atten(distance);

    if (type === 'mortarMega') {
      // Deep heavy mortar cannon THOOMP!
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(125, now);
      osc.frequency.exponentialRampToValueAtTime(28, now + 0.34);
      g.gain.setValueAtTime(0.85 * att, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.4);

      // Mortar tube blast crack
      const n1 = this.ctx.createBufferSource();
      n1.buffer = this.noiseBuffer;
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(1400, now);
      lp.frequency.exponentialRampToValueAtTime(240, now + 0.28);
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.55 * att, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      n1.connect(lp);
      lp.connect(ng);
      ng.connect(this.sfxGain);
      n1.start(now, Math.random(), 0.32);

      // Heavy rising comet WHOOSH-RÍT all the way up
      this._playAscentStreak(now + 0.04, flightTime * 0.92, att * 0.42, 750, 2600, true);
    } else if (type === 'mortarSmall') {
      // Hollow cardboard tube POOMP
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(185, now);
      osc.frequency.exponentialRampToValueAtTime(48, now + 0.2);
      g.gain.setValueAtTime(0.6 * att, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.23);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.25);

      this._playAscentStreak(now + 0.03, flightTime * 0.88, att * 0.28, 950, 2900, Math.random() > 0.45);
    } else if (type === 'cake') {
      // Crisp hollow Z121 / Chinese cake tube "PỤP!"
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      const baseF = 210 + Math.random() * 55;
      osc.frequency.setValueAtTime(baseF, now);
      osc.frequency.exponentialRampToValueAtTime(58, now + 0.12);
      g.gain.setValueAtTime(0.42 * att, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.15);

      // Ascending zip or shriek whistle (very authentic for Z121 & Chinese cakes!)
      const hasWhistle = Math.random() > 0.42;
      this._playAscentStreak(now + 0.02, flightTime * 0.82, att * 0.22, 1200, 3600, hasWhistle);
    } else if (type === 'z121') {
      // Authentic Vietnamese Z121 BQP (Không gây tiếng nổ!):
      // Soft pneumatic "PHỤT!" + bright upward "CHÍU-XÈOOOO!" star comet spray
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(340 + Math.random() * 80, now);
      osc.frequency.exponentialRampToValueAtTime(110, now + 0.085);
      g.gain.setValueAtTime(0.24 * att, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.095);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.1);

      // Upward sweeping "CHÍU!" sparkle-whistle (gentle, festive, no boom!)
      const wOsc = this.ctx.createOscillator();
      const wGain = this.ctx.createGain();
      wOsc.type = 'sine';
      const f0 = 980 + Math.random() * 420;
      wOsc.frequency.setValueAtTime(f0, now);
      wOsc.frequency.exponentialRampToValueAtTime(f0 * 1.65, now + flightTime * 0.55);
      wOsc.frequency.exponentialRampToValueAtTime(f0 * 0.9, now + flightTime * 0.9);
      wGain.gain.setValueAtTime(0.001, now);
      wGain.gain.linearRampToValueAtTime(0.085 * att, now + 0.04);
      wGain.gain.exponentialRampToValueAtTime(0.001, now + flightTime * 0.92);
      wOsc.connect(wGain);
      wGain.connect(this.sfxGain);
      wOsc.start(now);
      wOsc.stop(now + flightTime * 0.95);

      // Sparkle spray hiss ("XÈOOOO!")
      this._playAscentStreak(now, flightTime * 0.95, att * 0.24, 2400, 5800, false, false);
    } else if (type === 'rocket') {
      // Shrill screeching bamboo rocket whistle!
      this._playAscentStreak(now, flightTime * 0.92, att * 0.36, 1500, 4200, true, true);
    }
  }

  _playAscentStreak(startTime, duration, volume, fStart, fEnd, withWhistle = false, shrill = false) {
    if (!this.ctx || duration <= 0.08) return;
    // Air-rushing tail hiss (tiếng vút xé gió)
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(fStart, startTime);
    bp.frequency.exponentialRampToValueAtTime(fEnd, startTime + duration * 0.7);
    bp.frequency.exponentialRampToValueAtTime(fStart * 0.8, startTime + duration);
    bp.Q.value = 1.6;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, startTime);
    g.gain.linearRampToValueAtTime(volume, startTime + 0.06);
    g.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    src.connect(bp);
    bp.connect(g);
    g.connect(this.sfxGain);
    src.start(startTime, Math.random() * 1.2, duration + 0.05);

    // Optional whistling pitch tone (tiếng rít pháo bay lên)
    if (withWhistle) {
      const osc = this.ctx.createOscillator();
      const wg = this.ctx.createGain();
      osc.type = shrill ? 'sawtooth' : 'sine';
      const wStart = shrill ? 1250 + Math.random() * 450 : 900 + Math.random() * 550;
      const wPeak = wStart * (shrill ? 2.25 : 1.75);
      osc.frequency.setValueAtTime(wStart, startTime);
      osc.frequency.exponentialRampToValueAtTime(wPeak, startTime + duration * 0.6);
      osc.frequency.exponentialRampToValueAtTime(wStart * 1.25, startTime + duration);

      // Subtle filter on sawtooth so it sounds like real whistling composition, not harsh synth
      const filt = this.ctx.createBiquadFilter();
      filt.type = 'bandpass';
      filt.frequency.value = wPeak * 0.85;
      filt.Q.value = shrill ? 2.5 : 1.2;

      wg.gain.setValueAtTime(0.001, startTime);
      wg.gain.linearRampToValueAtTime(volume * (shrill ? 0.42 : 0.32), startTime + 0.06);
      wg.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

      osc.connect(filt);
      filt.connect(wg);
      wg.connect(this.sfxGain);
      osc.start(startTime);
      osc.stop(startTime + duration + 0.03);
    }
  }

  /**
   * Realistic multi-layered sky explosion:
   * - 'small': crisp sharp pop-boom (cakes, rockets)
   * - 'medium': full mortar boom + echo (3" mortar, willow)
   * - 'mega': EARTH-SHAKING 8" shell KABOOM with sub-bass punch, sharp transient crack, and rolling village echo!
   */
  playExplosion(style = 'medium', distance = 30) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const att = this._atten(distance, 0.45);

    const cfg = {
      small:  { subF: 92, subDur: 0.42, subVol: 0.55, noiseDur: 1.05, noiseVol: 0.55, crackVol: 0.52, lpStart: 3000 },
      medium: { subF: 84, subDur: 0.65, subVol: 0.80, noiseDur: 1.65, noiseVol: 0.75, crackVol: 0.68, lpStart: 3400 },
      mega:   { subF: 68, subDur: 1.15, subVol: 1.00, noiseDur: 2.65, noiseVol: 0.95, crackVol: 0.92, lpStart: 4200 },
    }[style] || { subF: 84, subDur: 0.65, subVol: 0.80, noiseDur: 1.65, noiseVol: 0.75, crackVol: 0.68, lpStart: 3400 };

    // 1. Crisp sky detonation snap (tiếng nổ đanh vang trời)
    const crack = this.ctx.createBufferSource();
    crack.buffer = this.noiseBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1600, now);
    bp.frequency.exponentialRampToValueAtTime(480, now + 0.14);
    bp.Q.value = 0.7;
    const cg = this.ctx.createGain();
    cg.gain.setValueAtTime(cfg.crackVol * att, now);
    cg.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    crack.connect(bp);
    bp.connect(cg);
    cg.connect(this.sfxGain);
    crack.start(now, Math.random() * 1.2, 0.17);

    // 2. Deep resonant sub-bass pressure wave (tiếng ĐÙNG trầm rung ngực)
    const osc = this.ctx.createOscillator();
    const bg = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(cfg.subF + Math.random() * 10, now);
    osc.frequency.exponentialRampToValueAtTime(20, now + cfg.subDur);
    bg.gain.setValueAtTime(cfg.subVol * att, now);
    bg.gain.exponentialRampToValueAtTime(0.001, now + cfg.subDur + 0.18);
    osc.connect(bg);
    bg.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + cfg.subDur + 0.22);

    // 3. Rolling atmospheric boom + village mountain echo tap (0.26s delay)
    const makeRoar = (delay, volScale, durScale) => {
      const t = now + delay;
      const roar = this.ctx.createBufferSource();
      roar.buffer = this.noiseBuffer;
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(cfg.lpStart * volScale, t);
      lp.frequency.exponentialRampToValueAtTime(125, t + cfg.noiseDur * durScale);

      const rg = this.ctx.createGain();
      rg.gain.setValueAtTime(0.001, t);
      rg.gain.linearRampToValueAtTime(cfg.noiseVol * volScale * att, t + 0.025);
      rg.gain.exponentialRampToValueAtTime(0.001, t + cfg.noiseDur * durScale);

      roar.connect(lp);
      lp.connect(rg);
      rg.connect(this.sfxGain);
      roar.start(t, Math.random() * 0.5, cfg.noiseDur * durScale + 0.05);
    };

    makeRoar(0, 1.0, 1.0);
    makeRoar(0.24, 0.36, 0.85); // Natural village/mountain echo!
  }

  // Sharp firecracker snap (Bánh pháo đỏ & sky crackling stars)
  playCrackle(distance = 12, volume = 0.5, bright = true) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const att = this._atten(distance, 0.85);

    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = bright ? 2400 + Math.random() * 2800 : 1200 + Math.random() * 1400;
    filter.Q.value = 0.7;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(volume * att, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.048 + Math.random() * 0.035);

    src.connect(filter);
    filter.connect(g);
    g.connect(this.sfxGain);
    src.start(now, Math.random() * 1.8, 0.1);
  }

  // Fountain pressurized hiss + crackle
  playFountainTick(distance = 10) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const att = this._atten(distance);
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 2800 + Math.random() * 1800;
    bp.Q.value = 0.8;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.16 * att, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.17);

    src.connect(bp);
    bp.connect(g);
    g.connect(this.sfxGain);
    src.start(now, Math.random() * 1.5, 0.19);

    if (Math.random() > 0.45) {
      this.playCrackle(distance, 0.22, true);
    }
  }

  _startNightCrickets() {
    const chirp = () => {
      if (this.ctx && this.ctx.state === 'running') {
        const now = this.ctx.currentTime;
        const pulses = 2 + Math.floor(Math.random() * 2);
        const freq = 4150 + Math.random() * 480;
        for (let i = 0; i < pulses; i++) {
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.value = freq;
          const t = now + i * 0.072;
          g.gain.setValueAtTime(0.0001, t);
          g.gain.linearRampToValueAtTime(0.009, t + 0.015);
          g.gain.exponentialRampToValueAtTime(0.0001, t + 0.052);
          osc.connect(g);
          g.connect(this.sfxGain);
          osc.start(t);
          osc.stop(t + 0.058);
        }
      }
      setTimeout(chirp, 1900 + Math.random() * 3400);
    };
    setTimeout(chirp, 1400);
  }
}
