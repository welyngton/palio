// Mini motor WebGL2 em baixa resolução: malhas texturizadas, painéis que olham para a câmera e sprites com paleta.
const VS = `#version 300 es
in vec3 p; in vec2 uv; in float bb; in vec4 cor; uniform mat4 vp; uniform vec3 dir; uniform vec2 desl; out vec2 u; out vec4 c; out float f;
void main(){ vec3 q=p+dir*bb; gl_Position=vp*vec4(q,1.); u=uv+desl; c=cor; f=gl_Position.w; }`;
const FS = `#version 300 es
precision mediump float; in vec2 u; in vec4 c; in float f; uniform sampler2D t; uniform vec4 nev; uniform float corte; uniform float alfa; out vec4 o;
void main(){ vec4 x=texture(t,u); if(x.a<corte) discard; x.rgb/=max(x.a,.01); o=vec4(mix(x.rgb*c.rgb,nev.rgb,(1.-exp(-f*nev.a))),x.a*c.a*alfa); }`;
const FC = `#version 300 es
precision highp float; in vec2 u; in vec4 c; in float f; uniform sampler2D t; uniform sampler2D pal; uniform vec4 nev; uniform float fila; uniform float pisca; out vec4 o;
void main(){ vec4 x=texture(t,u); if(x.a<.5) discard; int id=int(floor(x.g*255./12.+.5)); vec4 b=texelFetch(pal,ivec2(id,int(fila)),0); if(b.a<.5) discard;
 if(pisca>.5&&mod(floor(gl_FragCoord.x)+floor(gl_FragCoord.y),2.)<1.) discard;
 float l=floor(x.r*7.+.5)/7.; vec3 s=b.rgb*vec3(.34,.27,.36); vec3 k=l<.62?mix(s,b.rgb,l/.62):mix(b.rgb,min(vec3(1.),b.rgb*1.18+vec3(.2,.17,.1)),(l-.62)/.38);
 o=vec4(mix(k,nev.rgb,(1.-exp(-f*nev.a))),1.); }`;
export let gl, P, C, pal; const W32 = 32, FILAS = 16;
function prog(v, f) { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } ['p', 'uv', 'bb', 'cor'].forEach((n, i) => gl.bindAttribLocation(p, i, n)); gl.linkProgram(p); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); } return { p, u }; }
export function iniciarGL(cv) {
  gl = cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' }); if (!gl) return false;
  P = prog(VS, FS); C = prog(VS, FC); pal = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, pal); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, W32, FILAS, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  return true;
}
export function textura(src, { mip = true, rep = true } = {}) {
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, mip); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.NEAREST_MIPMAP_LINEAR : gl.NEAREST); const w = rep ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, w); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, w);
  if (mip) gl.generateMipmap(gl.TEXTURE_2D); return t;
}
export function paleta(fila, cores) { const d = new Uint8Array(W32 * 4); cores.forEach((c, i) => { if (c) { d[i * 4] = c[0]; d[i * 4 + 1] = c[1]; d[i * 4 + 2] = c[2]; d[i * 4 + 3] = 255; } }); gl.bindTexture(gl.TEXTURE_2D, pal); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, fila, W32, 1, gl.RGBA, gl.UNSIGNED_BYTE, d); }
// malha: cada vértice = x,y,z,u,v,bb,cor
export class Malha {
  constructor(dinamica) { this.v = []; this.din = dinamica; this.n = 0; }
  vert(p, u, v, bb = 0, c = 0xffffffff) { this.v.push(p[0], p[1], p[2], u, v, bb, c); }
  quad(a, b, c, d, u0, v0, u1, v1, cor = 0xffffffff, cor2 = cor) { this.vert(a, u0, v1, 0, cor); this.vert(b, u1, v1, 0, cor2); this.vert(c, u1, v0, 0, cor2); this.vert(a, u0, v1, 0, cor); this.vert(c, u1, v0, 0, cor2); this.vert(d, u0, v0, 0, cor); }
  painel(x, y, z, w, h, u0, v0, u1, v1, cor = 0xffffffff) { const a = [x, y, z], b = [x, y + h, z], k = w / 2; this.vert(a, u0, v1, -k, cor); this.vert(a, u1, v1, k, cor); this.vert(b, u1, v0, k, cor); this.vert(a, u0, v1, -k, cor); this.vert(b, u1, v0, k, cor); this.vert(b, u0, v0, -k, cor); }
  subir() {
    const n = this.v.length / 7, b = new ArrayBuffer(n * 28), f = new Float32Array(b), u = new Uint32Array(b); for (let i = 0; i < n; i++) { for (let k = 0; k < 6; k++) f[i * 7 + k] = this.v[i * 7 + k]; u[i * 7 + 6] = this.v[i * 7 + 6] >>> 0; }
    if (!this.vao) { this.vao = gl.createVertexArray(); this.buf = gl.createBuffer(); gl.bindVertexArray(this.vao); gl.bindBuffer(gl.ARRAY_BUFFER, this.buf); [[3, 0], [2, 12], [1, 20]].forEach(([k, o], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, k, gl.FLOAT, false, 28, o); }); gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 4, gl.UNSIGNED_BYTE, true, 28, 24); }
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buf); gl.bufferData(gl.ARRAY_BUFFER, b, this.din ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW); this.n = n; this.v.length = 0; return this;
  }
  desenhar() { if (!this.n) return; gl.bindVertexArray(this.vao); gl.drawArrays(gl.TRIANGLES, 0, this.n); }
}
export const rgba = (r, g, b, a = 255) => ((a << 24) | (b << 16) | (g << 8) | r) >>> 0;
export const cinza = k => { const v = Math.max(0, Math.min(255, k * 255 | 0)); return rgba(v, v, v); };
export function camera(cam, W, H) { // cam: x,y,z, yaw, pit, f (px), hor (px a partir do topo)
  const { x, y, z, yaw } = cam, cs = Math.cos(yaw), sn = Math.sin(yaw), n = 4, fa = 6000, rx = -sn, rz = cs; // direita da câmera no chão
  // vista: para frente = (cs, sn); o horizonte é deslocado como nas câmeras de perspectiva fixa
  const sx = 2 * cam.f / W, sy = 2 * cam.f / H, oy = 1 - 2 * cam.hor / H, A = (fa + n) / (fa - n), B = -2 * fa * n / (fa - n), ro = cam.rolo || 0;
  const R = [rx * sx, 0, rz * sx, -(x * rx + z * rz) * sx], F = [cs, 0, sn, -(x * cs + z * sn)], U = [cs * oy, sy, sn * oy, -y * sy + F[3] * oy];
  const X = R.map((v, i) => v * Math.cos(ro) - U[i] * Math.sin(ro) * H / W), Y = U.map((v, i) => v * Math.cos(ro) + R[i] * Math.sin(ro) * W / H);
  const m = new Float32Array(16); for (let i = 0; i < 4; i++) { m[i * 4] = X[i]; m[i * 4 + 1] = Y[i]; m[i * 4 + 2] = F[i] * A + (i === 3 ? B : 0); m[i * 4 + 3] = F[i]; }
  return { m, dir: [rx, 0, rz] };
}
