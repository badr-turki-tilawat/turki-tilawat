window.REELS=null;
(function(){var B='https://walid-shamsan-tilawat.github.io/clips/';
fetch(B+'b.json?'+Date.now(),{cache:'no-store'}).then(function(r){return r.ok?r.json():null}).then(function(j){
 if(!j)return;var a=Array.isArray(j)?j:(j.items||j.clips||[]);
 var it=a.filter(function(x){return x&&(x.id||x.file)}).map(function(x){var id=String(x.id);return{id:'v'+id,t:x.t||x.title||x.name||'مقطع',file:x.f||x.file||('b/'+x.id+'.mp4'),poster:'https://walid-shamsan-tilawat.github.io/clips/bp/'+String(x.id).replace(/^b/,'')+'.jpg'}});
 if(it.length)window.REELS={base:'',items:it};try{if(typeof tab!=='undefined'&&tab=='shorts'&&typeof render=='function')render()}catch(e){}}).catch(function(){})})();
