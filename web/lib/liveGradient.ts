/* The site's living light: a slow wave of colour rising from the bottom into
   black, drawn with WebGL well below full size and at 30 fps (it is all soft colour,
   so the upscale is invisible). Only runs while the canvas is on screen. */

const VERT = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";

const HEAD = `
precision highp float;
uniform vec2 res; uniform float t; uniform float level; uniform vec3 c[5]; uniform vec2 focus;
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
// A touch of noise hides the banding dark gradients get in 8-bit colour.
vec3 grain(vec3 col){return col + (hash(gl_FragCoord.xy + fract(t)) - .5) / 90.;}
`;

/* One wave, five-stop ramp: c[0] is the dark top, c[4] the hottest light. */
const WAVE = `${HEAD}
void main(){
  vec2 uv = gl_FragCoord.xy / res;
  // Narrow screens see less of the wave instead of a squeezed one.
  float x = (uv.x - .5) * clamp(res.x / res.y / 1.4, .55, 1.25) + .5;
  float wave = .38
    + .10 * sin(x * 5.2 + 1.1 + t * .32)
    + .06 * sin(x * 8.7 - 2.0 - t * .47)
    + .04 * sin(x * 2.3 + t * .21)
    + .05 * min((x - .45) * (x - .45) * 4., 1.);
  float v = clamp((wave * level - uv.y) / .56, 0., 1.);
  v = v * v * (3. - 2. * v) * .35 + v * .65;
  vec3 col = mix(c[0], c[1], smoothstep(0., .22, v));
  col = mix(col, c[2], smoothstep(.14, .48, v));
  col = mix(col, c[3], smoothstep(.5, .82, v));
  col = mix(col, c[4], smoothstep(.8, 1.05, v));
  gl_FragColor = vec4(grain(col), 1.);
}`;

/* Five lights side by side, one colour each, breathing out of step.
   focus = (x of the picked light, 0..1 strength): that one rises. */
const LIGHTS = `${HEAD}
void main(){
  vec2 uv = gl_FragCoord.xy / res;
  vec3 col = vec3(.035, .035, .042);
  for (int i = 0; i < 5; i++) {
    float f = float(i);
    float cx = .134 + .183 * f + .008 * sin(t * .5 + f * 2.1);
    float pick = focus.y * exp(-pow((cx - focus.x) / .08, 2.));
    float d = (uv.x - cx) / (.105 + .02 * pick);
    float h = (.60 + .07 * sin(t * .7 + f * 1.7) + .24 * pick) * exp(-d * d * .55);
    float v = clamp((h - uv.y) / .62, 0., 1.);
    vec3 hue = c[i];
    vec3 light = mix(vec3(0.), hue * .55, smoothstep(0., .3, v));
    light = mix(light, hue, smoothstep(.2, .55, v));
    light = mix(light, mix(hue, vec3(1.), .68), smoothstep(.55, 1.05, v));
    col = 1. - (1. - col) * (1. - light);
  }
  gl_FragColor = vec4(grain(col), 1.);
}`;

/* Folds of lit silk, bright at the bottom and sinking into c[0] at the top.
   seed gives each canvas its own folds. */
const SILK = `${HEAD}
uniform float seed;
void main(){
  vec2 uv = gl_FragCoord.xy / res;
  vec2 q = (uv - .5) * vec2(min(res.x / res.y, 1.7), 1.) * 1.5;
  for (float i = 1.; i < 4.; i++) {
    q.x += .42 / i * sin(i * 1.7 * q.y + t * .22 + seed);
    q.y += .34 / i * cos(i * 1.5 * q.x - t * .18 + seed * 1.7);
  }
  float a = q.x * 2.1 + q.y * 2.9 + seed;
  // Each fold climbs slowly and drops fast, like cloth catching light on one side.
  float fold = .5 + .5 * sin(a + .65 * sin(a));
  float rise = 1. - smoothstep(-.15, .98, uv.y);
  float v = rise * (.16 + .98 * fold) + .22 * rise * rise * fold;
  vec3 col = mix(c[0], c[1], smoothstep(.02, .3, v));
  col = mix(col, c[2], smoothstep(.22, .58, v));
  col = mix(col, c[3], smoothstep(.56, .86, v));
  col = mix(col, c[4], smoothstep(.84, 1.2, v));
  gl_FragColor = vec4(grain(col), 1.);
}`;

const FRAG = { wave: WAVE, lights: LIGHTS, silk: SILK };

/** Five hex colours as the flat array the shaders take. */
export const palette = (hex: string[]) =>
  new Float32Array(hex.flatMap((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)));

type Options = {
  kind: keyof typeof FRAG;
  /** Read on every frame, so it must be cheap. */
  colors: () => Float32Array;
  /** How high the wave stands, 0..1. Eased towards on every frame. */
  level?: () => number;
  /** Index of the picked light, -1 for none. */
  picked?: () => number;
  /** Silk: which folds this canvas gets. Wave: how many seconds ahead it runs. */
  seed?: number;
};

