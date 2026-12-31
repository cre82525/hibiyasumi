(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const panel = $('.choices');
  const image = $('#lake');
  const preview = new HibiSurface.Surface(image);
  const cfg = {};
  const save = changes => chrome.storage.local.set(changes);
  function timeLabel() {
    const s = +$('#seconds').value;
    $('#duration').textContent = s+'秒';
    $('#seconds').style.setProperty('--value', 100*(s-15)/165+'%');
    $('#seconds').setAttribute('aria-valuetext',s+'秒');
  }
  function show() {
    const options = HibiPrefs.read(cfg,'x');
    $('#enabled').checked=cfg.enabled!==false;
    $('#state').textContent = $('#enabled').checked?'オン':'オフ';
    $('#seconds').value=options.life/1000;
    timeLabel();
    $('input[name=strength][value="'+options.strength+'"]').checked=true;
    for (const id of Object.keys(HibiPrefs.sites)) $('#site_'+id).checked=cfg['site_'+id]!==false;
    preview.configure({on:true,strength:options.strength,life:4300,since:0});
  }
  for (const [key,site] of Object.entries(HibiPrefs.sites)) {
    const label=document.createElement('label');
    const cb=document.createElement('input');
    cb.type='checkbox';
    cb.id='site_'+key;
    cb.checked=true;
    const span=document.createElement('span');
    span.textContent=site.name;
    label.append(cb,span);
    panel.append(label);
    cb.onchange=()=>save({[cb.id]:cb.checked, ['reset_'+key]:Date.now()});
  }
  $('#enabled').onchange=e=>save({enabled:e.target.checked,clearedAt:Date.now()});
  $('.steps').onchange=e=>save({strength:+e.target.value});
  $('#seconds').oninput=timeLabel;
  $('#seconds').onchange=e=>save({seconds:+e.target.value});

  image.onclick=e=>{
    const b=image.getBoundingClientRect();
    const x=e.detail?(e.clientX-b.left)/b.width:.46;
    const y=e.detail?(e.clientY-b.top)/b.height:.48;
    preview.hit(x,y);
  };
  $('#replay').onclick=()=>preview.clear();
  let feedback;
  $('#clear').onclick=async()=>{
    await save({clearedAt:Date.now()});
    preview.clear();
    $('#cleartxt').textContent='ひびを消しました';
    $('#clear').classList.add('done');
    clearTimeout(feedback);
    feedback=setTimeout(()=>{
      $('#cleartxt').textContent='今すぐひびを消す';
      $('#clear').classList.remove('done');
    },1350);
  };
  chrome.storage.onChanged.addListener((changes, area)=>{
    if (area!=='local') return;
    for(const [k,c] of Object.entries(changes)) cfg[k]=c.newValue;
    show();
  });
  chrome.commands.getAll().then(items=>{
    const shortcut=items.find(c=>c.name==='clear-glass')?.shortcut;
    if(shortcut) {
      $('#shortcut').textContent=shortcut;
      $('#shortcut').hidden=false;
    }
  });
  chrome.storage.local.get(null).then(s=>{
    Object.assign(cfg,s);
    show();
  });
})();