# What each page says it looks for: weak sentences taken out, better ones read on 25 December 2026. Run after the students_*.py files.
import json
f='public/data/programmes.json'; raw=open(f,encoding='utf8').read(); d=json.loads(raw)
P={p['id']:p for p in d['programmes']}
drop={('taiwan-tiip','research'),('utokyo-utrip','research'),('eth-esop','research'),('knight-hennessy','leadership'),('boell','volunteering'),('hansen','volunteering'),('lazord','volunteering'),('falling-walls','projects'),('hult-prize','leadership'),('iaeste','skills'),('cern-openlab','projects'),('ens-psl','research')}
for i,w in drop:
    p=P[i]; p['wants']=[x for x in p.get('wants',[]) if x['id']!=w]
    if not p['wants']: del p['wants']
P['gates-cambridge']['sources']['about']='https://www.gatescambridge.org/programme/the-scholarship/'
P['gates-cambridge']['wants']=[{'id':'leadership','quote':'build a global network of future leaders committed to improving the lives of others','src':'about'},{'id':'volunteering','quote':'a commitment to improving the lives of others','src':'about'}]
P['hansen']['sources']['about']='https://www.hansenleadershipinstitute.org/'
P['hansen']['wants']=[{'id':'leadership','quote':'brings together and trains future leaders from across the world','src':'about'}]
print(sum('wants' in p for p in d['programmes']))
json.dump(d,open(f,'w',encoding='utf8',newline='\n'),ensure_ascii=False,indent=1)
