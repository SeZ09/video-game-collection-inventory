# Packs the downloaded covers and models into script files the page can load.
import json,base64,io,re,os,sys
from PIL import Image
S=sys.argv[1]; OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'app'); L=S+'/lt/'
cov=lambda i:L+f'aldostools_Resources/COV/{i}.JPG'
x=lambda i:L+f'xenia-manager_x360db/titles/{i}/artwork/boxart.jpg'
lr=lambda r,n:L+f'{r}/Named_Boxarts/{n}.png'
w=lambda n:S+'/wiki/'+n
wii=lambda n:lr('Nintendo_-_Wii',n); p2=lambda n:lr('Sony_-_PlayStation_2',n)
C={
'ps3':{k:cov(v) for k,v in {'Resistance 2':'BCES00226','Batman: Arkham Asylum':'BLES00503','Need for Speed: Undercover':'BLES00449','Mortal Kombat vs. DC Universe':'BLES00441','Call of Duty: Modern Warfare 2':'BLES00683','Ratchet & Clank: A Crack in Time':'BCES00748','MotorStorm: Pacific Rift':'BCES00129','Gran Turismo 5 Prologue':'BCES00104','Call of Juarez: Bound in Blood':'BLES00556','Skate':'BLES00124','Need for Speed: ProStreet':'BLES00175','Batman: Arkham City':'BLES00926','Final Fantasy XIII-2':'BLES01269','Final Fantasy XIII':'BLES00783','Driver: San Francisco':'BLES00891',"Assassin's Creed: Brotherhood":'BLES00909',"Assassin's Creed III (limited)":'BLES01668',"Assassin's Creed III":'BLES01667','Battlefield 4':'BLES01832','Fallout: New Vegas':'BLES00901','Tekken 6':'BLES00635',"WWE '13":'BLES01699','The Darkness II':'BLES01388','Call of Duty: Black Ops II':'BLES01717','Call of Duty: Black Ops II (copy 2)':'BLES01717','Call of Duty: Black Ops':'BLES01105','Army of Two: The 40th Day':'BLES00659','Dead Space 2 (limited)':'BLES01040','Call of Duty: World at War (Platinum)':'BLES00345','Gran Turismo 5 (Platinum)':'BCUS98114','Gran Turismo 5 promo disc':'BCUS98114','Need for Speed: Hot Pursuit (Platinum)':'BLES00949','Racket Sports':'BLES01000','FIFA 14':'BLES01876','Mortal Kombat Komplete Edition':'BLES01508','Pro Evolution Soccer 2009':'BLES00338','FIFA 08':'BLES00132','FIFA 12':'BLES01382','d|FIFA 11':'BLES01059'}.items()},
'x360':{k:x(v) for k,v in {'Forza Motorsport 4 (US)':'4D530910','Forza Motorsport 4 (PAL box)':'4D530910','Forza Motorsport 2':'4D5307EA','Call of Duty: Black Ops III':'4156091D','Call of Duty: Black Ops II':'415608C3','Call of Duty: Black Ops':'41560855','Grand Theft Auto V':'545408A7','Far Cry 4':'555308CA','Zone of the Enders HD Collection':'4B4E0842','Dance Central 2':'373307D2','Need for Speed: Hot Pursuit':'45410903','FIFA 15':'454109DB','PES 2017':'4A3007D1','FIFA 09':'4541085B','Midnight Club: Los Angeles':'545407F8','Pure / LEGO Batman combo':'575207D7','Need for Speed: Shift':'454108B4','Ghost Recon Advanced Warfighter':'555307D5','FIFA 16':'454109EE','d|Forza Motorsport 3':'4D53084D','d|Rayman Origins':'55530884','d|FIFA 14':'454109C3'}.items()},
'ps2':{'Gran Turismo 3 (US)':p2('Gran Turismo 3 - A-Spec (USA) (v1.00)'),'Final Fantasy X':p2('Final Fantasy X (Europe, Australia)'),'Final Fantasy X-2':p2('Final Fantasy X-2 (Europe, Australia)'),'Final Fantasy XII':p2('Final Fantasy XII (Europe, Australia)'),'Return to Castle Wolfenstein':p2('Return to Castle Wolfenstein - Operation Resurrection (Europe)')},
'ps1':{'Castlevania: Symphony of the Night':lr('Sony_-_PlayStation','Castlevania - Symphony of the Night (USA)'),'d|Castlevania: Symphony of the Night':lr('Sony_-_PlayStation','Castlevania - Symphony of the Night (Europe)')},
'ps4':{'The Witcher 3: Wild Hunt (German)':(w('Witcher3.jpg'),'band'),'The Last of Us Remastered':(w('The_Last_of_Us_video_game_.jpg'),'band')},
'psp':{'Wipeout Pure (Japanese)':lr('Sony_-_PlayStation_Portable','WipEout Pure (Japan) (En,Ja)')},
'wii':{'Family Trainer: Extreme Challenge':wii('Family Trainer - Extreme Challenge (Europe) (En,Fr,De,Es,It)'),'Ice Age 4':wii('Ice Age 4 - Continental Drift - Arctic Games (Europe) (En,Fr,De,Es,Nl,Sv)'),'Wii Play':wii('Wii Play (Europe, Australia) (En,Fr,De,Es,It)'),'Kung Fu Panda 2':wii('DreamWorks Kung Fu Panda 2 (Europe, Australia) (En,Fr,De,Es,It,Nl)'),'PES 2010':wii('Pro Evolution Soccer 2010 (USA)'),'Victorious Boxers: Challenge':wii('Victorious Boxers Challenge (Europe)'),'Arabalar 2 (Turkish Cars 2)':wii('Disney-Pixar Cars 2 (Europe, Australia) (En,Fr,Es,It,Nl)'),'Mario Kart Wii':wii('Mario Kart Wii (Europe, Australia) (En,Fr,De,Es,It)'),'d|Mario & Sonic at the Olympic Games':wii('Mario _ Sonic at the Olympic Games (Europe) (En,Fr,De,Es,It)'),'d|Cars':wii('Disney-Pixar Cars (Europe) (En,Es)')},
'ds':{'Big Brain Academy':lr('Nintendo_-_Nintendo_DS','Big Brain Academy (Europe) (En,Fr,De,Es,It,Nl)')},
'gbc':{'Woody Woodpecker Racing':lr('Nintendo_-_Game_Boy_Color','Woody Woodpecker Racing (Europe)')},
'xbox':{'Marvel Nemesis: Rise of the Imperfects':lr('Microsoft_-_Xbox','Marvel Nemesis - Rise of the Imperfects (USA)'),'The Warriors':lr('Microsoft_-_Xbox','Warriors, The (USA) (En,Fr,De,Es,It)')},
'pc':{k:w(v) for k,v in {"Cyberpunk 2077 Collector's Edition":'Cyberpunk_2077.jpg','The Witcher 3: Game of the Year (two box)':'Witcher3.jpg','Need for Speed Rivals':'Need_for_Speed_Rivals.jpg','Resident Evil 7: Biohazard':'Resident_Evil_7_Biohazard.jpg','Watch Dogs':'Watch_Dogs_video_game_.jpg','MotoGP 18':'MotoGP_18.jpg','Need for Speed: The Run':'Need_for_Speed_The_Run.jpg','Need for Speed: Most Wanted (2012)':'Need_for_Speed_Most_Wanted_2012_video_game_.jpg','d|Need for Speed: Most Wanted (2005)':'NFSMW_2005.jpg','Call of Duty: Modern Warfare 3':'Call_of_Duty_Modern_Warfare_3.png','Call of Duty: Modern Warfare 2':'Call_of_Duty_Modern_Warfare_2.png','Call of Duty: Black Ops':'Call_of_Duty_Black_Ops.png','Call of Duty: Black Ops II':'Call_of_Duty_Black_Ops_II.png','Call of Duty: Black Ops III':'Call_of_Duty_Black_Ops_III.jpg','Call of Duty: Infinite Warfare':'Call_of_Duty_Infinite_Warfare.jpg','Battlefield V':'Battlefield_V.jpg','Battlefield 1':'Battlefield_1.jpg','Battlefield 4':'Battlefield_4.jpg','Ghost Recon Wildlands':'Tom_Clancy_s_Ghost_Recon_Wildlands.jpg','The Elder Scrolls Online':'The_Elder_Scrolls_Online.png',"Dragon's Dogma: Dark Arisen":'Dragon_s_Dogma.jpg','Fallout 76':'Fallout_76.jpg','FIFA 19':'FIFA_19.jpg','FIFA 21':'FIFA_21.jpg','Football Manager 2019':'Football_Manager_2019.jpg','Football Manager 2018':'Football_Manager_2018.jpg','Project CARS 2':'Project_CARS_2.jpg','Total War: Rome II Caesar Edition':'Total_War_Rome_II.jpg','Star Wars Jedi: Fallen Order':'Star_Wars_Jedi_Fallen_Order.jpg','APB: All Points Bulletin':'APB_All_Points_Bulletin.jpg','Might & Magic Heroes VII':'Might_Magic_Heroes_VII.jpg','Mount & Blade (Komple Paket)':'Mount_Blade.jpg','Final Fantasy XIV Online (2010)':'Final_Fantasy_XIV_2010_video_game_.jpg','Final Fantasy XIV: A Realm Reborn':'Final_Fantasy_XIV.jpg','Doom VFR (Vive)':'Doom_2016_video_game_.jpg','Delta Force':'Delta_Force.jpg',"Tom Clancy's Rainbow Six":'Tom_Clancy_s_Rainbow_Six_video_game_.jpg','Jazz Jackrabbit 2':'Jazz_Jackrabbit_2.png','Tomb Raider III':'Tomb_Raider_III.png'}.items()}}
C['x360']['Grand Theft Auto IV']=(w('Grand_Theft_Auto_IV.jpg'),'band'); C['x360']['d|Grand Theft Auto V']=x('545408A7')
C['ps3']['d|PES 2018 (Xbox One)']=w('PES_2018.png'); C['wii']['Family Trainer: Extreme Challenge (copy 4)']=C['wii']['Family Trainer: Extreme Challenge']
C['x360']['d|Pure']=x('425607D9'); C['x360']['d|LEGO Batman']=x('575207D7')
src=open(OUT+'/data.js').read(); titles={}; pid=None
for m in re.finditer(r'"id":\s*"(\w+)"|"t":\s*"((?:[^"\\]|\\.)*)"',src):
    if m[1]: pid=m[1]
    else: titles.setdefault(pid,set()).add(json.loads('"'+m[2]+'"'))
