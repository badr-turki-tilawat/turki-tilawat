var tyear=null,tcat=null;
(function(){
var CATS=[['full','الليالي الكاملة','ليلة واحدة لكل تسجيل'],['best','الروائع','مقاطع مختارة من التلاوات'],['surah','السور المكتملة','سور كاملة بالترتيل'],['dua','الأدعية','القنوت والابتهالات']];
var cache=null,cacheKey='';
function dg(s){return String(s||'').replace(/[٠-٩]/g,function(c){return '٠١٢٣٤٥٦٧٨٩'.indexOf(c)})}
var ORD={'الأولى':1,'الثانية':2,'الثالثة':3,'الرابعة':4,'الخامسة':5};
function vnight(x){
 if(x.n)return +x.n;
 var t=dg((x.h||'')+' '+(x.t||''));
 var m=t.match(/ليلة\s*(\d{1,2})/)||t.match(/(\d{1,2})\s*[-\/]\s*9\s*[-–—\/]+\s*14\d\d/);
 if(m)return +m[1];
 m=t.match(/الليلة\s+(الأولى|الثانية|الثالثة|الرابعة|الخامسة)/);if(m)return ORD[m[1]];
 m=t.match(/(\d{1,2})\s*رمضان/);return m?+m[1]:0}
function vyear(x){var h=null;try{h=hmonV(x)}catch(e){}if(h&&h.y)return h.y;try{var y=yearOf(x);return +y||0}catch(e){return 0}}
var HF=new Intl.DateTimeFormat('en-u-ca-islamic-umalqura',{year:'numeric',month:'numeric',day:'numeric'});
function hparts(k,add){var d=new Date(Date.UTC(+k.slice(0,4),+k.slice(4,6)-1,+k.slice(6,8))+(add||0)*864e5),P={};HF.formatToParts(d).forEach(function(p){P[p.type]=+p.value});return P}
function classifyAudio(x){
 var t=x.t||'';var y=0,n=0,k=x.k;
 if(k){var h=hparts(k,1);y=h.year;if(h.month==9)n=h.day}
 else{var m=(x.m||'').match(/^h(\d{4})/);y=m?+m[1]:0;var q=dg(t).match(/ليلة\s*(\d{1,2})/);n=q?+q[1]:0;var y2=dg(t).match(/(14\d\d)/);if(y2)y=+y2[1]}
 var cat='full';
 if(/قنوت|دعاء|أدعية/.test(t))cat='dua';else if(/^سورة/.test(t))cat='surah';
 return {x:x,kind:'a',y:y,n:n,cat:cat,d:9e9}}
function classifyVideo(x){
 var t=dg(x.t||''),d=x.d||0,y=vyear(x),n=vnight(x),cat;
 if(/إصدار|النفح|مقتطفات مرئية|ليالي المغفرة|من فروض رمضان/.test(t)&&d>3000){cat=/إصدار/.test(t)?'full':'best';n=0}
 else if(/السور المكتملة من ليالي/.test(t))cat='surah';
 else if(/Surat|سورة[^|]{0,40}كاملة|لسورة[^|]{0,20}كاملة/.test(t)&&!/مرئية كاملة|إصدار/.test(t))cat='surah';
 else if(/دعاء|قنوت|ابتهال|مناجاة|تذلل|الشفع/.test(t))cat=/الشفع/.test(t)?'best':'dua';
 else if(n&&d>=600&&!/قبس|مقتطف|فجر|عشاء|فجريات|تحابير/.test(t))cat='full';
 else cat='best';
 return {x:x,kind:'v',y:y,n:n,cat:cat,d:d}}
function build(){
 var aud=(DATA.audio||[]).filter(function(x){return x.c=='t'});
 var vid=(DATA.taraweeh||[]);
 var key=aud.length+'|'+vid.length;if(cache&&key==cacheKey)return cache;
 var last=0;var vc=[];vid.forEach(function(x){if(!(x.d>0)||x.t=='NA')return;var e=classifyVideo(x);if(e.y)last=e.y;else e.y=last;vc.push(e)});
 var all2=aud.map(classifyAudio).concat(vc).filter(function(e){return e.y});
 var best={};var out=[];
 all2.forEach(function(e){
  if(e.cat=='full'&&(e.n>0||(!e.x.k&&e.kind=='a')||(e.kind=='v'&&!e.n))){
   var k=e.y+'|'+e.n,cur=best[k];
   var sc=function(z){return z.kind=='a'?(String(z.x.id).indexOf('tg')==0?3:2):1};
   if(!cur||sc(e)>sc(cur)||(sc(e)==sc(cur)&&e.d>cur.d))best[k]=e}
  else out.push(e)});
 Object.keys(best).forEach(function(k){out.push(best[k])});
 var seen={};out=out.filter(function(e){if(seen[e.x.id])return false;seen[e.x.id]=1;return true});
 out.sort(function(a,b){return (a.n||0)-(b.n||0)||(a.kind>b.kind?-1:1)});
 cache=out;cacheKey=key;return out}
window.taraStats=function(){var o=build(),r={};o.forEach(function(e){var k=e.y+'|'+e.cat;r[k]=(r[k]||0)+1});return r};
window.taraHTML=function(){
 var all2=build();
 var ys={};all2.forEach(function(e){(ys[e.y]=ys[e.y]||[]).push(e)});
 if(!tyear||!ys[tyear]){tyear=null;tcat=null;
  return '<div class="fold">'+Object.keys(ys).sort(function(a,b){return b-a}).map(function(y){return '<div class="yr" data-tyear="'+y+'"><span class="fic"></span>رمضان '+y+' هـ<small>التسجيلات ('+ys[y].length+')</small></div>'}).join('')+'</div>'}
 var items=ys[tyear];
 if(!tcat){
  return '<button class="back" data-tback="1">→ السنوات</button><h2>رمضان '+tyear+' هـ · '+items.length+' تسجيل</h2><div class="fold">'+CATS.map(function(c){var n=items.filter(function(e){return e.cat==c[0]}).length;return '<div class="yr" data-tcat="'+c[0]+'"><span class="fic"></span>'+c[1]+'<small>التسجيلات ('+n+')</small></div>'}).join('')+'</div>'}
 var cn=CATS.filter(function(c){return c[0]==tcat})[0];
 var L=items.filter(function(e){return e.cat==tcat});
 window.TQ=L.map(function(e){return e.x.id});
 return '<button class="back" data-tback="1">→ رمضان '+tyear+' هـ</button><h2>'+cn[1]+' · '+L.length+'</h2>'+(L.length?L.map(function(e){
   var x=e.x;if(e.kind=='a'){return arow(x)}return row(x)}).join(''):'<div class="empty">لا توجد تسجيلات هنا</div>')};
document.addEventListener('click',function(e){
 var y=e.target.closest&&e.target.closest('[data-tyear]');
 if(y){tyear=y.dataset.tyear;tcat=null;try{history.pushState({y:1,t:1},'')}catch(x){}render();scrollTo(0,0);return}
 var c=e.target.closest&&e.target.closest('[data-tcat]');
 if(c){tcat=c.dataset.tcat;try{history.pushState({y:1,t:2},'')}catch(x){}render();scrollTo(0,0);return}
 if(e.target.closest&&e.target.closest('[data-tback]')){if(history.state&&history.state.t){history.back()}else{if(tcat)tcat=null;else tyear=null;render()}return}
 if(e.target.closest&&e.target.closest('#nav button,[data-go],#tabbar button')){tyear=null;tcat=null}
},true);
window.addEventListener('popstate',function(){if((tab=='taraweeh'||tab=='audiot')&&(tyear||tcat)&&!document.body.classList.contains('fullp')){if(tcat)tcat=null;else tyear=null;render()}});
})();
