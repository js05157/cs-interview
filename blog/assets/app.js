(() => {
  'use strict';
  const root = document.documentElement;
  const toggle = document.querySelector('#theme-toggle');
  let saved;
  try { saved = localStorage.getItem('blog-theme') || localStorage.getItem('cs-theme'); } catch (_) {}
  root.dataset.theme = ['dark','light'].includes(saved) ? saved : (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  const themeLabel = () => toggle?.setAttribute('aria-label', root.dataset.theme === 'dark' ? '라이트 모드로 전환' : '다크 모드로 전환');
  themeLabel();
  toggle?.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('blog-theme',root.dataset.theme); } catch (_) {}
    themeLabel();
  });
  document.querySelectorAll('[data-close-dialog]').forEach(button => button.addEventListener('click',() => button.closest('dialog').close()));
  document.querySelectorAll('dialog').forEach(dialog => dialog.addEventListener('click',e => { if(e.target === dialog) { const r=dialog.getBoundingClientRect(); if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) dialog.close(); } }));
  const searchDialog = document.querySelector('#search-dialog');
  const search = document.querySelector('#search');
  const results = document.querySelector('#search-results');
  const openSearch = () => { searchDialog.showModal(); search.focus(); };
  document.querySelector('#search-toggle')?.addEventListener('click',openSearch);
  document.querySelectorAll('[data-open-search]').forEach(b => b.addEventListener('click',openSearch));
  document.addEventListener('keydown',e => {
    if(e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && !e.target.isContentEditable && !document.querySelector('dialog[open]')) {e.preventDefault();openSearch();}
  });
  let posts, sequence=0, timer;
  search?.addEventListener('input',() => {
    clearTimeout(timer);const current=++sequence;const term=search.value.trim().toLocaleLowerCase('ko');
    results.replaceChildren();if(!term) return;
    timer=setTimeout(async () => {
      try {
        if(!posts) { const response=await fetch(document.body.dataset.searchUrl);if(!response.ok)throw new Error();posts=await response.json(); }
        if(current!==sequence)return;
        const matches=posts.filter(p=>(p.title+' '+p.kind_label+' '+p.text).toLocaleLowerCase('ko').includes(term)).slice(0,20);
        results.replaceChildren();
        if(!matches.length) {const p=document.createElement('p');p.textContent='검색 결과가 없습니다.';results.append(p);}
        matches.forEach(p => { const link=document.createElement('a');link.href=p.url;const title=document.createElement('strong');title.textContent=p.title;const meta=document.createElement('span');meta.textContent=p.date+' · '+(p.kind_label||'개발 기록');link.append(title,meta);results.append(link); });
      } catch (_) {if(current===sequence)results.textContent='검색을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.';}
    },100);
  });
  document.querySelectorAll('[data-paged-list]').forEach(list => {
    const rows=[...list.querySelectorAll('.post-row')];
    const pager=document.querySelector('[data-pagination-for="'+list.id+'"]');
    if(!pager)return;
    const status=pager.querySelector('[data-page-status]'),links=pager.querySelector('[data-page-links]');
    const filters=list.id==='all-posts'?[...document.querySelectorAll('[data-filter]')]:[];
    const perPage=Math.max(1,Number(list.dataset.pageSize)||10);
    let kind='all',page=1;
    function address(nextKind,nextPage) {
      const url=new URL(location.href);
      if(filters.length) {
        if(nextKind==='all')url.searchParams.delete('type');else url.searchParams.set('type',nextKind);
      }
      if(nextPage===1)url.searchParams.delete('page');else url.searchParams.set('page',String(nextPage));
      return url;
    }
    function pageLink(label,target,{current=false,disabled=false,edge=false}={}) {
      const item=document.createElement(disabled?'span':'a');
      item.textContent=label;
      if(edge)item.className='pagination-edge';
      if(disabled)item.setAttribute('aria-disabled','true');
      else {
        const url=address(kind,target);url.hash='';item.href=url.pathname+url.search;
        item.dataset.page=String(target);
        item.setAttribute('aria-label',edge?label+' 페이지':String(target)+'페이지');
        if(current)item.setAttribute('aria-current','page');
      }
      return item;
    }
    function render({focusList=false}={}) {
      const url=new URL(location.href),requestedKind=url.searchParams.get('type')||'all';
      kind=filters.some(button=>button.dataset.filter===requestedKind)?requestedKind:'all';
      const matching=rows.filter(row=>kind==='all'||row.dataset.kind===kind);
      const totalPages=Math.max(1,Math.ceil(matching.length/perPage));
      const raw=url.searchParams.get('page')||'1',number=/^[1-9]\d*$/.test(raw)?Number(raw):1;
      page=Math.min(totalPages,Number.isSafeInteger(number)?number:1);
      const start=(page-1)*perPage,visible=new Set(matching.slice(start,start+perPage));
      rows.forEach(row=>row.hidden=!visible.has(row));
      filters.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.filter===kind)));
      const browse=document.querySelector('#cs-browse');if(browse)browse.hidden=kind!=='cs';
      const empty=document.querySelector('#filter-empty');if(empty)empty.hidden=matching.length!==0;
      pager.hidden=matching.length===0;
      status.textContent=totalPages===1?'전체 '+matching.length+'편':matching.length+'편 중 '+(start+1)+'–'+Math.min(start+perPage,matching.length);
      links.replaceChildren();links.hidden=totalPages===1;
      if(totalPages>1) {
        links.append(pageLink('이전',page-1,{disabled:page===1,edge:true}));
        const numbers=totalPages<=7?Array.from({length:totalPages},(_,i)=>i+1):[1,...Array.from({length:5},(_,i)=>page-2+i).filter(n=>n>1&&n<totalPages),totalPages];
        let previous=0;
        numbers.forEach(n=>{
          if(previous&&n-previous>1){const gap=document.createElement('span');gap.textContent='…';gap.setAttribute('aria-hidden','true');links.append(gap);}
          links.append(pageLink(String(n),n,{current:n===page}));previous=n;
        });
        links.append(pageLink('다음',page+1,{disabled:page===totalPages,edge:true}));
      }
      const canonical=address(kind,page);
      if(canonical.href!==location.href)history.replaceState(null,'',canonical);
      if(focusList){list.tabIndex=-1;list.focus({preventScroll:true});list.scrollIntoView({block:'start'});}
    }
    function navigate(nextKind,nextPage,{focusList=false}={}) {
      const url=address(nextKind,nextPage);url.hash='';
      if(url.href!==location.href)history.pushState(null,'',url);
      render({focusList});
    }
    filters.forEach(button=>button.addEventListener('click',()=>navigate(button.dataset.filter,1)));
    links.addEventListener('click',event=>{
      const link=event.target.closest('a[data-page]');
      if(!link||event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
      event.preventDefault();navigate(kind,Number(link.dataset.page),{focusList:true});
    });
    window.addEventListener('popstate',()=>render());
    render();
  });
  const headings=[...document.querySelectorAll('#post-content h2,#post-content h3')];
  headings.forEach((heading,i)=>{if(!heading.id)heading.id='section-'+i;});
  document.querySelectorAll('[data-toc]').forEach(toc=>{
    headings.forEach(heading=>{
      const link=document.createElement('a');link.href='#'+heading.id;link.textContent=heading.textContent;
      if(heading.tagName==='H3')link.className='toc-sub';toc.append(link);
    });
  });
  document.querySelectorAll('[data-toc-container]').forEach(container=>container.hidden=!headings.length);
  document.querySelectorAll('.prose pre').forEach(pre=>{
    const frame=document.createElement('div');frame.className='code-frame';pre.before(frame);frame.append(pre);
    const button=document.createElement('button');button.type='button';button.className='copy-code';button.textContent='복사';button.setAttribute('aria-label','코드 복사');
    button.addEventListener('click',async()=>{
      try {await navigator.clipboard.writeText(pre.querySelector('code')?.textContent||pre.textContent);button.textContent='복사됨';}
      catch (_) {const range=document.createRange();range.selectNodeContents(pre);const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);button.textContent='선택됨';}
      setTimeout(()=>button.textContent='복사',2000);
    });frame.append(button);
  });
  const imageDialog=document.querySelector('#image-dialog');
  document.querySelectorAll('#post-content img').forEach(img=>{
    if(img.closest('a'))return;
    const button=document.createElement('button');button.type='button';button.className='image-expand';button.setAttribute('aria-label',(img.alt||'본문 이미지')+' 확대');
    img.before(button);button.append(img);
    button.addEventListener('click',()=>{const expanded=document.querySelector('#expanded-image');expanded.src=img.currentSrc||img.src;expanded.alt=img.alt;document.querySelector('#expanded-caption').textContent=img.alt;imageDialog.showModal();});
  });
  const cells=[...document.querySelectorAll('.activity-day')],detail=document.querySelector('#activity-detail');
  function showDay(cell){if(detail)detail.textContent=cell.dataset.date+' · 기여 '+cell.dataset.count+'회';}
  const activityScroll=document.querySelector('.activity-scroll');
  if(activityScroll)activityScroll.scrollLeft=activityScroll.scrollWidth;
  cells.forEach(cell=>{
    cell.addEventListener('mouseenter',()=>showDay(cell));cell.addEventListener('focus',()=>showDay(cell));
    cell.addEventListener('keydown',e=>{
      const jumps={ArrowLeft:-7,ArrowRight:7,ArrowUp:-1,ArrowDown:1};let index=cells.indexOf(cell);
      if(e.key in jumps)index+=jumps[e.key];else if(e.key==='Home')index=0;else if(e.key==='End')index=cells.length-1;else return;
      e.preventDefault();index=Math.max(0,Math.min(cells.length-1,index));cells.forEach(c=>c.tabIndex=-1);cells[index].tabIndex=0;cells[index].focus();
    });
  });
})();
