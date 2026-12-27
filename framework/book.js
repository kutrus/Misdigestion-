const menuPaths = Array.from({length:25}, (_,i)=>"chapitre-"+Math.ceil((i+1)/5)+"/page-"+String(i+1).padStart(2,"0"));
const paths = ["00-accueil", ...menuPaths.slice(0,21), "chapitre-5/page-22-plaisirs", "chapitre-5/page-23-abandon", ...menuPaths.slice(21,23), "chapitre-5/page-26-age", menuPaths[23], "26-qui", "27-expression", "26-fin"];
const ABANDON_PAGE = paths.indexOf("chapitre-5/page-23-abandon");
const FRACTURE_PAGE = paths.indexOf("chapitre-5/page-22");
const CLOSING_PAGE = paths.indexOf("chapitre-5/page-23");
const GALLERY_PAGE = paths.indexOf("chapitre-5/page-24");
const AGE_PAGE = paths.indexOf("chapitre-5/page-26-age");
const WHO_PAGE = paths.indexOf("26-qui");
const EXPRESSION_PAGE = paths.indexOf("27-expression");
const LAST_PAGE = paths.length - 1;
let expressionCompleted = false;
const $ = id => document.getElementById(id);
const visitVersion = Date.now().toString(36);
const fresh = path => path + "?v=" + visitVersion;
let current = 0, token = 0, sound = true;
let videoBlocked = false, audioBlocked = false, videoAttempt = 0, audioAttempt = 0;
let videoPlayPending = false, videoMonitor = null, mediaResume = null;
const audioChecks = new Map();
let helpReturn = false, renderedOnce = false;
let galleryTimers = [], closingClock = null, feedbackTimer = null, selection = 0;
let imageRetryTimer = null, imageRetries = 0;
let fractureStream = null, fractureRequest = 0, fracturePending = false, fractureOptIn = false;
let backNoticeActive = false, backNoticeTimer = null;
const audio = new Audio();
audio.loop = true;

