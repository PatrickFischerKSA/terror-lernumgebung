export async function passwordMatches(password,credential){
 try{
  const {salt,hash}=JSON.parse(credential||'');
  if(typeof password!=='string'||password.length>128||!/^[a-f0-9]{32}$/.test(salt)||!/^[a-f0-9]{64}$/.test(hash))return false;
  const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveBits']);
  const bits=new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',salt:Uint8Array.from(salt.match(/../g),x=>parseInt(x,16)),iterations:100000,hash:'SHA-256'},key,256));
  const expected=Uint8Array.from(hash.match(/../g),x=>parseInt(x,16));let different=0;for(let i=0;i<32;i++)different|=bits[i]^expected[i];return different===0;
 }catch{return false;}
}
