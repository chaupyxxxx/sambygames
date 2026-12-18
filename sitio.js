// Moshblaster · web. Todo lo que se mueve en la pagina y la lista de espera.

// ------------------------------------------------------------------ barra

const barra = document.querySelector(".barra");
const pintaBarra = () => barra && barra.classList.toggle("solida", scrollY > 40);
addEventListener("scroll", pintaBarra, { passive: true });
pintaBarra();

// ------------------------------------------------------------------ entradas, vídeos y cifras
const cuenta = (el) => {
  const fin = +el.dataset.cuenta; const t0 = performance.now();
  const pinta = (t) => { const k = Math.min(1, (t - t0) / 1100); el.textContent = Math.round(fin * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(pinta); };
  requestAnimationFrame(pinta);
};
if ("IntersectionObserver" in window) {
  const ojo = new IntersectionObserver((vistos) => {
    vistos.forEach((v) => {
      if (!v.isIntersecting) return;
      v.target.classList.add("visto");
      v.target.querySelectorAll("[data-cuenta]").forEach(cuenta);
      ojo.unobserve(v.target);
    });
  }, { threshold: 0.15 });
  document.querySelectorAll(".entra").forEach((el, i) => { el.style.transitionDelay = ((i % 3) * 0.08) + "s"; ojo.observe(el); });

  const cine = new IntersectionObserver((vistos) => {
    vistos.forEach((v) => {
      const vid = v.target;
      if (v.isIntersecting) {
        if (!vid.src && vid.dataset.src) vid.src = vid.dataset.src;
        vid.play().catch(() => {});
      } else vid.pause();
    });
  }, { threshold: 0.35 });
  document.querySelectorAll("video[data-src]").forEach((v) => cine.observe(v));
} else {
  document.querySelectorAll(".entra").forEach((el) => el.classList.add("visto"));
  document.querySelectorAll("video[data-src]").forEach((v) => { v.src = v.dataset.src; v.autoplay = true; });
}

// ------------------------------------------------------------------ tráiler (YouTube)
// El reproductor de YouTube solo se carga al pulsar: hasta entonces es una foto.
const YT = "6fCreoyBi2Y";
const ytFrame = () => {
  const f = document.createElement("iframe");
  f.src = "https://www.youtube-nocookie.com/embed/" + YT + "?autoplay=1&rel=0&playsinline=1";
  f.title = "Tráiler animado de Moshblaster";
  f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
  f.allowFullscreen = true;
  return f;
};
const tele = document.querySelector(".tele");
if (tele) tele.querySelector(".tele-play").addEventListener("click", () => { tele.replaceChildren(ytFrame()); tele.classList.add("en-marcha"); });
const dialogo = document.querySelector("dialog.cine");
if (dialogo) {
  const marco = dialogo.querySelector(".cine-marco");
  document.querySelectorAll("[data-trailer]").forEach((b) => b.addEventListener("click", () => {
    marco.replaceChildren(ytFrame());
    dialogo.showModal();
  }));
  const cierra = () => dialogo.close();
  dialogo.querySelector(".cerrar").addEventListener("click", cierra);
  dialogo.addEventListener("click", (e) => { if (e.target === dialogo) cierra(); });
  dialogo.addEventListener("close", () => marco.replaceChildren());
}

// ------------------------------------------------------------------ confeti
const lienzo = document.querySelector("canvas.confeti");
const confeti = () => {
  if (!lienzo || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const g = lienzo.getContext("2d");
  lienzo.width = innerWidth * devicePixelRatio; lienzo.height = innerHeight * devicePixelRatio;
  const colores = ["#ffd23f", "#ff4fc8", "#38e1ff", "#6dffa0", "#ff5d6c", "#ffffff"];
  const trozos = Array.from({ length: 170 }, () => ({
    x: innerWidth / 2 + (Math.random() - 0.5) * 120, y: innerHeight * 0.55,
    vx: (Math.random() - 0.5) * 22, vy: -Math.random() * 22 - 8,
    r: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.4,
    w: 8 + Math.random() * 8, h: 5 + Math.random() * 6, c: colores[(Math.random() * colores.length) | 0],
  }));
  const t0 = performance.now();
  const paso = (t) => {
    g.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
    g.clearRect(0, 0, innerWidth, innerHeight);
    trozos.forEach((p) => {
      p.vy += 0.6; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.r += p.vr;
      g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c; g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); g.restore();
    });
    if (t - t0 < 3200) requestAnimationFrame(paso); else g.clearRect(0, 0, innerWidth, innerHeight);
  };
  requestAnimationFrame(paso);
};

// ------------------------------------------------------------------ lista de espera
// En el ordenador (servir.ps1) habla con el servidor de prueba (wrangler dev).
const SERVIDOR = /^(localhost|127\.0\.0\.1)$/.test(location.hostname)
  ? "http://127.0.0.1:8787" : "https://moshblaster.moshblaster-server.workers.dev";
const lista = document.getElementById("lista");
if (lista) {
  const aviso = lista.querySelector(".aviso");
  const boton = lista.querySelector("button");
  const decir = (texto, bien) => { aviso.textContent = texto; aviso.className = "aviso " + (bien ? "bien" : "mal"); };
  lista.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = lista.email.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email)) { decir("Ese correo no parece bien escrito.", false); lista.email.focus(); return; }
    boton.disabled = true;
    boton.textContent = "Enviando...";
    try {
      const r = await fetch(SERVIDOR + "/api/waitlist", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, name: lista.name.value.trim(), web: lista.web.value }),
      });
      const d = await r.json().catch(() => ({}));
      if (d.ok && d.already) decir("Ya estabas en la lista con ese correo. ¡Pronto tendrás acceso!", true);
      else if (d.ok) { decir("¡Hecho! Te hemos mandado un correo con el enlace. En unos días deberías tener acceso, aunque puede tardar un poco. Mira también en spam.", true); lista.reset(); confeti(); }
      else if (d.error === "email") decir("Ese correo no parece bien escrito.", false);
      else if (d.error === "limit") decir("Ya se han apuntado varios correos desde aquí hoy. Prueba mañana.", false);
      else decir("No se ha podido enviar. Prueba otra vez en un rato.", false);
    } catch {
      decir("No hay conexión con el servidor. Prueba otra vez en un rato.", false);
    }
    boton.disabled = false;
    boton.textContent = "Quiero jugar";
  });
}

// ------------------------------------------------------------------ pasos: la foto se mueve un poco al bajar
const pasos = [...document.querySelectorAll(".paso figure img")];
if (pasos.length && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  let pend = false;
  const mueve = () => {
    pend = false;
    pasos.forEach((im) => {
      const r = im.parentElement.getBoundingClientRect();
      const k = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
      if (Math.abs(k) < 1.2) im.style.transform = "scale(1.12) translateY(" + (k * -26).toFixed(1) + "px)";
    });
  };
  addEventListener("scroll", () => { if (!pend) { pend = true; requestAnimationFrame(mueve); } }, { passive: true });
  mueve();
}
