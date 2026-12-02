#!/usr/bin/env python3
"""Adds new videos from Sheikh Badr Al-Turki's own channel to taraweeh.json / fard.json.
Source: public RSS feed of UCsuSCEt3Cg_NItM3gmDeZkw (latest ~15 uploads), so run every 4h."""
import json,re,urllib.request,xml.etree.ElementTree as ET
CH='UCsuSCEt3Cg_NItM3gmDeZkw'
ns={'a':'http://www.w3.org/2005/Atom','y':'http://www.youtube.com/xml/schemas/2015'}
TR=str.maketrans('٠١٢٣٤٥٦٧٨٩','0123456789')
HMN={'محرم':1,'صفر':2,'ربيع الأول':3,'ربيع الآخر':4,'جمادى الأولى':5,'جمادى الآخرة':6,'رجب':7,'شعبان':8,'رمضان':9,'شوال':10,'ذو القعدة':11,'ذو الحجة':12}
MONTHS='|'.join(HMN)
def hdate(t):
    m=re.search(r'(\d{1,2})\s+('+MONTHS+r')\s+(14\d\d)',t)
    if m: return f"{m.group(1)} {m.group(2)} {m.group(3)}هـ"
    m=re.search(r'(\d{1,2})[-/](\d{1,2})[-/](14\d\d)',t)
    if m: return f"{m.group(1)} رمضان {m.group(3)}هـ" if m.group(2)=='9' else f"{m.group(1)}/{m.group(2)}/{m.group(3)}هـ"
    m=re.search(r'(14\d\d)',t)
    return m.group(1)+'هـ' if m else ''
def load(p):
    try: return json.load(open(p,encoding='utf8'))
    except Exception: return []
raw=urllib.request.urlopen(f'https://www.youtube.com/feeds/videos.xml?channel_id={CH}',timeout=30).read()
tar=load('taraweeh.json'); fard=load('fard.json')
have_t={x['id'] for x in tar}; have_f={x['id'] for x in fard}
nt=nf=0
for e in ET.fromstring(raw).findall('a:entry',ns):
    t=(e.find('a:title',ns).text or '').strip(); vid=e.find('y:videoId',ns).text
    tn=t.translate(TR)
    if re.search(r'تراويح|تهجد',tn) and vid not in have_t:
        tar.insert(0,{'id':vid,'t':t,'d':0,'v':0,'h':hdate(tn)}); have_t.add(vid); nt+=1
    elif re.search(r'فجر|ظهر|عصر|مغرب|عشاء|فروض',tn) and vid not in have_f:
        fard.insert(0,{'id':vid,'t':t,'d':0,'v':0,'h':hdate(tn)}); have_f.add(vid); nf+=1
if nt: json.dump(tar,open('taraweeh.json','w',encoding='utf8'),ensure_ascii=False)
if nf: json.dump(fard,open('fard.json','w',encoding='utf8'),ensure_ascii=False)
print('taraweeh +',nt,'fard +',nf)
