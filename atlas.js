const $=id=>document.getElementById(id), num=n=>n.toLocaleString('zh-CN'), yr=n=>(n<0?'前 ':'')+Math.abs(n),table=(h,r)=>'<table><thead><tr>'+h.map(s=>'<th>'+s+'</th>').join('')+'</tr></thead><tbody>'+r.map(row=>'<tr>'+row.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
function tabs(id,items,select,initial=0){
 const el=$(id);
 const buttons=items.map((label,i)=>{let b=document.createElement('button');b.textContent=label;b.onclick=()=>pick(i);el.append(b);return b});
 function pick(i){buttons.forEach((b,j)=>{b.classList.toggle('active',i===j);b.setAttribute('aria-pressed',i===j)});select(i)}
 pick(initial);return pick
}
function photo(id,name,alt){let img=$(id);img.src='img/'+name+'.jpg';img.alt=alt}
tabs('slides',['山河地形','古城漫游','地图创作','水文推演'],i=>{photo('hero',['relief3d','market','launch-terrain','surge-final'][i],['3D 山河地图','邺北城南区坊市','改造地形','汉水开口后模拟淹没范围'][i]);$('ord').textContent='0'+(i+1)+' / 04'});
const short=['战国','秦','西汉','东汉','三国','西晋','东晋','南北朝','隋','唐','五代','北宋','南宋','元','明','清','民国','当代'],mets=['城邑','史事','人物','分期'];
let selected=9,met=0;
function era(i){
 selected=i;
 const [name,from,to,cities,events,people,phases,years,focus]=periods[i];
 let btns=[...$('columns').children];
 btns.forEach((b,j)=>{b.classList.toggle('active',i===j);b.setAttribute('aria-pressed',i===j)});
 const box=$('columns');if(box.scrollWidth>box.clientWidth+2)box.scrollLeft=btns[i].offsetLeft-(box.clientWidth-btns[i].offsetWidth)/2;
 $('periodInfo').innerHTML='<div class="eyebrow">所选时期</div><h3>'+name+'</h3><small>'+yr(from)+' — '+yr(to)+' 年</small>'+['城邑记录','史事','人物档案','历史分期','有史事的年份'].map((v,j)=>'<p>'+v+'<b>'+[cities,events,people,phases,years][j]+'</b></p>').join('')+'<a target="_blank" rel="noopener" href="https://1.13.249.47:28473/?view=general&mode=ink&year='+focus+'">打开 '+yr(focus)+' 年地图 ↗</a>'
}
tabs('measures',mets,index=>{
 met=index;const data=periods.map(row=>row[index+3]),max=Math.max(...data);
 $('chartLabel').textContent=mets[index]+'合计 '+num(data.reduce((a,b)=>a+b,0))+'　·　'+(innerWidth<661?'横滑浏览，':'')+'点选柱形查看详情';
 $('columns').replaceChildren();
 periods.forEach((r,i)=>{let b=document.createElement('button');b.type='button';b.title=r[0]+' · '+mets[index]+' '+data[i];b.setAttribute('aria-label',b.title);b.innerHTML='<b>'+data[i]+'</b><i style="height:'+data[i]/max*72+'%"></i><span>'+short[i]+'</span>';b.onclick=()=>era(i);$('columns').append(b)});
 era(selected)
});
$('periodTable').innerHTML=table(['时期','年份','城邑','史事','人物','分期','有史事的年份数'],periods.map(([name,from,to,...v])=>[name,yr(from)+' — '+yr(to),...v.slice(0,5)]));
$('switch').onclick=()=>{let hide=!$('chart').hidden;$('chart').hidden=hide;$('periodTable').hidden=!hide;$('measures').hidden=hide;$('switch').textContent=hide?'返回图表':'查看完整表格';if(!hide)era(selected)};
$('kinds').innerHTML=Object.entries(kinds).map(([k,n])=>'<div>'+k+' <b>'+num(n)+'</b></div>').join('');
$('ledger').innerHTML=table(['资料分组','例子','登记编号','关联编号','记录行','证据行','地点行','区域行'],ledger.map(([name,note,...v])=>[name,note,...v.map(num)]));
const samples=[
 ['《史记》','Kanripo 数字转录 · 部分本纪、年表与世家','2,191 行','其中有 2,170 段原文、6 条政区变更记录。','核对事件发生的时间、地点及人物。此版本按数字段落定位，不能把段落号当成纸本页码。','记录表 · 类别、年份、标题、摘录、来源','https://github.com/kanripo/KR2a0001'],
 ['《元和郡县志》','李吉甫 · Kanripo 四库本数字转录','3,527 行','其中有 2,016 段原文、742 条政区变更记录、375 条政区记载。','核对某县在什么时期归哪个州。保留原书页码标识，方便查证同名异地。','记录表 · 类别、年份、标题、摘录、来源','https://github.com/kanripo/KR2k0003'],
 ['《大清一统志》','Kanripo 数字转录 · 版本信息按文件保存','27,114 行','其中有 26,903 条页面记录、210 条文档记录和 1 条输入文件记录。','从卷和页找到原始记载。页面已入库，不代表每一页都已经提取成地图上的地点。','记录表 · 原始路径、内容、来源','https://github.com/kanripo/KR2k0009'],
 ['CHGIS 历史地理数据','中国历史地理信息系统 · 第六版时序数据','15,720 条地点','同一来源另有 3,829 条区域记录。','按有效年代查治所和边界。具体位置还有精度等级，地图上有一个点，不等于城墙范围已经确定。','地点表 · 名称、起止年、经纬度、质量标记；区域表 · 年代、范围、质量标记',''],
 ['历史县级人口资料','公元 2、742、1102 和 1820 年四个截面','28,114 行','其中有 5,812 条人口观测、6,089 条地点记录、5,709 条行政单元记录。','结合统计年份和行政范围比较人口。四个年份的数据不能直接填满两千年的时间轴。','记录表 · 类别、年份、来源、原始内容','https://doi.org/10.6084/m9.figshare.30518417.v2']
];
tabs('sampleChoices',samples.map(s=>s[0]),i=>{const [n,from,count,what,use,fields,url]=samples[i];$('sample').innerHTML='<h3>'+n+'</h3><p class="note">'+from+'</p><p><strong>'+count+'</strong></p><p>'+what+'</p><dl><dt>用途</dt><dd>'+use+'</dd><dt>存在哪里</dt><dd>'+fields+'</dd></dl>'+(url?'<a class="textlink" href="'+url+'" target="_blank" rel="noopener">查数字来源 ↗</a>':'')},1);
const modes=[
 ['Earth','earth','转动地球，找到中国','先看青藏高原、河谷和平原的位置，再放大到一片区域，观察山势和河流的走向。','地形和海深采用现代地理资料。'],
 ['2D 山河','relief','把疆域与自然地形叠起来','切换年份，查看城邑分布，打开水系和道路图层。还可以量距离、插旗，在地图上标出路线。','现代河流只作地理参照。'],
 ['3D 山河','relief3d','沿河谷看秦岭两侧','秦岭以北是渭河，以南是汉水。倾斜视角，观察山谷的宽窄，再对照古道的位置。','为便于观察，画面夸张了地形起伏。'],
 ['2D 舆图','ink','换成青绿舆图看地名','同一片区域可以在山河与舆图之间切换。沿山脉和河流读城名，再点开当年史事。','舆图是地图的展示样式。'],
 ['3D 舆图','ink3d','从斜上方看山脉和关口','保留舆图画法，从立体视角观察道路和河谷的关系。','山形采用现代高程资料。'],
 ['城池布局','city','俯瞰曹魏邺北城','从全城看城门、主街、宫殿与坊市的相对位置，再选一处进入街巷。','画面为程序化复原，城内距离与建筑尺度有推演成分。'],
 ['街巷漫游','market','走进邺北城的南区坊市','沿着街道看民居、店铺与摊位。点选建筑，还能查看它的类型。','建筑数量、形制和院落位置含推演。'],
 ['仅看依据','evidence','把推演出来的建筑隐藏','在同一座城切换“仅看依据”，留下有史料或考古参照的相对关系。','图中线位经过概化。'],
 ['洛阳城门','gate','近看洛阳大夏门','从主地图进入城门附近，查看门楼与城墙、街道、水渠的空间关系。','层数有文献依据，外观、年代和精确位置仍待考证。']
];
let mode=0;
const modeSelect=tabs('viewTabs',modes.map(m=>m[0]),i=>{mode=i;const [label,pic,title,text,note]=modes[i];photo('mapImage',pic,title);$('modeLabel').textContent=i<5?'地图视图　/　'+label:'古城漫游　/　'+label;$('modeTitle').textContent=title;$('modeText').textContent=text;$('modeNote').textContent=note;$('position').textContent='0'+(i+1)+' / 09'});
$('next').onclick=()=>modeSelect((mode+1)%modes.length);$('prev').onclick=()=>modeSelect((mode+modes.length-1)%modes.length);
$('steps').innerHTML=[['tree229','01　保留主世界','从某一年开始分支。分支树能看出每份存档从哪里来，也能回到修改前。'],['launch-terrain','02　动手修改','用笔刷抬山、挖湖，或建城、改人口、画河、修路、设置运粮线。'],['launch-simulation','03　推演与对比','让两条分支走过相同的时间。分别看起点改动和推演产生的差距，导出报告。']].map(([pic,title,text])=>'<div><button class="photo" data-enlarge aria-label="放大实景"><img loading="lazy" src="img/'+pic+'.jpg" alt="'+title+'"></button><h3>'+title+'</h3><p>'+text+'</p></div>').join('');
const water=[
 ['蓄水','prewave','从同一座湖出发',[['蓄水时间','8 个月'],['对照分支','保留山口'],['实验分支','挖开缺口']],'从同一个存档出发，其他起点条件保持一致。'],
 ['开口','surge-final','下游两镇共撤离 1,000 人',[['洪水到达峡口镇','11 分钟'],['洪水到达下游镇','7 小时 11 分钟'],['撤往北岸城','1,000 人']],'洪水沿着地形向下游移动，先后影响两座城镇。'],
 ['三个月后','end-return','350 人返乡，650 人留在北岸城',[['保留山口 · 当月需粮','10 份'],['挖开缺口 · 当月需粮','16.5 份'],['北岸城多需粮食','6.5 份']],'水退后仍有居民留在安置地，三个月后北岸城的粮食需求比对照分支高 65%。']
];
tabs('waterTabs',water.map(x=>x[0]),i=>{const [name,pic,title,values,description]=water[i];photo('waterImage',pic,title);$('outcome').innerHTML='<h3>'+title+'</h3>'+values.map(([k,v])=>'<div class="outrow">'+k+'<b>'+v+'</b></div>').join('')+'<p>'+description+'</p>'},2);
document.querySelectorAll('[data-enlarge]').forEach(button=>{button.onclick=()=>{let im=button.querySelector('img');$('big').src=im.src;$('big').alt=im.alt;$('zoom').showModal()}});
$('close').onclick=()=>$('zoom').close();$('zoom').onclick=e=>{if(e.target===$('zoom'))$('zoom').close()};
const menu=Array.from(document.querySelectorAll('.jump a'));
function current(){let c=menu.filter(a=>document.querySelector(a.hash).getBoundingClientRect().top<=145).pop()||menu[0];if(scrollY+innerHeight>=document.body.scrollHeight-5)c=menu.at(-1);menu.forEach(a=>a.classList.toggle('now',a===c))}
addEventListener('scroll',current,{passive:true});current();

document.querySelectorAll('#ledger tbody tr').forEach(r=>[...r.children].forEach((cell,i)=>cell.dataset.key=document.querySelectorAll('#ledger th')[i].textContent));
$('ledger').insertAdjacentHTML('afterend','<button id="moreRows" class="outline">展开全部 8 组来源</button>');
$('moreRows').onclick=()=>{const open=$('ledger').classList.toggle('open');$('moreRows').textContent=open?'收起来源':'展开全部 8 组来源';if(!open)$('ledger').scrollIntoView()};
