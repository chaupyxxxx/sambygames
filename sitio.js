// Moshblaster · web. Todo lo que se mueve en la pagina y la lista de espera.

// ------------------------------------------------------------------ barra

const barra = document.querySelector(".barra");
const pintaBarra = () => barra && barra.classList.toggle("solida", scrollY > 40);
addEventListener("scroll", pintaBarra, { passive: true });
pintaBarra();

// ------------------------------------------------------------------ entradas
const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
if ("IntersectionObserver" in window) {
  const ojo = new IntersectionObserver((vistos) => {
    vistos.forEach((v) => { if (v.isIntersecting) { v.target.classList.add("visto"); ojo.unobserve(v.target); } });
  }, { threshold: 0.08 });
  document.querySelectorAll(".entra").forEach((el) => ojo.observe(el));
} else document.querySelectorAll(".entra").forEach((el) => el.classList.add("visto"));

// ------------------------------------------------------------------ la partida
// El video solo se descarga al acercarse al movil, y para cuando no se ve.
const juego = document.getElementById("juego");
if (juego) {
  const movil = document.getElementById("movil");
  const play = movil.querySelector(".movil-play");
  const momentos = [...document.querySelectorAll(".momentos button")];
  let cerca = false;
  const carga = () => { if (!juego.src) juego.src = juego.dataset.src; };
  const arranca = () => {
    carga();
    const p = juego.play();
    if (p) p.catch((e) => { if (e.name === "NotAllowedError") play.classList.add("sale"); });
  };
  juego.addEventListener("playing", () => play.classList.remove("sale"));
  play.addEventListener("click", arranca);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver((v) => { if (v[v.length - 1].isIntersecting) carga(); }, { rootMargin: "600px" }).observe(movil);
    new IntersectionObserver((v) => {
      cerca = v[v.length - 1].isIntersecting;
      if (!cerca) juego.pause(); else if (quieto) play.classList.add("sale"); else arranca();
    }, { threshold: 0.3 }).observe(movil);
  } else arranca();

  const inicios = momentos.map((b) => +b.dataset.en);
  const pinta = () => {
    const t = juego.currentTime, fin = juego.duration || 1e9;
    momentos.forEach((b, i) => {
      const a = inicios[i], z = i + 1 < inicios.length ? inicios[i + 1] : fin;
      b.style.setProperty("--p", Math.max(0, Math.min(1, (t - a) / (z - a))).toFixed(3));
      const aqui = t >= a && t < z ? "true" : "false";
      if (b.getAttribute("aria-current") !== aqui) b.setAttribute("aria-current", aqui);
    });
  };
  pinta();
  let sigue = false;
  const paso = () => { pinta(); if (!juego.paused) requestAnimationFrame(paso); else sigue = false; };
  juego.addEventListener("play", () => { if (!sigue) { sigue = true; requestAnimationFrame(paso); } });
  juego.addEventListener("seeked", pinta);
  momentos.forEach((b, i) => b.addEventListener("click", () => {
    const va = () => { juego.currentTime = inicios[i] + 0.02; arranca(); };
    carga();
    if (juego.readyState >= 1) va(); else juego.addEventListener("loadedmetadata", va, { once: true });
    const r = movil.getBoundingClientRect();
    if (r.top < 70 || r.bottom > innerHeight) movil.scrollIntoView({ block: "center", behavior: quieto ? "auto" : "smooth" });
  }));

  // El movil llega tumbado hacia atras y se levanta al bajar.
  if (!quieto) {
    let pend = false;
    const gira = () => {
      pend = false;
      const r = movil.parentElement.getBoundingClientRect();
      const k = Math.max(0, Math.min(1, (r.top - innerHeight * 0.3) / (innerHeight * 0.6)));
      movil.style.setProperty("--giro", k.toFixed(3));
    };
    addEventListener("scroll", () => { if (!pend) { pend = true; requestAnimationFrame(gira); } }, { passive: true });
    addEventListener("resize", gira);
    gira();
  }

  // A pantalla completa: el mismo video, tumbado si el movil esta de pie.
  const grande = document.querySelector("dialog.grande");
  const abre = document.querySelector(".ver-grande");
  if (grande && grande.showModal) {
    const marco = grande.querySelector(".grande-marco"), sitio = juego.parentElement;
    abre.addEventListener("click", () => { marco.appendChild(juego); grande.showModal(); arranca(); });
    grande.querySelector(".cerrar").addEventListener("click", () => grande.close());
    grande.addEventListener("close", () => { sitio.prepend(juego); arranca(); });
  } else abre.remove();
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
  lienzo.style.display = "block";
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
    if (t - t0 < 3200) requestAnimationFrame(paso); else lienzo.style.display = "none";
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

