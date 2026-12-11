/* The wave of light that changes the mode. Going light, it leaves the switch and
   crosses the window; going dark, it comes back and the switch swallows it. The
   new page is uncovered right under it (a view transition cut by a circle, its
   edge hidden in the wave), and one shader draws the wave: a clear bright lip in
   front, a silky wake behind. */

const VERT = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";

/* Distances are in units of `reach`, the way from the switch to the farthest
   corner. `ring` is the wave's radius. Output is premultiplied. */
const FRAG = `precision highp float;
uniform vec2 res, at;
uniform float reach, ring, time, dusk;

float hash(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y);
}

void main(){
  vec2 px = gl_FragCoord.xy - at;
  float d = length(px) / reach;
  vec2 dir = px / max(length(px), 1e-3);
  vec2 q = px / reach;

  // Small as it leaves or enters the switch, full size on the way.
  float size = smoothstep(-.02, .42, ring);
  float lip = .105 * size + .006;
  float wake = .52 * size;

  // A slow swell around the wave; less than the lip, so the cut stays hidden.
  float swell = (noise(dir*1.3 + 4. + time*.5)*.65 + noise(dir*2.6 - time*.6)*.35 - .5) * .07 * size;
  float k = (d - ring - swell) * mix(1., -1., dusk);   // > 0 ahead of the wave

  float px1 = 1.2 / reach;
  float front = smoothstep(lip + px1, lip - px1, k);

  // Silk: long folds lying along the wave.
  float warp = noise(q*2.4 + 9. + time*.35);
  float fold = noise(vec2(k*7. + warp*2.6, warp*1.5) + dir*1.1 + time*.5);
  float back = -k / max(wake, 1e-3);                   // 0 at the seam, 1 at the wake's end
  float body = front * (1. - smoothstep(.16 + fold*.12, .5 + fold*.5, back));

  vec3 indigo = vec3(.20,.11,.98), violet = vec3(.40,.31,1.), lilac = vec3(.78,.72,1.);
  vec3 c = mix(indigo, violet, smoothstep(.2,.65,fold));
  c = mix(c, lilac, smoothstep(.55,.95,fold)*.75);
  // The lip: lit from inside, white at the very edge.
  float edge = max(lip - k, 0.) / max(lip, 1e-3);
  c = mix(c, lilac, exp(-edge*2.2)*.8*front);
  c = mix(c, vec3(1.), exp(-edge*13.)*front);

  // What it sheds on the page ahead.
  float ahead = max(k - lip, 0.);
  float glow = (exp(-ahead*13.)*.42 + exp(-ahead*60.)*.4) * (1. - front) * smoothstep(-.05,.06,ring);
  vec3 g = mix(vec3(.33,.22,1.), vec3(.8,.75,1.), exp(-ahead*45.));

  float a = clamp(body + glow, 0., 1.);
  // Fine grain, against banding in the long fade.
  a = clamp(a + (hash(gl_FragCoord.xy + time) - .5) * .02 * step(.01, a), 0., 1.);
  gl_FragColor = vec4(min(c*body + g*glow, vec3(a)), a);
}`;

type Painter = {
  canvas: HTMLCanvasElement;
  begin: (x: number, y: number, reach: number, dusk: boolean) => void;
  draw: (ring: number, time: number) => void;
};

let painter: Painter | null | undefined;

/** Builds the shader ahead of the click; null when the browser can't. */
export function warm(): Painter | null {
  if (painter !== undefined) return painter;
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl", { alpha: true, antialias: false });
  if (!gl) return (painter = null);
  const prog = gl.createProgram()!;
  for (const [type, src] of [
    [gl.VERTEX_SHADER, VERT],
    [gl.FRAGMENT_SHADER, FRAG],
  ] as const) {
    const sh = gl.createShader(type)!;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    gl.attachShader(prog, sh);
  }
  gl.bindAttribLocation(prog, 0, "p");
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return (painter = null);
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  canvas.addEventListener("webglcontextlost", () => (painter = undefined));

  const u = (name: string) => gl.getUniformLocation(prog, name);
  const [uRes, uAt, uReach, uRing, uTime, uDusk] = ["res", "at", "reach", "ring", "time", "dusk"].map(u);
  canvas.className = "flood";
  canvas.setAttribute("aria-hidden", "true");

  return (painter = {
    canvas,
    begin(x, y, reach, dusk) {
      const W = window.innerWidth;
      const H = window.innerHeight;
      // Its edge needs real pixels, but four million of them are too many.
      const scale = Math.min(window.devicePixelRatio || 1, Math.sqrt(2_000_000 / (W * H)));
      canvas.width = Math.round(W * scale);
      canvas.height = Math.round(H * scale);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform2f(uAt, x * scale, (H - y) * scale);
      gl.uniform1f(uReach, reach * scale);
      gl.uniform1f(uDusk, dusk ? 1 : 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
    },
    draw(ring, time) {
      gl.uniform1f(uRing, ring);
      gl.uniform1f(uTime, time);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  });
}

let running = false;
export const flooding = () => running;

/** Runs the wave from a point of the window; `swap` changes the page. Returns
    false when the browser can't, and then nothing was called. */
export function flood(x: number, y: number, dusk: boolean, swap: () => void): boolean {
  if (!document.startViewTransition) return false;
  const wave = warm();
  if (!wave) return false;

  running = true;
  const root = document.documentElement;
  const reach = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  wave.begin(x, y, reach, dusk);
  document.body.appendChild(wave.canvas);
  root.dataset.vt = dusk ? "dusk" : "dawn";

  const vt = document.startViewTransition(swap);
  vt.ready
    .then(() => {
      const [from, to] = dusk ? [1.18, 0] : [0, 1.65];
      const circle = (r: number) => `circle(${r * reach}px at ${x}px ${y}px)`;
      // The light page is the one inside the circle.
      const cut = root.animate(
        { clipPath: [circle(from), circle(to)] },
        {
          duration: dusk ? 1350 : 1600,
          easing: dusk ? "cubic-bezier(.45,0,.4,1)" : "cubic-bezier(.4,0,.45,1)",
          fill: "both",
          pseudoElement: dusk ? "::view-transition-old(root)" : "::view-transition-new(root)",
        },
      );
      const start = performance.now();
      let last = from;
      const frame = (now: number) => {
        if (!running) return;
        const p = cut.effect?.getComputedTiming().progress ?? 1;
        const ring = from + (to - from) * p;
        // The canvas reaches the screen a frame after the cut, so it is drawn
        // a frame ahead. At the end of dusk the switch has swallowed it.
        wave.draw(p === 1 && dusk ? -1 : ring + (ring - last), (now - start) / 1000);
        last = ring;
        requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    })
    .catch(() => {});
  vt.finished.finally(() => {
    running = false;
    wave.canvas.remove();
    delete root.dataset.vt;
  });
  return true;
}
