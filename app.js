const CONFIG = {
  OCR_ENDPOINT: 'http://localhost:8000/api/image-to-text',
  AUDIO_ENDPOINT: 'http://localhost:8000/api/image-to-audio',
  TTV_ENDPOINT: 'http://localhost:8000/api/text-to-voice'
};

/* --------------------------------------------------------------------------
   Frontend authentication (demo only)
   The credentials live in this client because this build intentionally has
   no backend auth service. This reproduces the UX/state of a real sign-in
   flow, but it must not be treated as secure authentication in production.
   -------------------------------------------------------------------------- */
const DEMO_USERS = [
  { name: 'Nitesh Kumar', id: 'LL-2048', password: 'Lingo@2048' }
];
const AUTH_KEY = 'lingolens-auth-session';

const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const state = { ocrFiles: [], audioFiles: [], zoom: 1, audioUrl: null, voiceUrl: null, motion: true };

function readAuth() {
  try { return JSON.parse(localStorage.getItem(AUTH_KEY) || sessionStorage.getItem(AUTH_KEY) || 'null'); }
  catch { return null; }
}
function saveAuth(user, remember) {
  const payload = JSON.stringify({ name: user.name, id: user.id, authenticatedAt: Date.now() });
  sessionStorage.removeItem(AUTH_KEY);
  localStorage.removeItem(AUTH_KEY);
  (remember ? localStorage : sessionStorage).setItem(AUTH_KEY, payload);
}
function showLogin() {
  const login = $('#loginView'), workspace = $('#workspaceView');
  login.classList.add('is-visible'); login.setAttribute('aria-hidden', 'false');
  workspace.classList.remove('is-visible'); workspace.setAttribute('aria-hidden', 'true');
  document.body.classList.add('login-active');
  setTimeout(() => $('#loginUsername')?.focus(), 40);
}
function showWorkspace() {
  const login = $('#loginView'), workspace = $('#workspaceView');
  login.classList.remove('is-visible'); login.setAttribute('aria-hidden', 'true');
  workspace.classList.add('is-visible'); workspace.setAttribute('aria-hidden', 'false');
  document.body.classList.remove('login-active');
}
function clearLoginErrors() {
  ['loginUsername','loginId','loginPassword'].forEach(id => $(`#${id}`)?.closest('.login-field')?.classList.remove('has-error'));
  ['loginUsernameError','loginIdError','loginPasswordError'].forEach(id => { if ($(`#${id}`)) $(`#${id}`).textContent=''; });
  const status=$('#loginStatus'); if(status){status.textContent=''; status.className='login-status';}
}
function setLoginError(fieldId, message) {
  const field=$(`#${fieldId}`); if(!field)return;
  field.closest('.login-field')?.classList.add('has-error');
  const error=$(`#${fieldId}Error`); if(error)error.textContent=message;
}
function loginStatus(message, mode='') {
  const el=$('#loginStatus'); if(!el)return; el.textContent=message; el.className=`login-status ${mode}`;
}
function setLoginLoading(loading) {
  const btn=$('#loginSubmit'); const text=$('#loginSubmitText'); const spinner=$('#loginSpinner');
  if(!btn)return; btn.disabled=loading; btn.classList.toggle('loading',loading);
  if(text)text.textContent=loading?'Opening your workspace…':'Sign in to workspace';
  if(spinner)spinner.setAttribute('aria-hidden',String(!loading));
}
function performLogout() {
  localStorage.removeItem(AUTH_KEY); sessionStorage.removeItem(AUTH_KEY);
  closeProfile();
  showLogin();
  window.scrollTo(0,0);
  loginStatus('You have been signed out.', 'success');
}
function setupAuth() {
  const existing=readAuth();
  if(existing?.id) { showWorkspace(); updateProfileUI(); } else showLogin();

  const form=$('#loginForm');
  form?.addEventListener('submit', e => {
    e.preventDefault(); clearLoginErrors();
    const name=$('#loginUsername').value.trim();
    const id=$('#loginId').value.trim().toUpperCase();
    const password=$('#loginPassword').value;
    let valid=true;
    if(name.length<2){setLoginError('loginUsername','Enter your name.');valid=false;}
    if(!id){setLoginError('loginId','Enter your workspace ID.');valid=false;}
    if(!password){setLoginError('loginPassword','Enter your password.');valid=false;}
    if(!valid){loginStatus('Check the highlighted fields and try again.','error');return;}
    setLoginLoading(true); loginStatus('Checking your workspace details…','busy');
    window.setTimeout(() => {
      const user=DEMO_USERS.find(u=>u.id.toUpperCase()===id && u.password===password && u.name.toLowerCase()===name.toLowerCase());
      if(!user){
        setLoginLoading(false);
        setLoginError('loginPassword','Name, workspace ID or password is incorrect.');
        loginStatus('We could not verify those details.','error');
        return;
      }
      saveAuth(user, $('#loginRemember').checked);
      setLoginLoading(false);
      loginStatus('Verified. Opening your workspace…','success');
      document.body.classList.add('login-success');
      window.setTimeout(() => {
        document.body.classList.remove('login-success');
        showWorkspace();
        routeTo('home');
        updateProfileUI();
      }, 420);
    }, 650);
  });

  $('#loginPasswordToggle')?.addEventListener('click', () => {
    const input=$('#loginPassword'), button=$('#loginPasswordToggle');
    const show=input.type==='password'; input.type=show?'text':'password';
    button.textContent=show?'◉':'◌'; button.setAttribute('aria-label',show?'Hide password':'Show password');
  });
  ['loginUsername','loginId','loginPassword'].forEach(id => $(`#${id}`)?.addEventListener('input', () => {
    $(`#${id}`)?.closest('.login-field')?.classList.remove('has-error');
    $(`#${id}Error`).textContent='';
    if($('#loginStatus').classList.contains('error')) loginStatus('');
  }));
}

