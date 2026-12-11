
(() => {
  "use strict";
  const games = window.PS4_GAMES || [];
  const cart = new Set(JSON.parse(localStorage.getItem("ps4-store-cart") || "[]"));
  const $ = (id) => document.getElementById(id);
  const esc = (value) => String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const gb = (n) => Number.isInteger(n) ? `${n} GB` : `${n.toFixed(2)} GB`;
  const selected = () => games.filter(g => cart.has(g.id));
  const totalKnown = () => selected().reduce((sum,g) => sum + (Number.isFinite(g.sizeGB) ? g.sizeGB : 0),0);
  const missingSizes = () => selected().filter(g => !Number.isFinite(g.sizeGB)).length;

  function renderCatalog() {
    const term = $("search").value.trim().toLocaleLowerCase("es");
    const visible = games.filter(g => g.name.toLocaleLowerCase("es").includes(term));
    $("shown").textContent = `${visible.length} juegos`;
    $("catalog").innerHTML = visible.map(g => `
      <article class="card">
        ${g.image ? `<img class="cover" src="${g.image}" alt="Portada de ${esc(g.name)}" loading="lazy" data-fallback="${esc(g.name)}">` : `<div class="no-cover">${esc(g.name)}</div>`}
        <div class="card-body"><div class="game-name">${esc(g.name)}</div>
        <div class="size">${Number.isFinite(g.sizeGB) ? gb(g.sizeGB) : "Tamaño por confirmar"}</div>
        <button class="add ${cart.has(g.id)?"active":""}" data-id="${g.id}">${cart.has(g.id)?"✓ Seleccionado":"+ Agregar"}</button></div>
      </article>`).join("");
    $("catalog").querySelectorAll("img.cover").forEach(img => img.addEventListener("error", () => {
      const fallback = document.createElement("div");
      fallback.className = "no-cover";
      fallback.textContent = img.dataset.fallback || "Portada no disponible";
      img.replaceWith(fallback);
    }, { once: true }));
    $("catalog").querySelectorAll(".add").forEach(btn => btn.addEventListener("click", () => {
      cart.has(btn.dataset.id) ? cart.delete(btn.dataset.id) : cart.add(btn.dataset.id);
      persist(); renderCatalog(); renderCart();
    }));
    renderCart();
  }
  function persist(){ localStorage.setItem("ps4-store-cart",JSON.stringify([...cart])); }
  function renderCart(){
    const items=selected(), known=totalKnown(), missing=missingSizes();
    $("cartCount").textContent=`${items.length} juegos · ${gb(known)} conocidos`;
    $("cartItems").innerHTML=items.length ? items.map(g=>`<div class="cart-row"><span>${esc(g.name)} — ${Number.isFinite(g.sizeGB)?gb(g.sizeGB):"tamaño sin confirmar"}</span><button class="remove" data-remove="${g.id}">Quitar</button></div>`).join("") : "<p>No has seleccionado juegos todavía.</p>";
    $("cartItems").querySelectorAll("[data-remove]").forEach(b=>b.addEventListener("click",()=>{cart.delete(b.dataset.remove);persist();renderCatalog();}));
    $("storageSummary").textContent = missing
      ? `Espacio conocido: ${gb(known)}. Faltan tamaños por confirmar de ${missing} juego(s); el total real será mayor o igual a esta cifra.`
      : `Espacio total estimado: ${gb(known)}.`;
  }
  function sendWhatsApp(){
    const items=selected(); if(!items.length){alert("Selecciona al menos un juego.");return;}
    const known=totalKnown(), missing=missingSizes();
    const lines=items.map((g,i)=>`${i+1}. ${g.name} | ${Number.isFinite(g.sizeGB)?gb(g.sizeGB):"Tamaño por confirmar"}`);
    const msg=[
      "🎮 *PEDIDO – PS4 GAME STORE*",
      "",
      "*Juegos seleccionados:*",
      ...lines,
      "",
      `*Cantidad:* ${items.length} juego(s)`,
      missing ? `*Espacio conocido:* ${gb(known)} (faltan ${missing} tamaño(s) por confirmar)` : `*Espacio total estimado:* ${gb(known)}`,
      "",
      "Hola, quisiera consultar disponibilidad y precio de esta selección. ¡Gracias!"
    ].join("\n");
    window.open(`https://wa.me/5352956941?text=${encodeURIComponent(msg)}`,"_blank","noopener");
  }
  $("search").addEventListener("input",renderCatalog);
  $("openCart").addEventListener("click",()=>{$("cartPanel").classList.add("open");renderCart();$("cartPanel").scrollIntoView({behavior:"smooth"});});
  $("closeCart").addEventListener("click",()=>$("cartPanel").classList.remove("open"));
  $("clearCart").addEventListener("click",()=>{cart.clear();persist();renderCatalog();});
  $("sendWhatsApp").addEventListener("click",sendWhatsApp);
  renderCatalog();
})();
