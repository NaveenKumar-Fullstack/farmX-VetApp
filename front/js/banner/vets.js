/* ===== HOME BANNER: two vets, drawn as one live picture. Each figure is a single cut-out that a small shader bends:
   breathing, a slow shift of weight, head turns, hair, eyes and eyelids. It rests when hidden, and holds still if the person asked for less motion ===== */
(() => {
  const VS = `#version 300 es
in vec2 a;out vec2 p;uniform vec4 R;uniform vec2 Z;void main(){p=a*Z;vec2 q=(R.xy+a*Z*R.z)/vec2(R.w,1.)*2.-1.;gl_Position=vec4(q.x,-q.y,0.,1.);}`,
    FS = `#version 300 es
precision highp float;in vec2 p;out vec4 o;uniform sampler2D T;uniform vec2 Z,N,F,G;uniform vec4 E[2];uniform vec3 B;uniform float br,sw,an,tu,no,tm,hr;
vec2 rot(vec2 v,float a){float c=cos(a),s=sin(a);return vec2(c*v.x+s*v.y,c*v.y-s*v.x);}
void main(){vec2 q=p;float ln=0.;
 q.x-=sw*pow(clamp(1.-q.y/950.,0.,1.),1.4);
 float up=1.-smoothstep(430.,880.,q.y);q.y+=br*3.4*up;float ch=exp(-pow((q.y-B.y)/B.z,2.));q.x=B.x+(q.x-B.x)*(1.-.011*br*ch);
 float hw=1.-smoothstep(N.y-58.,N.y+34.,q.y);vec2 v=q-N;q=N+mix(v,rot(v,an),hw);q.y-=no*hw;
 vec2 f=(q-F)/vec2(92.,118.);float d=clamp(1.-dot(f,f),0.,1.);float face=d*(.6+.4*d);q.x-=tu*7.5*face;q.x+=tu*2.6*(1.-d)*hw;
 float side=smoothstep(66.,112.,abs(q.x-F.x))*(1.-smoothstep(N.y-10.,N.y+40.,q.y))*hw,topp=(1.-smoothstep(F.y-150.,F.y-92.,q.y));
 q.x+=hr*(side*smoothstep(F.y-60.,F.y+150.,q.y)*4.2*sin(tm*1.25+q.y*.017)+topp*1.7*sin(tm*1.05+q.y*.03));q.y+=hr*side*1.1*sin(tm*.9+q.x*.03);
 for(int i=0;i<2;i++){vec4 e=E[i];float ti=i==0?B.x*0.+G.x*0.:0.;vec2 r=q-e.xy;float X=r.x/e.z;if(abs(X)<1.&&abs(r.y)<e.w*3.){float hh=e.w*sqrt(1.-X*X);
   vec2 g=r/vec2(e.z*.82,e.w*.92);float in_=clamp(1.-dot(g,g),0.,1.);vec2 rr=r-G*smoothstep(0.,.55,in_);
   if(no<-90.)rr=r;float k=tm<0.?0.:B.x*0.+EYE;if(k>.002){float Bn=e.w*1.05,Ls=e.w*.34,up_=hh+2.6,L=mix(-hh,hh*.93,k);if(r.y<=L&&r.y>-hh-Bn){if(r.y>L-Ls)rr.y=r.y-(L+up_);else{float u=(r.y+hh+Bn)/(L-Ls+hh+Bn);rr.y=-hh-Bn+u*(Bn+hh-up_-Ls);}rr.x=r.x;}ln=max(ln,(1.-smoothstep(.7,2.1,abs(r.y-L)))*smoothstep(0.,.35,k)*(1.-smoothstep(.86,1.,abs(X))));}
   q=e.xy+rr;}}
 vec2 u=q/Z;if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)discard;o=texture(T,u);o.rgb=mix(o.rgb,vec3(.13,.06,.06)*o.a,ln*.92);}`;
  /* figures: size of the cut-out, neck, face centre, eyes as x, y, half width, half height, and chest */
  const W = [
    {
      u: 'vetm',
      z: [510, 900],
      n: [246, 262],
      f: [252, 160],
      e: [
        [218, 147.5, 22.5, 12.8],
        [287.5, 151.5, 22, 12.4],
      ],
      c: [255, 440, 150],
      x: 0.655,
      s: 0.505,
      y: 0.03,
      ph: 1.9,
      hr: 0.55,
    },
    {
      u: 'vetf',
      z: [520, 900],
      n: [286, 352],
      f: [272, 244],
      e: [
        [230, 246, 27.5, 16.5],
        [313, 234.5, 26.5, 17.5],
      ],
      c: [258, 520, 150],
      x: 0.315,
      s: 0.5,
      y: 0.025,
      ph: 0,
      hr: 1,
    },
  ];
  let cv,
    gl,
    pr,
    U = {},
    host = null,
    run = 0,
    last = 0,
    bad = 0,
    seen = true,
    ptr = null,
    t0 = 0,
    ready = false;
  const still = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
  const img = (u) =>
    new Promise((y, n) => {
      const i = new Image();
      i.onload = () => y(i);
      i.onerror = n;
      i.src = 'img/h-' + u + '.webp';
    });
  function flat() {
    bad = 1;
    ready = false;
    if (host) {
      host.replaceChildren(
        ...[W[0], W[1]].map((w) => {
          const i = new Image();
          i.src = 'img/h-' + w.u + '.webp';
          i.alt = '';
          i.className = w.u;
          return i;
        }),
      );
      host.classList.add('fl7');
    }
  }
  async function init() {
    cv = document.createElement('canvas');
    gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true });
    if (!gl) return flat();
    try {
      const S = (t, s) => {
        const o = gl.createShader(t);
        gl.shaderSource(o, s);
        gl.compileShader(o);
        if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o));
        return o;
      };
      pr = gl.createProgram();
      gl.attachShader(pr, S(gl.VERTEX_SHADER, VS));
      gl.attachShader(
        pr,
        S(
          gl.FRAGMENT_SHADER,
          FS.replace('uniform vec3 B;', 'uniform vec3 B;uniform float bk;')
            .replace('B.x*0.+EYE', 'bk')
            .replace('float ti=i==0?B.x*0.+G.x*0.:0.;', '')
            .replace('if(no<-90.)rr=r;', ''),
        ),
      );
      gl.linkProgram(pr);
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(pr));
      gl.useProgram(pr);
      const b = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
      const l = gl.getAttribLocation(pr, 'a');
      gl.enableVertexAttribArray(l);
      gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
      for (const k of ['R', 'Z', 'N', 'F', 'G', 'E', 'B', 'br', 'sw', 'an', 'tu', 'no', 'tm', 'hr', 'bk'])
        U[k] = gl.getUniformLocation(pr, k);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      for (const w of W) {
        const i = await img(w.u);
        w.t = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, w.t);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        Object.assign(w, { nb: 1.2 + w.ph, b0: -9, tw: 0, gx: 0, gy: 0, tu: 0, an: 0, nod: -9, lk: 0, lx: 0, ly: 0 });
      }
      cv.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
        flat();
      });
      ready = true;
      t0 = performance.now();
      go();
    } catch (e) {
      console.error(e);
      flat();
    }
  }
  /* where each one looks: at the pointer when it is near or moving, otherwise around, now and then at each other */
  function aim(w, i, t, dt, box) {
    if (ptr && t - ptr.t < 3.5) {
      const cx = box.left + box.width * w.x,
        cy = box.top + box.height * 0.3;
      w.gx = Math.max(-1, Math.min(1, (ptr.x - cx) / 420));
      w.gy = Math.max(-1, Math.min(1, (ptr.y - cy) / 360));
    } else if (t > w.lk) {
      const r = Math.random();
      [w.gx, w.gy] =
        r < 0.38
          ? [0, 0]
          : r < 0.6
            ? [i ? 0.75 : -0.75, 0.02]
            : [Math.random() * 1.3 - 0.65, Math.random() * 0.6 - 0.25];
      w.lk = t + 2.4 + Math.random() * 3.6;
    }
    const k = 1 - Math.exp(-dt * 7),
      h = 1 - Math.exp(-dt * 2.1);
    w.lx += (w.gx - w.lx) * k;
    w.ly += (w.gy - w.ly) * k;
    w.tu += (w.gx - w.tu) * h;
    w.an += (w.gx * 0.022 + (i ? -0.004 : 0.004) - w.an) * h;
    if (t > w.nb) {
      w.b0 = t;
      w.nb = t + (Math.random() < 0.16 ? 0.32 : 2.6 + Math.random() * 3.4);
    }
  }
  function draw(t, dt) {
    const box = host.getBoundingClientRect(),
      dpr = Math.min(2, devicePixelRatio || 1),
      w0 = Math.round(box.width * dpr),
      h0 = Math.round(box.height * dpr);
    if (!w0 || !h0) return;
    if (cv.width !== w0 || cv.height !== h0) {
      cv.width = w0;
      cv.height = h0;
    }
    gl.viewport(0, 0, w0, h0);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    const asp = box.width / box.height,
      sm = still(),
      fit = Math.min(1, asp / 1.32);
    W.forEach((w, i) => {
      if (!sm) aim(w, i, t, dt, box);
      const T = t + w.ph,
        z = (w.s * fit) / 330,
        nd = t - w.nod,
        b = t - w.b0,
        bk = sm || b < 0 || b > 0.3 ? 0 : b < 0.09 ? b / 0.09 : b < 0.14 ? 1 : 1 - (b - 0.14) / 0.16,
        rise = sm ? 0 : Math.pow(1 - Math.min(1, Math.max(0, (t - i * 0.12) / 0.9)), 3);
      gl.bindTexture(gl.TEXTURE_2D, w.t);
      gl.uniform4f(
        U.R,
        asp * 0.5 + (w.x - 0.485) * 1.52 * fit - w.c[0] * z * 1.02,
        w.y + (1 - fit) * 0.42 + rise * 0.35,
        z * 1.02,
        asp,
      );
      gl.uniform2f(U.Z, ...w.z);
      gl.uniform2f(U.N, ...w.n);
      gl.uniform2f(U.F, ...w.f);
      gl.uniform4fv(U.E, w.e.flat());
      gl.uniform3f(U.B, ...w.c);
      const s = (x) => (sm ? 0 : x);
      gl.uniform1f(U.br, s(Math.sin(T * 1.55) * 0.5 + 0.5));
      gl.uniform1f(U.sw, s(3.2 * Math.sin(T * 0.47) + 1.2 * Math.sin(T * 0.83 + 1)));
      gl.uniform1f(U.an, s(w.an + 0.011 * Math.sin(T * 0.62) + 0.005 * Math.sin(T * 1.31)));
      gl.uniform1f(U.tu, s(w.tu));
      gl.uniform1f(
        U.no,
        s(
          (nd > 0 && nd < 1.1 ? 6 * Math.sin((nd / 1.1) * Math.PI * 2) * (1 - nd / 1.1) * -1 : 0) -
            w.ly * 2.4 +
            1.1 * Math.sin(T * 1.55 - 0.6),
        ),
      );
      gl.uniform1f(U.tm, sm ? 0 : T);
      gl.uniform1f(U.hr, sm ? 0 : w.hr);
      gl.uniform2f(U.G, s(w.lx * 3.4), s(w.ly * 2));
      gl.uniform1f(U.bk, bk * bk * (3 - 2 * bk));
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    });
  }
  function loop(n) {
    run = 0;
    if (!host || !host.isConnected || !ready) return;
    if (document.hidden || !seen) return;
    if (n - last >= 30) {
      const t = (n - t0) / 1000,
        dt = Math.min(0.1, (n - last) / 1000);
      last = n;
      draw(t, dt);
    }
    if (!still()) run = requestAnimationFrame(loop);
  }
  const go = () => {
    if (ready && !run && host?.isConnected) run = requestAnimationFrame(loop);
  };
  const io =
    'IntersectionObserver' in window
      ? new IntersectionObserver((e) => {
          seen = e.at(-1).isIntersecting;
          go();
        })
      : null;
  /* the home screen is redrawn often, so the same picture is moved into the new banner each time */
  function find() {
    const h = document.querySelector('.vt7');
    if (!h || (h === host && h.firstChild)) return;
    host = h;
    io?.disconnect();
    seen = true;
    if (bad) return flat();
    if (!cv) {
      init().then(() => {
        if (!bad && host) {
          host.replaceChildren(cv);
          go();
        }
      });
      return;
    }
    if (ready) {
      h.append(cv);
      io?.observe(h);
      const n = performance.now();
      if (n - last > 400) last = n - 33;
      draw((n - t0) / 1000, 0);
      go();
    }
  }
  new MutationObserver(find).observe(document.getElementById('main'), { childList: true });
  find();
  setTimeout(() => host && io?.observe(host), 1500);
  document.addEventListener('visibilitychange', go);
  addEventListener('resize', () => {
    if (still() && ready && host?.isConnected) draw(9, 0);
    go();
  });
  addEventListener(
    'pointermove',
    (e) => {
      ptr = { x: e.clientX, y: e.clientY, t: (performance.now() - t0) / 1000 };
    },
    { passive: true },
  );
  document.addEventListener('click', (e) => {
    const h = e.target.closest?.('.vt7');
    if (!h || !ready) return;
    const b = h.getBoundingClientRect(),
      x = (e.clientX - b.left) / b.width,
      w = x > 0.5 ? W[0] : W[1],
      t = (performance.now() - t0) / 1000;
    w.nod = t;
    w.nb = t + 0.1;
  });
})();
