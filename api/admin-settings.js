import { supabaseAdmin, method, requireAdmin } from "./_lib/admin.js";
export default async function handler(req,res){
  if(!method(req,res)||!requireAdmin(req,res))return;
  try{
    const db=supabaseAdmin(),body=req.body||{};
    if(body.action==="get"){
      const {data,error}=await db.from("store_settings").select("*").eq("id",1).single();if(error)throw error;return res.status(200).json({settings:data});
    }
    if(!["white","pink","black"].includes(body.background))return res.status(400).json({error:"Color de fondo no válido."});
    const {error}=await db.from("store_settings").upsert({id:1,background:body.background,background_image:body.background_image||null});if(error)throw error;
    return res.status(200).json({ok:true});
  }catch(e){console.error(e);return res.status(500).json({error:"No se pudo guardar la apariencia."})}
}
