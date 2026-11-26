// GitHub OAuth bridge for Decap CMS. Secrets belong in Worker secrets, never in site/.
const enc = new TextEncoder();
const b64 = bytes => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const unb64 = text => Uint8Array.from(atob(text.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((4-text.length%4)%4)),c=>c.charCodeAt(0));
const random = () => b64(crypto.getRandomValues(new Uint8Array(32)));
async function key(secret){return crypto.subtle.importKey('raw',enc.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign','verify']);}
async function seal(payload,secret){const p=b64(enc.encode(JSON.stringify(payload)));return p+'.'+b64(await crypto.subtle.sign('HMAC',await key(secret),enc.encode(p)));}
async function open(value,secret){try{const [p,s]=value.split('.');if(!await crypto.subtle.verify('HMAC',await key(secret),unb64(s),enc.encode(p)))return null;const d=JSON.parse(new TextDecoder().decode(unb64(p)));return Date.now()<d.expires?d:null;}catch{return null;}}
const headers = {'Cache-Control':'no-store','Pragma':'no-cache','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY'};
const cookie = value => `__Host-vcfstack-oauth=${value}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${value?600:0}`;
const error = (message,status=400) => new Response(message,{status,headers:{...headers,'Content-Type':'text/plain; charset=utf-8','Set-Cookie':cookie('')}});
export default {
 async fetch(request,env){
  if(request.method!=='GET')return error('Método no permitido',405);
  if(!env.GITHUB_CLIENT_ID||!env.GITHUB_CLIENT_SECRET||!env.STATE_SECRET||env.STATE_SECRET.length<32)return error('El propietario debe completar la configuración OAuth.',503);
  const url=new URL(request.url), origin=new URL(env.SITE_ORIGIN||'https://raultovar82.github.io').origin;
  const callback=url.origin+'/callback';
  if(url.pathname==='/health')return new Response('OAuth configurado',{headers});
  if(url.pathname==='/auth'){
   const state=random(),verifier=random();
   const signed=await seal({state,verifier,expires:Date.now()+600000},env.STATE_SECRET);
   const redirect=new URL('https://github.com/login/oauth/authorize');
   redirect.search=new URLSearchParams({client_id:env.GITHUB_CLIENT_ID,redirect_uri:callback,scope:'public_repo',state,code_challenge:b64(await crypto.subtle.digest('SHA-256',enc.encode(verifier))),code_challenge_method:'S256'});
   return new Response(null,{status:302,headers:{...headers,Location:redirect.href,'Set-Cookie':cookie(signed)}});
  }
  if(url.pathname!=='/callback')return error('Ruta no encontrada',404);
  const saved=request.headers.get('Cookie')?.split(';').map(x=>x.trim()).find(x=>x.startsWith('__Host-vcfstack-oauth='))?.split('=').slice(1).join('=');
  const transaction=await open(saved||'',env.STATE_SECRET);
  if(!transaction||transaction.state!==url.searchParams.get('state'))return error('Sesión de autenticación inválida o vencida. Vuelve a iniciar sesión.');
  if(url.searchParams.has('error')||!url.searchParams.get('code'))return error('No se autorizó el acceso a GitHub.');
  try{
   const tokenResponse=await fetch('https://github.com/login/oauth/access_token',{method:'POST',headers:{Accept:'application/json','Content-Type':'application/json'},body:JSON.stringify({client_id:env.GITHUB_CLIENT_ID,client_secret:env.GITHUB_CLIENT_SECRET,code:url.searchParams.get('code'),redirect_uri:callback,code_verifier:transaction.verifier})});
   const auth=await tokenResponse.json();if(!tokenResponse.ok||!auth.access_token)return error('GitHub no pudo completar la autenticación.');
   const repo=env.GITHUB_REPO||'raultovar82/vcf-vvf';if(!/^[\w.-]+\/[\w.-]+$/.test(repo))return error('Repositorio mal configurado.',503);
   const permissionResponse=await fetch('https://api.github.com/repos/'+repo,{headers:{Authorization:'Bearer '+auth.access_token,Accept:'application/vnd.github+json','User-Agent':'VCFSTACK-OAuth','X-GitHub-Api-Version':'2022-11-28'}});
   const repository=await permissionResponse.json();if(!permissionResponse.ok||!repository.permissions?.push)return error('Tu cuenta no tiene permiso de edición en el repositorio del portal.',403);
   const nonce=random();
   // The JSON is posted only to the exact configured site origin after a Decap handshake.
   const payload=JSON.stringify('authentication:github:success:'+JSON.stringify({token:auth.access_token,provider:'github'})).replace(/</g,'\\u003c');
   const html=`<!doctype html><html lang="es"><meta charset="utf-8"><title>Acceso autorizado · VCFSTACK</title><body><p>Acceso autorizado. Regresa a la ventana del editor.</p><script nonce="${nonce}">const origin=${JSON.stringify(origin)};let sent=false;function receive(e){if(sent||e.origin!==origin||e.source!==window.opener||typeof e.data!=='string'||!e.data.startsWith('authorizing:github'))return;sent=true;window.opener.postMessage(${payload},origin);window.removeEventListener('message',receive);setTimeout(()=>window.close(),500);}window.addEventListener('message',receive);if(window.opener)window.opener.postMessage('authorizing:github',origin);setTimeout(()=>window.close(),60000);</script></body></html>`;
   return new Response(html,{headers:{...headers,'Content-Type':'text/html; charset=utf-8','Set-Cookie':cookie(''),'Content-Security-Policy':`default-src 'none'; script-src 'nonce-${nonce}'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'`}});
  }catch{return error('El servicio de autenticación no está disponible. Intenta de nuevo.',502);}
 }
};
