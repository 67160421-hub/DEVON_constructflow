/* DEVON · ตัวเลขแจ้งเตือนบนเมนู "ศูนย์อนุมัติเอกสาร"
   นับเอกสาร PR, PO, ใบเบิกวัสดุ (MR), BOQ และ BOQ-VO ที่รอพิจารณา */
(function(){
 var REC='cf_procurement_records',BOQ='DEVON-boq-documents-v1',ISS='cf_material_issues_v1';
 function read(k){try{var v=JSON.parse(localStorage.getItem(k)||'null');return Array.isArray(v)?v:[]}catch(e){return[]}}
 function procType(r){
  var t=String(r.type||'').trim().toUpperCase(),id=String(r.id||'').trim().toUpperCase();
  if(t==='PR'||t==='ใบขอซื้อ'||id.startsWith('PR'))return'PR';
  if(t==='PO'||t==='ใบสั่งซื้อ'||id.startsWith('PO'))return'PO';
  return t;
 }
 function norm(s){
  var v=String(s||'').trim().toLowerCase();
  if(!v)return'pending';
  if(/ส่งกลับ|แก้ไข|ไม่อนุมัติ|ยกเลิก|returned|rejected|cancel/.test(v))return'returned';
  if(/รอส่งมอบ|กำลังส่งมอบ|ส่งมอบครบ|ส่งมอบแล้ว|รับของ|ตรวจรับ|ปิดงาน|ปิดแล้ว/.test(v))return'approved';
  if(/รออนุมัติ|ส่งอนุมัติ|รอสั่งซื้อ|รอพิจารณา|รอตรวจสอบ|รอเบิก|ร่าง|ฉบับร่าง|สร้าง|pending|submitted|draft|waiting/.test(v))return'pending';
  if(/อนุมัติ|สั่งซื้อแล้ว|เบิกแล้ว|ตัดสต็อกแล้ว|รับของแล้ว|ส่งมอบแล้ว|เสร็จสิ้น|approved|ordered|issued|completed/.test(v))return'approved';
  return'approved';
 }
 function boqStatus(d){
  var raw=String(d.status||d.approvalStatus||'').trim();
  if(raw){
   var v=raw.toLowerCase();
   if(/ส่งกลับ|แก้ไข|ไม่อนุมัติ|returned|rejected/.test(v))return'returned';
   if(/รออนุมัติ|ส่งอนุมัติ|รอพิจารณา|รอตรวจสอบ|pending|submitted/.test(v))return'pending';
   if(/อนุมัติ|approved/.test(v))return'approved';
  }
  if(d.docType==='VO'&&d.voApproved===true)return'approved';
  if(d.docType!=='VO'&&d.locked===true)return'approved';
  if(d.approvalRequired===true)return'pending';
  return'other';
 }
 function count(){
  var n=localStorage.getItem(REC)===null?3:0;
  read(REC).forEach(function(r){
   var t=procType(r);
   if((t==='PR'||t==='PO')&&norm(r.approvalStatus||r.status)==='pending')n++;
  });
  read(ISS).forEach(function(m){
   if(norm(m.status||'อนุมัติแล้ว')==='pending')n++;
  });
  read(BOQ).forEach(function(d){if(boqStatus(d)==='pending')n++});
  return n;
 }
 function update(){
  var el=document.getElementById('nav-approval-badge')||document.querySelector('a[href="08-document-approval-center.html"] span.ml-auto');
  if(el)el.textContent=count();
 }
 var _set=Storage.prototype.setItem;
 Storage.prototype.setItem=function(k){_set.apply(this,arguments);if(k===REC||k===BOQ||k===ISS)setTimeout(update,0)};
 window.DevonNavBadge={update:update,count:count};
 window.addEventListener('storage',update);
 window.addEventListener('pageshow',update);
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',update);else update();
})();