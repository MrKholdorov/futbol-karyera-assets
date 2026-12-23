from scipy.ndimage import distance_transform_edt as EE
import numpy as np,sys,cv2,os
D,OUT,O=sys.argv[1],sys.argv[2],sys.argv[3]
for h in['short01','short02','short03','short04','afro01','long01','ponytail01']:
    f=[x for x in os.listdir(D+'/hair/'+h) if x.endswith('diffuse.png')][0];im=cv2.imread(D+'/hair/'+h+'/'+f,-1).astype(np.float32);a=im[:,:,3]/255;L=im[:,:,:3].max(2)
    # chekka piksellarda rang oqishi: alfa bilan silliqlab to'ldirish
    S=512;a2=cv2.resize(a,(S,S),interpolation=cv2.INTER_AREA);L2=cv2.resize(L*a,(S,S),interpolation=cv2.INTER_AREA)/np.maximum(a2,1e-3)
    m=a2>.3;lo,md,hi=np.percentile(L2[m],[3,50,98]);v=np.where(L2<md,.5*(L2-lo)/(md-lo+1e-3),.5+.5*(L2-md)/(hi-md+1e-3));v=np.clip(v,0,1)
    w=np.where(m,1,0).astype(np.float32);bv=cv2.GaussianBlur(v*w,(0,0),8);bw=cv2.GaussianBlur(w,(0,0),8);v=np.where(m,v,np.where(bw>.01,bv/np.maximum(bw,1e-3),.4))
    g=(v*255).astype(np.uint8);cv2.imwrite(f'{OUT}/{h}.webp',np.dstack([g,g,g,(a2*255).astype(np.uint8)]),[cv2.IMWRITE_WEBP_QUALITY,80])
for n,q in{'och1':86,'och2':84,'och3':84,'toq1':86,'toq2':84}.items():
    im=cv2.resize(cv2.imread(f'{O}/{n}.png'),(1024,512),interpolation=cv2.INTER_AREA);i=EE(~np.load(O+'/ok.npz')['ok'],return_distances=False,return_indices=True);cv2.imwrite(f'{OUT}/{n}.webp',im[i[0],i[1]],[cv2.IMWRITE_WEBP_QUALITY,q])
im=cv2.imread(f'{D}/eyes/materials/brown_eye.png',-1);print(im.shape);cv2.imwrite(O+'/koz.jpg',cv2.resize(im[:,:,:3],(500,500)))
