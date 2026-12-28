(() => {
  "use strict";
  const PK="adamak_products_v1", OK="adamak_orders_v1";
  const defaults=[
    {id:"hoodie-black",name:"هودی آدمک مشکی",category:"hoodie",price:1290000,stock:18,image:"images/hoodie-black.svg",description:"هودی مشکی با طراحی اختصاصی آدمک",createdAt:1},
    {id:"hoodie-cream",name:"هودی آدمک کرم",category:"hoodie",price:1290000,stock:14,image:"images/hoodie-cream.svg",description:"هودی کرم با طراحی اختصاصی آدمک",createdAt:2},
    {id:"tshirt",name:"تیشرت آدمک",category:"tshirt",price:590000,stock:30,image:"images/tshirt.svg",description:"تیشرت روزمره برند آدمک",createdAt:3},
    {id:"sweatshirt",name:"دورس آدمک",category:"sweatshirt",price:990000,stock:20,image:"images/sweatshirt.svg",description:"دورس راحت و ساده آدمک",createdAt:4}
  ];
  const $=id=>document.getElementById(id);
  const read=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}};
  const save=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
  let products=read(PK,null);if(!Array.isArray(products)){products=defaults;save(PK,products)}
  let orders=read(OK,[]);if(!Array.isArray(orders))orders=[];
  const toman=n=>`${Number(n||0).toLocaleString("fa-IR")} تومان`;
  const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  function renderOrders(){
    orders=read(OK,[]);$("ordersCount").textContent=`${orders.length.toLocaleString("fa-IR")} سفارش`;
    $("ordersList").innerHTML=orders.length?orders.map(o=>`<article class="order-card"><div class="order-top"><span class="order-id">${esc(o.id)}</span><span class="order-date">${new Date(o.date).toLocaleString("fa-IR")}</span></div>
      <div class="customer-grid"><div><span>نام مشتری</span><b>${esc(o.customer?.name)}</b></div><div><span>شماره تماس</span><b>${esc(o.customer?.phone)}</b></div><div><span>آدرس</span><b>${esc(o.customer?.address)}</b></div></div>
      <div class="order-items">${(o.items||[]).map(i=>`${esc(i.name)} × ${Number(i.qty).toLocaleString("fa-IR")} | ${toman(i.price*i.qty)}`).join("<br>")}</div>
      ${o.note?`<p class="order-items">توضیحات: ${esc(o.note)}</p>`:""}
      <div class="order-footer"><strong>${toman(o.total)}</strong><label>وضعیت: <select data-status="${esc(o.id)}">${["در انتظار بررسی","تأیید شده","در حال آماده‌سازی","ارسال شده","تحویل شده","لغو شده"].map(s=>`<option ${o.status===s?"selected":""}>${s}</option>`).join("")}</select></label></div></article>`).join(""):`<div class="empty">هنوز سفارشی در این مرورگر ثبت نشده است.</div>`;
  }
  function renderProducts(){
    $("productsList").innerHTML=products.length?`<table class="product-table"><thead><tr><th>محصول</th><th>قیمت</th><th>موجودی</th><th>دسته</th><th>عملیات</th></tr></thead><tbody>${products.map(p=>`<tr><td><img src="${esc(p.image)}" alt="">${esc(p.name)}</td><td>${toman(p.price)}</td><td>${Number(p.stock).toLocaleString("fa-IR")}</td><td>${esc(p.category)}</td><td><button class="action-btn" data-edit="${esc(p.id)}">ویرایش</button><button class="action-btn delete" data-delete="${esc(p.id)}">حذف</button></td></tr>`).join("")}</tbody></table>`:`<div class="empty">محصولی وجود ندارد.</div>`;
  }
  document.querySelectorAll(".tab").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll(".tab").forEach(x=>x.classList.toggle("active",x===b));$("ordersPanel").hidden=b.dataset.tab!=="orders";$("productsPanel").hidden=b.dataset.tab!=="products"}));
  $("ordersList").addEventListener("change",e=>{const id=e.target.dataset.status;if(!id)return;orders=read(OK,[]);const o=orders.find(x=>x.id===id);if(o){o.status=e.target.value;save(OK,orders)}});
  $("productsList").addEventListener("click",e=>{
    const edit=e.target.closest("[data-edit]"),del=e.target.closest("[data-delete]");
    if(edit){const p=products.find(x=>x.id===edit.dataset.edit);if(p)openProduct(p)}
    if(del&&confirm("این محصول حذف شود؟")){products=products.filter(p=>p.id!==del.dataset.delete);save(PK,products);renderProducts()}
  });
  function openProduct(p){
    const f=$("productForm");f.reset();f.elements.id.value=p?.id||"";f.elements.name.value=p?.name||"";f.elements.category.value=p?.category||"hoodie";f.elements.price.value=p?.price??0;f.elements.stock.value=p?.stock??0;f.elements.image.value=p?.image||"images/hoodie-black.svg";f.elements.description.value=p?.description||"";
    $("productDialogTitle").textContent=p?"ویرایش محصول":"افزودن محصول";$("productDialog").showModal();
  }
  $("addProduct").addEventListener("click",()=>openProduct(null));$("closeProductDialog").addEventListener("click",()=>$("productDialog").close());
  $("productForm").addEventListener("submit",e=>{
    e.preventDefault();const f=e.currentTarget,d=new FormData(f),id=String(d.get("id")||"").trim()||`adk-${Date.now()}`;
    const p={id,name:String(d.get("name")).trim(),category:String(d.get("category")),price:Math.max(0,Number(d.get("price"))),stock:Math.max(0,Number(d.get("stock"))),image:String(d.get("image")).trim(),description:String(d.get("description")||"").trim(),createdAt:Date.now()};
    if(!p.name||!p.image||!Number.isFinite(p.price)||!Number.isFinite(p.stock)){alert("اطلاعات محصول را بررسی کن.");return}
    const i=products.findIndex(x=>x.id===id);if(i>=0)products[i]=p;else products.unshift(p);
    save(PK,products);$("productDialog").close();renderProducts();
  });
  renderOrders();renderProducts();
})();