os.makedirs(OUT+'/covers',exist_ok=True); os.makedirs(OUT+'/models',exist_ok=True)
for p,m in C.items():
    for k in m:
        if not k.startswith('d|') and k not in titles[p]: print('no such game',p,k)
    seen={};o=[]
    for k,v in m.items():
        f,b=(v,0) if isinstance(v,str) else (v[0],1)
        im=Image.open(f).convert('RGB')
        if k=='MotoGP 18': im=im.crop((3,30,im.width-3,im.height-4))      # drop the PS4 strip, this is the PC copy
        if k.startswith('Pure / LEGO'):                                   # double pack: half of each cover
            top=Image.open(x('425607D9')).convert('RGB').crop((0,0,im.width,im.height//2)); im=im.copy(); im.paste(im.crop((0,28,im.width,28+im.height-im.height//2)),(0,im.height//2)); im.paste(top,(0,0))
        if 'PES_2018' in f: im=im.crop((8,28,im.width-8,im.height-8))
        im.thumbnail((620,700)); s=io.BytesIO(); im.save(s,'WEBP',quality=84,method=6)
        d='data:image/webp;base64,'+base64.b64encode(s.getvalue()).decode()
        o.append(f'  {json.dumps(k)}: [{json.dumps(d)}, {b}]')
    open(f'{OUT}/covers/{p}.js','w').write(f'// Real box art for {p}. "d|" entries are for discs that belong to another game.\nASSETS.addCovers({json.dumps(p)}, {{\n'+',\n'.join(o)+'\n});\n')
    miss=[t for t in titles[p] if t not in m]; print(p,len(m),os.path.getsize(f'{OUT}/covers/{p}.js')//1024,'KB','without:',miss)
for f in 'ps3 ps2 psp x360 x360s xone xss wii switch ps4 ds gbc xbox pc'.split():
    open(f'{OUT}/models/{f}.js','w').write(f'ASSETS.addModel("{f}", "{base64.b64encode(open(S+"/opt/"+f+".glb","rb").read()).decode()}");\n')