function showToast(message) { const el = $('#toast'); el.textContent = message; el.classList.add('show'); clearTimeout(showToast._timer); showToast._timer = setTimeout(() => el.classList.remove('show'), 2500); }
const VALID_ROUTES = ['home','image-to-text','image-to-audio','text-to-voice','settings'];
function routeTo(route) {
  const requested = route || 'home';
  const normalized = requested === 'text-to-image' ? 'text-to-voice' : (VALID_ROUTES.includes(requested) ? requested : 'home');
  if (window.location.hash.replace(/^#/, '') === normalized) applyRoute();
  else window.location.hash = normalized;
}
function applyRoute() {
  const requested = window.location.hash.replace(/^#/, '');
  const legacy = requested === 'text-to-image' ? 'text-to-voice' : requested;
  const route = VALID_ROUTES.includes(legacy) ? legacy : 'home';
  const page = $(`[data-page="${route}"]`) || $('[data-page="home"]');
  $$('.page').forEach(p => p.classList.toggle('active-page', p === page));
  $$('.nav-item[data-route]').forEach(item => item.classList.toggle('active', item.dataset.route === route));
  if (requested !== route) {
    history.replaceState(null, '', `#${route}`);
  }
  closeNav();
  updateSettingsUI();
}
function openNav() { $('#sideNav').classList.add('open'); $('#navBackdrop').classList.add('open'); $('#sideNav').setAttribute('aria-hidden','false'); $('#menuBtn').setAttribute('aria-expanded','true'); }
function closeNav() { $('#sideNav').classList.remove('open'); $('#navBackdrop').classList.remove('open'); $('#sideNav').setAttribute('aria-hidden','true'); $('#menuBtn').setAttribute('aria-expanded','false'); }
function formatBytes(bytes) { if (!bytes) return '0 B'; const units=['B','KB','MB','GB']; const i=Math.min(Math.floor(Math.log(bytes)/Math.log(1024)),3); return `${(bytes/1024**i).toFixed(i?1:0)} ${units[i]}`; }
function escapeHtml(value) { return String(value).replace(/[&<>'"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c])); }
function renderFiles(kind) {
  const files = kind === 'ocr' ? state.ocrFiles : state.audioFiles;
  const list = kind === 'ocr' ? $('#ocrFileList') : $('#audioFileList');
  const count = kind === 'ocr' ? $('#ocrFileCount') : $('#audioFileCount');
  const clear = kind === 'ocr' ? $('#ocrClearBtn') : $('#audioClearBtn');
  const primary = kind === 'ocr' ? $('#ocrExtractBtn') : $('#audioGenerateBtn');
  count.textContent = files.length; clear.disabled = files.length === 0; primary.disabled = files.length === 0;
  if (!files.length) { list.className='file-list empty-state'; list.innerHTML=`<div class="empty-mini-icon">${kind==='ocr'?'▧':'◖'}</div><p>No images selected yet</p><span>${kind==='ocr'?'Your selected pages will appear here.':'Upload pages to prepare the audio request.'}</span>`; return; }
  list.className='file-list'; list.innerHTML=files.map((file,index)=>`<div class="file-row"><img class="thumb" src="${URL.createObjectURL(file)}" alt=""><div><div class="file-name" title="${escapeHtml(file.name)}">${escapeHtml(file.name)}</div><div class="file-size">${formatBytes(file.size)}</div></div><button class="remove-file" type="button" data-remove="${kind}:${index}">×</button></div>`).join('');
}
function setState(el,text,mode='idle') { el.textContent=text; el.className=`state-pill ${mode}`; }
function setProgress(kind,visible,text) { const box=kind==='ocr'?$('#ocrProgress'):kind==='audio'?$('#audioGenerating'):$('#voiceGenerating'); if(!box)return; box.classList.toggle('hidden',!visible); if(text){const p=box.querySelector('p');if(p)p.textContent=text;} }
async function safeJson(response){const type=response.headers.get('content-type')||''; return type.includes('application/json')?response.json():null;}
function base64ToBlob(base64,mime){const bytes=Uint8Array.from(atob(base64),c=>c.charCodeAt(0));return new Blob([bytes],{type:mime});}
async function extractText(){
  if(!state.ocrFiles.length)return; setState($('#ocrState'),'Processing','busy'); setProgress('ocr',true,'Uploading securely to your OCR endpoint…'); $('#ocrProgressText').textContent='Reading handwriting and merging pages…';
  const form=new FormData(); state.ocrFiles.forEach(f=>form.append('images',f));
  try{const response=await fetch(CONFIG.OCR_ENDPOINT,{method:'POST',body:form});if(!response.ok)throw new Error(`OCR request failed (${response.status})`);const json=await safeJson(response);let text=json?(json.text??json.result??json.output??''):'';if(!text)text=await response.text();text=String(text||'').trim();if(!text)throw new Error('The API returned an empty text response.');$('#ocrOutput').textContent=text;$('#ocrOutput').classList.add('visible');$('#ocrOutputPlaceholder').style.display='none';$('#ocrWordCount').textContent=`${text.split(/\s+/).filter(Boolean).length} words`;$('#ocrCopyBtn').disabled=false;$('#ocrMeta').textContent=`${state.ocrFiles.length} image${state.ocrFiles.length>1?'s':''} · response received`;setState($('#ocrState'),'Ready','ready');showToast('Text extracted successfully.');}
  catch(err){setState($('#ocrState'),'Error','error');$('#ocrMeta').textContent='Request failed';showToast(err.message||'Could not connect to the OCR endpoint.');} finally{setProgress('ocr',false);}
}
async function generateAudio(){
  if(!state.audioFiles.length)return; setState($('#audioState'),'Generating','busy'); setProgress('audio',true,'Sending note pages to the audio endpoint…'); const form=new FormData(); state.audioFiles.forEach(f=>form.append('images',f));
  try{const response=await fetch(CONFIG.AUDIO_ENDPOINT,{method:'POST',body:form});if(!response.ok)throw new Error(`Audio request failed (${response.status})`);const type=response.headers.get('content-type')||'';let url='',title='LingoLens note audio',subtitle=`${state.audioFiles.length} image${state.audioFiles.length>1?'s':''} · generated by backend`;if(type.startsWith('audio/')){url=URL.createObjectURL(await response.blob());}else{const json=await response.json();url=json.audio_url||json.url||json.audio||'';title=json.title||title;subtitle=json.subtitle||subtitle;if(!url&&json.base64)url=URL.createObjectURL(base64ToBlob(json.base64,json.mime_type||'audio/mpeg'));}if(!url)throw new Error('The API returned no playable audio URL/blob.');if(state.audioUrl?.startsWith('blob:'))URL.revokeObjectURL(state.audioUrl);state.audioUrl=url;const audio=$('#audioElement');audio.src=url;audio.playbackRate=getSpeed('#speedOptions');$('#audioTitle').textContent=title;$('#audioSubtitle').textContent=subtitle;$('#audioMain').disabled=false;$('#audioMeta').textContent='Audio ready';setState($('#audioState'),'Ready','ready');showToast('Audio generated. Press play.');}
  catch(err){setState($('#audioState'),'Error','error');$('#audioMeta').textContent='Request failed';showToast(err.message||'Could not connect to the audio endpoint.');}finally{setProgress('audio',false);}
}
function getSpeed(selector){return Number($(`${selector} button.active`)?.dataset.speed||1);}
function formatTime(seconds){if(!Number.isFinite(seconds))return'0:00';const m=Math.floor(seconds/60),s=Math.floor(seconds%60).toString().padStart(2,'0');return`${m}:${s}`;}
function wirePlayer(kind){
  const ids = kind === 'voice' ? {audio:'voiceAudioElement',main:'voiceMain',back:'voiceBack',forward:'voiceForward',seek:'voiceSeek',speed:'voiceSpeedOptions',current:'voiceCurrent',duration:'voiceDuration'} : {audio:'audioElement',main:'audioMain',back:'audioBack',forward:'audioForward',seek:'audioSeek',speed:'speedOptions',current:'audioCurrent',duration:'audioDuration'};
  const audio=$(`#${ids.audio}`),main=$(`#${ids.main}`),back=$(`#${ids.back}`),forward=$(`#${ids.forward}`),seek=$(`#${ids.seek}`),speedBox=$(`#${ids.speed}`);
  if(!audio||!main||!back||!forward||!seek||!speedBox)return;
  audio.addEventListener('loadedmetadata',()=>{ $(`#${ids.duration}`).textContent=formatTime(audio.duration); });
  audio.addEventListener('timeupdate',()=>{ $(`#${ids.current}`).textContent=formatTime(audio.currentTime); seek.value=audio.duration?(audio.currentTime/audio.duration)*100:0; });
  audio.addEventListener('play',()=>{main.textContent='❚❚';main.setAttribute('aria-label','Pause audio');});
  audio.addEventListener('pause',()=>{main.textContent='▶';main.setAttribute('aria-label','Play audio');});
  audio.addEventListener('ended',()=>{main.textContent='▶';});
  main.addEventListener('click',()=>{ if(audio.paused){ const promise=audio.play(); if(promise?.catch)promise.catch(()=>showToast('This audio format could not be played by the browser.')); } else audio.pause(); });
  back.addEventListener('click',()=>{audio.currentTime=Math.max(0,audio.currentTime-10)});
  forward.addEventListener('click',()=>{audio.currentTime=Math.min(audio.duration||Infinity,audio.currentTime+10)});
  seek.addEventListener('input',e=>{if(audio.duration)audio.currentTime=(Number(e.target.value)/100)*audio.duration});
  $$('.speed-options button',speedBox).forEach(btn=>btn.addEventListener('click',()=>{$$('.speed-options button',speedBox).forEach(b=>b.classList.remove('active'));btn.classList.add('active');audio.playbackRate=Number(btn.dataset.speed)}));
  $(`.speed-options button[data-speed="1"]`,speedBox)?.classList.add('active');
}
function setupInput(inputId,kind){const input=$(`#${inputId}`),accept=files=>{const images=[...files].filter(f=>f.type.startsWith('image/'));if(!images.length)return showToast('Please choose image files only.');if(kind==='ocr')state.ocrFiles=[...state.ocrFiles,...images];else state.audioFiles=[...state.audioFiles,...images];renderFiles(kind)};input.addEventListener('change',e=>accept(e.target.files));const zone=input.closest('section').querySelector('.dropzone');['dragenter','dragover'].forEach(evt=>zone.addEventListener(evt,e=>{e.preventDefault();zone.classList.add('dragging')}));['dragleave','drop'].forEach(evt=>zone.addEventListener(evt,e=>{e.preventDefault();zone.classList.remove('dragging')}));zone.addEventListener('drop',e=>accept(e.dataTransfer.files));}
function applyTheme(theme,announce=false){const light=theme==='light';document.documentElement.dataset.theme=theme;const button=$('#themeToggle');if(button){button.setAttribute('aria-label',light?'Switch to dark mode':'Switch to light mode');button.title=light?'Switch to dark mode':'Switch to light mode';button.innerHTML=`<span class="theme-icon">${light?'◐':'☼'}</span><span class="theme-label">${light?'Night':'Day'}</span>`;}localStorage.setItem('lingolens-theme',theme);if(announce)showToast(light?'Day mode enabled.':'Night mode enabled.');updateSettingsUI();}
function initTheme(){const saved=localStorage.getItem('lingolens-theme');const systemLight=window.matchMedia?.('(prefers-color-scheme: light)').matches;applyTheme(saved||(systemLight?'light':'dark'));$('#themeToggle')?.addEventListener('click',()=>applyTheme(document.documentElement.dataset.theme==='light'?'dark':'light',true));}
function profileData(){return{ name:localStorage.getItem('lingolens-name')||'Nitesh Kumar', voice:localStorage.getItem('lingolens-voice')||'nova', language:localStorage.getItem('lingolens-language')||'en-IN', motion:localStorage.getItem('lingolens-motion')!=='off'};}
function updateProfileUI(){const data=profileData();$('#profileBtn .profile-meta strong').textContent=data.name;$('#profileNamePreview').textContent=data.name;$('#profileName').value=data.name;$('#settingsProfileSummary').textContent=`${data.name} · LL-2048`;}
function updateSettingsUI(){if(!$('#settingsThemePill'))return;document.documentElement.dataset.motion=profileData().motion?'full':'reduced';$('#settingsThemePill').textContent=document.documentElement.dataset.theme==='light'?'Day':'Night';const data=profileData();$('#settingsVoice').value=data.voice;$('#settingsLanguage').value=data.language;state.motion=data.motion;const btn=$('#motionToggle');btn.classList.toggle('on',data.motion);btn.setAttribute('aria-pressed',String(data.motion));btn.innerHTML=`<span></span>${data.motion?'On':'Off'}`;updateProfileUI();}
async function makeVoice(){const text=$('#voiceText').value.trim();if(!text)return;setState($('#voiceState'),'Generating','busy');setProgress('voice',true,'Sending your text to the speech API…');const payload={text,voice:$('#voiceSelect').value,language:$('#voiceLanguage').value,style:$('#voiceStyle').value};
  try{const response=await fetch(CONFIG.TTV_ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});if(!response.ok)throw new Error(`Text-to-voice request failed (${response.status})`);const type=response.headers.get('content-type')||'';let url='',title='LingoLens voice note',subtitle=`${payload.voice} · ${payload.language}`;if(type.startsWith('audio/'))url=URL.createObjectURL(await response.blob());else{const json=await response.json();url=json.audio_url||json.url||json.audio||'';title=json.title||title;subtitle=json.subtitle||subtitle;if(!url&&json.base64)url=URL.createObjectURL(base64ToBlob(json.base64,json.mime_type||'audio/mpeg'));}if(!url)throw new Error('The API returned no playable audio URL/blob.');if(state.voiceUrl?.startsWith('blob:'))URL.revokeObjectURL(state.voiceUrl);state.voiceUrl=url;const audio=$('#voiceAudioElement');audio.src=url;audio.playbackRate=getSpeed('#voiceSpeedOptions');$('#voiceTitle').textContent=title;$('#voiceSubtitle').textContent=subtitle;$('#voiceMain').disabled=false;$('#voiceMeta').textContent=`${text.split(/\s+/).filter(Boolean).length} words · audio ready`;setState($('#voiceState'),'Ready','ready');showToast('Audio made successfully. Press play.');}
  catch(err){setState($('#voiceState'),'Error','error');$('#voiceMeta').textContent='Request failed';showToast(err.message||'Could not connect to the text-to-voice endpoint.');}finally{setProgress('voice',false);}
}
function updateTextStats(){const text=$('#voiceText').value;const words=text.trim()?text.trim().split(/\s+/).length:0;$('#voiceWordCount').textContent=words;$('#voiceCharCount').textContent=`${text.length.toLocaleString()} / 12,000 characters`;$('#voiceMakeBtn').disabled=!text.trim();}
function openProfile(){const panel=$('#profilePanel');panel.classList.add('open');panel.setAttribute('aria-hidden','false');updateProfileUI();}
function closeProfile(){const panel=$('#profilePanel');panel.classList.remove('open');panel.setAttribute('aria-hidden','true');}
function setupGlobalEvents(){
  $('#menuBtn').addEventListener('click',()=>$('#sideNav').classList.contains('open')?closeNav():openNav());$('#navBackdrop').addEventListener('click',closeNav);document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeNav();closeProfile();}});
  document.addEventListener('click',e=>{const route=e.target.closest('[data-route]');if(route){e.preventDefault();routeTo(route.dataset.route);closeProfile();}const remove=e.target.closest('[data-remove]');if(remove){const [kind,idx]=remove.dataset.remove.split(':');if(kind==='ocr')state.ocrFiles.splice(Number(idx),1);else state.audioFiles.splice(Number(idx),1);renderFiles(kind);}});
  $('#logoutNav').addEventListener('click',performLogout);$('#profileBtn').addEventListener('click',openProfile);$('#profileClose').addEventListener('click',closeProfile);$('#profileName').addEventListener('input',e=>$('#profileNamePreview').textContent=e.target.value||'Your name');$('#saveProfile').addEventListener('click',()=>{localStorage.setItem('lingolens-name',$('#profileName').value.trim()||'Nitesh Kumar');updateProfileUI();showToast('Profile saved locally.');});
  $('#settingsThemeBtn').addEventListener('click',()=>applyTheme(document.documentElement.dataset.theme==='light'?'dark':'light',true));$('#motionToggle').addEventListener('click',()=>{state.motion=!state.motion;localStorage.setItem('lingolens-motion',state.motion?'on':'off');updateSettingsUI();showToast(`Motion ${state.motion?'enabled':'reduced'}.`)});$('#saveVoiceDefaults').addEventListener('click',()=>{localStorage.setItem('lingolens-voice',$('#settingsVoice').value);localStorage.setItem('lingolens-language',$('#settingsLanguage').value);updateSettingsUI();applyVoiceDefaults();showToast('Voice defaults saved.');});$('#resetPrefs').addEventListener('click',()=>{['lingolens-name','lingolens-voice','lingolens-language','lingolens-motion','lingolens-theme'].forEach(k=>localStorage.removeItem(k));location.reload();});
  $('#ocrClearBtn').addEventListener('click',()=>{state.ocrFiles=[];renderFiles('ocr')});$('#audioClearBtn').addEventListener('click',()=>{state.audioFiles=[];renderFiles('audio')});$('#ocrExtractBtn').addEventListener('click',extractText);$('#audioGenerateBtn').addEventListener('click',generateAudio);$('#ocrCopyBtn').addEventListener('click',async()=>{try{await navigator.clipboard.writeText($('#ocrOutput').textContent);showToast('Text copied to clipboard.')}catch{showToast('Clipboard access is unavailable.')}});$('#ocrZoomIn').addEventListener('click',()=>setZoom(Math.min(1.5,state.zoom+.1)));$('#ocrZoomOut').addEventListener('click',()=>setZoom(Math.max(.75,state.zoom-.1)));
  $('#voiceText').addEventListener('input',updateTextStats);$('#voiceClearBtn').addEventListener('click',()=>{$('#voiceText').value='';updateTextStats()});$('#voiceMakeBtn').addEventListener('click',makeVoice);
}
function applyVoiceDefaults(){const d=profileData();$('#voiceSelect').value=d.voice;$('#voiceLanguage').value=d.language;}
function setZoom(value){state.zoom=Number(value.toFixed(2));$('#ocrOutput').style.fontSize=`${17*state.zoom}px`;$('#ocrZoomValue').textContent=`${Math.round(state.zoom*100)}%`;}

initTheme();setupGlobalEvents();setupInput('ocrInput','ocr');setupInput('audioInput','audio');wirePlayer('audio');wirePlayer('voice');setZoom(1);applyVoiceDefaults();updateTextStats();applyRoute();window.addEventListener('hashchange',applyRoute);renderFiles('ocr');renderFiles('audio');updateProfileUI();setupAuth();
