const PreflightStage = (() => {
  const $ = id => document.getElementById(id);
  let active = false, generation = 0, test = null, start = null;
  const kinds = {
    camera: {constraints:{video:{facingMode:{ideal:"user"}},audio:false},label:"caméra"},
    mic: {constraints:{video:false,audio:true},label:"microphone"}
  };
  function status(kind,message) {
    $("preflight-"+kind+"-status").textContent=message;
  }
  async function check(kind) {
    if(!active || $("preflight-"+kind).disabled) return;
    const t=generation, button=$("preflight-"+kind), spec=kinds[kind];
    button.disabled=true;
    status(kind,"En attente de votre autorisation…");
    let stream;
    try {
      if(!navigator.mediaDevices?.getUserMedia) throw new Error("unavailable");
      stream=await navigator.mediaDevices.getUserMedia(spec.constraints);
      // Verify that the device opened, then release it immediately; never record.
      stream.getTracks().forEach(track=>track.stop());
      stream=null;
      if(!active||t!==generation) return;
      status(kind,"Accès vérifié. Aucun enregistrement.");
      button.textContent="Vérifier";
    } catch(error) {
      stream?.getTracks().forEach(track=>track.stop());
      if(!active||t!==generation) return;
      status(kind,error?.name==="NotAllowedError" ? "Autorisation non accordée. Vous pouvez continuer." : "Accès indisponible. Vous pouvez continuer.");
      button.textContent="Réessayer";
    } finally {
      if(active && t===generation) button.disabled=false;
    }
  }
  function reset() {
    active=false;generation++;test=null;start=null;
    for(const kind of ["camera","mic"]) {
      $("preflight-"+kind).disabled=false;
      $("preflight-"+kind).textContent="Autoriser";
      status(kind,"Facultatif.");
    }
    $("preflight-sound").disabled=false;
    status("sound","Activé par défaut.");
  }
  function activate(testSound,begin) {active=true;test=testSound;start=begin;}
  $("preflight-camera").onclick=()=>check("camera");
  $("preflight-mic").onclick=()=>check("mic");
  $("preflight-sound").onclick=async()=>{
    if(!active || $("preflight-sound").disabled) return;
    const t=generation, button=$("preflight-sound");
    button.disabled=true;
    status("sound","Lecture du son de test…");
    try {
      await test?.();
      if(active&&generation===t) status("sound","Son de test lancé. Vérifiez le volume.");
    } catch {
      if(active&&generation===t) status("sound","Lecture sonore non autorisée. Réessayez ou continuez.");
    } finally {
      if(active&&generation===t) button.disabled=false;
    }
  };
  $("preflight-start").onclick=()=>{if(active) start?.();};
  return {reset,activate};
})();
