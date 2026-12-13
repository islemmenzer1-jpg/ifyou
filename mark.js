/* IF YOU... live logo (2026-12-13): the letters hang at the top of the page; the red dot orbits them in 3D (passes behind
   the letters), lands home beside the Y with a squash and two heartbeats, then takes off again. Scrolling down shrinks the
   logo into the top bar; scroll speed tilts it and spins the dot faster; it springs back when you stop.
   prefers-reduced-motion: dot stays home, no tilt. */
(function () {
  const mark = document.getElementById("mark");
  if (!mark) return;
  const dot = mark.querySelector(".mdot");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // geometry in fractions of the logo square (from tools/v5_brand.py)
  const HOME = { x: 0.719, y: 0.725 }, D = 0.107, C = { x: 0.537, y: 0.547 }, RX = 0.40, RY = 0.13, TILT = -0.26;
  const CYCLE = 9.0, ORBIT_END = 6.4, FLY = 0.55, REST = 1.6;
  let ang = 0, last = performance.now(), lastY = window.scrollY, vel = 0, tilt = 0, tiltV = 0, t0 = last;

  const ease = (x) => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  const lerp = (a, b, u) => a + (b - a) * u;

  function orbitPos(a) {
    const ex = Math.cos(a) * RX, ey = Math.sin(a) * RY;
    return { x: C.x + ex * Math.cos(TILT) - ey * Math.sin(TILT), y: C.y + ex * Math.sin(TILT) + ey * Math.cos(TILT), back: Math.sin(a) < 0 };
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const y = window.scrollY;
    const v = (y - lastY) / Math.max(dt, 0.001);
    lastY = y;
    vel += (v - vel) * Math.min(1, dt * 8);

    // size + place: big in the hero, small in the top bar
    const big = Math.min(320, Math.max(200, window.innerWidth * 0.26));
    const k = ease(Math.min(1, y / 280));
    const size = lerp(big, 72, k);
    const top = lerp(64, -9, k);
    // tilt with scroll speed (spring)
    if (!reduce) {
      const target = Math.max(-14, Math.min(14, vel * 0.012));
      tiltV += ((target - tilt) * 90 - tiltV * 12) * dt;
      tilt += tiltV * dt;
    }
    mark.style.width = mark.style.height = size + "px";
    mark.style.transform = `translate(-50%, ${top}px) perspective(600px) rotateX(${-tilt}deg) rotateZ(${tilt * 0.25}deg)`;

    // the dot
    const ds = D * size;
    let p, back = false, s = 1, sx = 1, sy = 1;
    if (reduce) {
      p = HOME;
    } else {
      ang += dt * (2.1 + Math.min(6, Math.abs(vel) * 0.004));
      const c = ((now - t0) / 1000) % CYCLE;
      const o = orbitPos(ang);
      if (c < ORBIT_END) {
        p = o; back = o.back; s = back ? 0.78 : 1.12;
      } else if (c < ORBIT_END + FLY) {                       // fly home
        const u = ease((c - ORBIT_END) / FLY);
        p = { x: lerp(o.x, HOME.x, u), y: lerp(o.y, HOME.y, u) - Math.sin(u * Math.PI) * 0.12 };
        s = lerp(o.back ? 0.78 : 1.12, 1, u);
      } else if (c < ORBIT_END + FLY + REST) {                // land: squash, then two heartbeats
        const r = c - ORBIT_END - FLY;
        p = HOME;
        const sq = 0.32 * Math.exp(-r * 9) * Math.cos(r * 38);
        sx = 1 + sq; sy = 1 - sq;
        s = 1 + 0.16 * (Math.exp(-(((r - 0.65) / 0.06) ** 2)) + Math.exp(-(((r - 0.95) / 0.06) ** 2)));
      } else {                                              // take off back into the orbit
        const u = ease((c - ORBIT_END - FLY - REST) / (CYCLE - ORBIT_END - FLY - REST));
        p = { x: lerp(HOME.x, o.x, u), y: lerp(HOME.y, o.y, u) - Math.sin(u * Math.PI) * 0.1 };
        s = lerp(1, o.back ? 0.78 : 1.12, u);
      }
    }
    dot.style.width = dot.style.height = ds + "px";
    dot.style.zIndex = back ? 1 : 3;
    dot.style.filter = back ? "brightness(.7)" : "none";
    dot.style.transform = `translate(${p.x * size - ds / 2}px, ${p.y * size - ds / 2}px) scale(${s * sx}, ${s * sy})`;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
