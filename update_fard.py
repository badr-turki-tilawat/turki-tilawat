#!/usr/bin/env python3
"""Adds new Fard clips of Sheikh Badr Al-Turki to fard.json.
Source: public RSS feed of the Imams & Muezzins Affairs channel (UC-G8RL7iYJt5L_-7F5bRKLA).
The feed only lists the latest ~15 uploads, so run it at least every 6 hours."""
import json,re,urllib.request,xml.etree.ElementTree as ET
CH='UC-G8RL7iYJt5L_-7F5bRKLA'; NAME='بدر التركي'
ns={'a':'http://www.w3.org/2005/Atom','y':'http://www.youtube.com/xml/schemas/2015'}
raw=urllib.request.urlopen(f'https://www.youtube.com/feeds/videos.xml?channel_id={CH}',timeout=30).read()
cur=json.load(open('fard.json',encoding='utf8')); have={x['id'] for x in cur}; new=[]
for e in ET.fromstring(raw).findall('a:entry',ns):
    t=e.find('a:title',ns).text or ''; vid=e.find('y:videoId',ns).text
    if NAME in t and vid not in have:
        m=re.search(r'(\d{1,2})\s+([\u0621-\u064a ]+?)\s+(14\d\d)',t)
        new.append({'id':vid,'t':t,'d':0,'v':0,'h':f"{m.group(1)} {m.group(2).strip()} {m.group(3)}هـ" if m else '','p':e.find('a:published',ns).text})
if new:
    json.dump(new+cur,open('fard.json','w',encoding='utf8'),ensure_ascii=False); print('added',len(new))
else: print('no new clips')
