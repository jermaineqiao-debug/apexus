// 音效：全部用 WebAudio 合成，没有音频文件。必须在用户第一次点击后调用 initAudio()。
// sfx(name)：right / wrong / done / talk / step / bell / open。出任何错都静默失败，不影响游戏。
let ctx = null, master = null, muted = false;

export function initAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ctx = new AC(); master = ctx.createGain(); master.gain.value = muted ? 0 : 0.55; master.connect(ctx.destination);
    wind();
  } catch (e) { ctx = null; }
}
export function setMuted(m) { muted = m; if (master) master.gain.value = m ? 0 : 0.55; }
export const isMuted = () => muted;

function wind() {                                        // 山风：棕噪声过带通，音量和音色缓慢起伏
  const len = ctx.sampleRate * 5, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
  let last = 0; for (let i = 0; i < len; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.4; }
  for (let i = 0; i < 2000; i++) { const k = i / 2000; d[i] *= k; d[len - 1 - i] *= k; }          // 首尾淡入淡出，循环处不爆音
  const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
  const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 430; f.Q.value = 0.55;
  const g = ctx.createGain(); g.gain.value = 0.2;
  src.connect(f); f.connect(g); g.connect(master); src.start();
  const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 0.07; lg.gain.value = 0.1; lfo.connect(lg); lg.connect(g.gain); lfo.start();
  const lfo2 = ctx.createOscillator(), lg2 = ctx.createGain(); lfo2.frequency.value = 0.045; lg2.gain.value = 190; lfo2.connect(lg2); lg2.connect(f.frequency); lfo2.start();
}
function tone(freq, at, dur, type = 'sine', vol = 0.16) {
  const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(vol, at + 0.012); g.gain.exponentialRampToValueAtTime(0.0006, at + dur);
  o.connect(g); g.connect(master); o.start(at); o.stop(at + dur + 0.05);
}
export function sfx(name) {
  if (!ctx || muted) return;
  try {
    const t = ctx.currentTime;
    if (name === 'right') { tone(784, t, 0.28, 'triangle'); tone(1175, t + 0.09, 0.45, 'triangle'); }
    else if (name === 'wrong') { tone(147, t, 0.5, 'sawtooth', 0.09); tone(139, t + 0.02, 0.5, 'sawtooth', 0.07); }
    else if (name === 'done') { [523, 659, 784, 1047].forEach((f, i) => tone(f, t + i * 0.12, 0.7, 'triangle', 0.15)); tone(262, t, 1.4, 'sine', 0.12); }
    else if (name === 'talk') tone(620, t, 0.07, 'sine', 0.05);
    else if (name === 'step') tone(70 + Math.random() * 40, t, 0.07, 'triangle', 0.07);
    else if (name === 'open') { tone(392, t, 0.3, 'sine', 0.1); tone(587, t + 0.08, 0.4, 'sine', 0.08); }
    else if (name === 'bell') { tone(196, t, 3.2, 'sine', 0.26); tone(392.5, t, 2.2, 'sine', 0.12); tone(588, t, 1.4, 'sine', 0.07); tone(985, t, 0.7, 'sine', 0.04); }
  } catch (e) {}
}
