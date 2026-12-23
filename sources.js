'use strict';
const $=id=>document.getElementById(id),esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;'),num=n=>(+n).toLocaleString('en-US'),keys=Object.keys,entries=Object.entries,vals=Object.values,label=k=>names[k]||k,field=k=>'<code>'+esc(k)+'</code>';
const simple=Object.fromEntries([...('國書地圖漢紀資鑑縣統後魏晉輿華學記舊傳歷體諸補樂通陳陽劉豐廣東寧門經發義軍會吳賦鄉鄧陸龍幹雲戰馬遼輕鎮羅趙黃許臺號處獻庫錢')].map((x,i)=>[x,'国书地图汉纪资鉴县统后魏晋舆华学记旧传历体诸补乐通陈阳刘丰广东宁门经发义军会吴赋乡邓陆龙干云战马辽轻镇罗赵黄许台号处献库钱'[i]]));
const normalize=x=>String(x||'').toLowerCase().replace(/[《》〈〉·．\s]/g,'').replace(/[\u3400-\u9fff]/g,c=>simple[c]||c);
const ordered=x=>entries(x).sort((a,b)=>Number(Array.isArray(b[1])?b[1][0]:b[1])-Number(Array.isArray(a[1])?a[1][0]:a[1]));
const table=(h,rows)=>'<div class="scroll"><table><thead><tr>'+h.map(c=>'<th>'+esc(c)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(v=>typeof v==='number'?'<td class="num">'+num(v)+'</td>':'<td>'+esc(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const expand=(title,body,open=false)=>body?'<details '+(open?'open':'')+'><summary>'+esc(title)+'</summary>'+body+'</details>':'',note=s=>'<p class="muted">'+esc(s)+'</p>',warning=s=>'<p class="notice">'+esc(s)+'</p>',card=(id,n,t,s)=>'<section class="card" id="'+id+'"><h3><span>'+n+'</span>'+t+'</h3>'+s+'</section>',item=s=>'<div class="item">'+s+'</div>';
const link=(u,title)=>/^https?:\/\/[^\s]+$/i.test(u||'')?'<a target="_blank" rel="noreferrer" href="'+esc(u)+'">'+esc(title)+' ↗</a>':'';
const counts=(a,h)=>'<div class="counts">'+a.map((n,i)=>'<div><b>'+num(n)+'</b>'+h[i]+'</div>').join('')+'</div>';
const tables=['records','evidence','places','areas'],cols=['主记录','佐证关联','地点','区域'];
const desc={史事:'年度编年',政区变更:'年度政区沿革',统计:'年度人口和统计',地方计量:'地方计量条目',年度专题:'年度专题资料',专题检索:'专题检索索引',专题补录:'专题补录条目',人物档案:'人物档案',地点图层:'地点图层的依据',道路图层:'道路图层的依据',水系图层:'水系参考图层',原文索引:'原文核对索引'};
const stages={records:x=>x.n[0]>0,evidence:x=>x.n[1]>0,geo:x=>x.n[2]+x.n[3]>0,used:x=>keys(x.hits).length,usedNo:x=>!x.n.some(Boolean)&&keys(x.hits).length,noUse:x=>!keys(x.hits).length,none:x=>!x.n.some(Boolean),replay:x=>x.registered,quotes:x=>x.replay[4]>0};
const byID=new Map(sourceRows.map(s=>[s.id,s]));
const index=sourceRows.map(s=>normalize([s.title,s.id,s.cat,s.carrier,s.url,s.version,JSON.stringify(s.live),...tables.filter((_,i)=>s.n[i]),...keys(s.hits),...keys(s.ty).flatMap(k=>[k,label(k)]),...keys(s.tables),...s.flow.flatMap(([k])=>[k,label(k)]),...vals(s.fields).flat(),local?JSON.stringify([s.raw.src,s.att.slice(1),s.related,s.raw.traces]):''].join('|')));
let scope=0,active=byID.get('D022'),matches=[],pending,parts={},partIndex=0;
const ranges=['仓库 289','补充 56','全部 345'];
if(local)$('q').placeholder='查书名、来源号、人物或卷页';
$('export').title='下载当前筛选的来源与去向';
$('q').onkeydown=e=>{if(e.key==='Enter'&&matches.length){e.target.blur();select(matches[0])}};
$('edition').textContent=local?'离线详查 · 含原件定位和短引':'公开目录 · 2026 年 12 月';
$('boundary').textContent=local?'离线详查包含档案样例、文件位置、版本明细与原件索引中的短引，供内部核查。登记地址未逐站核对。':'公开目录只显示书目信息、统计与处理说明。原始引文、私人文件位置、登记主键和批次留在离线详查版。外部链接来自登记地址，未逐站验证。';
$('ranges').innerHTML=ranges.map((s,i)=>'<button data-range="'+i+'">'+s+'</button>').join('');
for(const c of new Set(sourceRows.map(x=>x.cat)))$('cat').add(new Option(c,c));
function route(s){return ordered(s.hits).map(([k])=>desc[k]||k)}
function summary(s){
 const first=ordered(s.ty).filter(([k])=>k!=='input_asset').slice(0,2).map(([k,n])=>num(n[0])+' 条'+label(k));
 if(s.n[2])first.unshift(num(s.n[2])+' 条地点');
 if(s.n[3])first.unshift(num(s.n[3])+' 条区域');
 if(!first.length&&s.n[0])first.push('只见输入文件登记');
 if(!first.length&&s.n[1])first.push(num(s.n[1])+' 条佐证关联');
 if(!first.length)first.push(s.scope?'四表未找到直接入库行':'未列入 289 项档案目录');
 return first.slice(0,2).join('、')
}
function status(s){
 const r=route(s);
 return r.length?'已定位到'+r.slice(0,3).join('、')+(r.length>3?'等 '+r.length+' 类输出':'')+'。':'在核对的输出文件中，尚未找到能对应到这份资料的条目。'
}
function browse(fresh=true){
 const terms=$('q').value.trim().split(/\s+/).map(normalize).filter(Boolean),cat=$('cat').value,f=stages[$('stage').value];
 let candidates=sourceRows.filter((x,i)=>(!cat||x.cat===cat)&&(!f||f(x))&&terms.every(t=>index[i].includes(t)));
 matches=candidates.filter(x=>scope===2||x.scope===(scope===0));
 if(terms.length){let score=x=>terms.every(t=>normalize(x.title+' '+x.id+' '+(local?x.raw.src[1]:'')).includes(t))?0:1;matches.sort((a,b)=>score(a)-score(b))}
 else if(!cat&&!f){const rank=['D022','D002','D161','D061','D125','D009','D104'];const score=x=>rank.indexOf(x.id)<0?1000:rank.indexOf(x.id);matches.sort((a,b)=>score(a)-score(b))}
 for(const b of $('ranges').children)b.classList.toggle('on',+b.dataset.range===scope);
 $('count').textContent='找到 '+matches.length+' 个来源编号';
 $('list').innerHTML=matches.map(x=>'<button data-id="'+x.id+'"><div class="between"><span class="serial">'+x.id+' · '+esc(x.cat)+'</span>'+(route(x).length?'<span class="used">有输出引用</span>':'<span class="quiet">未定位输出</span>')+'</div><strong>'+esc(x.title)+'</strong><small>'+esc(x.carrier)+'　·　'+(x.scope?num(x.n[0])+' 行记录':x.registered?'回放版有登记':'补充书目')+'</small></button>').join('')||'<div class="empty">没有匹配结果。'+(candidates.length?'<button class="textbtn" data-more>改查全部 '+candidates.length+' 项 →</button>':'请试试部分书名或清空筛选。')+'</div>';
 if(fresh)$('list').scrollTop=0;
 if(!matches.length){$('profile').innerHTML='<p class="empty">请选择其他来源。</p>';return}
 select(terms.length?matches[0]:matches.includes(active)?active:matches[0],false);
}
function getSection(s){
 let t=s.ty,g=s.ge;
 let rec=[...ordered(g).map(([k,n])=>[k.startsWith('places')?'地点 · ':'区域 · ',label(k.split(' / ')[1]),n]),...ordered(t).map(([k,v])=>['',label(k),v[0]])];
 let body='';
 if(s.scope){
 body+=counts(s.n,cols.map((x,i)=>'<small>'+x+'</small> '+field(tables[i])));
 if(rec.length)body+='<div class="breakdown">'+rec.map(([pre,title,n])=>'<div><span>'+esc(pre+title)+'</span><b>'+num(n)+'</b></div>').join('')+'</div>';
 else body+=note(s.n[1]?'没有直接登记的主记录。该来源通过佐证表支持其他条目。':'四张表里均未查到这个编号。不能据此认定它从未被引用。');
 if(s.n[1])body+=expand('查看佐证分别支持了什么 · '+num(s.n[1])+' 行',table(['目标表','被支持的内容','佐证行','不同目标数'],ordered(s.dest).map(([k,[n,d]])=>[k.split(' / ')[0],label(k.split(' / ')[1]),n,d]))+note('按 evidence.target 回查 records.id、places.feature_id 和 areas.id。一个目标可以有多条依据，也可能由另一个来源整理。')+expand('展开佐证维度',table(['维度','字段值','行数'],ordered(s.ev).map(([k,n])=>[names[k]||'其他核对项',k,n]))));
 }else{
 body+=note('本编号来自补充索引，没有出现在仓库快照的来源目录中。下方统计取自补充材料，和仓库行数分开显示。');
 body+=counts([s.replay[0],s.replay[1],s.replay[4],s.batch],['回放记录','回放佐证','专题引次','原始批次登记']);
 if(!s.registered&&!s.topic)body+=note('随附材料只列出了原批次书目。不能从书目登记推算提取条数。')
 }
 return card('extraction','01','提取了什么',body)
}
function process(s){
 const steps=[];
 const t=s.ty;
 if(s.scope)steps.push(['登记出处','从来源清单按来源编号去重，保留书名、版本、卷页或网址。']);
 if(t.gazetteer_record||t.gazetteer_relation)steps.push(['整理地名关系','将地名、外部编号和地名之间的关系分开保存。同名候选不能直接认作同一个地点。']);
 if(t.place&&!t.population_obs)steps.push(['提取地点','保留地点及其原始资料字段。即使来自气候、灾害等资料集，本栏只按实际提取的地点条目计数。']);
 if(t.county_review||t.county_text_review)steps.push(['核查县名','把县名的核对结果和原文依据分别保存。核对条数不等于新建县数。']);
 if(t.admin_unit||t.unit_parent)steps.push(['区分地名与隶属','将行政单元及其上级关系和不同时段分开储存。']);
 if(t.source_text_passage||t.text_passage)steps.push(['保留原文','将可定位的原文片段单独记录，按段落号保存。标题和摘要用于检索，具体文字以原文为准。']);
 if(t.admin_change_event||t.admin_text_assertion)steps.push(['整理政区沿革','将原书记载与变更事件分开记录。'+(t.admin_change_event?'变更项保留地名、动作、纪年及变更前后的隶属字段。':'按主体、关系和对象保存政区记载。')]);
 if(t.source_difference||t.source_assertion_review)steps.push(['保留核对结果',[t.source_difference&&num(t.source_difference[0])+' 条来源差异',t.source_assertion_review&&num(t.source_assertion_review[0])+' 条文献记载复核'].filter(Boolean).join('、')+'单独分类，可追到相应记录。']);
 if(t.expansion_geography_page)steps.push(['分卷分页','原文件与页面分别索引，保留文件与页面的对应关系。页面数不等于地名数。']);
 if(t.expansion_admin_code_entry||t.expansion_township_change_row||t.modern_admin_unit_snapshot)steps.push(['按年整理区划','按原始表行保留行政区划信息。'+(t.expansion_annual_table_difference?'年度差异另存为对照记录。':'变更表按逐行记录统计。')]);
 if(t.population_obs||t.population_observation||t.historical_statistic)steps.push(['整理数值','按观测或统计条目分别登记。可核对的年份字段单独索引，不能用截面值补成逐年数据。']);
 if(t.chgis_coordinate_observation||t.chgis_native_boundary_observation)steps.push(['整理空间记录','保留原图层或原表键，写入属性记录。属性里的坐标或边界观测与地点表、区域表分别计数。']);
 if(t.cbdb_person)steps.push(['整理人物','按人物编号保存人物资料，另核对人物输出中的来源编号。']);
 if(keys(t).some(k=>k.startsWith('sanguo_completion_')))steps.push(['整理专题','从补录记录读取原始表名作为分类。地形、人物、事件等分项保留各自的内容和条目编号。']);
 if(s.n[2])steps.push(['校验地点','检查经纬度和有效起止年，按层级标注府郡或县级。重复地点键不重复写入。']);
 if(s.n[3])steps.push(['校验区域','只接受多边形和多重多边形，保留边界质量和生效年代，按版本号去重。']);
 if(s.n[0])steps.push(['建立检索索引','按记录编号去重，读取分类、年份和标题，取摘要并压缩保存原始内容。'+(s.var?'同编号另有 '+num(s.var)+' 行异本，与主记录分开存放。':'')]);
 if(s.n[1])steps.push(['关联佐证','去掉重复或已替换的佐证编号，按目标编号连接记录、地点或区域，保留依据和支持维度。']);
 if(!s.scope)steps.push(['按编号对照',s.registered?'回放版保存了该编号的入库明细，见下方对照表。':'用原始批次的来源编号，逐条检查输出文件中的引用。本次没有从书名相似推定使用。']);
 const fields=keys(t).length?expand('按提取类型查看样例字段 · '+keys(t).length+' 类',ordered(t).map(([k,v])=>item('<b>'+esc(label(k))+'　'+num(v[0])+' 行</b>　'+field(k)+'<br>'+field(s.fields[k].join(' · '))+(v[1]?'<br>有索引年份的记录 '+num(v[1])+' 行':'')+(local?'<br>示例键　'+field(s.raw.examples[k][0])+'<br>'+esc(s.raw.examples[k][1])+'<br>'+esc(s.raw.examples[k][2])+'<br>'+field(s.raw.examples[k][3]):''))).join('')+note('字段取每种类型的一条样例，不能据此推断所有记录都已填满。')):'';
 return card('method','02','怎么处理、写入哪张表',steps.map(([a,b])=>'<div class="details"><b>'+a+'</b>　'+esc(b)+'</div>').join('')+note('根据仓库导入规则和现有字段整理。未逐条留存的前期采集、人工判断和 AI 操作不作推定。')+fields+expand('查看输入文件与目标表字段',table(['归档输入','目标表','关键字段'],[...(s.scope?[['sources.csv','sources','id, title, license, status, meta']]:[]),...['records.json','evidence.csv','places.geojson','territories.geojson'].map((f,i)=>[f,tables[i],['id, kind, source, yr, title, excerpt, origin, payload','id, target, source, aspect, quote, note, origin','id, feature_id, name, start, stop, lng, lat, source, quality','id, name, start, stop, layer, source, quality, geom'][i]]).filter((_,i)=>s.n[i])])+(local&&keys(s.raw.origins).length?table(['实际归档位置','行数'],ordered(s.raw.origins)):'')+(s.scope?'':note('不在本次档案来源表，另查回放版。'))))
}
function output(s){
 let body='';
 if(s.live.length)body+='<b>公开地图数据 · '+num(s.live.length)+' 条主引</b>'+note('按公开年表文件 open-aa4e24e808686cf3 的主来源逐条匹配。下面的档案统计采用另一版本。')+expand('查看具体年份、条目与出处',chunk(s.live,r=>item('<b>'+esc(r[0])+' 年 · '+esc(r[1])+'</b>　'+esc(r[2])+link('https://1.13.249.47:28473/?view=general&year='+r[0],'查看当年地图')+'<br>'+esc(r[3])+'　'+field(r[4]))),true);
 let use=[];
 if(s.ty.source_difference)use.push('异说对读按来源差异表检索，可按年份或关键词查询。');
 if(s.ty.population_obs)use.push('人口资料查询把人口观测关联到行政单元，再找治所。治所只是定位依据。');
 if(s.n[2])use.push('地图地点查询按有效年限和视野范围筛选地点。');
 if(s.n[3])use.push('区域查询按图层和有效年代读取多边形。');
 if(s.hits['道路图层'])use.push('道路文件按线路名称和有效年份归组，供交通走廊查询。');
 if(s.hits['人物档案'])use.push('人物检索从人物档案加载条目。');
 if(use.length)body+=item('<b>代码中的读取方式</b><br>'+use.map(esc).join('<br>'));
 if(keys(s.hits).length){
 body+='<p><b>仓库输出文件</b></p>'+table(['输出位置','条目数','主来源','关联来源','由记录号关联'],ordered(s.hits).map(([k,[n,m,r]])=>[desc[k],n,m,n-m-r,r]));
 body+=note('各行按输出条目去重。三种关联只取其一，优先主来源。不同栏目可能展示同一件事，不加总。');
 body+=ordered(s.hits).map(([k,[n]])=>{const rows=local?s.raw.traces[k]:s.loc[k];const show=r=>item(field(r[0])+'　'+(local?esc(r[1])+'<br>'+field(r[2]):esc(r[1])));return expand(desc[k]+' · '+n+' 条'+(local?'':' · 查看定位样例'),local?chunk(rows,show):rows.map(show).join(''))}).join('')
 }else body+=warning('未匹配到输出文件。当前可以确认的范围到'+(s.n.some(Boolean)?'归档和佐证关联。':s.registered?'集成回放。':'来源登记。')+'不能据此判断其他系统是否使用过。');
 body+=expand('这次核查了哪些文件？',note('核查 220—280 年 61 份年度 JSON 的史事、政区变更、统计、地方计量、专题五栏，以及 extras.json、completion.json、people.json、witnesses.json 和地点、道路、水系等图层。按来源号或核实过的记录编号关联。这里只证明进入该版本的输出，不等于当前网页已展示。'));
 return card('usages','03','实际用在了哪里',body)
}
function other(s){
 const [n,e,claim,cited,times,passages,pr,pe,files,registrations]=s.replay;
 let content=note('同一来源编号在另一个固定版本中的统计。仓库快照与回放版独立计算，不相加。');
 if(s.scope||s.registered)content+=table(['档案版本','主记录','佐证'],[['12 月 13 日仓库快照',...(s.scope?s.n.slice(0,2):['未登记','未登记'])],['集成回放 · 327f8d7',...(s.registered?[n,e]:['未登记','未登记'])]]);
 if(keys(s.tables).length)content+=expand('集成回放 · 查看 '+keys(s.tables).length+' 张目标表',table(['目标表','内容','行数'],ordered(s.tables).map(([k,v])=>[k,label(k),v]))+note('各表含登记、补丁、中间数据与目标数据，不合计。')+expand('逐类展开目标表和支持维度',table(local?['表名','分类或维度','行数','示例主键或路径']:['表名','分类或维度','行数'],local?s.att[3]:entries(s.back).flatMap(([k,v])=>v.map(x=>[k,...x])))));
 if(s.topic){
 content+=counts([claim,cited,times,passages],['声明该来源','有短引的记录','引用次数','段落数']);
 content+=note('声明来源与实际有短引是两种统计，彼此可能重叠。');
 if(s.flow.length)content+=expand('专题 · 按用途查看提取明细',table(['类型','声明','有短引','引次','段落'],s.flow.map(([k,...n])=>[label(k),...n.map(Number)])))
 }
 if(s.batch||pr||pe)content+=note('原批次登记 '+num(s.batch)+' 次。个人补丁另有 '+num(pr)+' 条记录和 '+num(pe)+' 条佐证。');
 return card('compare','04','同一来源的其他版本',content)
}
function chunk(rows,fn,filter=''){
 let k=++partIndex;
 parts[k]={rows,fn,filter,page:0};
 return '<div id="part'+k+'"></div>'
}
function fill(k,p=0){
 const {rows,fn,filter}=parts[k],f=normalize(filter),v=f?rows.filter(r=>normalize(JSON.stringify(r)).includes(f)):rows;
 const n=12,max=Math.max(1,Math.ceil(v.length/n));p=Math.min(max-1,Math.max(0,p));parts[k].page=p;
 const controls='<div class="pager"><button '+(p?'':'disabled')+' data-move="'+k+':-1">上一页</button><span>'+num(v.length)+' 条　'+(p+1)+' / '+max+'</span><button '+(p<max-1?'':'disabled')+' data-move="'+k+':1">下一页</button></div>';
 $('part'+k).innerHTML=(v.length>n?controls:note('共 '+v.length+' 条'))+v.slice(p*n,(p+1)*n).map(fn).join('')+(v.length>n?controls:'')
}
function raw(s){
 const [a,v,b,f,t,h,c]=s.att;
 const line=([name,kind,year,text,locator,url,id])=>item('<b>'+esc(name)+'</b>　'+esc(label(kind))+' '+esc(year)+'<blockquote>'+esc(text)+'</blockquote>'+esc(locator)+link(String(url||'').split(';')[0],'打开底本')+'<br>'+field(id));
 let body=note('原件索引中的版本、登记地址和短引按来源编号对应。登记位置可能是仓库文件或书目指针。');
 if(c.length){
 const q=$('q').value.trim(),use=q&&c.some(x=>normalize(JSON.stringify(x)).includes(normalize(q)))?q:'';
 let block=chunk(c,line,use);body+='<div class="raw"><input type="search" placeholder="在本来源短引中搜人物、条目或卷页" aria-label="检索短引" value="'+esc(use)+'" data-inner="'+partIndex+'">'+block+'</div>'
 }
 const pages=(rows,labels)=>chunk(rows,x=>item(x.map((v,i)=>v==null||v===''?'':'<b>'+esc(labels[i])+'</b>　'+(link(v,v)||esc(v))).filter(Boolean).join('<br>')));
 if(b.length)body+=expand('原始批次书目 · '+b.length,pages(b,['题名','版本','入口','作者或单位','日期','访问时间','权利','原批次文件','专题','SHA-256']));
 if(h.length)body+=expand('个人补丁 · '+h.length,pages(h,['类别','目标键','佐证号','维度','引文','定位']));
 for(let [key,d]of entries(s.related))body+=expand(key+' · '+(d.length-1),pages(d.slice(1),d[0]));
 if(!c.length&&!b.length&&!h.length&&!keys(s.related).length)body+=note('该编号没有附带短引或批次实例，原始位置见顶部版本信息。');
 return card('original','05','原件、卷页与短引',body)
}
function versions(s){
 if(!local)return '';
 const [key,title,ed,addr,vol,status,license]=s.raw.src;
 let body=field(key)+'　'+esc(title);
 if(s.scope)body+=item([ed==='source-preserving import'?'未单列版次（仅有导入标记）':esc(ed),esc(vol),link(addr,addr)||esc(addr),esc(status)+' · '+esc(license)].filter(Boolean).join('<br>'));
 body+=s.att[1].map(row=>item(row.map((x,i)=>x?'<b>'+['题名','平台','版次原值','卷页','入口','许可','发布','登记键','登记位置'][i]+'</b>　'+(link(x,x)||esc(x)):'').filter(Boolean).join('<br>'))).join('');
 return expand('核对版本、原登记地址和权限',body)
}
function select(s,scroll=true){
 if(!s)return;
 active=s;parts={};partIndex=0;
 let at=matches.indexOf(s),list=$('list');
 list.querySelector('.current')?.classList.remove('current');
 const selected=list.querySelector('[data-id="'+s.id+'"]');selected?.classList.add('current');
 if(selected&&(selected.offsetTop<list.scrollTop||selected.getBoundingClientRect().bottom>list.getBoundingClientRect().bottom||selected.getBoundingClientRect().top<list.getBoundingClientRect().top))list.scrollTop+=selected.getBoundingClientRect().top-list.getBoundingClientRect().top-10;
 let html='<div class="between"><span class="tag">'+s.id+'　/　'+esc(s.cat)+(s.scope?'':'　/　补充编号')+'</span><div class="actions"><button data-jump="-1" '+(at<1?'disabled':'')+'>← 上一项</button><button data-jump="1" '+(at>=matches.length-1?'disabled':'')+'>下一项 →</button><button data-copy>复制链接</button></div></div>';
 html+='<h2>'+esc(s.title)+'</h2><div class="headnote">'+esc(s.carrier)+(s.version?'　'+esc(s.version):'')+(local?'　'+field(s.raw.src[1]):'')+(link(s.url,'打开来源')||'　·　无公开原件地址')+'</div>'+versions(s);
 html+='<div class="summary"><b>'+esc(summary(s))+'。</b> '+esc(status(s))+(local&&s.att[6].length?'<br><button class="textbtn" data-to="original">查看 '+num(s.att[6].length)+' 条短引及定位 ↓</button>':'')+'</div>';
 html+='<div class="navline">'+[['extraction','提取内容'],['method','处理与入库'],['usages','实际去向'],['compare','版本对照'],...(local?[['original','查原件']]:[])].map(([k,t])=>'<button data-to="'+k+'">'+t+' ↓</button>').join('')+'</div>';
 $('profile').innerHTML=html+getSection(s)+process(s)+output(s)+other(s)+(local?raw(s):'')+'<div class="foot"><small>'+esc($('boundary').textContent)+'</small></div>';
 for(const k of keys(parts))fill(k);
 $('right').scrollTop=0;
 if(scroll)document.body.classList.add('reading');if(scroll||location.hash)history.replaceState(null,'','#'+s.id)
}
function reset(){scope=0;$('q').value='';$('cat').value='';$('stage').value='';active=byID.get('D022');history.replaceState(null,'',location.pathname+location.search);browse()}
function openHash(){let id=location.hash.slice(1),s=byID.get(id);if(s){scope=s.scope?0:1;active=s;for(let key of ['q','cat','stage'])$(key).value='';document.body.classList.add('reading')}browse()}
function toast(txt){$('toast').innerText=txt;$('toast').style.display='block';clearTimeout(pending);pending=setTimeout(()=>$('toast').style.display='none',2400)}
async function copy(){let u=location.href.split('#')[0]+'#'+active.id;try{await navigator.clipboard.writeText(u);toast('已复制 '+active.id+' 的链接')}catch(e){prompt('复制此链接',u)}}
$('back').onclick=()=>{document.body.classList.remove('reading');history.replaceState(null,'',location.pathname+location.search);browse(false)};
$('copy2').onclick=copy;
$('ranges').onclick=e=>{if(e.target.dataset.range!==undefined){scope=+e.target.dataset.range;$('cat').value='';browse()}};
$('list').onclick=e=>{let b=e.target.closest('button');if(!b)return;if('more'in b.dataset){scope=2;browse()}else select(byID.get(b.dataset.id))};
$('profile').onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.jump)select(matches[matches.indexOf(active)+Number(b.dataset.jump)]);
 if(b.dataset.to)$(b.dataset.to).scrollIntoView();
 if(b.dataset.move){const [k,j]=b.dataset.move.split(':');fill(k,parts[k].page+Number(j));$('part'+k).scrollIntoView()}
 if('copy'in b.dataset)copy()
};
$('profile').oninput=e=>{const k=e.target.dataset.inner;if(k){parts[k].filter=e.target.value;fill(k)}};
$('q').oninput=()=>browse();$('cat').onchange=$('stage').onchange=()=>browse();$('reset').onclick=reset;
$('explain').onclick=()=>$('help').showModal();$('close').onclick=()=>$('help').close();
$('export').onclick=()=>{
 const rows=[['目录序号',...(local?['来源编号']:[]),'资料','平台','来源链接','仓库登记','记录','佐证','地点','区域','提取分类','档案目标表','回放版目标表','匹配到的公开年表主引','输出引用（按栏目分别计数）','回放记录','回放佐证','专题引次'],...matches.map(s=>[s.id,...(local?[s.raw.src[1]]:[]),s.title,s.carrier,s.url,s.scope?'是':'否',...(s.scope?s.n:['','','','']),ordered(s.ty).map(([k,x])=>label(k)+' '+x[0]).join('、'),tables.filter((_,i)=>s.n[i]).join('、'),keys(s.tables).join('、'),s.live.length,ordered(s.hits).map(([k,x])=>k+' '+x[0]).join('、')||'未匹配',s.registered?s.replay[0]:'',s.registered?s.replay[1]:'',s.topic?s.replay[4]:''])];
 const csv=rows.map(r=>r.map(v=>'"'+String(v??'').replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"').join(',')).join('\r\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));a.download='华夏地图-来源目录-'+matches.length+'项.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
};
window.onhashchange=openHash;openHash();
