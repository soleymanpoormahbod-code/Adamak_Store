(() => {
  "use strict";
  const PRODUCTS_KEY = "adamak_products_v1";
  const CART_KEY = "adamak_cart_v1";
  const ORDERS_KEY = "adamak_orders_v1";
  const defaults = [
    {id:"hoodie-black",name:"هودی آدمک مشکی",category:"hoodie",price:1290000,stock:18,image:"images/hoodie-black.svg",description:"هودی مشکی با طراحی اختصاصی آدمک",createdAt:1},
    {id:"hoodie-cream",name:"هودی آدمک کرم",category:"hoodie",price:1290000,stock:14,image:"images/hoodie-cream.svg",description:"هودی کرم با طراحی اختصاصی آدمک",createdAt:2},
    {id:"tshirt",name:"تیشرت آدمک",category:"tshirt",price:590000,stock:30,image:"images/tshirt.svg",description:"تیشرت روزمره برند آدمک",createdAt:3},
    {id:"sweatshirt",name:"دورس آدمک",category:"sweatshirt",price:990000,stock:20,image:"images/sweatshirt.svg",description:"دورس راحت و ساده آدمک",createdAt:4}
  ];
  const $ = id => document.getElementById(id);
  const read = (key, fallback) => { try { const v=JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, value) => localStorage.setItem(key, JSON.stringify(value));
  let products = read(PRODUCTS_KEY, null);
  if (!Array.isArray(products)) { products = defaults; save(PRODUCTS_KEY, products); }
  let cart = read(CART_KEY, []);
  if (!Array.isArray(cart)) cart = [];
  let category = "all";
  const toman = n => `${Number(n||0).toLocaleString("fa-IR")} تومان`;
  const escapeHTML = s => String(s ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const productById = id => products.find(p=>p.id===id);
  function renderProducts(){
    const q=($("searchInput").value||"").trim().toLowerCase(), sort=$("sortSelect").value;
    let list=products.filter(p=>(category==="all"||p.category===category)&&(`${p.name} ${p.description||""}`).toLowerCase().includes(q));
    if(sort==="low") list.sort((a,b)=>a.price-b.price);
    if(sort==="high") list.sort((a,b)=>b.price-a.price);
    if(sort==="new") list.sort((a,b)=>(b.createdAt||0)-(a.createdAt||0));
    $("resultCount").textContent=`${list.length.toLocaleString("fa-IR")} محصول`;
    $("emptyProducts").hidden=list.length>0;
    $("productGrid").innerHTML=list.map(p=>`<article class="product-card">
      <div class="product-image"><img src="${escapeHTML(p.image)}" alt="${escapeHTML(p.name)}" loading="lazy"><span class="stock-tag">${p.stock>0?"آدمک اورجینال":"ناموجود"}</span></div>
      <div class="product-info"><h3>${escapeHTML(p.name)}</h3><div class="product-meta"><span class="price">${toman(p.price)}</span><button class="add-btn" data-add="${escapeHTML(p.id)}" ${p.stock<=0?"disabled":""}>افزودن به سبد +</button></div></div>
    </article>`).join("");
  }
  function cleanCart(){ cart=cart.filter(item=>productById(item.id)&&item.qty>0).map(item=>({...item,qty:Math.min(item.qty,productById(item.id).stock)})).filter(item=>item.qty>0); save(CART_KEY,cart); }
  function cartTotal(){return cart.reduce((sum,item)=>{const p=productById(item.id);return sum+(p?p.price*item.qty:0)},0)}
  function renderCart(){
    cleanCart(); $("cartCount").textContent=cart.reduce((s,i)=>s+i.qty,0).toLocaleString("fa-IR");
    $("cartTotal").textContent=toman(cartTotal()); $("checkoutTotal").textContent=toman(cartTotal());
    $("cartItems").innerHTML=cart.length?cart.map(item=>{const p=productById(item.id);return `<div class="cart-row"><img src="${escapeHTML(p.image)}" alt=""><div class="cart-row-main"><b>${escapeHTML(p.name)}</b><small>${toman(p.price)}</small><div class="quantity"><button data-qty="${p.id}" data-delta="-1" aria-label="کم کردن">−</button><b>${item.qty.toLocaleString("fa-IR")}</b><button data-qty="${p.id}" data-delta="1" aria-label="زیاد کردن">+</button><button class="remove-btn" data-remove="${p.id}">حذف</button></div></div></div>`}).join(""):`<div class="empty-state">سبد خریدت هنوز خالیه.</div>`;
  }
  function openCart(){renderCart();$("cartOverlay").hidden=false;$("cartDrawer").classList.add("open");$("cartDrawer").setAttribute("aria-hidden","false")}
  function closeCart(){$("cartOverlay").hidden=true;$("cartDrawer").classList.remove("open");$("cartDrawer").setAttribute("aria-hidden","true")}
  function addToCart(id){const p=productById(id);if(!p||p.stock<1)return;const item=cart.find(i=>i.id===id);if(item){if(item.qty>=p.stock){alert("بیشتر از موجودی قابل افزودن نیست.");return}item.qty++}else cart.push({id,qty:1});save(CART_KEY,cart);renderCart()}
  $("productGrid").addEventListener("click",e=>{const b=e.target.closest("[data-add]");if(b)addToCart(b.dataset.add)});
  $("cartItems").addEventListener("click",e=>{
    const q=e.target.closest("[data-qty]"),r=e.target.closest("[data-remove]");
    if(r)cart=cart.filter(i=>i.id!==r.dataset.remove);
    if(q){const item=cart.find(i=>i.id===q.dataset.qty),p=productById(q.dataset.qty);if(item){item.qty+=Number(q.dataset.delta);if(item.qty<=0)cart=cart.filter(i=>i!==item);else if(item.qty>p.stock)item.qty=p.stock;}}
    save(CART_KEY,cart);renderCart();
  });
  $("categoryFilters").addEventListener("click",e=>{const b=e.target.closest("[data-category]");if(!b)return;category=b.dataset.category;document.querySelectorAll(".chip").forEach(x=>x.classList.toggle("active",x===b));renderProducts()});
  $("searchInput").addEventListener("input",renderProducts);$("sortSelect").addEventListener("change",renderProducts);
  $("openCart").addEventListener("click",openCart);$("closeCart").addEventListener("click",closeCart);$("cartOverlay").addEventListener("click",closeCart);
  $("checkoutBtn").addEventListener("click",()=>{if(!cart.length){alert("سبد خرید خالی است.");return}closeCart();$("checkoutDialog").showModal();$("checkoutTotal").textContent=toman(cartTotal())});
  $("closeCheckout").addEventListener("click",()=>$("checkoutDialog").close());
  $("checkoutForm").addEventListener("submit",e=>{
    e.preventDefault();cleanCart();if(!cart.length){alert("سبد خرید خالی است.");$("checkoutDialog").close();return}
    const data=new FormData(e.currentTarget),phone=String(data.get("phone")||"").trim();
    if(phone.replace(/[^\d+]/g,"").length<8){alert("شماره تماس را بررسی کن.");return}
    const items=cart.map(i=>{const p=productById(i.id);return {id:p.id,name:p.name,price:p.price,qty:i.qty}});
    const orders=read(ORDERS_KEY,[]);
    const tracking="ADK-"+Math.random().toString(36).slice(2,6).toUpperCase()+"-"+Date.now().toString().slice(-5);
    const order={id:tracking,customer:{name:String(data.get("name")).trim(),phone,address:String(data.get("address")).trim()},note:String(data.get("note")||"").trim(),items,total:cartTotal(),date:new Date().toISOString(),status:"در انتظار بررسی"};
    orders.unshift(order);save(ORDERS_KEY,orders);
    products=products.map(p=>{const i=cart.find(x=>x.id===p.id);return i?{...p,stock:Math.max(0,p.stock-i.qty)}:p});save(PRODUCTS_KEY,products);
    cart=[];save(CART_KEY,cart);$("checkoutDialog").close();$("checkoutForm").reset();renderProducts();renderCart();
    $("trackingNumber").textContent=tracking;$("successDialog").showModal();
  });
  $("finishOrder").addEventListener("click",()=>$("successDialog").close());
  renderProducts();renderCart();
})();