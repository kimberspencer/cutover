// Real-time week clock. Lives in the UI layer; the engine only stores s.clockMs.
// Anything can hold the clock (a modal, an animation, a hidden tab); it runs
// only when nothing does.
export function createClock({ getMs, setMs, onTick, onExpire }) {
  let running = false;
  let last = 0;
  let timer = null;
  const holds = new Set();

  function loop() {
    if (!running) return;
    const now = performance.now();
    const dt = now - last;
    last = now;
    if (holds.size === 0) {
      const ms = Math.max(0, getMs() - dt);
      setMs(ms);
      onTick(ms);
      if (ms <= 0) { stop(); onExpire(); return; }
    }
    timer = setTimeout(loop, 200);
  }
  function start() {
    if (running) return;
    running = true;
    last = performance.now();
    loop();
  }
  function stop() {
    running = false;
    clearTimeout(timer);
  }
  return {
    start, stop,
    hold: (why) => holds.add(why),
    release: (why) => { holds.delete(why); last = performance.now(); },
    get running() { return running; },
  };
}
