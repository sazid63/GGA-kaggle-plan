from collect12 import *
from sklearn.ensemble import RandomForestClassifier
import inspect
ds=np.load('v12_pairs.npz')
t=np.concatenate([ds[n] for n in train])
model=RandomForestClassifier(n_estimators=16,max_depth=5,min_samples_leaf=25,random_state=52).fit(t[:,:-1],t[:,-1])
def emit(r,i):
 l,h=r.children_left[i],r.children_right[i]
 if l<0:return round(float(r.value[i,0,1]/r.value[i,0].sum()),7)
 return [int(r.feature[i]),float(r.threshold[i]),emit(r,l),emit(r,h)]
trees=[emit(m.tree_,0) for m in model.estimators_]
def score12(f):
 total=0.
 for root in _trees12:
  node=root
  while isinstance(node,list):
   node=node[2 if f[node[0]]<=node[1] else 3]
  total+=node
 return total/len(_trees12)
def retry12(prev,x,y):
 return prev is not None and score12(features12(prev,x,y))>=.70
_trees12=trees
source='_trees12='+repr(trees)+'\n'+''.join(map(inspect.getsource,[features12,score12,retry12]))
open('skill12.py','w').write('import numpy as np\n'+source)
report=dict(training=len(t),titles=train,eval={})
for n in test:
 a=ds[n];scores=np.array([score12(f) for f in a])
 assert np.allclose(scores,model.predict_proba(a[:,:-1])[:,1],atol=1e-6)
 hit=scores>=.7;positive=a[:,-1]==1
 report['eval'][n]=[len(a),int(positive.sum()),int(hit.sum()),int((hit&positive).sum())]
print(report,len(source))
json.dump(report,open('eval12.json','w'),indent=2)
