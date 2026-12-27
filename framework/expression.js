// Everything contributed here stays in this tab, in memory. No upload endpoint,
// persistent storage, analytics or recognition. The form only unlocks navigation.
const ExpressionStage = (() => {
  const $ = id => document.getElementById(id);
  const items = new Map();
  let active = false, generation = 0, serial = 0, onComplete = null;
  let cameraStream = null, cameraRequest = 0;
  let audioStream = null, recorder = null, audioRequest = 0;
  const groups = {
    photos: {element:"expression-photos", label:"Photo", kind:"image"},
    selfies: {element:"expression-selfies", label:"Selfie", kind:"image"},
    recordings: {element:"expression-recordings", label:"Enregistrement", kind:"audio"}
  };
  function status(id,message="") {
    $(id).textContent=message;
    $(id).hidden=!message;
  }
  function stopTracks(stream) {
    stream?.getTracks().forEach(track=>track.stop());
  }
  function valid() {
    return items.size>0 || $("expression-text").value.trim().length>0;
  }
  function updateSend() {
    $("expression-send").disabled = !active || !valid();
    if(active) $("next").disabled = $("expression-send").disabled;
  }
  function safeFile(file,kind) {
    if (!file || file.size<=0) return false;
    if (file.type) return file.type.startsWith(kind+"/");
    return kind==="image" ? /\.(jpe?g|png|gif|webp|heic|heif|avif|bmp|tiff?)$/i.test(file.name||"") : /\.(mp3|wav|m4a|aac|ogg|opus|webm|mp4|flac)$/i.test(file.name||"");
  }
  function addItem(blob,group) {
    if (!active || !safeFile(blob,groups[group].kind)) return false;
    const id=++serial, spec=groups[group], url=URL.createObjectURL(blob);
    const node=document.createElement("figure");
    node.className="expression-attachment";
    const caption=document.createElement("figcaption");
    caption.textContent=spec.label+" "+id;
    const media=document.createElement(spec.kind==="image"?"img":"audio");
    if (spec.kind==="image") {
      media.alt=caption.textContent;
      media.loading="lazy";
      media.onerror=()=>{caption.textContent=spec.label+" "+id+" — aperçu indisponible";};
      node.append(media,caption);
    } else {
      media.controls=true;
      media.preload="metadata";
      node.append(caption,media);
    }
    media.src=url;
    const remove=document.createElement("button");
    remove.type="button";
    remove.className="expression-remove";
    remove.textContent="×";
    remove.setAttribute("aria-label","Supprimer "+caption.textContent);
    remove.addEventListener("click",()=>removeItem(id));
    node.append(remove);
    items.set(id,{url,node,media,kind:spec.kind});
    $(spec.element).append(node);
    updateSend();
    return true;
  }
  function removeItem(id) {
    const item=items.get(id);
    if (!item) return;
    if (item.kind==="audio") item.media.pause();
    item.media.removeAttribute("src");
    URL.revokeObjectURL(item.url);
    item.node.remove();
    items.delete(id);
    updateSend();
  }
  function receiveFiles(inputId,group,statusId) {
    const input=$(inputId);
    if (!active) {input.value="";return;}
    let accepted=0, rejected=0;
    for(const file of input.files||[]) {
      if(addItem(file,group)) accepted++; else rejected++;
    }
    input.value="";
    status(statusId,rejected ? "Certains fichiers sont vides ou ne sont pas au format attendu." : "");
    updateSend();
  }
  function closeCamera() {
    cameraRequest++;
    const video=$("expression-live");
    video.onloadedmetadata=null;
    video.pause();
    video.srcObject=null;
    stopTracks(cameraStream);
    cameraStream=null;
    $("expression-camera").hidden=true;
    $("expression-selfie").disabled=false;
    $("expression-snap").disabled=true;
  }
  async function openCamera() {
    if(!active || $("expression-selfie").disabled) return;
    const epoch=generation, request=++cameraRequest;
    $("expression-native-selfie").hidden=true;
    $("expression-selfie").disabled=true;
    status("expression-camera-status","Autorisation de la caméra…");
    let stream;
    try {
      if(!navigator.mediaDevices?.getUserMedia) throw Error("Caméra indisponible");
      stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:"user"}},audio:false});
      if(!active||epoch!==generation||request!==cameraRequest||document.hidden) {
        stopTracks(stream);
        if(active&&epoch===generation&&request===cameraRequest) {closeCamera();status("expression-camera-status","");}
        return;
      }
      cameraStream=stream;
      const video=$("expression-live");
      $("expression-camera").hidden=false;
      video.muted=true;
      video.playsInline=true;
      video.onloadedmetadata=()=>{
        if(active&&epoch===generation&&request===cameraRequest) {
          $("expression-snap").disabled=!video.videoWidth;
        }
      };
      video.srcObject=stream;
      video.play().catch(()=>{});
      if(video.videoWidth) $("expression-snap").disabled=false;
      status("expression-camera-status","");
    } catch {
      stopTracks(stream);
      if(!active||epoch!==generation||request!==cameraRequest) return;
      closeCamera();
      status("expression-camera-status","La caméra n'est pas accessible dans ce navigateur ou l'autorisation a été refusée.");
      $("expression-native-selfie").hidden=false;
    }
  }
  function snap() {
    const video=$("expression-live");
    if(!active||!cameraStream||!video.videoWidth||!video.videoHeight) return;
    const epoch=generation;
    $("expression-snap").disabled=true;
    try {
      const canvas=document.createElement("canvas");
      const factor=Math.min(1,1280/Math.max(video.videoWidth,video.videoHeight));
      canvas.width=Math.round(video.videoWidth*factor);
      canvas.height=Math.round(video.videoHeight*factor);
      const ctx=canvas.getContext("2d");
      if(!ctx) throw Error("Capture indisponible");
      ctx.translate(canvas.width,0);
      ctx.scale(-1,1);
      ctx.drawImage(video,0,0,canvas.width,canvas.height);
      closeCamera();
      status("expression-camera-status","Préparation de la photo…");
      canvas.toBlob(blob=>{
        if(!active||epoch!==generation) {canvas.width=0;canvas.height=0;return;}
        if(!blob||!addItem(blob,"selfies")) status("expression-camera-status","Impossible de créer la photo.");
        else status("expression-camera-status","");
        canvas.width=0;canvas.height=0;
      },"image/jpeg",.88);
    } catch {
      closeCamera();
      status("expression-camera-status","La capture a échoué. Vous pouvez réessayer ou choisir une photo.");
    }
  }
  function setRecordLabel(label,sign) {
    const button=$("expression-record");
    button.textContent=label+" ";
    button.setAttribute("aria-label",label);
    const indicator=document.createElement("span");
    indicator.setAttribute("aria-hidden","true");
    indicator.textContent=sign;
    button.append(indicator);
  }
  function releaseAudio() {
    const old=recorder;
    recorder=null;
    if(old) {
      old.ondataavailable=null;old.onstop=null;old.onerror=null;
      if(old.state!=="inactive") {try{old.stop()}catch{}}
    }
    stopTracks(audioStream);
    audioStream=null;
  }
  function readyRecorder() {
    $("expression-record").disabled=false;
    setRecordLabel("Faire un enregistrement audio","+");
  }
  async function toggleAudio() {
    if(!active||$("expression-record").disabled) return;
    if(recorder&&recorder.state==="recording"){
      $("expression-record").disabled=true;
      status("expression-audio-status","Finalisation…");
      try {recorder.stop()} catch {
        releaseAudio();readyRecorder();
        status("expression-audio-status","Impossible de terminer l'enregistrement.");
      }
      return;
    }
    const epoch=generation, request=++audioRequest;
    $("expression-native-audio").hidden=true;
    $("expression-record").disabled=true;
    status("expression-audio-status","Autorisation du microphone…");
    let stream;
    try {
      if(!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder==="undefined") throw Error("Enregistreur indisponible");
      stream=await navigator.mediaDevices.getUserMedia({audio:true,video:false});
      if(!active||epoch!==generation||request!==audioRequest||document.hidden) {
        stopTracks(stream);
        if(active&&epoch===generation&&request===audioRequest) {readyRecorder();status("expression-audio-status","");}
        return;
      }
      audioStream=stream;
      const rec=new MediaRecorder(stream);
      recorder=rec;
      const chunks=[];
      rec.ondataavailable=event=>{
        if(event.data?.size>0) chunks.push(event.data);
      };
      rec.onerror=()=>{
        if(!active||epoch!==generation||recorder!==rec) return;
        releaseAudio();readyRecorder();
        status("expression-audio-status","L'enregistrement a échoué. Vous pouvez réessayer.");
        $("expression-native-audio").hidden=false;
      };
      rec.onstop=()=>{
        stopTracks(stream);
        if(!active||epoch!==generation||recorder!==rec) return;
        const type=rec.mimeType||chunks[0]?.type||"audio/webm";
        const blob=new Blob(chunks,{type});
        releaseAudio();readyRecorder();
        if(blob.size&&addItem(blob,"recordings")) status("expression-audio-status","");
        else status("expression-audio-status","Aucun son n'a été enregistré.");
      };
      rec.start();
      setRecordLabel("Arrêter l'enregistrement","■");
      $("expression-record").disabled=false;
      status("expression-audio-status","Enregistrement en cours…");
    } catch {
      stopTracks(stream);
      if(!active||epoch!==generation||request!==audioRequest) return;
      releaseAudio();readyRecorder();
      status("expression-audio-status","Le microphone ou l'enregistrement n'est pas accessible.");
      $("expression-native-audio").hidden=false;
    }
  }
  function reset() {
    active=false;
    generation++;
    onComplete=null;
    closeCamera();
    audioRequest++;
    releaseAudio();
    readyRecorder();
    for(const id of Array.from(items.keys())) removeItem(id);
    serial=0;
    $("expression-text").value="";
    ["expression-photo-input","expression-selfie-input","expression-audio-input"].forEach(id=>$(id).value="");
    ["expression-photo-status","expression-camera-status","expression-audio-status"].forEach(id=>status(id));
    $("expression-native-selfie").hidden=true;
    $("expression-native-audio").hidden=true;
    updateSend();
  }
  function activate(complete) {
    active=true;
    onComplete=complete;
    updateSend();
  }
  $("expression-import").onclick=()=>{if(active)$("expression-photo-input").click()};
  $("expression-photo-input").onchange=()=>receiveFiles("expression-photo-input","photos","expression-photo-status");
  $("expression-selfie").onclick=openCamera;
  $("expression-snap").onclick=snap;
  $("expression-camera-cancel").onclick=()=>{closeCamera();status("expression-camera-status","")};
  $("expression-native-selfie").onclick=()=>{if(active)$("expression-selfie-input").click()};
  $("expression-selfie-input").onchange=()=>receiveFiles("expression-selfie-input","selfies","expression-camera-status");
  $("expression-record").onclick=toggleAudio;
  $("expression-native-audio").onclick=()=>{if(active)$("expression-audio-input").click()};
  $("expression-audio-input").onchange=()=>receiveFiles("expression-audio-input","recordings","expression-audio-status");
  $("expression-text").oninput=updateSend;
  $("expression-form").onsubmit=event=>{
    event.preventDefault();
    if(!active||!valid()) return;
    const complete=onComplete;
    reset();
    complete?.();
  };
  function suspendCapture() {
    if(!active) return;
    if(cameraStream || $("expression-selfie").disabled) {
      closeCamera();status("expression-camera-status","Caméra arrêtée.");
    }
    if(recorder?.state==="recording") toggleAudio();
    else if(!recorder&&!audioStream&&$("expression-record").disabled) {
      audioRequest++;
      readyRecorder();
      status("expression-audio-status","Microphone arrêté.");
    }
  }
  document.addEventListener("visibilitychange",()=>{
    if(document.hidden) suspendCapture();
  });
  addEventListener("pagehide",reset);
  function hasDraft() {
    return active && (valid() || cameraStream !== null || recorder !== null || $("expression-selfie").disabled || $("expression-record").disabled);
  }
  return {reset,activate,hasDraft,suspendCapture};
})();

