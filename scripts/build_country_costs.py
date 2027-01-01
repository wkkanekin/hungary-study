"""Refresh official Eurostat and ECB data; render the eight country pages.
Run from the repository with python scripts/build_country_costs.py --refresh.
University examples are source-checked snapshots, not live retail prices.
"""
import argparse, json, math, re, urllib.request, xml.etree.ElementTree as ET
from pathlib import Path
from html import escape
ROOT=Path(__file__).resolve().parents[1]
SNAP=ROOT/'data/country-costs.json'
COUNTRIES={'DE':('germany','ドイツ','EUR'),'IT':('italy','イタリア','EUR'),'PL':('poland','ポーランド','PLN'),'CZ':('czech','チェコ','EUR'),'FR':('france','フランス','EUR'),'AT':('austria','オーストリア','EUR'),'RO':('romania','ルーマニア','EUR'),'ES':('spain','スペイン','EUR')}
CATS={'E011':'家計消費全体','A0101':'食品・ノンアルコール飲料','A0104':'住宅・水道光熱費','A0107':'交通','A0111':'外食・宿泊'}
EUROSTAT='https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/prc_ppp_ind_1?geo=DE&geo=IT&geo=PL&geo=CZ&geo=FR&geo=AT&geo=RO&geo=ES&time=2025&indic_ppp=PLI_EU27_2020&lang=EN'
ECB='https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml'
def get(url):
    with urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'EuropeStudyLab/1.0'}),timeout=25) as r: return r.read()
def refresh(d):
    j=json.loads(get(EUROSTAT)); ids=j['id']; sizes=j['size']
    def value(c,cat):
        coords={'geo':c,'ppp_cat18':cat}
        pos=0
        for dim,size in zip(ids,sizes):
            ix=j['dimension'][dim]['category']['index']
            if dim in coords: i=ix[coords[dim]]
            elif size==1: i=0
            else: raise ValueError(dim)
            pos=pos*size+i
        v=j['value'][str(pos)] if isinstance(j['value'],dict) else j['value'][pos]
        if not isinstance(v,(float,int)) or not math.isfinite(v) or v<=0: raise ValueError((c,cat,v))
        return v
    d['indices']={c:{cat:value(c,cat) for cat in CATS} for c in COUNTRIES}
    d['index_year']=2025; d['index_updated']=j.get('updated','')[:10]
    x=ET.fromstring(get(ECB)); day=next(e for e in x.iter() if 'time' in e.attrib)
    rates={e.attrib['currency']:float(e.attrib['rate']) for e in day if 'currency' in e.attrib}
    d['fx_date']=day.attrib['time']; d['jpy']={'EUR':rates['JPY'],'PLN':rates['JPY']/rates['PLN'],'CZK':rates['JPY']/rates['CZK'],'RON':rates['JPY']/rates['RON']}
    if any(not math.isfinite(v) or v<=0 for v in d['jpy'].values()): raise ValueError('invalid FX')
    return d
def money(a,b,rate,symbol):
    def f(v): return f'{v:,.2f}'.rstrip('0').rstrip('.') if v%1 else f'{v:,.0f}'
    local=symbol+f(a)+(('〜'+symbol+f(b)) if b is not None and b!=a else '')
    def yen(v): return f'{round(v*rate/100)*100:,}'
    return local, '約'+yen(a)+(('〜'+yen(b)) if b is not None and b!=a else '')+'円'
def render(d,c):
    _,name,cur=COUNTRIES[c]; symbol={'EUR':'€','PLN':'PLN ' }[cur]; rate=d['jpy'][cur]
    s=['<!-- COUNTRY_COSTS:START -->','<section class="lab-cost-panel" id="country-costs"><h2>'+name+'の物価・生活費</h2>',
       '<figure class="lab-topic-photo"><img src="/images/basic-topics/calculator.jpg" alt="電卓と費用計算の書類" loading="lazy" decoding="async"></figure>',
       '<p>EU加盟27か国の平均を100とした物価水準指数（'+str(d['index_year'])+'年）。学生個人の支出額とは異なります。</p>',
       '<div class="lab-cost-table"><table><thead><tr><th scope="col">項目</th><th scope="col">EU平均＝100</th></tr></thead><tbody>']
    for cat,label in CATS.items(): s.append(f'<tr><th scope="row">{label}</th><td>{d["indices"][c][cat]:.1f}</td></tr>')
    s+=['</tbody></table></div><p class="lab-cost-source"><a href="https://ec.europa.eu/eurostat/databrowser/view/prc_ppp_ind_1/default/table?lang=en" target="_blank" rel="noopener noreferrer">出典：Eurostat（購買力平価・物価水準指数）</a> · データ更新 '+escape(d['index_updated'])+'</p>',
      '<h3>学生生活にかかる費用の例</h3><figure class="lab-topic-photo"><img src="/images/basic-topics/finance.jpg" alt="支出を計算する手元と電卓" loading="lazy" decoding="async"></figure><p>大学・公的機関の公表例です。地域・住居・時期で変わり、実際の契約額や店頭価格を保証するものではありません。</p>',
      '<div class="lab-cost-table"><table><thead><tr><th scope="col">都市・項目</th><th scope="col">公表通貨</th><th scope="col">日本円換算</th></tr></thead><tbody>']
    for city,item,a,b,unit,source in d['examples'][c]['rows']:
        local,jpy=money(a,b,rate,symbol); s.append(f'<tr><th scope="row">{escape(city)}・{escape(item)}<small>{escape(unit)} · <a href="#cost-source-{source}">出典{source}</a></small></th><td>{local}</td><td>{jpy}</td></tr>')
    s+=['</tbody></table></div>',f'<p class="lab-cost-source">換算：1 {cur} ≈ {rate:.2f} 円（{d["fx_date"]}、<a href="https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html" target="_blank" rel="noopener noreferrer">ECB基準レート</a>）。100円単位で概算。</p>','<details class="lab-cost-sources"><summary>生活費の出典・確認日</summary><ol>']
    for i,(label,url) in enumerate(d['examples'][c]['sources'],1): s.append(f'<li id="cost-source-{i}"><a href="{escape(url,quote=True)}" target="_blank" rel="noopener noreferrer">{escape(label)}</a></li>')
    s+=['</ol><p>掲載情報の確認日：'+escape(d['examples_checked'])+'。公表資料ごとの対象時期・条件は出典でご確認ください。</p></details></section>','<!-- COUNTRY_COSTS:END -->']
    return '\n'.join(s)
def main():
    p=argparse.ArgumentParser(); p.add_argument('--refresh',action='store_true'); p.add_argument('--snippets',action='store_true'); a=p.parse_args()
    d=json.loads(SNAP.read_text())
    if a.refresh: d=refresh(d)
    parts={c:render(d,c) for c in COUNTRIES}
    if a.snippets:
        if a.refresh: SNAP.write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
        print(json.dumps(parts,ensure_ascii=False)); return
    updates={}
    for c,(folder,_,_) in COUNTRIES.items():
        path=ROOT/folder/f'basics-{folder}.html'; old=path.read_text()
        new,n=re.subn(r'<!-- COUNTRY_COSTS:START -->.*?<!-- COUNTRY_COSTS:END -->',lambda _:parts[c],old,flags=re.S)
        if n!=1: raise ValueError(f'{path}: expected exactly one cost section')
        updates[path]=new
    if a.refresh: SNAP.write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
    for path,body in updates.items(): path.write_text(body)
if __name__=='__main__': main()
