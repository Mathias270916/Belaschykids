import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const $ = (s) => document.querySelector(s);
const WHATSAPP = "584146087891";
const SUPABASE_URL = import.meta.env?.VITE_SUPABASE_URL || window.SUPABASE_URL || "";
const SUPABASE_ANON_KEY = import.meta.env?.VITE_SUPABASE_ANON_KEY || window.SUPABASE_ANON_KEY || "";
let supabase = null, products = [], settings = {background:"white",background_image:null};
let cart = JSON.parse(localStorage.getItem("belaschy-cart") || "[]");
let adminToken = sessionStorage.getItem("belaschy-admin-token") || "";
let previewProductUrl = null, previewBgUrl = null;

$("#year").textContent = new Date().getFullYear();
function money(n){return new Intl.NumberFormat("es-VE",{style:"currency",currency:"USD"}).format(Number(n)||0)}
function toast(msg){const el=$("#toast");el.textContent=msg;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2600)}
function escapeHtml(v=""){return String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function setupSupabase(){
  if(!SUPABASE_URL || !SUPABASE_ANON_KEY){$("#catalog-grid").innerHTML='<div class="empty-state">La tienda está casi lista ♡<br><small>Falta conectar las credenciales de Supabase. Sigue la guía README.</small></div>';return false}
  supabase=createClient(SUPABASE_URL,SUPABASE_ANON_KEY);return true;
}
async function loadStore(){
  if(!supabase)return;
  try{
    const [{data:p,error:pe},{data:s,error:se}]=await Promise.all([
      supabase.from("products").select("*").eq("active",true).order("created_at",{ascending:false}),
      supabase.from("store_settings").select("*").eq("id",1).maybeSingle()
    ]);
    if(pe)throw pe;if(se)throw se;
    products=p||[];if(s)settings=s;
    renderProducts();applyAppearance();renderCart();
    supabase.channel("public-store-updates").on("postgres_changes",{event:"*",schema:"public",table:"products"},loadStore).on("postgres_changes",{event:"*",schema:"public",table:"store_settings"},loadStore).subscribe();
  }catch(e){console.error(e);$("#catalog-grid").innerHTML='<div class="empty-state">No pudimos cargar el catálogo. Intenta actualizar la página.</div>'}
}
function applyAppearance(){
  document.body.classList.remove("catalog-pink","catalog-black","catalog-image");
  if(settings.background==="pink")document.body.classList.add("catalog-pink");
  if(settings.background==="black")document.body.classList.add("catalog-black");
  if(settings.background_image){document.body.classList.add("catalog-image");document.body.style.setProperty("--catalog-image",`url("${settings.background_image}")`)}
  else document.body.style.removeProperty("--catalog-image");
}
function renderProducts(){
  const grid=$("#catalog-grid");
  if(!products.length){grid.innerHTML='<div class="empty-state">Pronto tendremos cositas preciosas aquí. ♡</div>';return}
  grid.innerHTML=products.map(p=>`<article class="product-card">
    <div class="product-image">${p.image_url?`<img src="${escapeHtml(p.image_url)}" alt="${escapeHtml(p.title)}" loading="lazy">`:'<div class="empty-state">♡</div>'}
    <span class="stock-pill ${p.stock>0&&p.stock<=3?'low':''}">${p.stock>0?`${p.stock} disponibles`:"Agotado"}</span></div>
    <div class="product-info"><h3 class="product-title">${escapeHtml(p.title)}</h3><p class="product-name">${escapeHtml(p.name)}</p>
    ${p.specs?`<p class="product-specs">${escapeHtml(p.specs)}</p>`:""}
    <p class="product-meta">${p.color?`Color: ${escapeHtml(p.color)}`:""}${p.color&&p.size?" · ":""}${p.size?`Talla: ${escapeHtml(p.size)}`:""}</p>
    <div class="product-bottom"><span class="price">${money(p.price)}</span><button class="add-button" data-add="${p.id}" ${p.stock<=0?"disabled":""} aria-label="Agregar ${escapeHtml(p.title)} al carrito">+</button></div></div></article>`).join("");
  grid.querySelectorAll("[data-add]").forEach(b=>b.addEventListener("click",()=>addToCart(b.dataset.add)));
}
function saveCart(){localStorage.setItem("belaschy-cart",JSON.stringify(cart));renderCart()}
function addToCart(id){
  const p=products.find(x=>x.id===id);if(!p)return;
  const item=cart.find(x=>x.id===id);if(item){if(item.qty>=p.stock){toast("No hay más unidades disponibles.");return}item.qty++}else cart.push({id,qty:1});
  saveCart();toast("¡Agregado a tu carrito! ♡");
}
function renderCart(){
  const count=cart.reduce((a,x)=>a+x.qty,0);$("#cart-count").textContent=count;
  const rows=cart.map(item=>{const p=products.find(x=>x.id===item.id);if(!p)return "";return `<div class="cart-row"><img src="${escapeHtml(p.image_url||"")}" alt=""><div><strong>${escapeHtml(p.title)}</strong><small>${money(p.price)} · ${escapeHtml(p.size||"Talla no indicada")}</small><div class="qty-controls"><button data-minus="${p.id}">−</button><span>${item.qty}</span><button data-plus="${p.id}">+</button></div></div><button class="remove-item" data-remove="${p.id}">Quitar</button></div>`}).join("");
  $("#cart-items").innerHTML=rows||'<div class="empty-state">Tu carrito está esperando algo bonito. ♡</div>';
  $("#cart-total").textContent=money(cart.reduce((sum,item)=>{const p=products.find(x=>x.id===item.id);return sum+(p?Number(p.price)*item.qty:0)},0));
  $("#cart-items").querySelectorAll("[data-minus]").forEach(b=>b.onclick=()=>changeQty(b.dataset.minus,-1));
  $("#cart-items").querySelectorAll("[data-plus]").forEach(b=>b.onclick=()=>changeQty(b.dataset.plus,1));
  $("#cart-items").querySelectorAll("[data-remove]").forEach(b=>b.onclick=()=>{cart=cart.filter(x=>x.id!==b.dataset.remove);saveCart()});
}
function changeQty(id,delta){const item=cart.find(x=>x.id===id),p=products.find(x=>x.id===id);if(!item)return;if(delta>0&&item.qty>=p.stock){toast("No hay más unidades disponibles.");return}item.qty+=delta;if(item.qty<=0)cart=cart.filter(x=>x.id!==id);saveCart()}
function openCart(){ $("#cart-drawer").classList.add("open");$("#cart-overlay").classList.add("open")}
function closeCart(){ $("#cart-drawer").classList.remove("open");$("#cart-overlay").classList.remove("open")}
$("#cart-open").onclick=openCart;$("#cart-overlay").onclick=closeCart;document.querySelectorAll("[data-close-cart]").forEach(b=>b.onclick=closeCart);
$("#checkout-open").onclick=()=>{if(!cart.length){toast("Agrega al menos un producto.");return}closeCart();$("#checkout-modal").classList.add("open")};
document.querySelectorAll("[data-close-checkout]").forEach(b=>b.onclick=()=>$("#checkout-modal").classList.remove("open"));
$("#checkout-modal").addEventListener("click",e=>{if(e.target.id==="checkout-modal")e.currentTarget.classList.remove("open")});
$("#checkout-form").onsubmit=e=>{
  e.preventDefault();const f=new FormData(e.currentTarget);let lines=[],total=0;
  for(const item of cart){const p=products.find(x=>x.id===item.id);if(!p)continue;total+=Number(p.price)*item.qty;lines.push(`🧸 ${p.title} — ${p.name}\n   ${item.qty} x ${money(p.price)} | Color: ${p.color||"No indicado"} | Talla: ${p.size||"No indicada"}\n   Stock mostrado: ${p.stock}`)}
  const msg=`🌸👑 *PEDIDO NUEVO — BELASCHYKIDS.C.A* 👑🌸\n━━━━━━━━━━━━━━━━━━\n👗 *DETALLE DEL PEDIDO*\n${lines.join("\n\n")}\n\n💵 *TOTAL: ${money(total)}*\n━━━━━━━━━━━━━━━━━━\n🙋 *DATOS DEL CLIENTE*\n🪪 Nombre: ${f.get("firstName")} ${f.get("lastName")}\n🆔 Cédula: ${f.get("cedula")}\n💳 Método de pago: ${f.get("payment")}\n🚚 Entrega: ${f.get("delivery")}\n📝 Nota adicional: ${f.get("note")||"Sin nota"}\n\n💗 ¡Gracias por elegir Belaschykids.C.A!`;
  window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`,"_blank","noopener");
};
function api(path,body){return fetch(path,{method:"POST",headers:{"Content-Type":"application/json","Authorization":`Bearer ${adminToken}`},body:JSON.stringify(body||{})}).then(async r=>{const d=await r.json();if(!r.ok)throw new Error(d.error||"Ocurrió un error");return d})}
function openAdmin(){ $("#admin-modal").classList.add("open");$("#admin-login-view").hidden=!!adminToken;$("#admin-panel-view").hidden=!adminToken;if(adminToken)loadAdminProducts()}
$("#admin-open").onclick=openAdmin;document.querySelectorAll("[data-close-admin]").forEach(b=>b.onclick=()=>$("#admin-modal").classList.remove("open"));
$("#admin-modal").addEventListener("click",e=>{if(e.target.id==="admin-modal")e.currentTarget.classList.remove("open")});
$("#admin-login-form").onsubmit=async e=>{e.preventDefault();const btn=e.submitter;btn.disabled=true;$("#login-error").textContent="";try{const d=await fetch("/api/admin-login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({password:new FormData(e.currentTarget).get("password")})}).then(async r=>{let j=await r.json();if(!r.ok)throw Error(j.error);return j});adminToken=d.token;sessionStorage.setItem("belaschy-admin-token",adminToken);openAdmin()}catch(err){$("#login-error").textContent=err.message}finally{btn.disabled=false}};
$("#admin-logout").onclick=()=>{adminToken="";sessionStorage.removeItem("belaschy-admin-token");openAdmin()};
document.querySelectorAll(".tab").forEach(b=>b.onclick=()=>{document.querySelectorAll(".tab").forEach(x=>x.classList.toggle("active",x===b));$("#admin-products-tab").hidden=b.dataset.tab!=="products";$("#admin-appearance-tab").hidden=b.dataset.tab!=="appearance"});
async function loadAdminProducts(){try{const d=await api("/api/admin-products",{action:"list"});$("#admin-product-list").innerHTML=d.products.map(p=>`<div class="admin-product"><img src="${escapeHtml(p.image_url||"")}" alt=""><div><strong>${escapeHtml(p.title)}</strong><small>${money(p.price)} · Stock: ${p.stock}</small></div><button data-edit="${p.id}">Editar</button><button data-delete="${p.id}">Eliminar</button></div>`).join("")||'<p class="muted">Aún no hay productos.</p>';
$("#admin-product-list").querySelectorAll("[data-edit]").forEach(b=>b.onclick=()=>editProduct(b.dataset.edit,d.products));$("#admin-product-list").querySelectorAll("[data-delete]").forEach(b=>b.onclick=()=>deleteProduct(b.dataset.delete))}catch(e){toast(e.message)}}
function editProduct(id,list){const p=list.find(x=>x.id===id),f=$("#product-form");Object.entries(p).forEach(([k,v])=>{if(f.elements[k])f.elements[k].value=v??""});f.dataset.currentImage=p.image_url||"";$("#product-form-title").textContent="Editar producto";$("#product-cancel").hidden=false;$("#image-preview").innerHTML=p.image_url?`<img src="${escapeHtml(p.image_url)}">`:"Vista previa de imagen";f.scrollIntoView({behavior:"smooth"})}
$("#product-cancel").onclick=()=>resetProductForm();
function resetProductForm(){const f=$("#product-form");f.reset();f.elements.id.value="";f.dataset.currentImage="";$("#product-form-title").textContent="Agregar producto";$("#product-cancel").hidden=true;$("#image-preview").textContent="Vista previa de imagen"}
$("#product-form").elements.image.addEventListener("change",e=>showPreview(e.target.files[0],"#image-preview"));
$("#appearance-form").elements.backgroundImage.addEventListener("change",e=>showPreview(e.target.files[0],"#background-preview"));
function showPreview(file,target){if(!file)return;const url=URL.createObjectURL(file);$(target).innerHTML=`<img src="${url}">`}
async function uploadImage(file){if(!file)return null;if(file.size>5*1024*1024)throw Error("La imagen supera 5 MB.");const d=await api("/api/admin-upload",{fileName:file.name,contentType:file.type});const up=await fetch(d.signedUrl,{method:"PUT",headers:{"Content-Type":file.type,"x-upsert":"true"},body:file});if(!up.ok)throw Error("No se pudo subir la imagen.");return d.publicUrl}
$("#product-form").onsubmit=async e=>{e.preventDefault();const f=e.currentTarget,btn=e.submitter;btn.disabled=true;$("#product-error").textContent="";try{const fd=new FormData(f);let image_url=f.dataset.currentImage||null;if(fd.get("image").size)image_url=await uploadImage(fd.get("image"));const product={id:fd.get("id")||undefined,title:fd.get("title"),name:fd.get("name"),specs:fd.get("specs"),color:fd.get("color"),size:fd.get("size"),price:Number(fd.get("price")),stock:Number(fd.get("stock")),image_url,active:true};await api("/api/admin-products",{action:"save",product});resetProductForm();await loadAdminProducts();toast("Producto guardado ♡");await loadStore()}catch(err){$("#product-error").textContent=err.message}finally{btn.disabled=false}};
async function deleteProduct(id){if(!confirm("¿Eliminar este producto del catálogo?"))return;try{await api("/api/admin-products",{action:"delete",id});await loadAdminProducts();await loadStore();toast("Producto eliminado")}catch(e){toast(e.message)}}
$("#appearance-form").onsubmit=async e=>{e.preventDefault();const f=e.currentTarget,btn=e.submitter;btn.disabled=true;$("#appearance-error").textContent="";try{let background_image=settings.background_image;const file=f.elements.backgroundImage.files[0];if(file)background_image=await uploadImage(file);const background=new FormData(f).get("background")||"white";await api("/api/admin-settings",{background,background_image});settings={...settings,background,background_image};applyAppearance();toast("Apariencia actualizada ♡")}catch(err){$("#appearance-error").textContent=err.message}finally{btn.disabled=false}};
async function loadAdminSettings(){try{const d=await api("/api/admin-settings",{action:"get"});settings=d.settings;const r=$("#appearance-form").querySelector(`[name="background"][value="${settings.background||"white"}"]`);if(r)r.checked=true;$("#background-preview").innerHTML=settings.background_image?`<img src="${escapeHtml(settings.background_image)}">`:"Sin imagen de fondo"}catch(e){}}
const oldOpenAdmin=openAdmin;
$("#admin-open").onclick=()=>{oldOpenAdmin();if(adminToken)loadAdminSettings()};
if(setupSupabase())loadStore();
