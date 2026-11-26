'use strict';
fetch('settings.json').then(r=>{if(!r.ok)throw Error();return r.json();}).then(settings=>{
 const status=document.querySelector('#admin-status'),login=document.querySelector('#login');
 let base;try{base=new URL(settings.authBaseUrl);if(base.protocol!=='https:')throw Error();}catch{
 status.innerHTML='<div class="notice"><strong>Activación inicial pendiente.</strong><br>El panel está preparado. El propietario debe conectar la aplicación GitHub OAuth y registrar la URL del servicio de autenticación siguiendo la guía incluida en el proyecto. No se ha habilitado un acceso simulado.</div>';return;
 }
 status.innerHTML='<div class="notice">Acceso reservado a los editores autorizados del repositorio.</div>';login.disabled=false;
 login.addEventListener('click',async()=>{login.disabled=true;login.textContent='Abriendo editor…';
 try{const response=await fetch('config.yml');if(!response.ok)throw Error();const text=await response.text();const replaced=text.replace('https://AUTH-URL-PENDIENTE.invalid',base.origin);window.CMS_MANUAL_INIT=true;
 const script=document.createElement('script');script.src='https://unpkg.com/decap-cms@3.15.1/dist/decap-cms.js';script.onload=()=>{try{const config=window.jsyaml?.load(replaced);if(!config)throw Error('Falta parser de configuración');document.querySelector('#admin-intro').hidden=true;CMS.init({config:{...config,load_config_file:false}});}catch{fail();}};script.onerror=fail;
 const yaml=document.createElement('script');yaml.src='https://cdn.jsdelivr.net/npm/js-yaml@4.1.0/dist/js-yaml.min.js';yaml.onload=()=>document.head.append(script);yaml.onerror=fail;document.head.append(yaml);
 }catch{fail();}
 function fail(){document.querySelector('#admin-intro').hidden=false;status.textContent='No fue posible abrir el editor. Revisa la conexión y la configuración del servicio de autenticación.';login.disabled=false;login.textContent='Reintentar';}
 });
}).catch(()=>{document.querySelector('#admin-status').textContent='No se pudo comprobar la configuración. Recarga la página.';});
