import { MOVING, STILL } from "./move-points";

/**
 * Turns the five movement photographs into one movement. Between two neighbours, each photograph is bent part of the
 * way towards the other, so the carriage, the legs, the springs and the ropes line up, and only then do the two
 * dissolve. At each of the five stops the picture is the photograph itself, untouched.
 *
 * The bending is a mesh on the graphics card. How far each corner of the mesh moves comes from the matched places in
 * `move-points.ts`, smoothed over the rest of the picture with a thin-plate spline: the surface a thin sheet of steel
 * would take if it were pinned at those places.
 */

const W = 1536;
const H = 1024;
/** Nothing above the first line or below the second ever moves: the wall over the knees, and the side of the machine. */
const TOP = 0.23;
const BOTTOM = 0.679;

/* ───────── the mesh ───────── */

const span = (from: number, to: number, steps: number) => Array.from({ length: steps + 1 }, (_, i) => from + ((to - from) * i) / steps);
const COLUMNS = [0, ...span(0.05, 0.97, 84), 1];
// The last moving row and the first still one sit a hair apart, along the edge of the maple rail.
const ROWS = [0, ...span(TOP, BOTTOM, 34), BOTTOM + 0.003, 1];

/** The bend of a thin plate, from the square of the distance. */
const plate = (squared: number) => (squared > 0 ? squared * Math.log(squared) : 0);

/** Solves the square system `a · x = b` for two right-hand sides at once. */
function solve(a: Float64Array[], b: Float64Array[]) {
  const n = a.length;
  for (let i = 0; i < n; i++) {
    let best = i;
    for (let r = i + 1; r < n; r++) if (Math.abs(a[r][i]) > Math.abs(a[best][i])) best = r;
    [a[i], a[best]] = [a[best], a[i]];
    [b[i], b[best]] = [b[best], b[i]];
    for (let r = i + 1; r < n; r++) {
      const f = a[r][i] / a[i][i];
      if (!f) continue;
      for (let c = i; c < n; c++) a[r][c] -= f * a[i][c];
      b[r][0] -= f * b[i][0];
      b[r][1] -= f * b[i][1];
    }
  }
  for (let i = n - 1; i >= 0; i--) {
    for (let c = i + 1; c < n; c++) {
      b[i][0] -= a[i][c] * b[c][0];
      b[i][1] -= a[i][c] * b[c][1];
    }
    b[i][0] /= a[i][i];
    b[i][1] /= a[i][i];
  }
  return b;
}

/**
 * The mesh between photograph `pair` and the next: for every corner, its place halfway through the move, and half of the
 * distance it covers. Minus that is where it sits in the first photograph, plus that is where it sits in the second.
 */
export function meshFor(pair: number) {
  const places = [
    ...MOVING.map((row) => {
      const [x0, y0, x1, y1] = row.slice(pair * 2, pair * 2 + 4);
      return [(x0 + x1) / 2 / W, (y0 + y1) / 2 / W, (x1 - x0) / 2 / W, (y1 - y0) / 2 / W];
    }),
    ...STILL.map(([x, y]) => [x / W, y / W, 0, 0]),
  ];
  const n = places.length;
  const a = Array.from({ length: n + 3 }, () => new Float64Array(n + 3));
  const b = Array.from({ length: n + 3 }, () => new Float64Array(2));
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) a[i][j] = plate((places[i][0] - places[j][0]) ** 2 + (places[i][1] - places[j][1]) ** 2);
    // Two places read a pixel apart should not tie the sheet in a knot, so each pin gives a little.
    a[i][i] += 2e-5;
    a[i][n] = a[n][i] = 1;
    a[i][n + 1] = a[n + 1][i] = places[i][0];
    a[i][n + 2] = a[n + 2][i] = places[i][1];
    b[i][0] = places[i][2];
    b[i][1] = places[i][3];
  }
  const k = solve(a, b);

  const out = new Float32Array(COLUMNS.length * ROWS.length * 4);
  let at = 0;
  for (const v of ROWS) {
    const moves = v > TOP && v <= BOTTOM;
    const y = (v * H) / W;
    for (const x of COLUMNS) {
      let dx = 0;
      let dy = 0;
      if (moves && x > 0 && x < 1) {
        dx = k[n][0] + k[n + 1][0] * x + k[n + 2][0] * y;
        dy = k[n][1] + k[n + 1][1] * x + k[n + 2][1] * y;
        for (let i = 0; i < n; i++) {
          const bend = plate((places[i][0] - x) ** 2 + (places[i][1] - y) ** 2);
          dx += k[i][0] * bend;
          dy += k[i][1] * bend;
        }
        // Ease in under the still part of the wall, so no line shows where the moving part begins. Along the rail at
        // the bottom things only slide sideways, so the up and down fades out there.
        const ease = Math.min(1, (v - TOP) / 0.05);
        dx *= ease;
        dy *= ease * Math.min(1, (BOTTOM - v) / 0.03);
      }
      out[at++] = x;
      out[at++] = v;
      out[at++] = dx;
      out[at++] = (dy * W) / H;
    }
  }
  return out;
}

