import { supabaseAdmin, method, requireAdmin } from "./_lib/admin.js";
export default async function handler(req,res){
  if(!method(req,res)||!requireAdmin(req,res))return;
  try{
    const db=supabaseAdmin(),{action,product,id}=req.body||{};
    if(action==="list"){
      const {data,error}=await db.from("products").select("*").order("created_at",{ascending:false});
      if(error)throw error;return res.status(200).json({products:data||[]});
    }
    if(action==="save"){
      if(!product?.title||!product?.name||!Number.isFinite(Number(product.price))||Number(product.price)<0||!Number.isInteger(Number(product.stock))||Number(product.stock)<0) return res.status(400).json({error:"Revisa título, nombre, precio y stock."});
      const clean={title:String(product.title).slice(0,120),name:String(product.name).slice(0,120),specs:String(product.specs||"").slice(0,1000),color:String(product.color||"").slice(0,80),size:String(product.size||"").slice(0,80),price:Number(product.price),stock:Number(product.stock),image_url:product.image_url||null,active:true};
      const q=product.id?db.from("products").update(clean).eq("id",product.id):db.from("products").insert(clean);
      const {error}=await q;if(error)throw error;return res.status(200).json({ok:true});
    }
    if(action==="delete"){
      const {error}=await db.from("products").delete().eq("id",id);if(error)throw error;return res.status(200).json({ok:true});
    }
    return res.status(400).json({error:"Acción no reconocida."});
  }catch(e){console.error(e);return res.status(500).json({error:"No se pudo completar la operación."})}
}
