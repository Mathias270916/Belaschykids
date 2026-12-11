import { makeToken, method } from "./_lib/admin.js";
export default function handler(req,res){
  if(!method(req,res))return;
  const expected=process.env.ADMIN_PASSWORD;
  if(!expected){res.status(500).json({error:"Configura ADMIN_PASSWORD en Vercel."});return}
  if(typeof req.body?.password!=="string"||req.body.password!==expected){res.status(401).json({error:"Clave incorrecta."});return}
  try{res.status(200).json({token:makeToken()})}catch(e){res.status(500).json({error:e.message})}
}
