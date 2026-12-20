import requests, pathlib
from concurrent.futures import ThreadPoolExecutor
def get(game):
 p=pathlib.Path(game+'.parquet')
 u='https://huggingface.co/api/datasets/jat-project/jat-dataset/tree/main/atari-'+game
 f=next(f for f in requests.get(u,timeout=15).json() if '/train-' in f['path'])
 print(game,f['size'],flush=True)
 if f['size']>500000000 and game!='pong':return
 r=requests.get('https://huggingface.co/datasets/jat-project/jat-dataset/resolve/main/'+f['path'],stream=True,timeout=40)
 print(game,r.status_code,flush=True)
 if r.status_code==200:
  with p.open('wb') as h:
   for chunk in r.iter_content(1048576):h.write(chunk)
  print(game,p.stat().st_size,flush=True)
with ThreadPoolExecutor(2) as ex:list(ex.map(get,['breakout','pong']))
