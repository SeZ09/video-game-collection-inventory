from data import *
import json,re
slug=lambda s: re.sub(r'[^a-z0-9]+','-',s.lower().replace('ç','c')).strip('-')
basis={'complete':'Complete','boxed':'Boxed without manual','loose':'Disc only','box':'Box only','boxman':'Box and manual','new':'Sealed','none':'No value'}
src={'G':'Guide price','N':'Nearest match','E':'My estimate'}
out=[]
for p,n in PLATFORMS:
    gs=[]
    for x in GAMES.get(p,[]):
        b=x['basis']
        manual=x.get('manualState') or ('full' if b in('complete','new','boxman') or x.get('repro') and p=='ps2' else 'none')
        case='jewel' if x.get('jewel') or p=='ps1' else {'ps3':'bd','ps4':'bd','psp':'psp','ds':'ds','gbc':'cart','pc':'dvd'}.get(p,'dvd')
        if x.get('big'): case='big'
        d=x.get('discs'); d=[re.sub(r' \((copy \d|limited|Platinum|US|PAL box|Japanese|German)\)','',x['title'])] if d is None else d
        o=dict(t=x['title'],s=x['state'],v=round(value(x)+1e-9,2),as_=basis[b],src=src[x['src']],n=x['note'],q=x['qty'],m=manual,d=d,case=case,art=x['art']['motif'],pal=x['art']['pal'])
        for a,k in [('extraNote','xn'),('spine','spine'),('shell','shell'),('manualTitle','mt')]:
            if x.get(a): o[k]=x[a]
        for a in('repro','reproBox','noCover','sealed','rot'):
            if x.get(a): o[a]=1
        if x.get('discs') is not None and x['discs'] and not any(x['title'].split(' (')[0].replace('Theft Auto V','')in q for q in x['discs']): o['wrong']=1
        if x['title'].startswith('Need for Speed: Most Wanted'): o['wrong']=1
        if x.get('discs')==[]: o['empty']=1
        gs.append(o)
    cs=[]
    for x in CONSOLES.get(p,[]):
        o=dict(t=x['title'],s=x['state'],v=round(value(x)+1e-9,2),src=src[x['src']],n=x['note'],model=x['model'],code=x['code'],light=x['light'])
        for k in('trim','hdd','chrome','black','worn','boxed'):
            if x.get(k): o[k]=x[k]
        cs.append(o)
    out.append(dict(id=p,name=n,games=gs,consoles=cs))
tot=round(sum(i['v'] for p in out for i in p['games']+p['consoles']),2)
print(tot, [g['t'] for p in out for g in p['games'] if g.get('wrong')], sum(1 for p in out for g in p['games'] if g.get('empty')))
lines=',\n'.join('{"id":%s,"name":%s,\n "consoles":[\n%s],\n "games":[\n%s]}'%(json.dumps(p['id']),json.dumps(p['name']),',\n'.join('  '+json.dumps(c,ensure_ascii=False) for c in p['consoles']),',\n'.join('  '+json.dumps(c,ensure_ascii=False) for c in p['games'])) for p in out)
open('app/data.js','w').write('// Generated from the collection list. v = value in USD, already adjusted for condition.\nconst TL_RATE = %s;\nconst COLLECTION = [\n%s\n];\n'%(RATE,lines))
