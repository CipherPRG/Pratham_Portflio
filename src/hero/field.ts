/** Draws the network's current answer as ink plus contour lines, straight from its output values. */

type Sampled = { field: Float32Array; gw: number; gh: number };

const VERT = `#version 300 es
in vec2 p; out vec2 uv;
void main(){ uv = vec2(p.x*.5+.5, .5-p.y*.5); gl_Position = vec4(p,0.,1.); }`;

const FRAG = `#version 300 es
precision highp float;
in vec2 uv; out vec4 color;
uniform highp sampler2D A, B;
uniform float mixAB, flood, aspect, textTop;
uniform vec3 mouse;           // x, y, strength
uniform vec3 paper, ink;

vec4 cubic(float t){ // Catmull-Rom weights
  float t2=t*t, t3=t2*t;
  return vec4(-.5*t3+t2-.5*t, 1.5*t3-2.5*t2+1., -1.5*t3+2.*t2+.5*t, .5*t3-.5*t2);
}
float at(sampler2D s, vec2 u){
  ivec2 n = textureSize(s,0);
  vec2 q = u*vec2(n)-.5; ivec2 i = ivec2(floor(q)); vec2 f = fract(q);
  vec4 wx = cubic(f.x), wy = cubic(f.y);
  float r = 0.;
  for(int y=0;y<4;y++) for(int x=0;x<4;x++)
    r += wx[x]*wy[y]*texelFetch(s, clamp(i+ivec2(x-1,y-1), ivec2(0), n-1), 0).r;
  return r;
}
void main(){
  float f = mix(at(A,uv), at(B,uv), mixAB);
  vec2 d = (uv-mouse.xy)*vec2(aspect,1.);
  f += mouse.z*.85*exp(-dot(d,d)/.006);
  float px = max(fwidth(f), 1e-5);
  float calm = smoothstep(textTop-.07, textTop, uv.y);        // keep stray ink out from under the text
  float level = f + flood - calm*2.*(1.-smoothstep(.3, 1.6, flood));
  float inside = smoothstep(-px, px, level);

  float g = clamp(f, -1.4, 1.4)*7.;
  float gw = fwidth(g);
  float line = 1.-smoothstep(.6, 1.5, abs(fract(g-.5)-.5)/max(gw,1e-4));
  line *= 1.-smoothstep(.35, .8, gw);
  line *= .5*(1.-smoothstep(textTop-.1, textTop-.01, uv.y))*smoothstep(.05, .13, uv.y); // quiet behind the text
  color = vec4(mix(mix(paper, ink, line), ink, inside), 1.);
}`;

export class FieldView {
  private gl: WebGL2RenderingContext;
  private u: Record<string, WebGLUniformLocation | null> = {};
  private tex: WebGLTexture[] = [];
  private held: (Float32Array | null)[] = [null, null];

  constructor(private canvas: HTMLCanvasElement) {
    const gl = canvas.getContext('webgl2', { antialias: false, alpha: false });
    if (!gl) throw new Error('WebGL2 is not available');
    this.gl = gl;
    const prog = gl.createProgram()!;
    for (const [type, src] of [
      [gl.VERTEX_SHADER, VERT],
      [gl.FRAGMENT_SHADER, FRAG],
    ] as const) {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s) ?? 'shader');
      gl.attachShader(prog, s);
    }
    gl.linkProgram(prog);
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    for (const n of ['A', 'B', 'mixAB', 'flood', 'aspect', 'textTop', 'mouse', 'paper', 'ink']) this.u[n] = gl.getUniformLocation(prog, n);
    gl.uniform1i(this.u.A, 0);
    gl.uniform1i(this.u.B, 1);
    gl.uniform3f(this.u.paper, 246 / 255, 178 / 255, 33 / 255);
    gl.uniform3f(this.u.ink, 38 / 255, 16 / 255, 61 / 255);
    for (let i = 0; i < 2; i++) {
      const t = gl.createTexture()!;
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      this.tex.push(t);
    }
  }

  private load(slot: number, { field, gw, gh }: Sampled) {
    if (this.held[slot] === field) return;
    const gl = this.gl;
    gl.activeTexture(gl.TEXTURE0 + slot);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R32F, gw, gh, 0, gl.RED, gl.FLOAT, field);
    this.held[slot] = field;
  }

  draw(a: Sampled, b: Sampled, mix: number, flood: number, textTop: number, mouse: [number, number, number]) {
    const gl = this.gl;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cw = Math.round(this.canvas.clientWidth * dpr);
    const ch = Math.round(this.canvas.clientHeight * dpr);
    if (this.canvas.width !== cw || this.canvas.height !== ch) {
      this.canvas.width = cw;
      this.canvas.height = ch;
    }
    gl.viewport(0, 0, cw, ch);
    this.load(0, a);
    this.load(1, b);
    gl.uniform1f(this.u.mixAB, mix);
    gl.uniform1f(this.u.flood, flood);
    gl.uniform1f(this.u.aspect, cw / ch);
    gl.uniform1f(this.u.textTop, textTop);
    gl.uniform3f(this.u.mouse, ...mouse);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}
