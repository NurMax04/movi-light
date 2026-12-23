/* Хрусталь люстра: таза WebGL2, кітапханасыз.
   Бір ғана тастар жиыны бірнеше люстра пішініне ауысады (0 үш сақина, 1 каскад, 2 толқынды инсталляция, 3 спираль). */
function Crystal(canvas, opt) {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  const N = opt.count || 1500, TAU = Math.PI * 2, STR = Math.round(N / 10);
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  /* ---------- Тас: сегіз қырлы ұзынша кристалл, әр қыры бөлек нормальмен ---------- */
  const tri = [];
  (() => {
    const k = opt.sides || 6, ring = [], top = [0, 1, 0], bot = [0, -1.25, 0];
    for (let i = 0; i < k; i++) { const a = i / k * TAU; ring.push([Math.cos(a) * .62, .28, Math.sin(a) * .62], [Math.cos(a + Math.PI / k) * .5, -.34, Math.sin(a + Math.PI / k) * .5]); }
    const face = (a, b, c) => { const u = b.map((v, i) => v - a[i]), w = c.map((v, i) => v - a[i]); let n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; const m = Math.hypot(...n); n = n.map(v => v / m); const o = a.map((v, i) => v + b[i] + c[i]); if (n[0] * o[0] + n[1] * o[1] + n[2] * o[2] < 0) { n = n.map(v => -v); [b, c] = [c, b]; } for (const p of [a, b, c]) tri.push(...p, ...n); };
    for (let i = 0; i < k; i++) { const A = ring[i * 2], a = ring[i * 2 + 1], B = ring[(i * 2 + 2) % (2 * k)], b = ring[(i * 2 + 3) % (2 * k)]; face(top, A, B); face(A, a, B); face(a, b, B); face(a, bot, b); }
  })();

  /* ---------- Пішіндер ---------- */
  const forms = [], put = (arr, i, x, y, z, s, rx) => arr.set([x, y, z, s, rx], i * 5);
  { // үш сақина
    const f = new Float32Array(N * 5), R = [[1.5, .62, .42], [1.06, -.12, .33], [.62, -.78, .25]], tot = R.reduce((a, r) => a + r[0], 0); let i = 0;
    R.forEach((r, k) => { const n = k === 2 ? N - i : Math.round(N * r[0] / tot); for (let j = 0; j < n; j++) { const a = (j / n) * TAU * 5, row = j % 5, t = (row / 4 - .5) * TAU * .5 + rnd() * .5; const rr = r[0] + Math.cos(t * 1.7 + 3.1) * .1 + (rnd() - .5) * .05; put(f, i++, Math.cos(a) * rr, r[1] + Math.sin(t * 1.7) * .13 + (rnd() - .5) * .04, Math.sin(a) * rr, .052 + rnd() * .022, rnd() * TAU); } });
    forms.push(f);
  }
  { // каскад: барабан, төменге қарай тарылады
    const f = new Float32Array(N * 5), rows = 15; let i = 0; const w = []; for (let r = 0; r < rows; r++) { const t = r / (rows - 1); w.push(t < .45 ? 1.42 : 1.42 * Math.sqrt(Math.max(.0025, 1 - ((t - .45) / .55) ** 2 * .985))); }
    const tot = w.reduce((a, b) => a + b, 0);
    for (let r = 0; r < rows; r++) { const n = r === rows - 1 ? N - i : Math.round(N * w[r] / tot); for (let j = 0; j < n; j++) { const a = (j + (r & 1) * .5) / n * TAU; put(f, i++, Math.cos(a) * w[r], .72 - r * .112 + (rnd() - .5) * .02, Math.sin(a) * w[r], .056 + rnd() * .014, a); } }
    forms.push(f);
  }
  { // толқынды инсталляция: жіптермен түскен сопақ бұлт
    const f = new Float32Array(N * 5), S = STR, per = Math.floor(N / S); let i = 0; const g = Math.PI * (3 - Math.sqrt(5));
    for (let s = 0; s < S; s++) { const q = Math.sqrt((s + .5) / S), a = s * g, x = Math.cos(a) * q * 1.95, z = Math.sin(a) * q * .72, low = -.95 + Math.sin(x * 2.1 + .4) * .3 + Math.cos(z * 3) * .08; const n = s === S - 1 ? N - i : per; for (let j = 0; j < n; j++) { const t = j / Math.max(1, n - 1), y = j < 6 ? low + j * .1 : low + .6 + (t - 6 / n) * (1.02 - low - .6); put(f, i++, x + (rnd() - .5) * .03, y, z + (rnd() - .5) * .03, j < 6 ? .062 : .026 + rnd() * .012, rnd() * TAU); } }
    forms.push(f);
  }
  { // спираль: баспалдақ люстрасы
    const f = new Float32Array(N * 5);
    for (let i = 0; i < N; i++) { const t = i / N, turn = t * TAU * 3.2, r = 1.15 - t * .55, k = (i % 9) / 8; put(f, i, Math.cos(turn) * r + (rnd() - .5) * .06, 1.15 - t * 2.5 - k * .34, Math.sin(turn) * r + (rnd() - .5) * .06, .04 + (1 - k) * .03, rnd() * TAU); }
    forms.push(f);
  }

  forms.push(forms[0]);   // соңында сақинаға қайта оралады

  /* ---------- Шейдерлер ---------- */
  const V = '#version 300 es\nprecision highp float;\n', compile = (vs, fs) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const h = gl.createShader(t); gl.shaderSource(h, V + s); gl.compileShader(h); gl.attachShader(p, h); p[t] = h; } gl.linkProgram(p); return p; };
  const check = p => { if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error((gl.getShaderInfoLog(p[gl.VERTEX_SHADER]) || '') + (gl.getShaderInfoLog(p[gl.FRAGMENT_SHADER]) || '') + gl.getProgramInfoLog(p)); const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name.replace('[0]', '')] = gl.getUniformLocation(p, a.name); } p.u = u; return p; };
  // Бөлменің ойдан жасалған бейнесі: тас соны сындырып көрсетеді
  const BAKE = `
float box(vec3 d,vec3 c,vec2 s,float e){vec3 z=normalize(c),x=normalize(cross(vec3(0,1,.01),z)),y=cross(z,x);float k=dot(d,z);if(k<.05)return 0.;vec2 p=vec2(dot(d,x),dot(d,y))/k;p=abs(p)-s;return 1.-smoothstep(0.,e,max(p.x,p.y));}
vec4 bake(vec3 d){
  float up=d.y*.5+.5;
  vec3 c=mix(vec3(.004,.004,.005),vec3(.030,.024,.021),up*up);
  c+=vec3(.20,.26,.34)*box(d,vec3(-1.,.15,.6),vec2(.32,.75),.12)*.55;          // терезе
  c+=vec3(.03,.16,.18)*box(d,vec3(1.,-.1,-.7),vec2(.5,.4),.3);                  // көкжасыл қабырға
  float L=0.;for(int i=0;i<7;i++){float a=float(i)*.8976+.3;vec3 p=normalize(vec3(cos(a),sin(float(i)*2.4)*.55,sin(a)));L+=pow(max(dot(d,p),0.),160.)*5.2+pow(max(dot(d,p),0.),22.)*.16;}
  return vec4(sqrt(min(c/.5,1.)),sqrt(min((L*1.55+.05*smoothstep(-.1,.9,d.y))/9.,1.)));}`;
  const OCT = `vec2 oct(vec3 d){d/=abs(d.x)+abs(d.y)+abs(d.z);vec2 p=d.y>=0.?d.xz:(1.-abs(d.zx))*vec2(d.x>=0.?1.:-1.,d.z>=0.?1.:-1.);return p*.5+.5;}`;
  const ENV = `uniform float uLight,uTime;uniform vec3 uWarm;uniform sampler2D uEnv;` + OCT + `
vec3 env(vec3 d){vec4 c=texture(uEnv,oct(d));c*=c;return c.rgb*.5+uWarm*(uLight*9.*c.a);}`;
  const pStone = compile(`
layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec4 a;layout(location=3)in vec4 b;layout(location=4)in vec3 r;
uniform mat4 uVP;uniform float uMix,uTime,uScale;out vec3 vN,vP;out float vS;
mat3 ry(float t){float c=cos(t),s=sin(t);return mat3(c,0,-s,0,1,0,s,0,c);}mat3 rx(float t){float c=cos(t),s=sin(t);return mat3(1,0,0,0,c,s,0,-s,c);}
void main(){
  float k=clamp(uMix*1.7-r.z*.7,0.,1.);k=k*k*(3.-2.*k);
  float fly=sin(k*3.14159);
  vec3 c=mix(a.xyz,b.xyz,k);float s=mix(a.w,b.w,k);
  vec2 q=c.xz;float w=fly*(.9+r.z*1.3);c.xz=mat2(cos(w),-sin(w),sin(w),cos(w))*q*(1.+fly*(.25+r.z*.5));c.y+=fly*(r.z-.45)*1.1;
  mat3 R=ry(mix(r.x,r.y,k)+sin(uTime*.6+r.z*40.)*.35+fly*5.)*rx(sin(uTime*.5+r.z*31.)*.10+fly*4.);
  vN=R*n;vec3 w3=c+R*(p*s*uScale);vP=w3;vS=r.z;gl_Position=uVP*vec4(w3,1);}`, `
in vec3 vN,vP;in float vS;uniform vec3 uEye;out vec4 o;` + ENV + `
void main(){
  vec3 n=normalize(vN),v=normalize(vP-uEye);if(dot(n,v)>0.)n=-n;
  float f=pow(1.-max(dot(n,-v),0.),4.)*.9+.05;
  vec3 h=normalize(n+vec3(sin(vS*91.),cos(vS*57.),sin(vS*33.))*.22);
  vec3 m=vec3(n.z,-n.y,n.x),e0=env(reflect(refract(v,h,.66),m)),e2=env(reflect(refract(v,h,.62),m));
  vec3 t=vec3(e0.r,mix(e0.g,e2.g,.5),e2.b);
  vec3 c=t*1.25*(1.-f)+env(reflect(v,n))*(f*1.6+.22);
  float core=exp(-dot(vP.xz,vP.xz)*.35);
  c+=uWarm*uLight*(.010+.035*core);
  o=vec4(c,1);}`);
  // Металл: сақина, табақша, жіп. Бір тұрпатты торды түрлендіріп саламыз
  const pMetal = compile(`
layout(location=0)in vec3 p;layout(location=1)in vec3 n;uniform mat4 uVP;out vec3 vN,vP;void main(){vN=n;vP=p;gl_Position=uVP*vec4(p,1);}`, `
in vec3 vN,vP;uniform vec3 uEye;uniform float uAlpha,uGlow;out vec4 o;` + ENV + `
void main(){vec3 n=normalize(vN),v=normalize(vP-uEye);float f=pow(1.-abs(dot(n,v)),3.);
  vec3 c=env(reflect(v,n))*mix(vec3(1.,.72,.38),vec3(1.,.93,.8),f)*1.7+vec3(.03,.019,.008)+uWarm*uLight*vec3(.10,.065,.025)*(.4+.6*max(0.,-n.y));
  c=min(c,vec3(1.05,.86,.62));c=mix(c,uWarm*(1.35*uLight+.03),uGlow);o=vec4(c*uAlpha,uAlpha);}`);
  const pGlow = compile(`
layout(location=0)in vec3 p;layout(location=1)in vec2 q;uniform mat4 uVP;uniform vec2 uPx;uniform float uSize;out vec2 vQ;void main(){vQ=q;vec4 c=uVP*vec4(p,1);c.xy+=q*uPx*uSize*c.w/ c.w*1.;gl_Position=c;}`, `
in vec2 vQ;uniform vec3 uWarm;uniform float uLight,uAlpha;out vec4 o;void main(){float d=length(vQ);float g=exp(-d*d*9.)*.9+exp(-d*d*60.)*2.2;g*=1.-smoothstep(.8,1.,d);o=vec4(uWarm*g*uLight*uAlpha,0);}`);
  const QUAD = `out vec2 uv;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);uv=p*.5+.5;gl_Position=vec4(p,0,1);}`;
  const pBack = compile(QUAD, `in vec2 uv;uniform vec3 uWarm;uniform float uLight,uAspect;uniform vec2 uC;out vec4 o;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec2 p=(uv-uC)*vec2(uAspect,1.);float d=length(p);vec3 c=mix(vec3(.0060,.0050,.0052),vec3(.0016,.0014,.0018),smoothstep(0.,1.1,d));
  c+=uWarm*uLight*(exp(-d*d*4.2)*.030+exp(-d*d*1.1)*.0075);c+=(h(gl_FragCoord.xy)-.5)*.0022;o=vec4(c,1);}`);
  const pBlur = compile(QUAD, `in vec2 uv;uniform sampler2D uT;uniform vec2 uD;out vec4 o;void main(){vec3 c=vec3(0);float w=0.;for(int i=-3;i<=3;i++){float g=exp(-float(i*i)*.22);vec3 t=texture(uT,uv+uD*(float(i)*1.6)).rgb;c+=t*g;w+=g;}o=vec4(c/w,1);}`);
  // Алдымен 4 есе кішірейтеміз: жарқылдың шеті таза шығады әрі блюр арзандайды
  const pDown = compile(QUAD, `in vec2 uv;uniform sampler2D uT;uniform vec2 uD;out vec4 o;void main(){vec3 c=texture(uT,uv+uD*vec2(-1,-1)).rgb+texture(uT,uv+uD*vec2(1,-1)).rgb+texture(uT,uv+uD*vec2(-1,1)).rgb+texture(uT,uv+uD*vec2(1,1)).rgb;o=vec4(max(c*.25-.55,0.),1);}`);
  const pOut = compile(QUAD, `in vec2 uv;uniform sampler2D uT,uB,uB2;out vec4 o;void main(){vec3 c=texture(uT,uv).rgb+texture(uB,uv).rgb*.42+texture(uB2,uv).rgb*.40;c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);o=vec4(pow(clamp(c,0.,1.),vec3(1./2.05)),1);}`);
  const pBake = compile(QUAD, `in vec2 uv;out vec4 o;` + BAKE + `void main(){vec2 p=uv*2.-1.;vec3 d=vec3(p.x,1.-abs(p.x)-abs(p.y),p.y);if(d.y<0.)d.xz=(1.-abs(d.zx))*vec2(d.x>=0.?1.:-1.,d.z>=0.?1.:-1.);o=bake(normalize(d));}`);
  [pStone, pMetal, pGlow, pBack, pBlur, pDown, pOut, pBake].forEach(check);

  /* ---------- Буферлер ---------- */
  const buf = (d, t) => { const b = gl.createBuffer(); gl.bindBuffer(t || gl.ARRAY_BUFFER, b); gl.bufferData(t || gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); return b; };
  const bTri = buf(new Float32Array(tri)), extra = new Float32Array(N); for (let i = 0; i < N; i++) extra[i] = rnd();
  const bForm = forms.map(f => buf(f)), vaos = {};
  const bExtra = buf(extra);
  const vao = (a, b) => { const k = a + '-' + b; if (vaos[k]) return vaos[k]; const v = vaos[k] = gl.createVertexArray(); gl.bindVertexArray(v);
    gl.bindBuffer(gl.ARRAY_BUFFER, bTri); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
    const inst = (l, n, st, o) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, st, o); gl.vertexAttribDivisor(l, 1); };
    gl.bindBuffer(gl.ARRAY_BUFFER, bForm[a]); inst(2, 4, 20, 0); gl.bindBuffer(gl.ARRAY_BUFFER, bForm[b]); inst(3, 4, 20, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, bExtra); inst(4, 3, 12, 0); return v; };
  // r.x,r.y,r.z бір массивтен қатар оқылмасын деп бөлек толтырамыз
  { const e = new Float32Array(N * 3); for (let i = 0; i < N; i++) e.set([rnd() * TAU, rnd() * TAU, extra[i]], i * 3); gl.bindBuffer(gl.ARRAY_BUFFER, bExtra); gl.bufferData(gl.ARRAY_BUFFER, e, gl.STATIC_DRAW); }
  const mesh = d => { const v = gl.createVertexArray(); gl.bindVertexArray(v); buf(new Float32Array(d)); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12); return { v, n: d.length / 6 }; };
  const quad = (o, a, b, c, d, na, nb, nc, nd) => { o.push(...a, ...na, ...b, ...nb, ...c, ...nc, ...b, ...nb, ...d, ...nd, ...c, ...nc); };
  const torus = (o, R, r, y, rz, S = 96) => { for (let i = 0; i < S; i++) for (let j = 0; j < 8; j++) { const P = (i, j) => { const a = i / S * TAU, b = j / 8 * TAU; return [[Math.cos(a) * (R + Math.cos(b) * r), y + Math.sin(b) * (rz || r), Math.sin(a) * (R + Math.cos(b) * r)], [Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b)]]; }; const A = P(i, j), B = P(i + 1, j), C = P(i, j + 1), D = P(i + 1, j + 1); quad(o, A[0], B[0], C[0], D[0], A[1], B[1], C[1], D[1]); } return o; };
  const disc = (o, rx, rz, y, h, S = 96) => { for (let i = 0; i < S; i++) { const a = i / S * TAU, b = (i + 1) / S * TAU, A = [Math.cos(a) * rx, y, Math.sin(a) * rz], B = [Math.cos(b) * rx, y, Math.sin(b) * rz], A2 = [A[0], y + h, A[2]], B2 = [B[0], y + h, B[2]], n = [Math.cos(a), 0, Math.sin(a)], m = [Math.cos(b), 0, Math.sin(b)], d = [0, -1, 0]; quad(o, A, B, A2, B2, n, m, n, m); o.push(0, y, 0, ...d, ...A, ...d, ...B, ...d); } return o; };
  const rod = (o, a, b, r) => { for (let i = 0; i < 5; i++) { const t = i / 5 * TAU, u = (i + 1) / 5 * TAU, n = [Math.cos(t), 0, Math.sin(t)], m = [Math.cos(u), 0, Math.sin(u)], P = (c, k) => [c[0] + k[0] * r, c[1], c[2] + k[2] * r]; quad(o, P(a, n), P(a, m), P(b, n), P(b, m), n, m, n, m); } return o; };
  const TOP = 2.35, frames = [], glows = [], lamps = [];
  { const o = [], g = []; for (const [R, y] of [[1.5, .62], [1.06, -.12], [.62, -.78]]) { torus(o, R + .02, .035, y + .15, .02); torus(g, R, .03, y); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + .4; rod(o, [Math.cos(a) * R, y + .15, Math.sin(a) * R], [Math.cos(a) * .16, TOP, Math.sin(a) * .16], .004); } } disc(o, .34, .34, TOP, .1); frames.push(mesh(o)); glows.push(mesh(g)); const l = []; for (const [R, y] of [[1.5, .62], [1.06, -.12], [.62, -.78]]) for (let i = 0; i < 10; i++) l.push([Math.cos(i / 10 * TAU) * R, y, Math.sin(i / 10 * TAU) * R]); lamps.push(l); }
  { const o = []; torus(o, 1.44, .035, .8, .05); torus(o, 1.44, .02, .62); disc(o, .22, .22, TOP, .12); rod(o, [0, .8, 0], [0, TOP, 0], .022); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; rod(o, [Math.cos(a) * 1.42, .82, Math.sin(a) * 1.42], [0, 1.25, 0], .009); } frames.push(mesh(o)); glows.push(null); const l = []; for (let i = 0; i < 9; i++) l.push([Math.cos(i / 9 * TAU) * .85, .35, Math.sin(i / 9 * TAU) * .85]); for (let i = 0; i < 4; i++) l.push([Math.cos(i / 4 * TAU) * .4, -.1, Math.sin(i / 4 * TAU) * .4]); lamps.push(l); }
  { const o = []; disc(o, 2.12, .86, 1.18, .13); const g = Math.PI * (3 - Math.sqrt(5)); for (let s = 0; s < STR; s += 1) { const q = Math.sqrt((s + .5) / STR), a = s * g, x = Math.cos(a) * q * 1.95, z = Math.sin(a) * q * .72; rod(o, [x, -.9 + Math.sin(x * 2.1 + .4) * .3, z], [x, 1.18, z], .0022); } frames.push(mesh(o)); glows.push(null); const l = []; for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; l.push([Math.cos(a) * (i % 2 ? 1.6 : 1.1), 1.16, Math.sin(a) * (i % 2 ? .55 : .3)]); } lamps.push(l); }
  { const o = []; disc(o, 1.0, 1.0, 1.5, .12); for (let i = 0; i < 46; i++) { const t = i / 46, a = t * TAU * 3.2, r = 1.15 - t * .55; rod(o, [Math.cos(a) * r, 1.15 - t * 2.5, Math.sin(a) * r], [Math.cos(a) * Math.min(r, .95), 1.5, Math.sin(a) * Math.min(r, .95)], .003); } frames.push(mesh(o)); glows.push(null); const l = []; for (let i = 0; i < 16; i++) { const t = i / 16, a = t * TAU * 3.2, r = 1.15 - t * .55; l.push([Math.cos(a) * r, 1.05 - t * 2.5, Math.sin(a) * r]); } lamps.push(l); }
  frames.push(frames[0]); glows.push(glows[0]); lamps.push(lamps[0]);
  const glowMesh = lamps.map(l => { const d = []; for (const p of l) for (const q of [[-1, -1], [1, -1], [-1, 1], [1, -1], [1, 1], [-1, 1]]) d.push(...p, ...q); const v = gl.createVertexArray(); gl.bindVertexArray(v); buf(new Float32Array(d)); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 20, 12); return { v, n: d.length / 5 }; });
  const empty = gl.createVertexArray();

  /* ---------- Кадр буферлері ---------- */
  gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float');
  // Телефонға ең жеңіл HDR форматы: 32 бит (жоқ болса, 64 не қарапайым 8 бит)
  const FMT = [[gl.R11F_G11F_B10F, gl.RGB, gl.HALF_FLOAT], [gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT], [gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE]].find(f => { const t = gl.createTexture(), b = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, f[0], 4, 4, 0, f[1], f[2], null); gl.bindFramebuffer(gl.FRAMEBUFFER, b); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE; gl.deleteFramebuffer(b); gl.deleteTexture(t); return ok; });
  let W = 0, H = 0, ms, tgt = [];
  const target = (w, h, F = FMT) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, F[0], w, h, 0, F[1], F[2], null); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f, w, h }; };
  const api = { time: 0, form: 0, light: 0, temp: 0, pitch: 0, yaw: 0, dist: 1, cx: 0, cy: 0, scale: 1, dpr: 0 };
  const size = () => {
    const d = Math.min(opt.maxDpr || 2, opt.ratio || 1) * (api.dpr || 1), w = Math.max(2, Math.round(opt.w * d)), h = Math.max(2, Math.round(opt.h * d));
    if (w === W && h === H) return; W = canvas.width = w; H = canvas.height = h;
    tgt.forEach(t => { gl.deleteTexture(t.t); gl.deleteFramebuffer(t.f); }); if (ms) { gl.deleteFramebuffer(ms.f); gl.deleteRenderbuffer(ms.c); gl.deleteRenderbuffer(ms.d); }
    const can = gl.getInternalformatParameter(gl.RENDERBUFFER, FMT[0], gl.SAMPLES), S = Math.min(opt.samples || 4, can && can.length ? Math.max(...can) : 4); ms = { f: gl.createFramebuffer(), c: gl.createRenderbuffer(), d: gl.createRenderbuffer() };
    gl.bindFramebuffer(gl.FRAMEBUFFER, ms.f); gl.bindRenderbuffer(gl.RENDERBUFFER, ms.c); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, S, FMT[0], W, H); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, ms.c);
    gl.bindRenderbuffer(gl.RENDERBUFFER, ms.d); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, S, gl.DEPTH_COMPONENT24, W, H); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, ms.d);
    const q = (k) => [Math.max(2, W >> k), Math.max(2, H >> k)]; tgt = [target(W, H), target(...q(2)), target(...q(2)), target(...q(4)), target(...q(4))];
  };
  const envT = target(160, 160, [gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE]);
  gl.viewport(0, 0, 160, 160); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.useProgram(pBake); gl.bindVertexArray(empty); gl.drawArrays(gl.TRIANGLES, 0, 3);
  const mul = (a, b) => { const o = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) o[j * 4 + i] += a[k * 4 + i] * b[j * 4 + k]; return o; };
  const WARM = [[1, .70, .38], [1, .86, .68], [.70, .85, 1]];

  api.frame = () => {
    size();
    const t = api.time, asp = W / H, tan = Math.tan(.30), D = 7.4 * api.dist * Math.max(1, .74 / asp), cp = Math.cos(api.pitch), sp = Math.sin(api.pitch), cy = Math.cos(api.yaw), sy = Math.sin(api.yaw);
    const eye = [sy * cp * D, sp * D, cy * cp * D], f = eye.map(v => -v / D), r = [cy, 0, -sy], u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]].map(v => -v * -1);
    const U = [f[1] * r[2] - f[2] * r[1], f[2] * r[0] - f[0] * r[2], f[0] * r[1] - f[1] * r[0]].map(v => -v), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const view = new Float32Array([r[0], U[0], -f[0], 0, r[1], U[1], -f[1], 0, r[2], U[2], -f[2], 0, -dot(r, eye), -dot(U, eye), dot(f, eye), 1]);
    const n = .5, fa = 40, P = new Float32Array([1 / (tan * asp), 0, 0, 0, 0, 1 / tan, 0, 0, api.cx, api.cy, -(fa + n) / (fa - n), -1, 0, 0, -2 * fa * n / (fa - n), 0]);
    P[8] = -api.cx; P[9] = -api.cy;
    const VP = mul(P, view), k = Math.max(0, Math.min(2, api.temp)), i0 = Math.floor(k), i1 = Math.min(2, i0 + 1), warm = WARM[i0].map((v, i) => v + (WARM[i1][i] - v) * (k - i0));
    const a = Math.max(0, Math.min(forms.length - 1, Math.floor(api.form))), b = Math.min(forms.length - 1, a + 1), m = api.form - a;
    const use = p => { gl.useProgram(p); const q = p.u; q.uVP && gl.uniformMatrix4fv(q.uVP, false, VP); q.uEye && gl.uniform3fv(q.uEye, eye); q.uLight && gl.uniform1f(q.uLight, api.light); q.uTime && gl.uniform1f(q.uTime, t); q.uWarm && gl.uniform3fv(q.uWarm, warm); if (q.uEnv) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, envT.t); gl.uniform1i(q.uEnv, 0); } return q; };
    gl.bindFramebuffer(gl.FRAMEBUFFER, ms.f); gl.viewport(0, 0, W, H); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.clear(gl.DEPTH_BUFFER_BIT);
    let q = use(pBack); gl.uniform1f(q.uAspect, asp); gl.uniform2f(q.uC, .5 + api.cx * .5, .5 + api.cy * .5); gl.bindVertexArray(empty); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.enable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE);
    q = use(pStone); gl.uniform1f(q.uMix, m); gl.uniform1f(q.uScale, api.scale); gl.bindVertexArray(vao(a, b)); gl.drawArraysInstanced(gl.TRIANGLES, 0, tri.length / 6, N);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    q = use(pMetal); for (const [i, v] of [[a, 1 - Math.min(1, m * 3.2)], [b, Math.max(0, m * 3.2 - 2.2)]]) if (v > .003 && (i !== a || v === 1 - Math.min(1, m * 3.2))) { gl.depthMask(v > .98); gl.uniform1f(q.uAlpha, v); gl.uniform1f(q.uGlow, 0); gl.bindVertexArray(frames[i].v); gl.drawArrays(gl.TRIANGLES, 0, frames[i].n); if (glows[i]) { gl.uniform1f(q.uGlow, 1); gl.bindVertexArray(glows[i].v); gl.drawArrays(gl.TRIANGLES, 0, glows[i].n); } if (a === b) break; }
    gl.depthMask(false); gl.disable(gl.DEPTH_TEST); gl.blendFunc(gl.ONE, gl.ONE);
    q = use(pGlow); gl.uniform2f(q.uPx, 1 / (tan * asp), 1 / tan); for (const [i, v] of [[a, 1 - Math.min(1, m * 3.2)], [b, Math.max(0, m * 3.2 - 2.2)]]) if (v > .003) { gl.uniform1f(q.uAlpha, v * .34); gl.uniform1f(q.uSize, .26); gl.bindVertexArray(glowMesh[i].v); gl.drawArrays(gl.TRIANGLES, 0, glowMesh[i].n); if (a === b) break; }
    gl.depthMask(true); gl.disable(gl.BLEND);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, ms.f); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, tgt[0].f); gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT]);   // телефон жадына артық көшірмейді
    gl.bindVertexArray(empty);
    const blur = (src, dst, dx, dy) => { gl.bindFramebuffer(gl.FRAMEBUFFER, dst.f); gl.viewport(0, 0, dst.w, dst.h); const q = use(pBlur); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, src.t); gl.uniform1i(q.uT, 0); gl.uniform2f(q.uD, dx / dst.w, dy / dst.h); gl.drawArrays(gl.TRIANGLES, 0, 3); };
    gl.bindFramebuffer(gl.FRAMEBUFFER, tgt[2].f); gl.viewport(0, 0, tgt[2].w, tgt[2].h); { const q = use(pDown); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tgt[0].t); gl.uniform1i(q.uT, 0); gl.uniform2f(q.uD, 1 / W, 1 / H); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    blur(tgt[2], tgt[1], 1, 0); blur(tgt[1], tgt[2], 0, 1); blur(tgt[2], tgt[3], 1.3, 0); blur(tgt[3], tgt[4], 0, 1.3);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); q = use(pOut); [[tgt[0], 'uT'], [tgt[2], 'uB'], [tgt[4], 'uB2']].forEach(([x, n], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x.t); gl.uniform1i(q[n], i); }); gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  api.set = o => Object.assign(api, o); api.gl = gl; api.forms = forms.length;
  return api;
}

