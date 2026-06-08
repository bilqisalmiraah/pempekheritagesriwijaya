const WA_NUMBER = '6289636117356';
const products = [
  {id:1,name:'Pempek Kapal Selam',price:18000,category:'pempek',img:'https://cdn.phototourl.com/free/2026-06-07-ff1ecf04-74e7-4bbc-abe3-9a22fea18c35.jpg'},
  {id:2,name:'Pempek Lenjer',price:12000,category:'pempek',img:'https://cdn.phototourl.com/free/2026-06-07-68d88379-a50f-493f-9767-5072e40a7e04.jpg'},
  {id:3,name:'Pempek Adaan',price:10000,category:'pempek',img:'https://cdn.phototourl.com/free/2026-06-07-5e9c078b-44a0-48e5-a20e-5b49e59d9fa7.jpg'},
  {id:4,name:'Pempek Kulit',price:10000,category:'pempek',img:'https://cdn.phototourl.com/free/2026-06-07-86f2b845-fa4d-4eda-ac7a-633d3664bfe8.jpg'},
  {id:5,name:'Pempek Telur Kecil',price:8000,category:'pempek',img:'https://cdn.phototourl.com/free/2026-06-07-6c16451f-07e8-4e50-8bea-e4a802f7475e.jpg'},
  {id:6,name:'Paket Campur',price:50000,category:'paket',img:'https://cdn.phototourl.com/free/2026-06-07-0d8e1b6d-96bf-4d2c-8017-f08305d8afd1.jpg'},
  {id:7,name:'Paket Keluarga 20 pcs',price:150000,category:'paket',img:'https://cdn.phototourl.com/free/2026-06-07-02fc6a0c-cc68-4665-839b-331120d30011.jpg'},
  {id:8,name:'Cuko Botol 250ml',price:15000,category:'paket',img:'https://cdn.phototourl.com/free/2026-06-07-ed0c384e-b21b-4ee6-9d4b-fca05ae4064d.jpg'}
];
const vouchers = [
  {code:'HERITAGE10',title:'DISKON 10%',desc:'Minimal belanja Rp50.000',type:'percent',value:10,min:50000,cls:'orange'},
  {code:'ONGKIR99',title:'GRATIS ONGKIR',desc:'Minimal belanja Rp75.000',type:'nominal',value:12000,min:75000,cls:'brown'},
  {code:'HEMAT22',title:'BELI 20 PCS GRATIS 2 PCS',desc:'Untuk semua jenis pempek',type:'nominal',value:20000,min:150000,cls:'green'}
];
let cart = JSON.parse(localStorage.getItem('pempekCart')) || [];
let activeCoupon = localStorage.getItem('pempekCoupon') || '';
let showAll = false;
const rupiah = n => new Intl.NumberFormat('id-ID',{style:'currency',currency:'IDR',maximumFractionDigits:0}).format(n);
const $ = id => document.getElementById(id);
function toast(msg){$('toast').textContent=msg;$('toast').classList.add('show');setTimeout(()=>$('toast').classList.remove('show'),1800)}
function save(){localStorage.setItem('pempekCart',JSON.stringify(cart));localStorage.setItem('pempekCoupon',activeCoupon);renderCartCount();}
function renderProducts(){
  const q = $('searchInput').value.toLowerCase().trim();
  const cat = $('categoryFilter').value;
  let filtered = products.filter(p => (cat==='semua'||p.category===cat) && (p.name.toLowerCase().includes(q)||String(p.price).includes(q)));
  const visible = showAll ? filtered : filtered.slice(0,6);
  $('productList').innerHTML = visible.map(p=>`<article class="product"><img src="${p.img}" alt="${p.name}"><h4>${p.name.replace(' ','<br>')}</h4><p>${rupiah(p.price)}</p><button onclick="addToCart(${p.id})">Beli Sekarang</button></article>`).join('');
  $('emptyProduct').style.display = filtered.length ? 'none':'block';
  $('toggleProducts').textContent = showAll ? 'Tampilkan Sedikit' : 'Lihat Semua ›';
}
function renderVouchers(){
  $('voucherList').innerHTML = vouchers.map(v=>`<div class="voucher ${v.cls}" onclick="copyCoupon('${v.code}')"><span>VOUCHER</span><h3>${v.title}</h3><p>${v.desc}</p><b>KODE: ${v.code}</b><br><button onclick="event.stopPropagation();useCoupon('${v.code}')">Pakai Voucher</button></div>`).join('');
}
function addToCart(id){
  const found = cart.find(i=>i.id===id);
  found ? found.qty++ : cart.push({id,qty:1});
  save(); renderCart(); toast('Produk masuk keranjang');
}
function changeQty(id,delta){
  const item = cart.find(i=>i.id===id); if(!item) return;
  item.qty += delta; if(item.qty<=0) cart = cart.filter(i=>i.id!==id);
  save(); renderCart();
}
function renderCartCount(){ $('cartCount').textContent = cart.reduce((s,i)=>s+i.qty,0); }
function getTotals(){
  const subtotal = cart.reduce((s,i)=>{const p=products.find(x=>x.id===i.id);return s+(p.price*i.qty)},0);
  const voucher = vouchers.find(v=>v.code===activeCoupon);
  let discount = 0;
  if(voucher && subtotal >= voucher.min){ discount = voucher.type==='percent' ? Math.round(subtotal*voucher.value/100) : voucher.value; }
  return {subtotal, discount, total: Math.max(0, subtotal-discount), voucher};
}
function renderCart(){
  const box = $('cartItems');
  if(!cart.length){ box.innerHTML='<p>Keranjang masih kosong.</p>'; }
  else{
    box.innerHTML = cart.map(i=>{const p=products.find(x=>x.id===i.id);return `<div class="cart-row"><div><b>${p.name}</b><br><small>${rupiah(p.price)} x ${i.qty}</small></div><div class="qty"><button onclick="changeQty(${i.id},-1)">-</button><b>${i.qty}</b><button onclick="changeQty(${i.id},1)">+</button><button class="remove" onclick="removeItem(${i.id})">×</button></div></div>`}).join('');
  }
  $('couponInput').value = activeCoupon;
  const t = getTotals();
  $('subtotalText').textContent = rupiah(t.subtotal); $('discountText').textContent = rupiah(t.discount); $('totalText').textContent = rupiah(t.total);
}
function removeItem(id){ cart = cart.filter(i=>i.id!==id); save(); renderCart(); }
function useCoupon(code){ activeCoupon=code; save(); renderCart(); openModal('cartModal'); toast('Voucher dipakai: '+code); }
function copyCoupon(code){ navigator.clipboard?.writeText(code); toast('Kode voucher disalin: '+code); }
function openModal(id){ $(id).classList.add('active'); $(id).setAttribute('aria-hidden','false'); renderCart(); }
function closeModal(id){ $(id).classList.remove('active'); $(id).setAttribute('aria-hidden','true'); }
function checkout(e){
  e.preventDefault();
  if(!cart.length){ toast('Keranjang masih kosong'); return; }
  const name=$('customerName').value.trim(), address=$('customerAddress').value.trim(), pay=$('paymentMethod').value;
  const t=getTotals();
  const items = cart.map(i=>{const p=products.find(x=>x.id===i.id);return `- ${p.name} x${i.qty} = ${rupiah(p.price*i.qty)}`}).join('\n');
  const msg = `Halo Pempek Heritage Sriwijaya, saya mau pesan:\n\n${items}\n\nSubtotal: ${rupiah(t.subtotal)}\nVoucher: ${activeCoupon || '-'}\nDiskon: ${rupiah(t.discount)}\nTotal: ${rupiah(t.total)}\n\nNama: ${name}\nAlamat: ${address}\nPembayaran: ${pay}`;
  window.open(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`,'_blank');
}
function generateMember(e){
  e.preventDefault();
  const name=$('memberName').value.trim().toUpperCase(); const phone=$('memberPhone').value.trim();
  if(!name || !phone) return;
  const code = 'SRW-' + Date.now().toString().slice(-8);
  $('cardNumber').textContent = code;
  $('qrBox').textContent = name.slice(0,2);
  localStorage.setItem('pempekMember',JSON.stringify({name,phone,code}));
  toast('Member berhasil dibuat');
}
function loadMember(){
  const data = JSON.parse(localStorage.getItem('pempekMember') || 'null');
  if(data){ $('memberName').value=data.name; $('memberPhone').value=data.phone; $('cardNumber').textContent=data.code; $('qrBox').textContent=data.name.slice(0,2); }
}
$('hamburger').addEventListener('click',()=>$('navMenu').classList.toggle('active'));
document.querySelectorAll('nav a').forEach(a=>a.addEventListener('click',()=>$('navMenu').classList.remove('active')));
$('openCart').addEventListener('click',()=>openModal('cartModal'));
document.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>closeModal(b.dataset.close)));
$('cartModal').addEventListener('click',e=>{ if(e.target.id==='cartModal') closeModal('cartModal') });
$('searchInput').addEventListener('input',renderProducts); $('categoryFilter').addEventListener('change',renderProducts);
$('openSearch').addEventListener('click',()=>{document.querySelector('#produk').scrollIntoView();$('searchInput').focus();});
$('toggleProducts').addEventListener('click',()=>{showAll=!showAll;renderProducts();});
$('applyCoupon').addEventListener('click',()=>{activeCoupon=$('couponInput').value.trim().toUpperCase();save();renderCart();toast('Voucher diproses');});
$('checkoutForm').addEventListener('submit',checkout); $('memberForm').addEventListener('submit',generateMember);
renderProducts(); renderVouchers(); renderCartCount(); loadMember(); renderCart();