function go(i) {
  location.hash = String(Math.max(0, Math.min(LAST_PAGE, i)));
}
function allowLeave() {
  return $("book").dataset.mode !== "expression" ||
    !ExpressionStage.hasDraft() ||
    window.confirm("Quitter cette page ? Votre contribution et les médias en cours seront effacés.");
}
function navigateBack() {
  if (location.hash === "#help") {
    if (helpReturn) { helpReturn = false; history.back(); }
    else location.replace("#" + current);
    return;
  }
  if (current > 0 && current < LAST_PAGE) showBackNotice();
}
function navigateNext() {
  const mode = $("book").dataset.mode;
  if (location.hash === "#help" || backNoticeActive) return;
  if ($("next").disabled) return;
  if (mode === "expression") $("expression-send").click();
  else if (current < LAST_PAGE && mode !== "closing") go(current + 1);
}
function closeBackNotice(resume = true) {
  clearTimeout(backNoticeTimer);
  backNoticeTimer = null;
  if (!backNoticeActive) return;
  backNoticeActive = false;
  $("back-notice").hidden = true;
  $("book").inert = false;
  if (resume) {
    if (!document.hidden) {
      mediaResume?.();
      if (sound) playSceneAudio();
    }
    $("prev").focus({preventScroll:true});
  }
}
function showBackNotice() {
  if (backNoticeActive) return;
  backNoticeActive = true;
  // This is a local interstitial; the current page and draft are preserved.
  ++videoAttempt; ++audioAttempt;
  videoPlayPending = false;
  $("video").pause();
  audio.pause();
  if ($("book").dataset.scene === "fracture" && (fractureStream || fracturePending)) {
    fractureOptIn = false;
    stopFractureCamera();
    $("fracture-status").textContent = "Caméra arrêtée.";
    $("fracture-start").textContent = "Réactiver la caméra";
  }
  ExpressionStage.suspendCapture();
  $("book").inert = true;
  $("back-notice").hidden = false;
  $("back-notice").focus({preventScroll:true});
  backNoticeTimer = setTimeout(()=>closeBackNotice(),2800);
}
function openHelp(event) {
  event.preventDefault();
  if (location.hash === "#help" || backNoticeActive || !allowLeave()) return;
  helpReturn = true;
  location.hash = "#help";
}
function updateNavigation(mode, help) {
  const menu = mode === "menu";
  $("counter").hidden = !menu;
  $("counter").textContent = help ? "Help" : current + " / " + LAST_PAGE;
  $("sound").hidden = !menu || help;
  $("nav-help").hidden = menu || help;
  $("header-help").hidden = help;
  $("prev").disabled = !help && current === 0;
  $("prev").setAttribute("aria-label",help ? "Retour à la lecture" : "Page précédente");
  $("next").disabled = help || current === LAST_PAGE || mode === "closing" || mode === "expression";
  $("next").setAttribute("aria-label", mode === "expression" ? "Envoyer et continuer" : mode === "age" ? "Continuer" : "Page suivante");
}
function updateSoundControl() {
  const blocked = sound && (videoBlocked || audioBlocked);
  const button = $("sound");
  button.textContent = blocked ? "Activer le son" : sound ? "Son : oui" : "Son : non";
  button.setAttribute("aria-label", sound && !blocked ? "Couper le son" : "Activer le son");
  button.setAttribute("aria-pressed", String(sound && !blocked));
}
function playSceneVideo(tryAudible = true) {
  if (backNoticeActive) return;
  const v = $("video"), t = token, attempt = ++videoAttempt;
  if (!v.getAttribute("src")) return;
  const audible = sound && (tryAudible || !videoBlocked);
  v.muted = !audible;
  videoPlayPending = true;
  v.play().then(()=>{
    if (t !== token || attempt !== videoAttempt) return;
    videoPlayPending = false;
    if (audible || !sound) videoBlocked = false;
    updateSoundControl();
  }).catch(error=>{
    if (t !== token || attempt !== videoAttempt) return;
    videoPlayPending = false;
    if (audible && error?.name === "NotAllowedError") {
      // Autoplay with sound requires a user gesture in some browsers.
      videoBlocked = true;
      v.muted = true;
      updateSoundControl();
      videoPlayPending = true;
      v.play().catch(()=>{}).finally(()=>{
        if (t === token && attempt === videoAttempt) videoPlayPending = false;
      });
    }
  });
}
function prepareSceneAudio(folder, t) {
  const url = fresh(folder+"audio.mp3");
  if (!audioChecks.has(url)) {
    // Drop-in audio remains supported, but a missing MP3 must never open a
    // second media player or interrupt the video on a mobile browser.
    audioChecks.set(url, fetch(url,{method:"HEAD"}).then(r=>r.ok).catch(()=>false));
  }
  audioChecks.get(url).then(exists=>{
    if (!exists || t !== token || $("book").dataset.mode !== "menu") return;
    audio.onerror = ()=>{if(t===token) {audioBlocked=false;updateSoundControl();}};
    audio.src = url;
    if (sound) playSceneAudio();
  });
}
function startVideoMonitor(t) {
  const v=$("video");
  let previous=v.currentTime || 0, lastProgress=Date.now(), lastAttempt=0, reloads=0;
  let recovering=false, recoverStarted=0;
  const currentScene=()=>t===token && $("book").dataset.mode==="menu" && !!v.getAttribute("src");
  const inView=()=>{
    if (document.hidden || backNoticeActive) return false;
    const rect=v.getBoundingClientRect();
    return rect.width>0 && rect.height>0 && rect.bottom>0 && rect.top<window.innerHeight;
  };
  function recover() {
    if (!currentScene() || !inView() || reloads>=2) return;
    const at=v.currentTime||0;
    reloads++;recovering=true;recoverStarted=Date.now();
    ++videoAttempt;
    videoPlayPending=false;
    $("placeholder").textContent="Reconnexion…";
    $("placeholder").style.display="grid";
    v.onloadedmetadata=()=>{
      if (!currentScene()) return;
      v.onloadedmetadata=null;
      try { if (Number.isFinite(v.duration)&&at>0&&at<v.duration-.15) v.currentTime=at; } catch {}
      recovering=false;lastProgress=Date.now();
      playSceneVideo(false);
    };
    v.load();
  }
  mediaResume=()=>{
    if (!currentScene() || !inView()) return;
    lastProgress=Date.now();previous=v.currentTime||0;
    if (!videoPlayPending && (v.paused||v.ended) && !v.error) {
      if(v.ended) try {v.currentTime=0;} catch {}
      playSceneVideo(false);
    }
  };
  v.onended=()=>{
    if(!currentScene() || document.hidden) return;
    try{v.currentTime=0;}catch{}
    playSceneVideo(false);
  };
  videoMonitor=setInterval(()=>{
    if (!currentScene()) return;
    const now=Date.now(), position=v.currentTime||0;
    if (!inView()) {previous=position;lastProgress=now;return;}
    if(v.error && v.error.code!==2) return;
    if(recovering) {
      if(now-recoverStarted>7000) recovering=false; else return;
    }
    if (Math.abs(position-previous)>.04) {
      previous=position;lastProgress=now;
      return;
    }
    if (v.ended) {
      try{v.currentTime=0;}catch{}
      playSceneVideo(false);lastProgress=now;return;
    }
    if (v.paused && !v.error && !videoPlayPending && now-lastAttempt>1800) {
      lastAttempt=now;
      playSceneVideo(false);
    }
    // Time (not frame appearance) detects an actual stalled decoder or stream.
    if(now-lastProgress>6500 && reloads<2) {
      lastProgress=now;
      recover();
    }
  },1000);
}
function playSceneAudio() {
  if (!sound || backNoticeActive || !audio.getAttribute("src")) return;
  const t = token, attempt = ++audioAttempt;
  audio.play().then(()=>{
    if (t !== token || attempt !== audioAttempt) return;
    audioBlocked = false;
    updateSoundControl();
  }).catch(error=>{
    if (t !== token || attempt !== audioAttempt) return;
    audioBlocked = error?.name === "NotAllowedError";
    updateSoundControl();
  });
}
function retrySoundOnGesture(event) {
  if (backNoticeActive || !sound || !(videoBlocked || audioBlocked) || event.target.closest?.("#sound") ||
      $("book").dataset.mode !== "menu" || location.hash === "#help") return;
  if (videoBlocked) playSceneVideo();
  if (audioBlocked) playSceneAudio();
}
function cancelGallery() {
  selection++;
  galleryTimers.forEach(clearTimeout);
  galleryTimers = [];
}
function clearMedia() {
  const v = $("video");
  clearInterval(videoMonitor);videoMonitor=null;mediaResume=null;
  v.onloadeddata = null;v.onloadedmetadata=null;v.onended=null;v.onplaying=null;
  v.onerror = null;
  videoPlayPending=false;
  v.pause();
  v.removeAttribute("src");
  v.load();
  $("placeholder").textContent = "FILM À VENIR";
  $("placeholder").style.display = "grid";
  videoAttempt++; audioAttempt++;
  videoBlocked = false; audioBlocked = false;
  audio.onerror = null;
  updateSoundControl();
  audio.pause();
  audio.removeAttribute("src");
  audio.load();
}
async function readFile(file) {
  const r = await fetch(fresh(file));
  if (!r.ok) throw Error("Fichier indisponible");
  return r.text();
}
function showMode(mode) {
  $("book").dataset.mode = mode;
  $("page").hidden = mode !== "menu";
  $("menu-nav").hidden = mode === "blank" || mode === "invitation";
  $("invitation").hidden = mode !== "invitation";
  $("closing").hidden = mode !== "closing";
  $("gallery").hidden = mode !== "gallery";
  $("age").hidden = mode !== "age";
  $("who").hidden = mode !== "who";
  $("expression").hidden = mode !== "expression";
  $("book").querySelector("header").hidden = mode !== "menu";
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
  if ($("book").dataset.mode !== "closing" || feedbackTimer !== null) return;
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
    if (t === token && location.hash === "#" + CLOSING_PAGE) go(AGE_PAGE);
  }, matchMedia("(prefers-reduced-motion: reduce)").matches ? 180 : 420);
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
    if(t!==token||location.hash!=="#" + EXPRESSION_PAGE) return;
    expressionCompleted=true;
    go(LAST_PAGE);
  });
  try {
    const question=(await readFile(folder+"description.txt")).split(/\r?\n/)[0].trim();
    if(t===token&&question) $("expression-title").textContent=question;
  } catch {}
}
async function renderClosing(folder,t) {
  let elapsed = 1;
  $("closing-time").textContent = "-001";
  closingClock = setInterval(()=>{
    if (t !== token) return;
    $("closing-time").textContent = "-" + String(++elapsed).padStart(3,"0");
  },1000);
  $("closing-title").textContent = "Votre temps est écoulé.";
  $("feedback-question").textContent = "Avez-vous profité de votre repas ?";
  try {
    const lines = (await readFile(folder+"description.txt")).split(/\r?\n/);
    if (t !== token) return;
    $("closing-title").textContent = lines.shift()?.trim() || "Votre temps est écoulé.";
    $("feedback-question").textContent = lines.join("\n").trim() || "Avez-vous profité de votre repas ?";
  } catch {}
}
// The slider is a reflection, not a collected answer. No logging or branching.
function updateAgeValue() {
  const slider = $("age-range");
  const value = Number(slider.value);
  const min = Number(slider.min);
  const max = Number(slider.max);
  $("age-value").textContent = String(value);
  slider.setAttribute("aria-valuetext", value+" ans");
  slider.style.setProperty?.("--range-progress", 100*(value-min)/(max-min)+"%");
}
function setAgeRange(min,max) {
  const slider = $("age-range");
  slider.min = String(min);
  slider.max = String(max);
  slider.value = String(Math.round((min+max)/2));
  $("age-min").textContent = String(min);
  $("age-max").textContent = String(max);
  updateAgeValue();
}
function setAgeQuestion(text) {
  const title = $("age-question");
  const match = /\bvos\b/i.exec(text);
  if (!match) { title.textContent = text; return; }
  const word = document.createElement("span");
  word.className = "age-emphasis";
  word.textContent = match[0];
  title.replaceChildren(text.slice(0,match.index),word,text.slice(match.index+match[0].length));
}
async function renderAge(folder,t) {
  setAgeQuestion("Jusqu’à quel âge souhaitez-vous continuer à profiter de vos repas ?");
  setAgeRange(0,122);
  try {
    const [question, configText] = await Promise.all([
      readFile(folder+"description.txt"), readFile(folder+"range.json")
    ]);
    if(t!==token) return;
    if(question.trim()) setAgeQuestion(question.trim());
    const config = JSON.parse(configText);
    const min=Number(config.min), max=Number(config.max);
    if(Number.isInteger(min)&&Number.isInteger(max)&&min>=0&&max>min && (Number($("age-range").min)!==min || Number($("age-range").max)!==max)) setAgeRange(min,max);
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
// The missing picture and display artifacts are local theatrical effects.
function resetAbandonedImage() {
  clearTimeout(imageRetryTimer);
  imageRetryTimer = null;
  imageRetries = 0;
  delete $("book").dataset.scene;
  delete $("book").dataset.signal;
  $("abandoned-media").hidden = true;
  $("abandoned-retry").disabled = false;
  $("abandoned-media").setAttribute("aria-busy","false");
  $("display-defect").hidden = true;
  $("video").hidden = false;
}
function showAbandonedImage(t) {
  $("video").hidden = true;
  $("placeholder").style.display = "none";
  $("abandoned-media").hidden = false;
  $("abandoned-status").textContent = "Impossible de charger l’image.";
  $("abandoned-retry").textContent = "Réessayer";
  $("abandoned-retry").onclick = ()=>{
    if (t !== token || imageRetryTimer !== null) return;
    if (imageRetries >= 2) return;
    imageRetries++;
    $("abandoned-media").setAttribute("aria-busy","true");
    $("abandoned-retry").disabled = true;
    $("abandoned-retry").textContent = "Chargement…";
    $("abandoned-status").textContent = "Chargement de l’image…";
    imageRetryTimer = setTimeout(()=>{
      imageRetryTimer = null;
      if (t !== token) return;
      $("abandoned-media").setAttribute("aria-busy","false");
      if (imageRetries === 1) {
        $("abandoned-status").textContent = "Le délai d’attente est dépassé.";
        $("abandoned-retry").textContent = "Réessayer";
        $("abandoned-retry").disabled = false;
      } else {
        $("abandoned-status").textContent = "Image indisponible.";
        $("abandoned-retry").textContent = "Réessayer";
        $("abandoned-retry").disabled = true;
        $("book").dataset.signal = "lost";
        $("display-defect").hidden = false;
        $("next").disabled = false;
        $("next").focus({preventScroll:true});
      }
    }, imageRetries === 1 ? 900 : 1150);
  };
}
// Fracture is a live mirror only; no recording, capture, or transmission.
function isFracture(t) {
  return t === token && location.hash === "#" + FRACTURE_PAGE &&
    $("book").dataset.scene === "fracture" && !document.hidden;
}
function stopFractureCamera() {
  fractureRequest++;
  fracturePending = false;
  const live = $("fracture-live");
  live.pause();
  live.srcObject = null;
  live.hidden = true;
  fractureStream?.getTracks().forEach(track=>track.stop());
  fractureStream = null;
  $("fracture-start-panel").hidden = false;
  $("fracture-start").disabled = false;
  $("fracture-stop").hidden = true;
}
function resetFractureCamera() {
  stopFractureCamera();
  $("fracture-camera").hidden = true;
}
async function startFractureCamera(t) {
  if (!isFracture(t) || fracturePending || fractureStream) return;
  const request = ++fractureRequest;
  fracturePending = true;
  $("fracture-start").disabled = true;
  $("fracture-status").textContent = "Autorisation de la caméra…";
  let stream;
  try {
    if (!navigator.mediaDevices?.getUserMedia) throw Error("API indisponible");
    stream = await navigator.mediaDevices.getUserMedia({
      video:{facingMode:{ideal:"user"}}, audio:false
    });
    if (!isFracture(t) || request !== fractureRequest) {
      stream.getTracks().forEach(track=>track.stop());
      return;
    }
    fractureStream = stream;
    fractureOptIn = true;
    const live = $("fracture-live");
    live.muted = true;
    live.playsInline = true;
    live.srcObject = stream;
    live.hidden = false;
    await live.play();
    if (!isFracture(t) || request !== fractureRequest) return;
    fracturePending = false;
    $("fracture-start-panel").hidden = true;
    $("fracture-stop").hidden = false;
    $("fracture-status").textContent = "";
    stream.getTracks().forEach(track=>track.addEventListener?.("ended",()=>{
      if (!isFracture(t) || request !== fractureRequest) return;
      fractureOptIn = false;
      stopFractureCamera();
      $("fracture-status").textContent = "Caméra interrompue.";
      $("fracture-start").textContent = "Réessayer";
    }));
  } catch(error) {
    stream?.getTracks().forEach(track=>track.stop());
    if (!isFracture(t) || request !== fractureRequest) return;
    fractureOptIn = false;
    stopFractureCamera();
    $("fracture-status").textContent = error?.name === "NotAllowedError"
      ? "Accès à la caméra non autorisé."
      : "Caméra indisponible.";
    $("fracture-start").textContent = "Réessayer";
  }
}
function showFractureCamera(t) {
  $("video").hidden = true;
  $("placeholder").style.display = "none";
  $("fracture-camera").hidden = false;
  $("fracture-start-panel").hidden = false;
  $("fracture-status").textContent = "Image en direct. Aucune capture ni transmission.";
  $("fracture-start").textContent = "Activer la caméra";
  $("fracture-start").onclick = ()=>startFractureCamera(t);
  $("fracture-stop").onclick = ()=>{
    fractureOptIn = false;
    stopFractureCamera();
    $("fracture-status").textContent = "Caméra arrêtée.";
    $("fracture-start").textContent = "Réactiver la caméra";
  };
  // On subsequent visits, resume automatically only after explicit session consent
  // and a confirmed browser permission; otherwise the activation button remains.
  if (fractureOptIn && navigator.permissions?.query) {
    navigator.permissions.query({name:"camera"}).then(p=>{
      if (p.state === "granted" && isFracture(t)) startFractureCamera(t);
    }).catch(()=>{});
  }
}
async function renderInvitation(folder,t) {
  $("invitation-title").textContent = "Une table vous attend.";
  $("invitation-message").textContent = "Nous n’attendions plus que vous.";
  try {
    const lines=(await readFile(folder+"description.txt")).split(/\r?\n/);
    if(t!==token) return;
    $("invitation-title").textContent = lines.shift()?.trim() || "Une table vous attend.";
    $("invitation-message").textContent = lines.join("\n").trim();
  } catch {}
}
async function render() {
  const t = ++token;
  closeBackNotice(false);
  cancelGallery();
  resetFeedback();
  setAgeRange(0,122);
  ExpressionStage.reset();
  clearInterval(closingClock);
  closingClock = null;
  clearMedia();
  resetAbandonedImage();
  resetFractureCamera();
  const help = location.hash === "#help";
  if (!help) helpReturn = false;
  const n = Number(location.hash.slice(1));
  if (!help && n===LAST_PAGE) {
    if (!expressionCompleted) location.replace("#" + EXPRESSION_PAGE);
    else {
      // Render black immediately, then replace the route with a separate empty document.
      showMode("blank");
      location.replace("fin.html");
    }
    return;
  }
  if (!help) current = Number.isInteger(n) && n>=0 && n<=LAST_PAGE ? n : 0;
  const folder = "content/" + (help ? "help" : paths[current]) + "/";
  const level = current===0 ? 0 : Math.min(5,Math.ceil(current/5));
  $("book").dataset.page = help ? "help" : String(current);
  $("book").dataset.level = !help && (current===11 || current===12) ? 1 : level;
  const mode = !help && current===0 ? "invitation" : !help && current===CLOSING_PAGE ? "closing" : !help && current===GALLERY_PAGE ? "gallery" : !help && current===AGE_PAGE ? "age" : !help && current===WHO_PAGE ? "who" : !help && current===EXPRESSION_PAGE ? "expression" : "menu";
  showMode(mode);
  $("menu-media").hidden = help;
  updateNavigation(mode,help);
  const abandoned = !help && current === ABANDON_PAGE;
  const fracture = !help && current === FRACTURE_PAGE;
  if (abandoned) {
    $("book").dataset.scene = "abandonment";
    $("next").disabled = true;
    $("sound").hidden = true;
    showAbandonedImage(t);
  } else if (fracture) {
    $("book").dataset.scene = "fracture";
    $("sound").hidden = true;
    showFractureCamera(t);
  }
  window.scrollTo(0,0);
  // Focus the newly displayed stage, never a hidden or disabled control.
  const stage = $(mode === "menu" ? "page" : mode);
  if (renderedOnce) stage.focus({preventScroll:true});
  renderedOnce = true;
  if (mode === "invitation") return renderInvitation(folder,t);
  if (mode === "closing") return renderClosing(folder,t);
  if (mode === "gallery") return renderGallery(folder,t);
  if (mode === "age") return renderAge(folder,t);
  if (mode === "who") return renderWho(folder,t);
  if (mode === "expression") return renderExpression(folder,t);
  $("chapter").textContent = help ? "Aide" : current===0 ? "Invitation" : current===LAST_PAGE ? "Épilogue" : "Chapitre "+level;
  $("page").style.animation = "none";
  void $("page").offsetWidth;
  $("page").style.animation = "";
  $("title").textContent = "Chargement…";
  $("menu-copy").setAttribute("aria-busy","true");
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
  $("menu-copy").setAttribute("aria-busy","false");
  if (abandoned || fracture) return;
  const v = $("video");
  v.onloadeddata = v.onplaying = ()=>{
    if(t===token) {
      $("menu-media").hidden=false;
      $("placeholder").style.display="none";
    }
  };
  v.onerror = ()=>{
    if(t!==token) return;
    $("placeholder").textContent = v.error?.code===2 ? "Connexion interrompue" : "FILM À VENIR";
    $("placeholder").style.display="grid";
    $("menu-media").hidden=help;
    videoBlocked=false;videoPlayPending=false;
    updateSoundControl();
  };
  v.loop=true;
  v.muted = !sound;
  v.src = fresh(folder+"video.mp4");
  playSceneVideo();
  startVideoMonitor(t);
  if(!help) prepareSceneAudio(folder,t);
}
$("next").onclick = navigateNext;
$("prev").onclick = navigateBack;
$("back-notice").onclick = ()=>closeBackNotice();
$("header-help").onclick = openHelp;
$("nav-help").onclick = openHelp;
$("invitation-help").onclick = openHelp;
$("invitation-enter").onclick = ()=>{if($("book").dataset.mode === "invitation") go(1);};
$("age-range").oninput = updateAgeValue;
$("feedback-yes").onclick = respondFeedback;
$("feedback-no").onclick = respondFeedback;
$("who-next").onclick = ()=>go(EXPRESSION_PAGE);
$("sound").onclick = ()=>{
  if (!sound || videoBlocked || audioBlocked) {
    sound=true;
    videoBlocked=false; audioBlocked=false;
    playSceneVideo();
    playSceneAudio();
  } else {
    sound=false;
    videoBlocked=false; audioBlocked=false;
    $("video").muted=true;
    audioAttempt++;
    audio.pause();
    playSceneVideo();
  }
  updateSoundControl();
};
// Retry an audible start as soon as the reader naturally interacts.
document.addEventListener("click",retrySoundOnGesture,true);
document.addEventListener("keydown",retrySoundOnGesture,true);
document.addEventListener("visibilitychange",()=>{
  if (!document.hidden) mediaResume?.();
  else if ($("book").dataset.scene === "fracture") {
    fractureOptIn = false;
    stopFractureCamera();
    $("fracture-status").textContent = "Caméra arrêtée.";
    $("fracture-start").textContent = "Réactiver la caméra";
  }
});
addEventListener("pagehide",()=>{
  fractureOptIn = false;
  stopFractureCamera();
});
addEventListener("hashchange",render);
addEventListener("keydown",e=>{
  if (backNoticeActive) {
    if(e.key==="Escape") {e.preventDefault();closeBackNotice();}
    return;
  }
  if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey || e.target.closest?.("button,a,summary,input,textarea,audio,video")) return;
  if(e.key==="ArrowRight") { e.preventDefault(); navigateNext(); }
  if(e.key==="ArrowLeft") { e.preventDefault(); navigateBack(); }
});
render();



