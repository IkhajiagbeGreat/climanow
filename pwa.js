(() => {
  'use strict';
  let installPrompt = null;
  let companionWeather = 'sunny';
  const dismissedKey = 'climaNowInstallDismissed';
  const isStandalone = () => window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) && !window.MSStream;
  const safeGet = (key, fallback='') => { try { return localStorage.getItem(key) || fallback; } catch (_) { return fallback; } };
  const safeSet = (key, value) => { try { localStorage.setItem(key, value); } catch (_) {} };
  function addStyles() {
    if (!document.querySelector('link[data-clima-pwa-css]')) {
      const link=document.createElement('link'); link.rel='stylesheet'; link.href='./pwa.css'; link.dataset.climaPwaCss='true'; document.head.appendChild(link);
    }
  }
  function updateCharacterImage(panel) {
    if (!panel) return;
    const gender=panel.querySelector('#climaGender')?.value || 'male';
    const image=panel.querySelector('.clima-person img');
    if (!image) return;
    const path=`./characters/${gender}-${companionWeather}.webp`;
    const preload=new Image();
    preload.onload=()=>{ image.src=path; image.alt=`${gender==='female'?'Female':'Male'} ClimaNow companion in ${companionWeather} weather outfit`; image.classList.remove('is-changing'); };
    preload.onerror=()=>{ image.classList.remove('is-changing'); console.warn('ClimaNow companion image missing:',path); };
    image.classList.add('is-changing'); preload.src=path;
    panel.dataset.weather=companionWeather;
    const chip=panel.querySelector('.clima-weather-chip span');
    if(chip) chip.textContent=({sunny:'Sunny-day style',rainy:'Rain-ready style',cold:'Cold-weather style',windy:'Wind-ready style'})[companionWeather];
  }
  function createCompanion() {
    if(document.querySelector('.clima-companion')) return;
    const weather=document.querySelector('#weather'); if(!weather) return;
    const panel=document.createElement('section'); panel.className='clima-companion'; panel.setAttribute('aria-label','ClimaNow weather companion');
    panel.innerHTML=`<div class="clima-companion-visual"><div class="clima-person"><img src="characters/male-sunny.webp" alt="ClimaNow weather companion" loading="eager"></div><span class="clima-weather-chip"><i></i><span>Sunny-day style</span></span></div><div class="clima-companion-copy"><span class="clima-eyebrow">YOUR CLIMANOW WEATHER COMPANION</span><strong>Meet your weather companion.</strong><p class="clima-companion-message">Your companion changes outfit as the weather changes.</p><div class="clima-companion-settings"><label for="climaGender">Choose your companion</label><select id="climaGender" aria-label="Choose male or female companion"><option value="male">Male</option><option value="female">Female</option></select></div><span class="clima-brand-note">ClimaNow · Your weather. Your world.</span></div>`;
    weather.prepend(panel);
    const select=panel.querySelector('#climaGender'); select.value=safeGet('climaCompanionGender','male');
    select.addEventListener('change',()=>{ safeSet('climaCompanionGender',select.value); updateCharacterImage(panel); });
    updateCharacterImage(panel);
  }
  window.updateClimaNowCompanion=(code,temp,description,windSpeed)=>{
    createCompanion(); const panel=document.querySelector('.clima-companion'); if(!panel)return;
    const n=Number(code),t=Number(temp),wind=Number(windSpeed||0);
    let message='A bright day to get out and explore!';
    if([95,96,99].includes(n)){companionWeather='rainy';message='Thunderstorms are nearby. Waterproof gear is ready; stay indoors during lightning.';}
    else if([51,53,55,56,57,61,63,65,66,67,80,81,82,85,86].includes(n)){companionWeather='rainy';message='Rain is in the forecast. Umbrella up and waterproof layers on!';}
    else if(t<17 || [71,73,75,77].includes(n)){companionWeather='cold';message='It is chilly. A warm jacket, scarf and gloves are ready.';}
    else if(wind>=28){companionWeather='windy';message='It is breezy. A wind-resistant ClimaNow layer is ready.';}
    else {companionWeather='sunny';message='Brighter skies! Sunglasses on and ready for the day.';}
    updateCharacterImage(panel);
    const node=panel.querySelector('.clima-companion-message'); if(node)node.textContent=`${message} Current condition: ${description||'Weather updated'}.`;
  };
  function addInstallButton(){if(document.querySelector('.clima-install-fixed')||isStandalone())return;const b=document.createElement('button');b.className='clima-install-fixed';b.type='button';b.textContent='＋ Get Widget';b.addEventListener('click',showInstall);document.body.appendChild(b);}
  function closePopup(){document.querySelector('.clima-install-overlay')?.remove();}
  function showInstall(){
    closePopup();
    const overlay=document.createElement('div');
    overlay.className='clima-install-overlay';
    overlay.innerHTML=`<div class="clima-install-card" role="dialog" aria-modal="true" aria-labelledby="climaInstallTitle"><button class="clima-install-close" type="button" aria-label="Close">×</button><img class="clima-install-logo" src="./icons/icon-192.png" alt="ClimaNow"><h2 id="climaInstallTitle">Get ClimaNow</h2><p class="clima-install-intro">Add ClimaNow to your device for quick access to your weather.</p><div class="clima-install-platform" aria-live="polite"></div><div class="clima-install-actions"><button type="button" class="clima-install-primary">Install ClimaNow</button><button type="button" class="clima-install-later">Close</button></div></div>`;
    document.body.appendChild(overlay);
    const platform=overlay.querySelector('.clima-install-platform');
    const primary=overlay.querySelector('.clima-install-primary');
    const ua=navigator.userAgent;
    const isWindows=/Windows/i.test(ua);
    const isAndroid=/Android/i.test(ua);
    if(isIOS){
      platform.textContent='iPhone or iPad: open this site in Safari, tap Share, then choose “Add to Home Screen”.';
    }else if(isWindows){
      platform.textContent='Windows: in Chrome or Edge, open the browser menu (⋮) and choose “Install ClimaNow” or “Apps → Install this site as an app”.';
    }else if(isAndroid){
      platform.textContent='Android: open the browser menu (⋮) and tap “Install app” or “Add to Home screen”.';
    }else{
      platform.textContent='Open your browser menu and look for “Install app” or “Add to Home Screen”.';
    }
    const dismiss=()=>{safeSet(dismissedKey,'yes');closePopup();};
    overlay.querySelector('.clima-install-close').addEventListener('click',dismiss);
    overlay.querySelector('.clima-install-later').addEventListener('click',dismiss);
    overlay.addEventListener('click',e=>{if(e.target===overlay)dismiss();});
    primary.addEventListener('click',async()=>{
      if(installPrompt){
        const promptEvent=installPrompt;
        installPrompt=null;
        try{
          await promptEvent.prompt();
          const choice=await promptEvent.userChoice;
          if(choice && choice.outcome==='accepted'){
            platform.textContent='ClimaNow installation was accepted. Follow any browser confirmation to finish.';
            primary.textContent='Done';
            primary.onclick=dismiss;
          }else{
            platform.textContent='Installation was not completed. You can install later from your browser menu.';
            primary.textContent='Got it';
            primary.onclick=dismiss;
          }
        }catch(error){
          platform.textContent='Your browser could not open the install prompt. Use the browser menu instructions above.';
          primary.textContent='Got it';
          primary.onclick=dismiss;
        }
      }else{
        platform.textContent += ' This website install creates an app-style shortcut/window. A separate floating desktop or phone weather widget is not included yet.';
        primary.textContent='Got it';
        primary.onclick=dismiss;
      }
    });
  }
  window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;});
  window.addEventListener('appinstalled',()=>{closePopup();document.querySelector('.clima-install-fixed')?.remove();});
  function start(){addStyles();createCompanion();addInstallButton();
    document.getElementById('openWidgetInfo')?.addEventListener('click', showInstall);if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('service-worker.js').catch(e=>console.info('ClimaNow offline support unavailable:',e));if(!isStandalone()&&!safeGet(dismissedKey)){setTimeout(()=>{if(!isStandalone()&&!safeGet(dismissedKey))showInstall();},20000);}}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
