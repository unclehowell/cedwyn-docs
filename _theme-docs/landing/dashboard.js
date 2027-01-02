(function(){
  "use strict";
  var dialog=document.getElementById("docs-dialog");
  var numberFormat=new Intl.NumberFormat("en-GB");
  var palette=["c0","c1","c2","c3","c4","c5","c6","c7"];
  var current=null;

  function esc(value){
    return String(value==null?"":value).replace(/[&<>"']/g,function(c){
      return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];
    });
  }
  function fmt(n){return numberFormat.format(Number(n)||0);}
  function safeHref(value){
    var s=String(value||"");
    return /^\/(?!\/)[A-Za-z0-9._~!$&'()*+,;=:@%/?#%-]*$/.test(s)?s:"";
  }
  function getEnglish(value){
    if(value&&typeof value==="object") return value.en||value.cy||value.es||Object.values(value)[0]||"";
    return String(value||"");
  }
  function codeOf(language){
    return typeof language==="string"?language:String(language&&language.code||"");
  }
  function stamp(value){
    if(!value)return "—";
    var d=new Date(value);
    if(!Number.isFinite(d.getTime()))return String(value);
    return d.toLocaleDateString("en-GB",{day:"2-digit",month:"short",year:"numeric",timeZone:"UTC"}).toUpperCase()
      +" "+d.toISOString().slice(11,16)+"Z";
  }
  function countBy(items,getter){
    var out=Object.create(null);
    items.forEach(function(item){
      var key=String(getter(item)||"unknown");
      out[key]=(out[key]||0)+1;
    });
    return out;
  }
  function documents(){return current&&Array.isArray(current.docs.documents)?current.docs.documents:[];}
  function collections(){return current&&Array.isArray(current.docs.collections)?current.docs.collections:[];}
  function centralItems(){
    var items=current&&current.central&&current.central.items;
    return items&&typeof items==="object"?Object.values(items):[];
  }
  function missingIds(){
    var ids=current&&current.central&&Array.isArray(current.central.not_in_central)?current.central.not_in_central:[];
    return ids.slice().sort();
  }
  function collectionName(id){
    var c=collections().find(function(item){return item.id===id;});
    return c?getEnglish(c.title)||id:id;
  }
  function languageCounts(){
    var counts=Object.create(null);
    documents().forEach(function(d){
      (d.languages||[]).forEach(function(language){
        var code=codeOf(language);
        if(code)counts[code]=(counts[code]||0)+1;
      });
    });
    return counts;
  }
  function archiveRows(){
    var rows=[];
    documents().forEach(function(d){
      (d.archive||[]).forEach(function(a){
        rows.push({doc:d,archive:a,year:String(a.date||"").slice(0,4)});
      });
    });
    return rows;
  }
  function docRow(d){
    var langs=(d.languages||[]).map(function(l){return codeOf(l);}).filter(Boolean);
    var pdfs=(d.pdf_languages||[]).slice();
    var parts=[collectionName(d.collection),d.status||"STATUS —",d.updated?"UPDATED "+d.updated:"",langs.length?"LANG "+langs.join(", "):"",pdfs.length?"PDF "+pdfs.join(", "):""].filter(Boolean);
    var firstLanguage=(d.languages||[])[0];
    return {
      primary:String(d.id||"")+" · "+String(d.title||"Untitled document"),
      secondary:parts.join("  ·  "),
      value:d.version?"v"+d.version:"",
      href:firstLanguage?safeHref(firstLanguage.html):""
    };
  }
  function sortByDate(rows){
    return rows.slice().sort(function(a,b){
      var left=a.doc||a,right=b.doc||b;
      return String((right&&right.updated)||(right&&right.date)||"").localeCompare(String((left&&left.updated)||(left&&left.date)||""));
    });
  }
  function detailRow(row){
    var primary=esc(row.primary||"");
    if(row.href){
      var href=safeHref(row.href);
      if(href)primary='<a href="'+esc(href)+'">'+primary+'</a>';
    }
    return '<div class="dash-detail-row"><div class="dash-detail-row-main">'+
      '<div class="dash-detail-primary">'+primary+'</div>'+
      (row.secondary?'<div class="dash-detail-secondary">'+esc(row.secondary)+'</div>':"")+
      '</div>'+(row.value!==undefined&&row.value!==""?'<div class="dash-detail-value">'+esc(row.value)+'</div>':"")+
      '</div>';
  }
  function showDetail(title,stat,note,rows){
    var heading=document.getElementById("docs-detail-title");
    var value=document.getElementById("docs-detail-stat");
    var desc=document.getElementById("docs-detail-note");
    var count=document.getElementById("docs-detail-count");
    var list=document.getElementById("docs-detail-list");
    rows=Array.isArray(rows)?rows:[];
    heading.textContent=title;
    value.textContent=String(stat);
    desc.textContent=note||"";
    count.textContent=fmt(rows.length)+" ITEMS";
    list.innerHTML=rows.length?rows.map(detailRow).join(""):'<div class="dash-detail-empty">No matching metadata records.</div>';
    if(dialog&&typeof dialog.showModal==="function"){if(!dialog.open)dialog.showModal();}
    else if(dialog)dialog.setAttribute("open","");
  }
  function gauge(label,value,ratio,key){
    var progress=Number.isFinite(ratio);
    var style=progress?" style=\"--dash-ratio:"+Math.max(0,Math.min(1,ratio))*100+"%\"":"";
    var display=typeof value==="number"?fmt(value):String(value);
    return '<button class="dash-gauge" type="button" data-gauge="'+esc(key)+'" aria-label="'+esc(label+" "+display+"; show details")+'">'+
      '<span class="gauge-dial '+(progress?"":"neutral")+'"'+style+'><span class="gauge-number">'+esc(display)+'</span></span>'+
      '<span class="gauge-label">'+esc(label)+'</span></button>';
  }
  function renderGauges(data){
    var docs=data.docs,list=docs.documents||[],colls=docs.collections||[];
    var withPdf=0,pdfs=0;
    list.forEach(function(d){var n=(d.pdf_languages||[]).length;pdfs+=n;if(n)withPdf++;});
    var without=list.length-withPdf,archives=archiveRows().length;
    var staleAfter=48*60*60*1000,now=Date.now();
    var indexTime=Date.parse(docs.generated||"");
    var centralTime=Date.parse((data.central||{}).synced_utc||"");
    var stale=(Number.isFinite(indexTime)&&now-indexTime>staleAfter)||(!!data.central&&Number.isFinite(centralTime)&&now-centralTime>staleAfter);
    var dataValue=stale?"STALE":(Number.isFinite(indexTime)?new Date(indexTime).toLocaleDateString("en-GB",{day:"2-digit",month:"short",timeZone:"UTC"}).toUpperCase():"—");
    var spider=data.spiderweb||{};
    var gaps=Array.isArray(spider.gaps)?spider.gaps.length:(spider.stats&&spider.stats.gaps?spider.stats.gaps:0);
    var labels=[
      ["DOCUMENTS",list.length,NaN,"documents"],
      ["WITH PDF",withPdf,list.length?withPdf/list.length:NaN,"with-pdf"],
      ["WITHOUT PDF",without,list.length?without/list.length:NaN,"without-pdf"],
      ["CURRENT PDFs",pdfs,NaN,"pdfs"],
      ["ARCHIVED EDITIONS",archives,NaN,"archives"],
      ["COLLECTIONS",colls.length,NaN,"collections"],
      ["DATA",dataValue,NaN,"data"],
      ["SPIDERWEB GAPS",gaps,NaN,"gaps"]
    ];
    document.getElementById("docs-gauges").innerHTML=labels.map(function(x){return gauge(x[0],x[1],x[2],x[3]);}).join("");
  }
  function renderBars(id,type,entries){
    var host=document.getElementById(id);
    if(!entries.length){host.innerHTML='<div class="dash-detail-empty">No records</div>';return;}
    entries=entries.slice().sort(function(a,b){return b.value-a.value||a.label.localeCompare(b.label);});
    var max=Math.max.apply(null,entries.map(function(x){return x.value;}).concat([1]));
    host.innerHTML=entries.map(function(item,i){
      var width=Math.max(0,item.value/max*100);
      return '<button class="dash-bar" type="button" data-detail-type="'+esc(type)+'" data-detail-key="'+esc(item.key)+'" aria-label="'+esc(item.label+" "+item.value+"; show details")+'">'+
        '<span class="dash-bar-label">'+esc(item.label)+'</span>'+
        '<span class="dash-track"><span class="dash-fill '+palette[i%palette.length]+'" style="width:'+width.toFixed(2)+'%"></span></span>'+
        '<span class="dash-bar-value">'+fmt(item.value)+'</span></button>';
    }).join("");
  }
  function openDocument(d){
    if(!d)return;
    var langs=d.languages||[],pdfs=d.pdf_languages||[],archives=d.archive||[];
    var rows=[
      {primary:"COLLECTION",secondary:collectionName(d.collection),value:d.collection},
      {primary:"STATUS",value:d.status||"—"},
      {primary:"VERSION",value:d.version||"—"},
      {primary:"DOCUMENT DATE",value:d.date||"—"},
      {primary:"LAST UPDATED",value:d.updated||"—"},
      {primary:"SOURCE LANGUAGE",value:d.source_language||"—"},
      {primary:"LANGUAGE BUILDS",secondary:langs.map(function(l){return codeOf(l);}).join(", ")||"—",value:langs.length},
      {primary:"CURRENT PDF BUILDS",secondary:pdfs.join(", ")||"—",value:pdfs.length},
      {primary:"ARCHIVED EDITIONS",value:archives.length}
    ];
    langs.forEach(function(l){
      rows.push({primary:"HTML · "+String(codeOf(l)).toUpperCase()+" · "+String(l.name||""),secondary:"LATEST LANGUAGE BUILD",value:"OPEN",href:l.html});
    });
    archives.forEach(function(a){
      rows.push({primary:"ARCHIVE · v"+String(a.version||"—"),secondary:"PDF LANGUAGES · "+((a.languages||[]).join(", ")||"—"),value:a.date||"—"});
    });
    showDetail("DOCUMENT DETAILS",String(d.id||"—"),"Record metadata · "+String(d.title||"Untitled document"),rows);
  }
  function openGauge(key){
    var docs=documents(),central=centralItems(),missing=missingIds(),langs=languageCounts(),archives=archiveRows(),pdfs=0;
    docs.forEach(function(d){pdfs+=(d.pdf_languages||[]).length;});
    if(key==="with-pdf"){
      var sel=docs.filter(function(d){return (d.pdf_languages||[]).length;});
      showDetail("WITH PDF",fmt(sel.length),"Documents with a current PDF edition.",sortByDate(sel).map(docRow));
    }else if(key==="without-pdf"){
      var sel2=docs.filter(function(d){return !(d.pdf_languages||[]).length;});
      showDetail("WITHOUT PDF",fmt(sel2.length),"Documents with no current PDF edition.",sortByDate(sel2).map(docRow));
    }else if(key==="data"){
      var c=current.central||{};
      var rows=[
        {primary:"INDEX GENERATED",value:stamp(current.docs.generated)},
        {primary:"CENTRAL SYNCED",value:c.synced_utc?stamp(c.synced_utc):"—"},
        {primary:"LINKED CATALOGUE REFERENCES",value:fmt(central.length)},
        {primary:"UNMATCHED REFERENCES",value:Array.isArray(c.not_in_central)?fmt(missing.length):"—"}
      ];
      showDetail("DATA",rows[0].value,"Index and central catalogue cache state.",rows);
    }else if(key==="gaps"){
      var sp=current.spiderweb||{};
      var gapRows=Array.isArray(sp.gaps)?sp.gaps:[];
      var rows=gapRows.map(function(g){
        return {primary:String(g.label||g.node||"—"),secondary:[g.evidence?String(g.evidence).toUpperCase():"",g.question||""].filter(Boolean).join("  ·  "),value:g.source?"SOURCE":"—"};
      });
      showDetail("SPIDERWEB GAPS",fmt(gapRows.length),"Gap questions with settling-record prompts, sourced from the Cedwyn Spiderweb.",rows);
    }else if(key==="documents"){
      showDetail("DOCUMENTS",fmt(docs.length),"All indexed document records, with collection, status, version and language metadata.",sortByDate(docs).map(docRow));
    }else if(key==="collections"){
      var counts=countBy(docs,function(d){return d.collection;});
      var rows=collections().map(function(c){return {primary:getEnglish(c.title)||c.id,secondary:"COLLECTION ID · "+c.id,value:fmt(counts[c.id]||0)+" DOCS"};});
      showDetail("COLLECTIONS",fmt(rows.length),"Collection names and the number of indexed documents in each.",rows);
    }else if(key==="languages"){
      var rows=Object.keys(langs).sort().map(function(code){return {primary:code.toUpperCase(),secondary:"DOCUMENT LANGUAGE BUILDS",value:fmt(langs[code])};});
      showDetail("LANGUAGES",fmt(rows.length),"Distinct language codes present in the document index; each count is a document-language build.",rows);
    }else if(key==="archives"){
      var rows=archives.map(function(item){return {primary:item.doc.id+" · "+item.doc.title,secondary:"ARCHIVE v"+String(item.archive.version||"—")+" · PDF LANGUAGES "+((item.archive.languages||[]).join(", ")||"—"),value:item.archive.date||"—"};});
      showDetail("ARCHIVED EDITIONS",fmt(archives.length),"Archived edition metadata grouped by source document; dates, versions and available PDF languages.",rows);
    }else if(key==="linked"){
      if(!current.central||!current.central.items||typeof current.central.items!=="object"){
        showDetail("LINKED CATALOGUE REFERENCES","—","The central catalogue cache is unavailable; no zero count is inferred.",[]);
        return;
      }
      var rows=central.slice().sort(function(a,b){return String(a.id).localeCompare(String(b.id));}).map(function(item){return {primary:item.id+" · "+item.title,secondary:[item.kind,item.status,item.date_display].filter(Boolean).join("  ·  "),value:item.page?"PAGE":"—"};});
      showDetail("LINKED CATALOGUE REFERENCES",fmt(central.length),"Matched catalogue records, including ID, title, record kind, status and date.",rows);
    }else if(key==="unmatched"){
      if(!current.central||!Array.isArray(current.central.not_in_central)){
        showDetail("UNMATCHED REFERENCES","—","The central catalogue cache is unavailable; no zero count is inferred.",[]);
        return;
      }
      var rows=missing.map(function(id){return {primary:id,secondary:"REFERENCED BY DOCS · NOT FOUND IN THE CENTRAL CACHE",value:"UNMATCHED"};});
      showDetail("UNMATCHED REFERENCES",fmt(missing.length),"Referenced catalogue IDs for which this Docs cache has no matching central record.",rows);
    }else if(key==="pdfs"){
      var rows=docs.filter(function(d){return (d.pdf_languages||[]).length;}).map(function(d){
        return {primary:d.id+" · "+d.title,secondary:"CURRENT PDF LANGUAGES · "+d.pdf_languages.join(", "),value:d.pdf_languages.length+" BUILDS",href:(d.languages||[])[0]&&(d.languages||[])[0].html};
      });
      showDetail("CURRENT PDF BUILDS",fmt(pdfs),"Documents with current PDF editions, grouped by document and language.",rows);
    }
  }
  function openBar(type,key){
    var docs=documents(),central=centralItems(),allArchives=archiveRows(),selected=[],title="",rows=[],stat=0,note="";
    if(type==="collection"){
      selected=docs.filter(function(d){return d.collection===key;});
      title="COLLECTION · "+collectionName(key);stat=selected.length;note="Documents indexed in this collection.";rows=sortByDate(selected).map(docRow);
    }else if(type==="status"){
      selected=docs.filter(function(d){return String(d.status||"unknown")===key;});
      title="STATUS · "+key.toUpperCase();stat=selected.length;note="Documents carrying this status in the current index.";rows=sortByDate(selected).map(docRow);
    }else if(type==="language"){
      selected=docs.filter(function(d){return (d.languages||[]).some(function(l){return codeOf(l)===key;});});
      title="LANGUAGE · "+key.toUpperCase();stat=selected.length;note="Documents with a generated language build for this code.";rows=sortByDate(selected).map(docRow);
    }else if(type==="pdf-language"){
      selected=docs.filter(function(d){return (d.pdf_languages||[]).indexOf(key)>=0;});
      title="PDF LANGUAGE · "+key.toUpperCase();stat=selected.length;note="Documents with a current PDF in this language.";rows=sortByDate(selected).map(docRow);
    }else if(type==="archive-year"){
      selected=allArchives.filter(function(item){return item.year===key;});
      title="ARCHIVE YEAR · "+key;stat=selected.length;note="Archived editions dated in this year.";
      rows=selected.map(function(item){return {primary:item.doc.id+" · "+item.doc.title,secondary:"ARCHIVE v"+String(item.archive.version||"—")+" · PDF LANGUAGES "+((item.archive.languages||[]).join(", ")||"—"),value:item.archive.date||"—"};});
    }
    showDetail(title||"METADATA DETAILS",fmt(stat),note,rows);
  }
  function render(data){
    current=data;
    var docs=data.docs,central=data.central||{};
    var list=Array.isArray(docs.documents)?docs.documents:[];
    var colls=Array.isArray(docs.collections)?docs.collections:[];
    var names=Object.create(null);
    colls.forEach(function(c){names[c.id]=getEnglish(c.title)||c.id;});
    renderGauges(data);
    var collectionCounts=countBy(list,function(d){return d.collection;});
    renderBars("docs-by-collection","collection",Object.keys(collectionCounts).map(function(k){return {key:k,label:names[k]||k,value:collectionCounts[k]};}));
    var statuses=countBy(list,function(d){return d.status;});
    renderBars("docs-by-status","status",Object.keys(statuses).map(function(k){return {key:k,label:k,value:statuses[k]};}));
    var languages=languageCounts();
    renderBars("docs-by-language","language",Object.keys(languages).map(function(k){return {key:k,label:k,value:languages[k]};}));
    var pdfLangs=Object.create(null);
    list.forEach(function(d){(d.pdf_languages||[]).forEach(function(code){pdfLangs[code]=(pdfLangs[code]||0)+1;});});
    renderBars("pdf-by-language","pdf-language",Object.keys(pdfLangs).map(function(k){return {key:k,label:k,value:pdfLangs[k]};}));
    var years=Object.create(null);
    archiveRows().forEach(function(item){if(item.year)years[item.year]=(years[item.year]||0)+1;});
    renderBars("archive-by-year","archive-year",Object.keys(years).map(function(k){return {key:k,label:k,value:years[k]};}));
  }
  document.addEventListener("click",function(event){
    var target=event.target&&event.target.closest?event.target.closest("[data-gauge],[data-detail-type],[data-doc-id]"):null;
    if(!target)return;
    if(target.hasAttribute("data-gauge"))openGauge(target.getAttribute("data-gauge"));
    else if(target.hasAttribute("data-detail-type"))openBar(target.getAttribute("data-detail-type"),target.getAttribute("data-detail-key"));
    else if(target.hasAttribute("data-doc-id")){
      var d=documents().find(function(item){return String(item.id)===target.getAttribute("data-doc-id");});
      openDocument(d);
    }
  });
  var close=document.getElementById("docs-close");
  if(close)close.addEventListener("click",function(){if(dialog&&typeof dialog.close==="function")dialog.close();else if(dialog)dialog.removeAttribute("open");});
  if(dialog)dialog.addEventListener("click",function(event){if(event.target===dialog&&typeof dialog.close==="function")dialog.close();});

  var root=new URL("./",document.baseURI);
  var indexUrl=new URL("docs.json",root),centralUrl=new URL("data/central.json",root),spiderUrl=new URL("data/spiderweb.json",root);
  Promise.all([
    fetch(indexUrl,{cache:"no-store"}).then(function(r){if(!r.ok)throw new Error("index");return r.json();}),
    fetch(centralUrl,{cache:"no-store"}).then(function(r){if(!r.ok)throw new Error("central");return r.json();}).catch(function(){return null;}),
    fetch(spiderUrl,{cache:"no-store"}).then(function(r){if(!r.ok)throw new Error("spiderweb");return r.json();}).catch(function(){return null;})
  ]).then(function(values){
    var docs=values[0];
    if(!docs||!Array.isArray(docs.documents)||!Array.isArray(docs.collections))throw new Error("index");
    render({docs:docs,central:values[1],spiderweb:values[2]});
  }).catch(function(){
    document.getElementById("docs-gauges").innerHTML=gauge("DATA","OFFLINE",NaN,"data");
  });
})();
