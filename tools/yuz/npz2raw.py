import numpy as np,sys,json
O=sys.argv[1];b=np.load(O+'/b.npz');h=np.load(O+'/h.npz')
r={'Q':b['Q'].ravel().tolist(),'NU':b['NU'].ravel().tolist(),'tri':b['tri'].ravel().tolist(),'h':{}}
for n in sorted({k[:-2] for k in h.files}):r['h'][n]={'v':h[n+'_v'].ravel().tolist(),'t':h[n+'_t'].ravel().tolist(),'i':h[n+'_i'].ravel().tolist(),'n':h[n+'_n'].tolist()}
t=np.load(O+'/t.npz');r['T']=[{'i':t[f'i{k}'].tolist(),'q':t[f'q{k}'].ravel().tolist()} for k in range(len(t.files)//2)]
json.dump(r,open(O+'/raw.json','w'))