function triangles() {
  const across = COLUMNS.length;
  const out: number[] = [];
  for (let r = 0; r < ROWS.length - 1; r++) {
    for (let c = 0; c < across - 1; c++) {
      const i = r * across + c;
      out.push(i, i + 1, i + across, i + 1, i + across + 1, i + across);
    }
  }
  return new Uint16Array(out);
}

/* ───────── drawing it ───────── */

const VERTEX = `#version 300 es
in vec2 place;
in vec2 reach;
uniform float t;
out vec2 before;
out vec2 after;
void main() {
  before = place - reach;
  after = place + reach;
  vec2 now = mix(before, after, t);
  gl_Position = vec4(now.x * 2.0 - 1.0, 1.0 - now.y * 2.0, 0.0, 1.0);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
in vec2 before;
in vec2 after;
uniform sampler2D first;
uniform sampler2D second;
uniform float t;
out vec4 colour;
void main() {
  // The photographs are already in step, so the change from one to the other can be quick. On a small screen they are
  // shrunk, and the graphics card is a little too careful there: half a step back keeps the seams and the springs crisp.
  colour = vec4(mix(texture(first, before, -0.6).rgb, texture(second, after, -0.6).rgb, smoothstep(0.25, 0.75, t)), 1.0);
}`;

export type Morph = {
  /** Takes the five photographs, in order. Again whenever a wider window has fetched bigger ones. */
  load: (photos: HTMLImageElement[]) => void;
  /** Draws the movement at `p`, from 0 (home) to 1 (all the way out). */
  draw: (p: number) => void;
  /** Call after the canvas has changed size. */
  resize: (width: number, pixelRatio: number) => void;
  destroy: () => void;
};

/** Null where WebGL 2 is missing; the page then dissolves the plain photographs instead. */
export function createMorph(canvas: HTMLCanvasElement, stops: readonly number[]): Morph | null {
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false, powerPreference: "low-power" });
  if (!gl) return null;

  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.bindAttribLocation(program, 0, "place");
  gl.bindAttribLocation(program, 1, "reach");
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.uniform1i(gl.getUniformLocation(program, "first"), 0);
  gl.uniform1i(gl.getUniformLocation(program, "second"), 1);
  const time = gl.getUniformLocation(program, "t");

  const index = triangles();
  const indexBuffer = gl.createBuffer();
  const pairs = stops.slice(1).map((_, pair) => {
    const vao = gl.createVertexArray();
    const buffer = gl.createBuffer();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, meshFor(pair), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 16, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 16, 8);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
    return { vao, buffer };
  });
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW);

  const textures = stops.map(() => gl.createTexture());
  gl.activeTexture(gl.TEXTURE0);
  for (const texture of textures) {
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }

  let widest = W;
  let shown = 0;
  const draw = (p: number) => {
    shown = p;
    let pair = 0;
    while (pair < pairs.length - 1 && p > stops[pair + 1]) pair++;
    const t = Math.max(0, Math.min(1, (p - stops[pair]) / (stops[pair + 1] - stops[pair])));
    gl.uniform1f(time, t);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, textures[pair]);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, textures[pair + 1]);
    gl.bindVertexArray(pairs[pair].vao);
    gl.drawElements(gl.TRIANGLES, index.length, gl.UNSIGNED_SHORT, 0);
  };

  return {
    load(photos) {
      gl.activeTexture(gl.TEXTURE0);
      photos.forEach((photo, i) => {
        gl.bindTexture(gl.TEXTURE_2D, textures[i]);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, photo);
        gl.generateMipmap(gl.TEXTURE_2D);
      });
      widest = photos[0].naturalWidth;
      draw(shown);
    },
    draw,
    resize(width, pixelRatio) {
      // There is nothing to gain from a canvas bigger than the photographs.
      const across = Math.min(widest, Math.round(width * pixelRatio));
      const down = Math.round((across * H) / W);
      if (canvas.width === across && canvas.height === down) return;
      canvas.width = across;
      canvas.height = down;
      gl.viewport(0, 0, across, down);
      draw(shown);
    },
    destroy() {
      for (const { vao, buffer } of pairs) {
        gl.deleteVertexArray(vao);
        gl.deleteBuffer(buffer);
      }
      for (const texture of textures) gl.deleteTexture(texture);
      gl.deleteBuffer(indexBuffer);
      gl.deleteProgram(program);
    },
  };
}
