import cv2,numpy as np
c=cv2.VideoCapture("video/sunburn-state.mp4")
out="sunburn/docs/frames/"
i=0;prev=None;thumbs=[]
while True:
    ok,f=c.read()
    if not ok:break
    g=cv2.resize(cv2.cvtColor(f,cv2.COLOR_BGR2GRAY),(96,60)).astype(float)
    d=0 if prev is None else np.abs(g-prev).mean()
    prev=g
    if i%15==0 or (d>6 and i%5==0):
        cv2.imwrite(out+"f_%04d.jpg"%i,cv2.resize(f,(960,600)),[cv2.IMWRITE_JPEG_QUALITY,85])
        if i%15==0: thumbs.append((i,cv2.resize(f,(288,180))))
    i+=1
cols=6
rows=(len(thumbs)+cols-1)//cols
sheet=np.zeros((rows*180,cols*288,3),np.uint8)
for k,(n,t) in enumerate(thumbs):
    cv2.putText(t,str(n/30.0),(4,16),0,0.5,(0,255,255),1)
    sheet[k//cols*180:(k//cols+1)*180,k%cols*288:(k%cols+1)*288]=t
cv2.imwrite("sunburn/docs/contact.jpg",sheet)
print(i,len(thumbs))
