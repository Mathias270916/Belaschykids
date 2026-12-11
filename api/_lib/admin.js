import crypto from "node:crypto";
import { createClient } from "@supabase/supabase-js";

export function supabaseAdmin(){
  const url=process.env.SUPABASE_URL, key=process.env.SUPABASE_SERVICE_ROLE_KEY;
  if(!url||!key)throw new Error("Faltan SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY.");
  return createClient(url,key,{auth:{persistSession:false}});
}
const secret=()=>process.env.ADMIN_TOKEN_SECRET;
export function makeToken(){
  if(!secret())throw new Error("Configura ADMIN_TOKEN_SECRET en Vercel.");
  const payload=Buffer.from(JSON.stringify({exp:Date.now()+1000*60*60*8})).toString("base64url");
  const sig=crypto.createHmac("sha256",secret()).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}
export function authorized(req){
  try{
    const token=(req.headers.authorization||"").replace(/^Bearer\s+/i,"");
    const [payload,sig]=token.split(".");
    const expected=crypto.createHmac("sha256",secret()).update(payload).digest();
    const actual=Buffer.from(sig,"base64url");
    if(expected.length!==actual.length||!crypto.timingSafeEqual(expected,actual))return false;
    return JSON.parse(Buffer.from(payload,"base64url").toString()).exp>Date.now();
  }catch{return false}
}
export function method(req,res){
  if(req.method!=="POST"){res.status(405).json({error:"Método no permitido"});return false}
  return true;
}
export function requireAdmin(req,res){
  if(!authorized(req)){res.status(401).json({error:"Sesión no válida. Vuelve a ingresar."});return false}
  return true;
}
