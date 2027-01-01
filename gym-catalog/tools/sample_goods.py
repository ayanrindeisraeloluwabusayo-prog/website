"""Fills site/goods.csv with 160 made-up goods, to show how a full catalog feels. Real goods replace this file."""
import csv,pathlib
from pictures import add,site
src=site.parent.parent/'samples'/'source'/'img';P={k:add(src/f'{k}_c.png',k) for k in 'treadmill bike multigym rack bench dumbbells kettlebell plates'.split()}
R=[]
def item(n,t,p,sp,k,d='',st='yes'):R.append([101+len(R),n,t,p,d,' | '.join(f'{a}: {b}' for a,b in sp),P[k],st])
for i in range(24):
    hp=2+i%6*.5;item(f"{['Home','Folding','Incline','Gym'][i%4]} Treadmill T{i+1}",'Treadmills',330000+i*45000,[('Motor',f'{hp:g} HP'),('Top speed',f'{12+i%9} km/h'),('Holds up to',f'{110+i%8*10} kg'),('Incline',f'0 to {10+i%6}%'),('Running area',f'{120+i%5*5} x {42+i%4*3} cm'),('Folds away','Yes' if i%4<3 else 'No'),('Warranty','1 year' if i<16 else '2 years')],'treadmill')
for i in range(20):item(f"{['Spin','Upright','Studio','Magnetic'][i%4]} Bike B{i+1}",'Bikes',180000+i*26000,[('Flywheel',f'{8+i%8*2} kg'),('Holds up to',f'{110+i%5*10} kg'),('Drive','Quiet belt' if i%2 else 'Chain'),('Seat','Adjustable'),('Floor space','110 x 56 cm'),('Warranty','1 year')],'bike',st='no' if i==7 else 'yes')
for i in range(16):item(f"Multi Gym {['Single','Double','Corner','Pro'][i%4]} M{i+1}",'Multi gyms',650000+i*85000,[('Weight stack',f'{50+i%6*10} kg'),('Exercises',f'{12+i}'),('Height',f'{205+i%4*5} cm'),('Floor space',f'{135+i%4*15} x {80+i%3*10} cm'),('Warranty','1 year')],'multigym')
for i in range(16):item(f"{['Power','Half','Squat','Folding'][i%4]} Rack R{i+1}",'Racks',240000+i*32000,[('Holds up to',f'{200+i%7*50} kg'),('Height',f'{205+i%5*5} cm'),('Frame',f'{50+i%3*25//2} mm steel'),('Pull-up bar','Included'),('Warranty','2 years')],'rack')
for i in range(20):item(f"{['Flat','Adjustable','Sit-up','Folding'][i%4]} Bench N{i+1}",'Benches',75000+i*11000,[('Back positions',f'{1 if i%4==0 else 4+i%5}'),('Holds up to',f'{180+i%6*30} kg'),('Padding',f'{4+i%3} cm'),('Weight',f'{11+i%9} kg'),('Warranty','1 year')],'bench')
for i in range(24):w=2.5*(i+1);item(f"Hex Dumbbells {w:g} kg pair",'Dumbbells',int(9000+w*3400),[('Weight',f'{w:g} kg each'),('Coating','Rubber'),('Handle','Chrome steel'),('Sold as','Pair')],'dumbbells',d='10' if i<4 else '')
for i in range(20):w=4+2*i;item(f"Kettlebell {w} kg",'Kettlebells',8000+w*2100,[('Weight',f'{w} kg'),('Material','Cast iron'),('Base','Flat'),('Warranty','1 year')],'kettlebell')
for i in range(20):w=[1.25,2.5,5,10,15,20,25,60,80,100][i%10];o=i>9;item(f"{'Olympic' if o else 'Standard'} {'Plate Set' if w>25 else 'Plate'} {w:g} kg",'Plates',int(4000+w*(2700 if o else 2100)),[('Weight',f'{w:g} kg'),('Hole size','50 mm' if o else '28 mm'),('Coating','Rubber')],'plates',d='0' if i==0 else '')
with open(site.parent/'goods.csv','w',newline='',encoding='utf-8-sig') as f:w=csv.writer(f);w.writerow('code,name,type,normal_price,discount,specifications,picture,in_stock'.split(','));w.writerows(R)
print(len(R))
