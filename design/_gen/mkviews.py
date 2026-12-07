import json, math, random
C=(46.642,24.8265); K=8.583e-5; KY=7.790e-5
def ll(x,y): return [round(C[0]+(x-500)*K,6), round(C[1]-(y-350)*KY,6)]
def smooth(pts, n=10):
    # closed Catmull-Rom
    out=[]; L=len(pts)
    for i in range(L):
        p0,p1,p2,p3=pts[(i-1)%L],pts[i],pts[(i+1)%L],pts[(i+2)%L]
        for s in range(n):
            t=s/n; t2=t*t; t3=t2*t
            out.append(tuple(0.5*((2*p1[k])+(-p0[k]+p2[k])*t+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*t2+(-p0[k]+3*p1[k]-3*p2[k]+p3[k])*t3) for k in (0,1)))
    out.append(out[0]); return out
road=lambda y: 392+0.4533*(y-163)
cut=(road(430),430)
TW=[(478,505),(612,468),(566,598)]; RR=[112,104,98]
def union():
    cx=sum(p[0] for p in TW)/3; cy=sum(p[1] for p in TW)/3; out=[]
    for a in range(0,360,3):
        dx,dy=math.cos(math.radians(a)),math.sin(math.radians(a)); best=0
        for (tx,ty),r in zip(TW,RR):
            # ray-circle intersection, farthest
            ox,oy=cx-tx,cy-ty; bq=ox*dx+oy*dy; cq=ox*ox+oy*oy-r*r; d=bq*bq-cq
            if d>=0: best=max(best,-bq+math.sqrt(d))
        out.append((cx+dx*best,cy+dy*best))
    out.append(out[0]); return out
area=[ll(*p) for p in union()]
maint=[ll(*p) for p in smooth([(1010,640),(1090,610),(1160,650),(1170,740),(1100,790),(1020,760),(990,700)])]
cable_ok=[ll(road(y),y) for y in (-900,430)]
cable_dead=[ll(road(y),y) for y in (430,1700)]
towers_out={'t1':(478,505),'t2':(612,468),'t3':(566,598)}
towers_ok={'k1':(300,335),'k2':(712,285),'k3':(292,622),'k4':(822,562),'k5':(862,332),'k6':(252,132),'k7':(566,112),'k8':(872,122),'k9':(762,668),'k10':(152,470),'k11':(950,470),'k12':(402,236)}
random.seed(7)
far={}
i=0
for gx in range(-900,2000,210):
    for gy in range(-700,1500,190):
        x=gx+random.randint(-60,60); y=gy+random.randint(-55,55)
        if 380<x<730 and 370<y<680: continue
        if 180<x<980 and 60<y<700: continue
        i+=1; far['f%d'%i]=(x,y)
pts={'cut':ll(*cut),'center':ll(555,520),'maint':ll(1085,700)}
for d in (towers_out,towers_ok,far):
    for k,v in d.items(): pts[k]=ll(*v)
RED='#D92D20'; GREEN='#1B8354'; AMB='#DC6803'
def fills(color,dash=None,op=0.16): return [{'ring':area,'color':color,'opacity':op,'width':2,**({'dash':dash} if dash else {})}]
def lines(light=True, restored=False):
    blue='#1570EF' if light else '#53B0FD'; cas='#FFFFFF' if light else '#0B1220'
    if restored: return [{'path':cable_ok+cable_dead[1:],'color':blue,'width':3,'casing':cas}]
    return [{'path':cable_ok,'color':blue,'width':3,'casing':cas},{'path':cable_dead,'color':'#D92D20' if light else '#F97066','width':3,'casing':cas,'dash':[1.4,1.4]}]
views=[
 {'name':'detail-live','style':'liberty','center':ll(548,516),'zoom':13.5,'w':736,'h':460,'fills':fills(RED),'lines':lines()},
 {'name':'detail-restored','style':'liberty','center':ll(548,516),'zoom':13.5,'w':736,'h':460,'fills':fills(GREEN,[2,2],0.10),'lines':lines(True,True)},
 {'name':'dash-light','style':'liberty','center':ll(552,515),'zoom':12.95,'w':520,'h':340,'fills':fills(RED),'lines':lines()},
 {'name':'dash-dark','style':'dark','center':ll(552,515),'zoom':12.95,'w':520,'h':340,'fills':fills('#F04438',None,0.20),'lines':lines(False)},
 {'name':'live','style':'liberty','center':ll(690,520),'zoom':12.75,'w':1176,'h':836,'fills':fills(RED)+[{'ring':maint,'color':AMB,'opacity':0.14,'width':2,'dash':[2,2]}],'lines':lines()},
 {'name':'stage-dark','style':'dark','center':ll(552,520),'zoom':13.55,'w':800,'h':640,'fills':fills('#F04438',None,0.20),'lines':lines(False)},
 {'name':'stage-dark-restored','style':'dark','center':ll(552,520),'zoom':13.55,'w':800,'h':640,'fills':fills('#3DAF6E',[2,2],0.16),'lines':lines(False,True)},
 {'name':'phone','style':'liberty','center':ll(552,520),'zoom':12.55,'w':358,'h':180,'fills':fills(RED),'lines':lines()},
]
for v in views: v['points']=pts
json.dump(views,open('views.json','w'))
print(len(pts))
