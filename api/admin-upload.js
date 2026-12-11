import crypto from "node:crypto";
import { supabaseAdmin, method, requireAdmin } from "./_lib/admin.js";
export default async function handler(req,res){
  if(!method(req,res)||!requireAdmin(req,res))return;
  try{
    const {fileName,contentType}=req.body||{};
    if(!["image/jpeg","image/png","image/webp","image/gif"].includes(contentType))return res.status(400).json({error:"Formato de imagen no permitido."});
    const ext=({ "image/jpeg":"jpg","image/png":"png","image/webp":"webp","image/gif":"gif"})[contentType];
    const path=`${Date.now()}-${crypto.randomBytes(6).toString("hex")}.${ext}`;
    const db=supabaseAdmin();
    const {data,error}=await db.storage.from("catalog-images").createSignedUploadUrl(path);
    if(error)throw error;
    const {data:pub}=db.storage.from("catalog-images").getPublicUrl(path);
    return res.status(200).json({signedUrl:data.signedUrl,publicUrl:pub.publicUrl,path});
  }catch(e){console.error(e);return res.status(500).json({error:"No se pudo preparar la subida de imagen."})}
}