/* Сахнаның жүрісі: скролл, саусақ, жарық. Бөлек ағында (Worker) не осы бетте істей береді. */
function CrystalStage(canvas, o, tell) {
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = t => t * t * (3 - 2 * t), PI = Math.PI;
  const M = [{ pitch: -.26, dist: 1.1, cx: 0, cy: .30 }, { pitch: -.10, dist: 1.12, cx: 0, cy: .26 }, { pitch: -.16, dist: 1.42, cx: 0, cy: .28 }, { pitch: -.06, dist: 1.16, cx: 0, cy: .30 }, { pitch: -.44, dist: 1.34, cx: 0, cy: .40 }];
  const D = [{ pitch: -.24, dist: .98, cx: .42, cy: .02 }, { pitch: -.10, dist: .98, cx: .42, cy: 0 }, { pitch: -.16, dist: 1.42, cx: .46, cy: .06 }, { pitch: -.05, dist: 1.0, cx: .42, cy: .06 }, { pitch: -.48, dist: .96, cx: .42, cy: .04 }];
  const opt = { w: o.w, h: o.h, ratio: o.ratio, maxDpr: o.wide ? 1.6 : 1.6, samples: 4, count: o.wide ? 1500 : 1050, sides: o.wide ? 6 : 5 };
  const api = Crystal(canvas, opt); if (!api) return null;
  api.dpr = 1; api.scale = o.wide ? 1 : 1.16;
  let want = o.p * 4, at = want, light = 1, lit = 1, temp = .12, T = .12, yaw = .4, spin = 0, held = false, seen = true, last = 0, raf = 0, avg = .016, n = 0, calm = o.calm, wide = o.wide;
  const seg = s => Math.min(3, Math.floor(s)), form = s => seg(s) + clamp((s - seg(s) - .18) / .64);
  const cam = s => { const K = wide ? D : M, i = seg(s), t = ease(clamp((s - i - .2) / .6)), a = K[i], b = K[i + 1], q = {}; for (const k in a) q[k] = a[k] + (b[k] - a[k]) * t; return q; };
  const next = typeof requestAnimationFrame === 'function' ? f => requestAnimationFrame(f) : f => setTimeout(() => f(performance.now()), 16);
  const frame = now => {
    raf = 0; if (!seen) { last = 0; return; }
    const raw = last ? (now - last) / 1000 : .016, dt = Math.min(.05, raw); last = now;
    at += (want - at) * (1 - Math.exp(-dt * 9)); lit += (light - lit) * (1 - Math.exp(-dt * 6)); T += (temp - T) * (1 - Math.exp(-dt * 5));
    const F = form(at), flat = clamp(1.25 - Math.abs(F - 2) * 2);
    if (!held) { spin *= Math.exp(-dt * 1.8); yaw += (spin + (calm ? 0 : .16 * (1 - flat))) * dt; if (flat) yaw += (Math.round(yaw / PI) * PI + (calm ? .2 : Math.sin(api.time * .35) * .3) - yaw) * flat * Math.min(1, dt * 3.4); }
    if (!calm) api.time += dt;
    api.set({ ...cam(at), form: F, light: lit, temp: at > 3.2 ? T : .12, yaw }); api.frame();
    // Телефон үлгермесе, айқындықты екі-үш рет қана түсіреміз
    if (raw < .25) { avg = avg * .92 + raw * .08; if (++n > 24 && avg > .0215 && api.dpr > .56) { api.dpr *= .8; avg = .016; n = 0; } }
    if (calm && Math.abs(want - at) < .001 && Math.abs(light - lit) < .004 && !held && Math.abs(spin) < .01) return;
    raf = next(frame);
  };
  const wake = () => { if (!raf) raf = next(frame); };
  api.set({ ...cam(at), form: form(at), light: 1, temp: .12, yaw }); api.frame(); tell('ready'); wake();
  return m => {
    if ('p' in m) want = m.p * 4; if ('seen' in m) { seen = m.seen; last = 0; } if ('light' in m) light = m.light; if ('temp' in m) temp = m.temp;
    if ('held' in m) held = m.held; if ('turn' in m) { yaw += m.turn; spin = m.spin; } if ('w' in m) { opt.w = m.w; opt.h = m.h; wide = m.wide; }
    if (seen) wake();
  };
}
if (typeof document === 'undefined') { let go = null; onmessage = e => { const m = e.data; if (m.canvas) { try { go = CrystalStage(m.canvas, m, x => postMessage(x)); } catch { go = null; } if (!go) postMessage('fail'); } else go && go(m); }; }
