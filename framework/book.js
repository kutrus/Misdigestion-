const paths = ["00-accueil", ...Array.from({length:25}, (_,i)=>"chapitre-"+Math.ceil((i+1)/5)+"/page-"+String(i+1).padStart(2,"0")), "26-qui", "27-expression", "26-fin"];
const LAST_PAGE = paths.length - 1;
let expressionCompleted = false;
const $ = id => document.getElementById(id);
const visitVersion = Date.now().toString(36);
const fresh = path => path + "?v=" + visitVersion;
let current = 0, token = 0, sound = false;
let galleryTimers = [], closeTimer = null, feedbackTimer = null, selection = 0;
const audio = new Audio();
audio.loop = true;

function go(i) {
  location.hash = String(Math.max(0, Math.min(LAST_PAGE, i)));
}
function cancelGallery() {
  selection++;
  galleryTimers.forEach(clearTimeout);
  galleryTimers = [];
}
function clearMedia() {
  const v = $("video");
  v.onloadeddata = null;
  v.onerror = null;
  v.pause();
  v.removeAttribute("src");
  v.load();
  $("placeholder").style.display = "grid";
  audio.pause();
  audio.removeAttribute("src");
}
async function readFile(file) {
  const r = await fetch(fresh(file));
  if (!r.ok) throw Error("Fichier indisponible");
  return r.text();
}
function showMode(mode) {
  $("book").dataset.mode = mode;
  $("page").hidden = mode !== "menu";
  $("menu-nav").hidden = mode !== "menu";
  $("closing").hidden = mode !== "closing";
  $("gallery").hidden = mode !== "gallery";
  $("feedback").hidden = mode !== "feedback";
  $("who").hidden = mode !== "who";
  $("expression").hidden = mode !== "expression";
  $("book").querySelector("header").hidden = mode === "gallery" || mode === "feedback" || mode === "who" || mode === "expression";
}
function closeMenu() {
  if ($("book").dataset.mode !== "closing" || closeTimer !== null) return;
  const t = token;
  $("close-menu").disabled = true;
  $("book").dataset.closing = "true";
  closeTimer = setTimeout(()=>{
    closeTimer = null;
    if (t === token && location.hash === "#23") go(24);
  }, matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 550);
}
function resetFeedback() {
  clearTimeout(feedbackTimer);
  feedbackTimer = null;
  ["feedback-yes","feedback-no"].forEach(id=>{
    $(id).disabled = false;
    $(id).classList.remove("is-pressed");
  });
}
function respondFeedback(event) {
  if ($("book").dataset.mode !== "feedback" || feedbackTimer !== null) return;
  const t = token;
  event.currentTarget.classList.add("is-pressed");
  $("feedback-yes").disabled = true;
  $("feedback-no").disabled = true;
  // The tap is never saved or sent; both buttons take the same route.
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    try { navigator.vibrate?.(35); } catch {}
  }
  feedbackTimer = setTimeout(()=>{
    feedbackTimer = null;
    if (t === token && location.hash === "#25") go(26);
  }, matchMedia("(prefers-reduced-motion: reduce)").matches ? 180 : 420);
}
async function renderFeedback(folder,t) {
  $("feedback-question").textContent = "C'était bien ?";
  try {
    const question = (await readFile(folder+"description.txt")).split(/\r?\n/)[0].trim();
    if (t === token && question) $("feedback-question").textContent = question;
  } catch {}
}
async function renderWho(folder,t) {
  $("who-next").textContent="Qui ?";
  try {
    const question=(await readFile(folder+"description.txt")).split(/\r?\n/)[0].trim();
    if(t===token&&question) {
      $("who-next").textContent=question;
      $("who-next").setAttribute("aria-label",question+" — Continuer");
    }
  } catch {}
}
async function renderExpression(folder,t) {
  $("expression-title").textContent="Qui décide ?";
  expressionCompleted=false;
  ExpressionStage.activate(()=>{
    if(t!==token||location.hash!=="#27") return;
    expressionCompleted=true;
    go(LAST_PAGE);
  });
  try {
    const question=(await readFile(folder+"description.txt")).split(/\r?\n/)[0].trim();
    if(t===token&&question) $("expression-title").textContent=question;
  } catch {}
}
async function renderClosing(folder,t) {
  $("closing-title").textContent = "Fin du service";
  $("closing-description").textContent = "Le restaurant est fermé.";
  $("close-menu").disabled = false;
  try {
    const lines = (await readFile(folder+"description.txt")).split(/\r?\n/);
    if (t !== token) return;
    $("closing-title").textContent = lines.shift() || "Fin du service";
    $("closing-description").textContent = lines.join("\n").trim();
  } catch {}
}
function makeCredit(item) {
  if (!item.credit && !item.license) return;
  const li = document.createElement("li");
  const source = document.createElement("a");
  source.textContent = item.credit || item.file;
  if (item.source) {
    source.href = item.source;
    source.target = "_blank";
    source.rel = "noopener noreferrer";
  }
  li.append(source);
  if (item.license) {
    li.append(" — ");
    const license = document.createElement("a");
    license.textContent = item.license;
    if (item.licenseUrl) {
      license.href = item.licenseUrl;
      license.target = "_blank";
      license.rel = "noopener noreferrer";
    }
    li.append(license);
  }
  $("credits-list").append(li);
}
async function renderGallery(folder,t) {
  const stage = $("gallery-image"), grid = $("gallery-grid");
  stage.hidden = true;
  stage.onload = null;
  stage.onerror = null;
  stage.removeAttribute("src");
  $("gallery-status").hidden = false;
  $("gallery-status").textContent = "Chargement…";
  $("gallery-instruction").textContent = "Sélectionnez une image.";
  grid.replaceChildren();
  $("credits-list").replaceChildren();
  $("gallery-credits").open = false;
  $("gallery-credits").hidden = true;
  try {
    const config = JSON.parse(await readFile(folder+"gallery.json"));
    if (t !== token) return;
    if (!config.portrait?.file || !Array.isArray(config.images) || !config.images.length) throw Error("Galerie vide");
    const portrait = config.portrait;
    const timings = config.timing || {};
    const portraitMs = Math.max(100, Math.min(5000, Number(timings.portraitMs) || 500));
    const contextMs = Math.max(500, Math.min(10000, Number(timings.contextMs) || 1800));
    const imgUrl = item => fresh(folder+item.file);
    function show(item) {
      if (t !== token) return;
      const url = imgUrl(item);
      stage.alt = item.alt || "";
      stage.style.transform = "scale(" + Math.max(1,Math.min(3,Number(item.zoom)||1)) + ")";
      stage.style.transformOrigin = item.focus || "50% 50%";
      stage.onload = ()=>{
        if (t === token && stage.getAttribute("src") === url) {
          stage.hidden = false;
          $("gallery-status").hidden = true;
        }
      };
      stage.onerror = ()=>{
        if (t === token && stage.getAttribute("src") === url) {
          stage.hidden = true;
          $("gallery-status").textContent = "Image indisponible.";
          $("gallery-status").hidden = false;
        }
      };
      stage.src = url;
      if (stage.complete && stage.naturalWidth) {
        stage.hidden = false;
        $("gallery-status").hidden = true;
      }
    }
    show(portrait);
    makeCredit(portrait);
    config.images.forEach(item=>{
      if (!item.file) return;
      const button = document.createElement("button");
      button.type = "button";
      button.className = "gallery-choice";
      button.setAttribute("aria-label", item.alt || "Associer cette image");
      button.setAttribute("aria-pressed", "false");
      const thumb = document.createElement("img");
      thumb.alt = item.alt || "";
      thumb.src = imgUrl(item);
      button.append(thumb);
      button.addEventListener("click",()=>{
        cancelGallery();
        const active = selection;
        grid.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",String(b===button)));
        show(portrait);
        galleryTimers.push(setTimeout(()=>{
          if (t === token && active === selection) show(item);
        }, portraitMs));
        galleryTimers.push(setTimeout(()=>{
          if (t === token && active === selection) show(portrait);
        }, portraitMs+contextMs));
      });
      grid.append(button);
      makeCredit(item);
    });
    $("gallery-credits").hidden = !$("credits-list").children.length;
    readFile(folder+"description.txt").then(instruction=>{
      if(t===token && instruction.trim()) $("gallery-instruction").textContent = instruction.trim();
    }).catch(()=>{});
  } catch {
    if (t !== token) return;
    $("gallery-status").textContent = "Galerie indisponible.";
  }
}
async function render() {
  const t = ++token;
  cancelGallery();
  resetFeedback();
  ExpressionStage.reset();
  clearTimeout(closeTimer);
  closeTimer = null;
  delete $("book").dataset.closing;
  clearMedia();
  const help = location.hash === "#help";
  const n = Number(location.hash.slice(1));
  if (!help && n===LAST_PAGE && !expressionCompleted) {
    location.replace("#27");
    return;
  }
  if (!help) current = Number.isInteger(n) && n>=0 && n<=LAST_PAGE ? n : 0;
  const folder = "content/" + (help ? "help" : paths[current]) + "/";
  const level = current===0 ? 0 : Math.min(5,Math.ceil(current/5));
  $("book").dataset.level = !help && (current===11 || current===12) ? 1 : level;
  const mode = !help && current===23 ? "closing" : !help && current===24 ? "gallery" : !help && current===25 ? "feedback" : !help && current===26 ? "who" : !help && current===27 ? "expression" : "menu";
  showMode(mode);
  window.scrollTo(0,0);
  if (mode === "closing") return renderClosing(folder,t);
  if (mode === "gallery") return renderGallery(folder,t);
  if (mode === "feedback") return renderFeedback(folder,t);
  if (mode === "who") return renderWho(folder,t);
  if (mode === "expression") return renderExpression(folder,t);
  $("chapter").textContent = help ? "Aide" : current===0 ? "Invitation" : current===LAST_PAGE ? "Épilogue" : "Chapitre "+level;
  $("counter").textContent = help ? "Help" : current+" / "+LAST_PAGE;
  $("prev").disabled = !help && current===0;
  $("next").disabled = !help && current===LAST_PAGE;
  $("page").style.animation = "none";
  void $("page").offsetWidth;
  $("page").style.animation = "";
  $("title").textContent = "";
  $("description").textContent = "";
  try {
    const lines = (await readFile(folder+"description.txt")).split(/\r?\n/);
    if (t!==token) return;
    $("title").textContent = lines.shift();
    $("description").textContent = lines.join("\n");
  } catch {
    if(t===token) $("title").textContent = "Contenu à venir";
  }
  if(t!==token) return;
  const v = $("video");
  v.onloadeddata = ()=>{
    if(t===token) { $("placeholder").style.display="none"; v.play().catch(()=>{}); }
  };
  v.onerror = ()=>{ if(t===token) $("placeholder").style.display="grid"; };
  v.muted = !sound;
  v.src = fresh(folder+"video.mp4");
  if(sound) {
    audio.src = fresh(folder+"audio.mp3");
    audio.play().catch(()=>{});
  }
}
$("next").onclick = ()=>location.hash==="#help" ? go(current) : go(current+1);
$("prev").onclick = ()=>location.hash==="#help" ? go(current) : go(current-1);
$("close-menu").onclick = closeMenu;
$("closing-back").onclick = ()=>go(22);
$("gallery-back").onclick = ()=>go(23);
$("gallery-next").onclick = ()=>go(25);
$("feedback-yes").onclick = respondFeedback;
$("feedback-no").onclick = respondFeedback;
$("who-next").onclick = ()=>go(27);
$("sound").onclick = ()=>{
  sound=!sound;
  $("sound").textContent="Son : "+(sound?"oui":"non");
  $("sound").setAttribute("aria-label",sound?"Couper le son":"Activer le son");
  $("video").muted=!sound;
  if(sound) {
    $("video").play().catch(()=>{});
    audio.src=fresh("content/"+(location.hash==="#help"?"help":paths[current])+"/audio.mp3");
    audio.play().catch(()=>{});
  } else audio.pause();
};
addEventListener("hashchange",render);
addEventListener("keydown",e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey || e.target.closest?.("button,a,summary,input,textarea,audio,video")) return;
  if(e.key==="ArrowRight") {
    if($("book").dataset.mode==="closing") closeMenu();
    else if($("book").dataset.mode==="gallery") go(25);
    else if($("book").dataset.mode==="who") go(27);
    else if(!["feedback","expression"].includes($("book").dataset.mode)) $("next").click();
  }
  if(e.key==="ArrowLeft") {
    if($("book").dataset.mode==="closing") go(22);
    else if($("book").dataset.mode==="gallery") go(23);
    else if($("book").dataset.mode==="feedback") go(24);
    else if($("book").dataset.mode==="who") go(25);
    else if($("book").dataset.mode==="expression") go(26);
    else $("prev").click();
  }
});
render();