type Program = { prog: WebGLProgram; at: Record<string, WebGLUniformLocation | null> };
type Studio = { cv: HTMLCanvasElement; gl: WebGLRenderingContext; programs: Partial<Record<keyof typeof FRAG, Program>> };

let studio: Studio | null = null;

/* One WebGL context paints every gradient of the site and each canvas on the
   page gets a copy. A page has up to nine of them, and phones cut off the
   oldest contexts at eight; the shaders are also compiled only once. */
function getStudio() {
  if (studio) return studio;
  const cv = document.createElement("canvas");
  const gl = cv.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
  if (!gl) return null;
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  // The next frame starts over with a new one.
  cv.addEventListener("webglcontextlost", () => (studio = null));
  return (studio = { cv, gl, programs: {} });
}

function getProgram({ gl, programs }: Studio, kind: keyof typeof FRAG) {
  const known = programs[kind];
  if (known) return known;
  const prog = gl.createProgram()!;
  for (const [type, src] of [
    [gl.VERTEX_SHADER, VERT],
    [gl.FRAGMENT_SHADER, FRAG[kind]],
  ] as const) {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    gl.attachShader(prog, s);
  }
  gl.bindAttribLocation(prog, 0, "p");
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  const at = Object.fromEntries(["res", "t", "level", "c", "focus", "seed"].map((n) => [n, gl.getUniformLocation(prog, n)]));
  return (programs[kind] = { prog, at });
}

/* One clock for all of them, at 30 fps, stopped when none is on screen. */
const live = new Set<(now: number) => void>();
let raf = 0;
let last = 0;
function tick(now: number) {
  raf = live.size ? requestAnimationFrame(tick) : 0;
  if (now - last < 32) return;
  last = now;
  live.forEach((draw) => draw(now));
}
function play(draw: (now: number) => void) {
  live.add(draw);
  if (!raf) raf = requestAnimationFrame(tick);
}

/* How many screen pixels one drawn pixel covers; the wave has the softest edges. */
const SHRINK = { wave: 3, lights: 2, silk: 2 };

/** Starts drawing on the canvas; returns the cleanup. Without WebGL it does
    nothing and the CSS background behind the canvas shows. */
export function startGradient(cv: HTMLCanvasElement, { kind, colors, level: levelOf = () => 1, picked = () => -1, seed = 0 }: Options) {
  // Until something is drawn, and without WebGL, what is behind must show.
  const ctx = cv.getContext("2d");
  const first = getStudio();
  if (!ctx || !first || !getProgram(first, kind)) return () => {};

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let level = levelOf();
  let focusX = 0.5;
  let focus = 0;

  const draw = (now: number) => {
    const st = getStudio();
    const program = st && getProgram(st, kind);
    if (!st || !program) return;
    const { gl, cv: source } = st;
    const { prog, at } = program;
    const { width: w, height: h } = cv;
    // Grows to the largest canvas and stays there: resizing costs a lot.
    if (source.width < w) source.width = w;
    if (source.height < h) source.height = h;

    const i = picked();
    if (i >= 0) focusX = 0.134 + 0.183 * i;
    focus += ((i >= 0 ? 1 : 0) - focus) * (reduce ? 1 : 0.1);
    level += (levelOf() - level) * (reduce ? 1 : 0.09);
    gl.viewport(0, 0, w, h);
    gl.useProgram(prog);
    gl.uniform2f(at.res, w, h);
    gl.uniform3fv(at.c, colors());
    gl.uniform1f(at.t, (reduce ? 4 : now / 1000) + (kind === "wave" ? seed : 0));
    gl.uniform1f(at.seed, seed);
    gl.uniform1f(at.level, level);
    gl.uniform2f(at.focus, focusX, focus);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    ctx.drawImage(source, 0, source.height - h, w, h, 0, 0, w, h);
  };
  const paint = () => draw(performance.now());
  const size = () => {
    const w = Math.max(1, Math.round(cv.clientWidth / SHRINK[kind]));
    const h = Math.max(1, Math.round(cv.clientHeight / SHRINK[kind]));
    if (cv.width === w && cv.height === h) return;
    cv.width = w;
    cv.height = h;
    paint();
  };

  size();
  const themeObs = new MutationObserver(paint);
  themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "data-lit"] });
  const sizeObs = new ResizeObserver(size);
  sizeObs.observe(cv);
  const seen = new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !reduce) play(draw);
    else live.delete(draw);
  });
  seen.observe(cv);
  if (reduce) window.addEventListener("scroll", paint, { passive: true });

  return () => {
    live.delete(draw);
    themeObs.disconnect();
    sizeObs.disconnect();
    seen.disconnect();
    window.removeEventListener("scroll", paint);
  };
}
