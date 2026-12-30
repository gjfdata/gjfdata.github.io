// 날짜별 페이지 공용: (1) 위쪽 이전·다음 발행일 이동 (2) 카드 넘겨 보기와 크게 보기
(function(){
  var list=document.querySelector('a.list');if(!list||!window.CSS||!CSS.supports('selector(:has(a))'))return;
  var card=document.querySelector('[data-card]'),root=list.getAttribute('href');
  // 고정 페이지(latest/)는 주소에 날짜가 없어 카드 경로에서 읽는다
  var m=((card?card.getAttribute('data-card'):'')+location.pathname).match(/daily\/(\d{4}-\d{2}-\d{2})\//);if(!m)return;
  var box=list.parentNode,sub=document.querySelector('.w>.sub');
  sub.parentNode.insertBefore(box,sub.nextSibling); // 화면에 보이는 순서와 키보드 이동 순서를 맞춘다
  list.textContent='날짜 고르기';list.href=root+'#'+m[1];
  fetch(root).then(function(r){if(!r.ok)throw 0;return r.text()}).then(function(t){
    var as=[].slice.call(new DOMParser().parseFromString(t,'text/html').querySelectorAll('ol a[href^="daily/"]'));
    as.sort(function(a,b){return a.getAttribute('href')<b.getAttribute('href')?-1:1});
    var i=as.map(function(a){return a.getAttribute('href')}).indexOf('daily/'+m[1]+'/');if(i<0)return;
    function near(a,cls,name){if(!a)return;var d=a.textContent.split(' ')[0],e=document.createElement('a');e.className='near '+cls;e.href=root+a.getAttribute('href');e.textContent=cls?d+' ›':'‹ '+d;e.setAttribute('aria-label',name+' '+d);box.insertBefore(e,cls?null:list)}
    near(as[i-1],'','이전 발행일');near(as[i+1],'nx','다음 발행일');
  }).catch(function(){});
})();
(function(){var t=[].slice.call(document.querySelectorAll('[data-card]'));if(!t.length)return;
var srcs=[],seen={};t.forEach(function(b){var s=b.getAttribute('data-card');if(!seen[s]){seen[s]=1;srcs.push(s)}});
var lb=document.createElement('div');lb.className='lb';lb.setAttribute('role','dialog');lb.setAttribute('aria-modal','true');
lb.innerHTML='<img alt=""><button class="x" aria-label="닫기">×</button><button class="pv2" aria-label="이전">‹</button><button class="nx" aria-label="다음">›</button><div class="ct"></div>';
document.body.appendChild(lb);var im=lb.querySelector('img'),ct=lb.querySelector('.ct'),i=0,x0=null;
function show(k){i=(k+srcs.length)%srcs.length;im.src=srcs[i];im.alt=(i+1)+'번 카드';ct.textContent=(i+1)+' / '+srcs.length;lb.classList.add('on')}
function hide(){lb.classList.remove('on')}
// 넓은 화면에서 제목·번호를 누르면 왼쪽 카드만 바꾸고, 그 밖에는 화면 가득 크게 본다
var grid=document.querySelector('.w>.grid'),rows=[].slice.call(document.querySelectorAll('.w>ol>li')),go=null;
function pick(k,inList){if(go&&inList&&matchMedia('(min-width:900px)').matches)go(k);else show(k)}
t.forEach(function(b){b.addEventListener('click',function(e){e.preventDefault();pick(srcs.indexOf(b.getAttribute('data-card')),!grid||!grid.contains(b))})});
if(grid&&window.CSS&&CSS.supports('selector(:has(a))'))go=viewer();
function viewer(){
  var cards=grid.children,cur=-1,bar=document.createElement('div');bar.className='bar';
  bar.innerHTML='<button type="button" aria-label="이전 카드">‹</button><span aria-live="polite"></span><button type="button" aria-label="다음 카드">›</button>';
  var pb=bar.children[0],n=bar.children[1],nb=bar.children[2];
  grid.parentNode.insertBefore(bar,grid.nextSibling);
  function mark(k){if(k===cur)return;cur=k;n.textContent=(k+1)+' / '+cards.length;pb.disabled=k===0;nb.disabled=k===cards.length-1;
    rows.forEach(function(r,j){r.classList.toggle('on',j===k)})}
  function at(){var c=grid.scrollLeft+grid.clientWidth/2,best=0,d=1e9;for(var j=0;j<cards.length;j++){var m=Math.abs(cards[j].offsetLeft+cards[j].offsetWidth/2-c);if(m<d){d=m;best=j}}return best}
  function to(k){var c=cards[k],near=Math.abs(k-cur)===1&&!matchMedia('(prefers-reduced-motion:reduce)').matches;
    grid.scrollTo({left:c.offsetLeft-(grid.clientWidth-c.offsetWidth)/2,behavior:near?'smooth':'instant'})}
  pb.onclick=function(){to(Math.max(0,cur-1))};nb.onclick=function(){to(Math.min(cards.length-1,cur+1))};
  grid.addEventListener('scroll',function(){mark(at())},{passive:true});
  // 창 크기가 바뀌면 보던 카드 자리를 다시 맞춘다
  window.addEventListener('resize',function(){var k=cur;grid.scrollTo({left:cards[k].offsetLeft-(grid.clientWidth-cards[k].offsetWidth)/2,behavior:'instant'})});
  // 줄 전체를 누를 수 있게 하되 출처 링크와 번호 버튼은 각자 동작한다. 글자를 끌어 고르는 중에는 바꾸지 않는다
  rows.forEach(function(r,k){var b=r.querySelector('.n>button');if(!b||!cards[k])return;
    var im=document.createElement('img');im.alt='';im.loading='lazy';im.src=b.getAttribute('data-card');b.appendChild(im);
    r.addEventListener('click',function(e){if(e.target.closest('a,button')||String(getSelection()))return;pick(k,true)})});
  mark(at());return to;
}
lb.querySelector('.x').onclick=hide;lb.querySelector('.pv2').onclick=function(e){e.stopPropagation();show(i-1)};lb.querySelector('.nx').onclick=function(e){e.stopPropagation();show(i+1)};
lb.addEventListener('click',function(e){if(e.target===lb)hide()});
document.addEventListener('keydown',function(e){if(!lb.classList.contains('on'))return;if(e.key==='Escape')hide();if(e.key==='ArrowLeft')show(i-1);if(e.key==='ArrowRight')show(i+1)});
lb.addEventListener('touchstart',function(e){x0=e.touches[0].clientX},{passive:true});
lb.addEventListener('touchend',function(e){if(x0===null)return;var d=e.changedTouches[0].clientX-x0;if(Math.abs(d)>40)show(d<0?i+1:i-1);x0=null});})();
