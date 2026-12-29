from pathlib import Path
import zipfile,json
root=Path(__file__).resolve().parents[1]
D=Path.home()/'Desktop'
files=[
("Don't Fight It",'Melano_Dont_Fight_It_172_Vigilio/V5/Melano_V5'),("Don't Fight It · Segunda Luz",'Melano_II_0239-0343_Vigilio/Segunda_Luz_172'),
('Feeling Stronger','Feeling_Stronger_Vigilio/**/Feeling_Stronger_V6'),('Stronger','Stronger_Vigilio/**/Stronger_175_V3'),('Lost Metropolis','Lost_Metropolis_175_Vigilio/**/Lost_Metropolis_043-212_175_V10'),('All You Need','All_You_Need_0239-0343_Vigilio/**/All_You_Need_172_R20'),('Get Lost','Get_Lost_Vigilio/**/Get_Lost_XIV'),('Bangarang','Bangarang_Vigilio/**/Bangarang_110_V8'),("Breakn’ a Sweat",'Electric_Pulse_140/**/Electric_Pulse_VIII_140'),('Turn Around','Carbon_Teeth_146_Vigilio/**/Carbon_Teeth_XV_146_Compatible'),('Beat It','Beat_It_Vigilio/**/Beat_It_V10'),('Faint','Faint_Vigilio/**/Faint_V5'),('Chica Atractiva','Chica_Atractiva_Vigilio/**/Chica_Atractiva_V2'),('Hola Beba','Hola_Beba_Vigilio/**/Hola_Beba_V7'),('Flow Natural','Flow_Natural_Vigilio/**/Flow_Natural_V6'),('Lagrimitay Cervecitay','Lagrimitay_Vigilio/**/Lagrimitay_V4')]
rows=[]
for title,mask in files:
 f=next(f for root in [root.parent,D,D.parent/'Downloads'] for f in root.glob(mask+'.vdawpack'))
 with zipfile.ZipFile(f) as z:
  p=json.loads(z.read('project.json')); p=p.get('project',p)
  t=p['tracks'];c=p['clips'];ids=[v.get('id') for v in t];ci=[v.get('id') for v in c]
  if not all(ids+ci) or len(set(ids))!=len(ids) or len(set(ci))!=len(ci) or any(not 0<=v['track']<len(t) for v in c):
   raise ValueError(f'{title}: invalid track/clip IDs')
  print(title,p['bpm'],len(t),len(c),len(ids)-len(set(ids)),len(ci)-len(set(ci)),sum(not 0<=v['track']<len(t) for v in c))
  rows.append([title,f.name,p['bpm'],p.get('tsNum',4),p.get('tsDen',4),len(t),len(c),sum(len(v.get('notes',[]))for v in c),p['name']])
data=(root/'academy-study.js').read_text(encoding='utf-8').split('const catalog=',1)[1].split(';\nconst tools=',1)[0]
if rows!=json.loads(data):
 raise ValueError('Local metadata differs from Academy')
print('OK',len(rows),'packages',sum(r[5] for r in rows),'tracks',sum(r[6] for r in rows),'clips')