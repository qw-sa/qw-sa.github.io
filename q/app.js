(function(){
var $=function(s){return document.querySelector(s)},$$=function(s){return Array.prototype.slice.call(document.querySelectorAll(s))};
var nf=new Intl.NumberFormat('ar-SA',{maximumFractionDigits:1});function n(x){return nf.format(Math.round(x*10)/10)}
var nf0=new Intl.NumberFormat('ar-SA',{maximumFractionDigits:0});function n0(x){return nf0.format(Math.round(x))}
var AB='https://architsaudi.dasc.gov.sa/';
var S={najdi:['العمارة النجدية','ar/central-najdi-architecture'],nnajdi:['العمارة النجدية الشمالية','ar/northern-najdi-architecture'],ahsa:['عمارة واحات الأحساء','ar/Al-Ahsa-oasis-architecture'],qatif:['عمارة القطيف','ar/design-guidelines/%D8%B9%D9%90%D9%85%D9%8E%D8%A7%D8%B1%D9%8E%D8%A9-%D8%A7%D9%84%D9%82%D8%B7%D9%8A%D9%81-0'],east:['عمارة الساحل الشرقي','ar/design-guidelines/%D8%B9%D9%90%D9%85%D9%8E%D8%A7%D8%B1%D9%8E%D8%A9-%D8%A7%D9%84%D8%B3%D8%A7%D8%AD%D9%84-%D8%A7%D9%84%D8%B4%D8%B1%D9%82%D9%8A'],hejazi:['العمارة الحجازية الساحلية','ar/hejazi-coastal-architecture'],madinah:['عمارة المدينة المنورة','ar/inner-city-architecture'],taif:['عمارة الطائف','ar/taif-highlands-architecture'],sarawat:['عمارة جبال السروات','ar/sarawat-mountains-architecture'],abha:['عمارة مرتفعات أبها','ar/design-guidelines/%D8%B9%D9%90%D9%85%D9%8E%D8%A7%D8%B1%D9%8E%D8%A9-%D9%85%D8%B1%D8%AA%D9%81%D8%B9%D8%A7%D8%AA-%D8%A3%D8%A8%D9%87%D8%A7'],tcoast:['عمارة ساحل تهامة','ar/tihamah-coastal-architecture'],farasan:['عمارة جزر فرسان','ar/farsan-islands-architecture'],bisha:['عمارة بيشة الصحراوية','ar/design-guidelines/%D8%B9%D9%90%D9%85%D9%8E%D8%A7%D8%B1%D9%8E%D8%A9-%D8%A8%D9%8A%D8%B4%D8%A9-%D8%A7%D9%84%D8%B5%D8%AD%D8%B1%D8%A7%D9%88%D9%8A%D8%A9'],najran:['عمارة نجران','ar/najran-architecture'],tabuk:['عمارة ساحل تبوك','ar/design-guidelines/%D8%B9%D9%90%D9%85%D9%8E%D8%A7%D8%B1%D9%8E%D8%A9-%D8%B3%D8%A7%D8%AD%D9%84-%D8%AA%D8%A8%D9%88%D9%83'],mecca:['عمارة مكة المكرمة والمشاعر المقدسة',null]};
var P1='ضمن المرحلة الأولى (٢٠٢٥) لتطبيق موجهات العمارة السعودية.',P2='ضمن المرحلة الثانية (٢٠٢٥) لتطبيق الموجهات، وبدأت بالمشاريع الحكومية الكبرى والمباني التجارية.',P4R='المرحلة الرابعة (مايو ٢٠٢٦) شملت مدناً ومحافظات في منطقة الرياض دون تسميتها، فتأكد من الأمانة.',P4N='المرحلة الرابعة (مايو ٢٠٢٦) شملت مدناً في الحدود الشمالية دون تسميتها.',P4S='طراز منطقتك ضمن طرز المرحلة الرابعة (مايو ٢٠٢٦)، دون تسمية المدن في الإعلان.',NA='لم نجد إعلاناً رسمياً ببدء تطبيق الموجهات في مدينتك بعد، فتأكد من الأمانة قبل التصميم.';
var C=[['الرياض',24.7136,46.6753,'najdi',P4R],['بريدة',26.326,43.975,'najdi',NA],['حائل',27.5114,41.7208,'najdi',P2],['سكاكا',29.9697,40.2064,'nnajdi',NA],['عرعر',30.9753,41.0381,'nnajdi',P4N],['الأحساء',25.3833,49.5867,'ahsa',P1],['القطيف',26.565,49.9964,'qatif',P2],['الدمام',26.4207,50.0888,'east',P2],['الخبر',26.2172,50.1971,'east',P2],['الظهران',26.2361,50.0393,'east',NA],['الجبيل',27.0174,49.6225,'east',NA],['جدة',21.4858,39.1925,'hejazi','<b>إلزامي:</b> أمانة جدة تطبق موجهات العمارة الحجازية الساحلية على رخص البناء السكني الجديدة وطلبات ترميم الواجهات منذ مايو ٢٠٢٥.'],['ينبع',24.0895,38.0618,'hejazi',NA],['مكة المكرمة',21.3891,39.8579,'mecca',P1],['المدينة المنورة',24.5247,39.5692,'madinah',P2],['الطائف',21.2703,40.4158,'taif',P1],['الباحة',20.0129,41.4677,'sarawat',P2],['أبها',18.2164,42.5053,'abha',P1],['بيشة',19.9947,42.6052,'bisha',P4S],['جازان',16.8892,42.5511,'tcoast',NA],['فرسان',16.7022,42.1183,'farasan',P4S],['نجران',17.4924,44.1277,'najran',P2],['الوجه',26.2286,36.4636,'tabuk',P4S]];
// أسماء المدن في بيانات وزارة العدل
var MOJ={'جدة':'جده','أبها':'ابها','الأحساء':'الهفوف','بريدة':'بريده','جازان':'جيزان','بيشة':'بيشه','الباحة':'الباحه'};
var cur=null,pt=null,T='villa',PX=null,pxCity='',pxDist='*',pxCls='سكني',lastGeo='';
var map=L.map('map',{zoomControl:true}).setView([24.2,45.1],5);
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; OpenStreetMap'}).addTo(map);
var mk=null;
function dist(a,b,c,d){var R=6371,r=Math.PI/180,x=(d-b)*r*Math.cos((a+c)/2*r),y=(c-a)*r;return Math.sqrt(x*x+y*y)*R}
function unlock(){$$('#steps a').forEach(function(a){a.classList.remove('dis')})}
function pick(lat,lng,forced){
  pt=[lat,lng];if(mk)mk.setLatLng(pt);else mk=L.marker(pt).addTo(map);
  var best=-1,bd=1e9;C.forEach(function(c,i){var k=dist(lat,lng,c[1],c[2]);if(k<bd){bd=k;best=i}});
  if(forced!=null){best=forced;bd=0}
  cur={c:C[best],km:bd,near:bd<=60};
  $('#city').value=cur.near?String(best):'';
  var h='<div class="loc"><span>الموقع:</span><b id="locname">'+(cur.near?cur.c[0]:'خارج المدن المدرجة')+'</b>'+(cur.near?'':'<span class="hint">أقرب مدينة مدرجة: '+cur.c[0]+' ('+n(bd)+' كم)</span>')+'</div>';
  h+='<div class="tools noprint"><a class="btn" href="https://balady.gov.sa/ar/services/urban-maps" target="_blank" rel="noopener">افتح قطعتك في الخرائط العمرانية (بلدي)</a><a class="btn o" href="https://www.google.com/maps?q='+lat.toFixed(6)+','+lng.toFixed(6)+'" target="_blank" rel="noopener">الموقع في خرائط قوقل</a></div>';
  $('#where').innerHTML=h;['#s2','#out','#px','#rep'].forEach(function(s){$(s).hidden=false});unlock();calc();
  if(cur.near)setPxCity(MOJ[cur.c[0]]||cur.c[0],'*');
  loadPx(function(){geo(lat,lng)});
}
map.on('click',function(e){pick(e.latlng.lat,e.latlng.lng)});
$('#city').innerHTML+=C.map(function(c,i){return '<option value="'+i+'">'+c[0]+'</option>'}).join('');
$('#city').addEventListener('change',function(){var i=this.value;if(i==='')return;var c=C[+i];map.setView([c[1],c[2]],12);pick(c[1],c[2],+i)});
$('#me').addEventListener('click',function(){if(!navigator.geolocation){alertBox('المتصفح لا يدعم تحديد الموقع.');return}
  navigator.geolocation.getCurrentPosition(function(p){map.setView([p.coords.latitude,p.coords.longitude],16);pick(p.coords.latitude,p.coords.longitude)},function(){alertBox('لم نتمكن من تحديد موقعك. اضغط على الخريطة بدلاً من ذلك.')})});
function alertBox(t){$('#where').innerHTML='<div class="box w">'+t+'</div>'}
function setback(sw,front){var v=Math.max(sw/5,front?3:2);if(front&&T==='villa'&&sw>=30)v=Math.min(v,6);return v}
var LAST={};
function calc(){
  if(!cur)return;
  var W=+$('#w').value||0,D=+$('#d').value||0,A=W*D,sw=+$('#sw').value||0,cor=$('#corner').value==='1',sw2=+$('#sw2').value||0;
  $('#sw2-wrap').hidden=!cor;
  var sf=setback(sw,true),sr=cor?setback(sw2,false):2;
  var env=Math.max(0,W-sr-2)*Math.max(0,D-sf-2);
  var g=Math.min(env,A*(T==='villa'?0.75:0.65)),u=Math.min(env,A*0.75),an=u*0.70;
  var fl=T==='villa'?2:Math.max(1,+$('#fl').value||1);
  var tot=T==='villa'?g+u+an:g+u*(fl-1)+an;
  LAST={A:A,tot:tot};
  var c=cur.c,s=S[c[3]];
  var h='<h2><span class="no">٣</span>المسموح لك'+(cur.near?' في '+c[0]:'')+'</h2>';
  h+='<div class="stats">'+st('مساحة الأرض',n(A)+' م²')+st('بعد الارتدادات',n(env)+' م²')+st('الدور الأرضي (حد أقصى)',n(g)+' م²')+st(T==='villa'?'الدور الأول (حد أقصى)':'الأول وكل دور متكرر',n(u)+' م²')+st('الملحق العلوي (حد أقصى)',n(an)+' م²')+st(T==='villa'?'إجمالي البناء التقريبي':'الإجمالي بـ '+n(fl)+' أدوار + ملحق',n(tot)+' م²',1)+'</div>';
  var L1=[];
  L1.push('<b>الارتدادات:</b> الأمام '+n(sf)+'م'+(cor?'، والجانب على الشارع '+n(sr)+'م':'')+'، وباقي الجهات على الجيران ٢م. <span class="ref">(خُمس عرض الشارع، وأقله ٣م للأمامي و٢م لغيره)</span>');
  if(T==='villa'){L1.push('<b>نسب البناء:</b> الأرضي ٧٥٪ والأول ٧٥٪ من الأرض، والملحق العلوي ٧٠٪ من الدور الذي تحته.');L1.push('<b>الارتفاع:</b> أقصاه ١٤م من الرصيف إلى سطح الملحق.');L1.push('<b>المواقف داخل الأرض:</b> '+(A<=400?'موقف واحد (الأرض ٤٠٠م² أو أقل)':'موقفان (الأرض أكبر من ٤٠٠م²)')+'.')}
  else{L1.push('<b>نسب البناء:</b> الأرضي ٦٥٪، والأول والمتكرر ٧٥٪، والملحق ٧٠٪.');L1.push('<b>المواقف:</b> موقف ونصف لكل شقة، وموقف لكل ٤٥م² من المحلات. وأي مبنى أعلى من ٢٣م يُصنف برجاً بأحكام أخرى.')}
  L1.push('<b>السور</b> على حد الملكية لا يتجاوز ٤٫٥م شاملاً السواتر.');
  h+='<ul>'+L1.map(li).join('')+'</ul>';
  h+='<div class="box w"><b>عدد الأدوار</b> لا تحدده الاشتراطات الوطنية، بل نظام البناء في أمانة مدينتك حسب الحي والمخطط وعرض الشارع، وتجده في الخرائط العمرانية لقطعتك.</div>';
  h+='<h3>الطراز المعماري</h3><div class="stat t"><small>طراز '+(cur.near?c[0]:'أقرب مدينة مدرجة')+'</small><b>'+s[0]+'</b></div>';
  h+='<div class="box '+(c[4]===NA?'w':'i')+'">'+c[4]+'</div>';
  h+='<p class="noprint">'+(s[1]?'<a href="'+AB+s[1]+'" target="_blank" rel="noopener">أدلة الطراز الرسمية (الفلل والمباني منخفضة الارتفاع)</a>':'<a href="https://www.rcmc.gov.sa/urban-design-studio/evidence-and-models" target="_blank" rel="noopener">أدلة الهيئة الملكية لمدينة مكة المكرمة والمشاعر المقدسة</a>')+'</p>';
  h+='<h3>الأنظمة والأكواد التي تتبعها</h3><ul class="codes">';
  var K=['<b>اشتراطات إنشاء المباني السكنية</b> (يوليو ٢٠٢٤م): الارتدادات والنسب والارتفاعات والمواقف أعلاه.','<b>كود البناء السعودي</b>: يُلزم به التصميم والتنفيذ، وتصدر للمبنى <b>شهادة امتثال</b> قبل إيصال الخدمات.','<b>موجهات العمارة السعودية</b>: طراز '+s[0]+' للواجهات، حسب مرحلة التطبيق في مدينتك.','<b>نظام إجراءات التراخيص البلدية</b>: تُصدر الرخصة إلكترونياً عبر بلدي، والرفض يكون مسبباً.','<b>تأمين العيوب الخفية</b> (للمباني المشمولة) و<b>الإشراف الهندسي</b> من مكتب معتمد خلال التنفيذ.'];
  if(c[0]==='الرياض')K.push('<b>أكواد عمرانية خاصة</b>: إن كانت أرضك في نطاق وادي حنيفة أو الدرعية فلها كود عمراني خاص يتقدم على الاشتراطات العامة.');
  if(c[0]==='مكة المكرمة'||c[0]==='المدينة المنورة')K.push('<b>المناطق المركزية</b> حول الحرمين لها اشتراطات خاصة من الهيئة الملكية وهيئة التطوير.');
  h+=K.map(li).join('')+'</ul>';
  h+='<div class="box i">الخطوة التالية: افتح قطعتك في <a href="https://balady.gov.sa/ar/services/urban-maps" target="_blank" rel="noopener">الخرائط العمرانية في بلدي</a> لتعرف رقم القطعة والمخطط واستخدام الأرض وعدد الأدوار المسموح، ثم كلّف مكتباً هندسياً معتمداً بالرخصة.</div>';
  $('#out').innerHTML=h;
  var P3={W:W,D:D,sw:sw,cor:cor,sw2:sw2,sf:sf,sr:sr,g:g,u:u,an:an,levels:T==='villa'?2:fl,style:c[3],maxH:T==='villa'?14:0};
  if(window.ardi3d)window.ardi3d(P3);else{window.__ardiPending=P3;if(!window.__ardiLoad){window.__ardiLoad=1;var m=document.createElement('script');m.type='module';m.src='q3d.js';m.onerror=function(){$('#v3').hidden=true};document.body.appendChild(m)}}
  pxRender();
}
function st(a,b,t){return '<div class="stat'+(t?' t':'')+'"><small>'+a+'</small><b>'+b+'</b></div>'}
function li(x){return '<li>'+x+'</li>'}
$$('#type .chip').forEach(function(b){b.addEventListener('click',function(){$$('#type .chip').forEach(function(c){c.classList.remove('sel')});b.classList.add('sel');T=b.dataset.v;$('#fl-wrap').hidden=T==='villa';calc()})});
$('#s2').addEventListener('input',calc);$('#s2').addEventListener('change',calc);

// ===== مؤشر أسعار الصفقات =====
function nz(s){return String(s||'').replace(/[ً-ْـ]/g,'').replace(/^(حي|حى)\s+/,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/\s+/g,'').trim()}
var pxQ=[];
function loadPx(cb){if(PX){cb&&cb();return}if(cb)pxQ.push(cb);if(loadPx.busy)return;loadPx.busy=1;
  fetch('prices.json').then(function(r){return r.json()}).then(function(j){PX=j;fillCities();pxQ.forEach(function(f){f()});pxQ=[];pxRender()}).catch(function(){$('#pxout').innerHTML='<div class="box w">تعذر تحميل بيانات الأسعار، تأكد من الاتصال.</div>'})}
function cnt(c){var x=PX.d[c]['*']||{};var t=0;for(var k in x)if(/\|A$/.test(k))t+=x[k][0];return t}
function fillCities(){var cs=Object.keys(PX.d).sort(function(a,b){return cnt(b)-cnt(a)});
  $('#pcity').innerHTML=cs.map(function(c){return '<option'+(c===pxCity?' selected':'')+'>'+c+'</option>'}).join('');if(!pxCity)pxCity=cs[0];fillDists()}
function fillDists(){if(!PX||!PX.d[pxCity])return;var ds=Object.keys(PX.d[pxCity]).filter(function(x){return x!=='*'&&x!=='أخرى'&&x.length>1}).sort();
  $('#pdist').innerHTML='<option value="*">كل المدينة</option>'+ds.map(function(d){return '<option'+(d===pxDist?' selected':'')+'>'+d+'</option>'}).join('');
  $('#pcity').value=pxCity;$('#pdist').value=PX.d[pxCity][pxDist]?pxDist:'*';pxDist=$('#pdist').value}
function setPxCity(c,d){pxCity=c;pxDist=d||'*';if(PX){fillDists();pxRender()}}
$('#pcity').addEventListener('change',function(){pxCity=this.value;pxDist='*';fillDists();pxRender()});
$('#pdist').addEventListener('change',function(){pxDist=this.value;pxRender()});
$('#ask').addEventListener('input',pxRender);
function geo(lat,lng){var k=lat.toFixed(4)+','+lng.toFixed(4);if(k===lastGeo)return;lastGeo=k;
  fetch('https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=16&accept-language=ar&lat='+lat+'&lon='+lng).then(function(r){return r.json()}).then(function(j){
    var a=j.address||{},city=a.city||a.town||a.village||a.county||'',cands=[a.suburb,a.neighbourhood,a.quarter,a.city_district,a.residential].filter(Boolean);
    var cn=nz(city),mc=null;Object.keys(PX.d).forEach(function(c){if(!mc&&(nz(c)===cn||(cn&&cn.indexOf(nz(c))>=0&&nz(c).length>2)))mc=c});
    if(!mc&&cur&&cur.near)mc=MOJ[cur.c[0]]||cur.c[0];if(!mc||!PX.d[mc])return;
    var md='*';cands.some(function(x){var t=nz(x);return Object.keys(PX.d[mc]).some(function(d){if(d!=='*'&&nz(d)===t){md=d;return true}})});
    setPxCity(mc,md);
    if(md!=='*'&&$('#locname'))$('#locname').textContent=mc+'، حي '+md;
  }).catch(function(){})}
var CLS=['سكني','تجاري','زراعي'],BN={L:'٢٥٠م² فأكثر',S:'أقل من ٢٥٠م²',A:'كل المساحات'},pxBand='L';
function pxRender(){if(!PX||!PX.d[pxCity])return;var dd=PX.d[pxCity][pxDist]||{},all=PX.d[pxCity]['*']||{};
  var av=CLS.filter(function(c){return dd[c+'|A']});if(av.indexOf(pxCls)<0)pxCls=av[0]||'سكني';
  var bv=['L','S','A'].filter(function(b){return dd[pxCls+'|'+b]});if(bv.indexOf(pxBand)<0)pxBand=bv[0]||'A';
  $('#pcls').innerHTML=av.map(function(c){return '<button type="button" class="chip'+(c===pxCls?' sel':'')+'" data-c="'+c+'">'+c+'</button>'}).join('')+'<span style="width:100%"></span>'+bv.map(function(b){return '<button type="button" class="chip'+(b===pxBand?' sel':'')+'" data-b="'+b+'">'+BN[b]+'</button>'}).join('');
  $$('#pcls .chip').forEach(function(b){b.onclick=function(){if(b.dataset.c)pxCls=b.dataset.c;else pxBand=b.dataset.b;pxRender()}});
  var r=dd[pxCls+'|'+pxBand],name=(pxDist==='*'?'مدينة '+pxCity:'حي '+pxDist+'، '+pxCity),lab=pxCls+'، '+BN[pxBand];
  if(!r){$('#pxout').innerHTML='<div class="box w">لا توجد صفقات كافية في '+name+' لهذا التصنيف خلال الفترة.</div>';$('#askout').innerHTML='';return}
  var h='<div style="margin-top:12px"><small class="hint">وسيط سعر المتر، '+lab+'، '+name+'</small><div class="big">'+n0(r[1])+' <small>ريال للمتر</small></div></div>';
  var lo=Math.min(r[2],r[1]),hi=Math.max(r[3],r[1]),mn=lo*0.6,mx=hi*1.25,pos=function(v){return Math.max(0,Math.min(100,(v-mn)/(mx-mn)*100))};
  var ask=+$('#ask').value||0;
  h+='<div class="meter"><i style="right:'+pos(r[2])+'%"></i><i style="right:'+pos(r[1])+'%"></i><i style="right:'+pos(r[3])+'%"></i>'+(ask?'<i class="u" style="right:'+pos(ask)+'%"></i>':'')+'<span style="right:'+pos(r[2])+'%">'+n0(r[2])+'</span><span style="right:'+pos(r[3])+'%">'+n0(r[3])+'</span></div>';
  var yo=r[4]?(r[1]-r[4])/r[4]*100:null;
  h+='<div class="stats">'+st('عدد الصفقات',n0(r[0]))+st('نصف الصفقات بين',n0(r[2])+' إلى '+n0(r[3]))+st('وسيط المساحة',n0(r[5])+' م²')+st('مقارنة بالسنة السابقة',yo==null?'غير متاح':((yo>=0?'+':'')+n(yo)+'٪'))+'</div>';
  var ac=all[pxCls+'|'+pxBand];if(pxDist!=='*'&&ac)h+='<p class="hint">وسيط نفس الفئة في مدينة '+pxCity+' كاملة: '+n0(ac[1])+' ريال للمتر ('+n0(ac[0])+' صفقة).</p>';
  if(r[0]<10)h+='<div class="box w">عدد الصفقات قليل، فالمؤشر أقل دقة.</div>';
  $('#pxout').innerHTML=h;
  var a='';if(ask){var df=(ask-r[1])/r[1]*100;a='<div class="box '+(Math.abs(df)<10?'i':'w')+'"><span class="cmp '+(df>0?'up':'dn')+'">'+(df>0?'أعلى':'أقل')+' من وسيط '+(pxDist==='*'?'المدينة':'الحي')+' بـ '+n(Math.abs(df))+'٪</span><br>'+(ask>r[3]?'السعر فوق ثلاثة أرباع الصفقات المسجلة.':ask<r[2]?'السعر تحت ربع الصفقات المسجلة.':'السعر ضمن النطاق الأوسط للصفقات المسجلة.')+'</div>'}
  $('#askout').innerHTML=a;
}

// ===== التقرير =====
$('#print').addEventListener('click',function(){
  var d=new Date().toLocaleDateString('ar-SA-u-ca-gregory',{year:'numeric',month:'long',day:'numeric'});
  $('#rephead').innerHTML='<h2>تقرير أرضك من عقار Q</h2><p>التاريخ: '+d+(pt?' · الإحداثيات: <span dir="ltr">'+pt[0].toFixed(5)+', '+pt[1].toFixed(5)+'</span>':'')+'</p><p class="ref">qw-sa.com/q · التقرير تقديري للتوعية وليس تقييماً عقارياً ولا مخططاً هندسياً.</p>';
  setTimeout(function(){window.print()},50)});
$('#share').addEventListener('click',function(){var u='https://qw-sa.com/q/';if(navigator.share)navigator.share({title:'عقار Q',text:'اعرف أرضك في دقيقة: المسموح لك تبنيه وأسعار صفقات حيّك',url:u}).catch(function(){});else{navigator.clipboard&&navigator.clipboard.writeText(u);this.textContent='تم نسخ الرابط'}});

// ===== تثبيت التطبيق =====
var dp=null;window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();dp=e;$('#install').style.display='inline-block'});
$('#install').addEventListener('click',function(){if(dp){dp.prompt();dp=null;this.style.display='none'}});
if('serviceWorker' in navigator)window.addEventListener('load',function(){navigator.serviceWorker.register('sw.js').catch(function(){})});
})();
