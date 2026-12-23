(() => {
  const modal=$("preferences"), body=$("prefBody");
  const key=name=>"profile:"+account+":"+name;
  const device=matchMedia("(prefers-color-scheme: dark)");
  const theme=()=>localStorage.getItem(key("theme"))||"bright";
  const enabled=name=>localStorage.getItem(key(name))!=="off";
  function apply(){
    document.documentElement.classList.toggle("night",theme()==="night" || (theme()==="device" && device.matches));
    document.querySelector(".steps").hidden=!enabled("tipsPref");
    document.querySelector(".quality").hidden=!enabled("qualityPref");
    $("scan").classList.toggle("noQuality",!enabled("qualityPref"));
  }
  device.addEventListener("change",apply);
  apply();
  function choices(items,current,choose){
    for(const [value,label] of items){
      const button=document.createElement("button");
      button.textContent=label;
      button.setAttribute("aria-pressed",String(current===value));
      button.onclick=()=>{
        choose(value);
        modal.close();
      };
      body.append(button);
    }
  }
  function open(panel){
    $("menu").open=false;
    $("prefTitle").textContent=t(panel);
    body.replaceChildren();
    if(panel==="switchLang"){
      choices(Array.from($("lang").options,o=>[o.value,o.text]),lang,value=>{
        $("lang").value=value;
        $("lang").dispatchEvent(new Event("change"));
      });
    }else if(panel==="theme"){
      choices(["bright","night","device"].map(v=>[v,t(v)]),theme(),value=>{
        localStorage.setItem(key("theme"),value);
        apply();
      });
    }else if(panel==="settings"){
      for(const name of ["tipsPref","qualityPref"]){
        const label=document.createElement("label"),check=document.createElement("input");
        check.type="checkbox";
        check.checked=enabled(name);
        check.onchange=()=>{
          localStorage.setItem(key(name),check.checked?"on":"off");
          apply();
        };
        label.append(t(name),check);
        body.append(label);
      }
    }else if(panel==="faq"){
      for(const [q,a] of [["qPhoto","tip"],["qScore","analysisNote"],["qHistory","historyPath"]]){
        const box=document.createElement("details"),title=document.createElement("summary"),text=document.createElement("p");
        title.textContent=t(q);
        text.textContent=t(a);
        box.append(title,text);
        body.append(box);
      }
    }else{
      const topics={appInfo:["aboutFarm","summaryHome"],terms:["termsText","warning"],policies:["policyText","privacy","syncNote","historyPath","voiceNote"]};
      if(panel==="appInfo") body.innerHTML="<strong>PANTA RAKSHA</strong>";
      for(const topic of topics[panel]){
        const p=document.createElement("p");
        p.textContent=t(topic);
        body.append(p);
      }
    }
    modal.showModal();
    modal.scrollTop=0;
  }
  document.querySelectorAll("[data-panel]").forEach(b=>b.onclick=()=>open(b.dataset.panel));
  $("exitPrefs").onclick=()=>modal.close();
  modal.onclose=()=>document.querySelector("#menu summary").focus({preventScroll:true});
  modal.onclick=e=>{
    if(e.target!==modal)return;
    const r=modal.getBoundingClientRect();
    if(e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom)modal.close();
  };
})();
