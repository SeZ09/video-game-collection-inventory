"""Single source of truth for the collection. Prices are USD.
Row: title, state, basis, loose, boxed, complete, box, manual, new, src, note, extras{}
basis: complete | boxed (no manual) | loose (disc only) | box (box+cover, no disc) | boxman (box+manual, no disc) | new | none (repro)
src: G = PriceCharting guide figure for this exact edition, N = nearest edition/region or recent sales, E = own estimate (no figure found)
"""
_=None
def g(t,state,basis,l=_,b=_,c=_,bx=_,m=_,n=_,src='G',note='',**k):
    return dict(title=t,state=state,basis=basis,loose=l,boxed=b,complete=c,box=bx,manual=m,new=n,src=src,note=note,qty=k.pop('qty',1),factor=k.pop('factor',1),extra=k.pop('extra',0),extraNote=k.pop('xn',''),**k)
CIB='Complete in box'; NM='No manual'; CO='Box + cover, no disc'; RP='Reproduction'
# art = motif, colours (bg1,bg2,accent)
def a(motif,*c): return dict(motif=motif,pal=list(c))
R=dict(spine='red'); PLAT=dict(spine='platinum')
GAMES={
'ps3':[
 g('Resistance 2',NM,'boxed',5.88,6.35,6.81,**R,art=a('city','#2a3f3a','#c98a3c','#f3d9a0')),
 g('Batman: Arkham Asylum','Disc rot, no manual','boxed',4.88,5.58,6.28,factor=.3,note='Disc rot: valued at 30% of a healthy copy.',rot=True,**R,art=a('moon','#0d1b22','#2f6a5f','#cfe8c9')),
 g('Need for Speed: Undercover','Half the manual','boxed',4.29,4.63,4.96,2.25,manualState='half',**R,art=a('road','#1a1410','#c4661c','#ffd79a')),
 g('Mortal Kombat vs. DC Universe',NM,'boxed',5.39,7.20,9.00,3.52,**R,art=a('clash','#3a0d0d','#1d3f8f','#ffc21a')),
 g('Call of Duty: Modern Warfare 2','Complete in box, 2 discs','complete',2.34,3.56,5.54,1.22,extra=2.34,xn='Second MW2 disc',discs=['Call of Duty: Modern Warfare 2','Call of Duty: Modern Warfare 2'],**R,art=a('soldier','#10240f','#5e8f3a','#e6f2c9')),
 g('Ratchet & Clank: A Crack in Time',CIB,'complete',11.01,_,11.77,**R,art=a('planet','#1c1c5a','#e07b1f','#ffe08a')),
 g('MotorStorm: Pacific Rift',NM,'boxed',8.41,_,8.91,**R,art=a('volcano','#3b1408','#e2561b','#9fd64a')),
 g('Gran Turismo 5 Prologue',CIB,'complete',1.14,_,4.49,**R,art=a('road','#d9dde2','#7d8893','#c8102e')),
 g('Call of Juarez: Bound in Blood',NM,'boxed',3.42,_,4.95,1.98,1.24,**R,art=a('west','#5b1c0c','#e08a2e','#ffe2a8')),
 g('Skate',NM,'boxed',7.19,8.60,10.00,**R,art=a('ramp','#e9e4d6','#3b3b3b','#e4572e')),
 g('Need for Speed: ProStreet',CIB,'complete',5.10,7.35,8.12,2.25,**R,art=a('road','#0f1c2e','#e9eef2','#ff7a1a')),
 g('Batman: Arkham City',NM,'boxed',3.84,4.53,5.21,art=a('moon','#e8ebee','#40484f','#b01217')),
 g('Final Fantasy XIII-2','Registration card, no manual','boxed',7.95,10.55,13.14,manualState='card',art=a('crystal','#f1eef5','#8d6fa8','#d8569a')),
 g('Final Fantasy XIII',CIB,'complete',4.32,7.49,10.66,art=a('crystal','#f4f6f8','#7ea6c9','#e58fb0')),
 g('Driver: San Francisco',NM,'boxed',7.46,9.03,10.60,art=a('bridge','#c43d1a','#f3b04a','#fff1cf')),
 g("Assassin's Creed: Brotherhood",CIB,'complete',2.26,3.97,5.68,art=a('tower','#efece6','#8c2a22','#c9a45a')),
 g("Assassin's Creed III (limited)",CIB,'complete',3.84,_,3.98,src='N',note='Priced as the PAL Special Edition. If yours is the Join or Die edition the guide says about $62 complete.',art=a('flagstripes','#1f2f4d','#b5342b','#f2ead8')),
 g("Assassin's Creed III",NM,'boxed',2.65,3.28,3.90,2.34,art=a('flagstripes','#e9e6de','#28446b','#b5342b')),
 g('Battlefield 4',CIB,'complete',3.91,4.33,4.75,art=a('soldier','#1a2733','#e07a22','#ffe0b0')),
 g('Fallout: New Vegas','Box and manual, no disc','boxman',8.15,_,9.28,3.26,3.98,discs=[],art=a('desert','#4a2a12','#d9912e','#ffe6a3')),
 g('Tekken 6',CIB,'complete',10.30,10.34,10.38,4.06,art=a('clash','#160a24','#a0247f','#ff9a3c')),
 g("WWE '13",CIB,'complete',3.31,4.23,5.14,note='Listed as "W13".',art=a('arena','#111111','#c3151c','#f2f2f2')),
 g('The Darkness II',CIB,'complete',6.62,7.93,9.23,3.68,art=a('tendrils','#0a0a0c','#6b0f14','#ffb52e')),
 g('Call of Duty: Black Ops II',CIB,'complete',5.23,6.97,8.71,3.59,art=a('soldier','#101010','#d9631e','#ffd3a1')),
 g('Call of Duty: Black Ops',NM,'boxed',4.29,4.67,5.04,art=a('soldier','#0c0f12','#6d7a80','#f28c28')),
 g('Army of Two: The 40th Day',NM,'boxed',8.18,10.05,11.92,art=a('city','#2c2320','#9d3a22','#f0c9a0')),
 g('Dead Space 2 (limited)','Complete, platinum box','complete',14.35,14.54,14.73,**PLAT,note='Limited edition disc and manual in a Platinum box.',art=a('helmet','#07131a','#1e6b85','#8fe6ff')),
 g('Call of Duty: World at War (Platinum)',CIB,'complete',8.27,9.35,10.43,4.17,2.61,**PLAT,art=a('soldier','#2b1a10','#a3541f','#ffcf8a')),
 g('Gran Turismo 5 (Platinum)',CIB,'complete',4.52,4.52,4.52,1.81,1.13,**PLAT,art=a('road','#0e1116','#5a6b7b','#c8102e')),
 g('Need for Speed: Hot Pursuit (Platinum)',CIB,'complete',_,_,3.36,**PLAT,art=a('road','#0a1a3a','#d2222a','#e9f1ff')),
 g('Racket Sports','Wrong discs: 3x FIFA 11','boxman',2.99,3.39,3.78,1.50,1.00,src='E',note='No box-only figure found, so box and manual are estimated.',extra=5.58,xn='Three FIFA 11 discs at $1.86',discs=['FIFA 11']*3,art=a('racket','#0f7a8a','#f2c230','#ffffff')),
 g('FIFA 14','Complete, thick manual missing','boxed',3.89,_,4.51,manualState='thin',art=a('pitch','#0c4a2b','#0a1e2b','#f4d13a')),
 g('Mortal Kombat Komplete Edition','Original disc, repro box','loose',11.54,19.58,21.11,note='Valued as a loose disc because the box is a reproduction.',reproBox=True,art=a('clash','#0b0b0b','#a01414','#f0b428')),
 g('Call of Duty: Black Ops II (copy 2)',CIB,'complete',5.23,6.97,8.71,3.59,art=a('soldier','#101010','#d9631e','#ffd3a1')),
 g('Pro Evolution Soccer 2009',CIB,'complete',3.83,4.15,4.47,art=a('pitch','#123a7a','#0b1c3d','#ffffff')),
 g('FIFA 08','Wrong disc: PES 2018 (Xbox One)','boxman',3.82,_,4.34,1.70,1.00,src='E',note='Box, manual and the odd disc are estimated.',extra=3.0,xn='PES 2018 disc (Xbox One), estimated',discs=['PES 2018 (Xbox One)'],art=a('pitch','#e9edf0','#2a6fb0','#e2231a')),
 g('FIFA 12',CIB,'complete',2.65,_,3.26,art=a('pitch','#1a1f2c','#2c7a4b','#e9f27a')),
],
'ps4':[
 g('The Witcher 3: Wild Hunt (German)',CIB,'complete',11.03,_,14.06,src='N',note='Guide figure is for the general PAL release, not the German print.',art=a('medallion','#1a1c20','#7e858c','#c0262d')),
 g('The Last of Us Remastered',CIB,'complete',8.32,_,8.99,art=a('forest','#27302a','#7c8a5a','#e9dcb8')),
],
'psp':[g('Wipeout Pure (Japanese)',CIB,'complete',7.23,_,10.00,src='N',note='No Japanese figure found, so the US price is used.',art=a('speed','#f2f5f7','#1aa7c9','#ff5a1f'))],
'ps2':[
 g('Gran Turismo 3 (US)','Original US disc, repro box','loose',5.17,_,10.91,note='Valued as a loose disc.',reproBox=True,art=a('road','#b5141a','#2b0a0c','#f4f4f4')),
 g('Final Fantasy X',RP,'none',src='E',note='Reproduction disc and box: no collector value assigned.',repro=True,art=a('water','#dcecf5','#3a7fb5','#f0a53a')),
 g('Final Fantasy X-2',RP,'none',src='E',note='Reproduction disc and box: no collector value assigned.',repro=True,art=a('water','#fbe6ee','#d0568c','#5aa7c9')),
 g('Final Fantasy XII',RP,'none',src='E',note='Reproduction disc and box: no collector value assigned.',repro=True,art=a('crystal','#f3efe4','#b08d4a','#7a2f2a')),
 g('Return to Castle Wolfenstein','Original box, PAL disc','boxed',7.88,_,15.74,note='No manual mentioned, so valued without one.',art=a('castle','#1b0f0c','#7a2a18','#f0b060')),
],
'wii':[
 g('Family Trainer: Extreme Challenge','3 complete copies','complete',10.74,_,14.96,6.40,qty=3,art=a('sporty','#f08a1d','#1fa7d8','#ffffff')),
 g('Family Trainer: Extreme Challenge (copy 4)','No cover paper','loose',10.74,_,14.96,6.40,noCover=True,note='Fourth copy, valued as loose because the cover paper is gone.',manualState='full',art=a('sporty','#f08a1d','#1fa7d8','#ffffff')),
 g('Ice Age 4',NM,'boxed',8.27,_,8.49,art=a('snow','#8fd0ee','#2a6fa8','#ffffff')),
 g('Wii Play',NM,'boxed',3.13,_,3.97,art=a('dots','#ffffff','#5cc6e8','#f0a01e')),
 g('Kung Fu Panda 2',NM,'boxed',5.66,_,6.22,art=a('sunburst','#c9201a','#f5b52a','#1a1a1a')),
 g('PES 2010','Wrong disc: Mario & Sonic 2008, no manual','box',3.99,6.26,8.52,4.00,src='N',note='Box price is from the US listing.',extra=6.08,xn='Mario & Sonic at the Olympic Games disc',discs=['Mario & Sonic at the Olympic Games'],art=a('pitch','#7a1020','#1c0a10','#ffd34a')),
 g('Victorious Boxers: Challenge','Wrong disc: Cars, no manual','box',3.41,_,5.40,2.00,src='E',note='Box value is estimated.',extra=6.65,xn='Cars disc',discs=['Cars'],art=a('arena','#1d2f6b','#e23b2e','#ffffff')),
 g('Arabalar 2 (Turkish Cars 2)','No cover, no manual','loose',4.45,_,6.74,src='N',note='Priced as a loose copy of the ordinary PAL Cars 2. The Turkish version is harder to find, but I found no sales of it.',noCover=True,art=a('road','#c8161d','#f39c1f','#ffffff')),
 g('Mario Kart Wii','No cover, no manual','loose',15.09,_,19.12,noCover=True,art=a('road','#2b8fe0','#f2f2f2','#f5c518')),
],
'pc':[
 g("Cyberpunk 2077 Collector's Edition",CIB,'complete',66.79,_,230.0,_,_,394.42,big=True,art=a('neon','#f5e400','#0b0b0b','#19d3e0')),
 g('The Witcher 3: Game of the Year (two box)',CIB,'boxed',17.47,17.47,_,_,_,18.89,note='Counted as one item. No complete price is listed, so the boxed price is used.',art=a('medallion','#141414','#8b1d1d','#d8d8d8')),
 g('Need for Speed Rivals',CIB,'complete',3.82,_,9.89,_,_,12.0,art=a('road','#0e1d3a','#c9202a','#f2f6ff')),
 g('Resident Evil 7: Biohazard',CIB,'complete',_,_,25.0,_,_,51.23,art=a('house','#0c0d0b','#4c5234','#d8c98a')),
 g('Watch Dogs',CIB,'complete',_,_,5.0,src='E',art=a('neon','#0f1418','#3c4a55','#e8eef2')),
 g('MotoGP 18',CIB,'complete',_,_,8.0,src='E',art=a('road','#101820','#d81e2c','#ffffff')),
 g('Need for Speed: The Run',CIB,'complete',_,_,15.0,src='E',note='Only the Limited Edition has a clear figure ($24), so this is a cautious estimate.',art=a('road','#14100c','#d5551a','#ffe2b8')),
 g('Need for Speed: Most Wanted (2012)','Wrong disc: Most Wanted 2005','box',_,_,_,3.0,src='N',note='The 2005 disc is worth more than the 2012 box.',extra=17.99,xn='Most Wanted (2005) disc',discs=['Need for Speed: Most Wanted (2005)'],art=a('road','#12222b','#3d92a8','#ffffff')),
 g('Call of Duty: Modern Warfare 3',CIB,'complete',_,_,10.56,art=a('soldier','#0f1a12','#3f7d45','#e2f2d8')),
 g('Call of Duty: Modern Warfare 2',CIB,'complete',_,_,10.78,art=a('soldier','#10240f','#5e8f3a','#e6f2c9')),
 g('Call of Duty: Black Ops',CIB,'complete',_,_,12.28,art=a('soldier','#0c0f12','#6d7a80','#f28c28')),
 g('Call of Duty: Black Ops II',CIB,'complete',_,_,12.0,art=a('soldier','#101010','#d9631e','#ffd3a1')),
 g('Call of Duty: Black Ops III',CIB,'complete',_,_,16.84,art=a('soldier','#15110d','#c05a16','#f7e2c0')),
 g('Call of Duty: Infinite Warfare',CIB,'complete',_,_,12.47,art=a('planet','#0a1626','#40698c','#e0eefa')),
 g('Battlefield V',CIB,'complete',_,_,6.0,_,_,10.96,art=a('soldier','#1c2a36','#d8a23a','#ffffff')),
 g('Battlefield 1',CIB,'complete',_,_,4.45,_,_,7.19,art=a('soldier','#2a1a12','#c96a2a','#ffe3b8')),
 g('Battlefield 4',CIB,'complete',_,_,7.29,_,_,14.29,art=a('soldier','#1a2733','#e07a22','#ffe0b0')),
 g('Ghost Recon Wildlands',CIB,'complete',_,_,6.0,src='E',art=a('mountains','#2a3a2c','#c98a3a','#f6e6c0')),
 g('The Elder Scrolls Online',CIB,'complete',_,_,6.76,src='N',note='Guide figures conflict, so the low one is used.',art=a('medallion','#12100e','#8a7446','#f0dfae')),
 g("Dragon's Dogma: Dark Arisen",CIB,'complete',_,_,12.0,src='E',art=a('dragon','#1a0c0c','#8f1f16','#f2c27a')),
 g('Fallout 76',CIB,'complete',7.64,_,15.5,_,_,23.36,src='N',note='The guide lists $32.38 complete, above its own sealed price of $23.36. I used the midpoint of loose and sealed.',art=a('desert','#1f3a5a','#e2b83a','#fff4cf')),
 g('FIFA 19',CIB,'complete',_,_,3.0,src='E',art=a('pitch','#0f2a4a','#c9a43a','#ffffff')),
 g('FIFA 21',CIB,'complete',_,_,5.0,src='E',art=a('pitch','#141414','#2e8f6a','#e7ff4a')),
 g('Football Manager 2019',CIB,'complete',_,_,4.0,src='E',art=a('tactics','#1d1638','#6d3fb0','#ffffff')),
 g('Football Manager 2018',CIB,'complete',_,_,4.0,src='E',art=a('tactics','#0f2438','#2a8bb8','#ffffff')),
 g('Project CARS 2',CIB,'complete',_,_,8.0,src='E',art=a('road','#0e0e12','#b81d24','#e8e8e8')),
 g('Total War: Rome II Caesar Edition','Factory sealed','new',_,_,_,_,_,26.0,src='N',sealed=True,note='Based on sealed standard copies recently selling for $24 to $28.',art=a('columns','#5a0f12','#c9973a','#fff0cc')),
 g('Star Wars Jedi: Fallen Order',CIB,'complete',.99,_,10.35,_,_,9.99,art=a('beam','#0a1220','#2f6fb0','#bfe6ff')),
 g('APB: All Points Bulletin',CIB,'complete',3.99,6.38,8.77,_,_,7.93,note='The original servers closed in 2010.',art=a('city','#141414','#d8a81e','#ffffff')),
 g('Might & Magic Heroes VII','Factory sealed','new',_,_,_,_,_,25.54,src='N',sealed=True,note='Top of the guide range used for a sealed copy.',art=a('castle','#1b2440','#c79a3a','#f6ecd0')),
 g('Mount & Blade (Komple Paket)',CIB,'complete',_,_,10.0,src='E',note='Turkish bundle, no sales found.',art=a('west','#5a3a1a','#c79452','#fff0d0')),
 g('Final Fantasy XIV Online (2010)',CIB,'complete',_,_,7.99,src='N',note='The guide says $20, but recent sales run $5 to $8. This version can no longer be played online.',art=a('crystal','#e8eef4','#5a7fa8','#b0873a')),
 g('Final Fantasy XIV: A Realm Reborn',CIB,'complete',_,_,11.25,_,_,11.25,src='N',note='The guide lists $33.99 complete, but sealed copies sell for $10 to $14, so the sealed figure is used.',art=a('crystal','#101c3a','#3f6fb8','#f0d48a')),
 g('Pro Backgammon',CIB,'complete',_,_,2.0,src='E',note='Phoenix Games release.',art=a('board','#5a2f14','#e8cfa0','#a02418')),
 g('Caillou Çiftlikte',CIB,'complete',_,_,3.0,src='E',art=a('farm','#7ec9ee','#f2c52e','#d8322a')),
 g('Doom VFR (Vive)',CIB,'complete',_,_,12.0,src='E',note='Only the PS4 version has a figure ($7.72).',art=a('helmet','#1a0705','#c23a12','#ffb347')),
 g('Command & Conquer: The Ultimate Collection',CIB,'complete',_,_,12.0,src='E',note='German box, 17 games.',art=a('tank','#1c2414','#8f9a3a','#f0e6b0')),
 g('Delta Force','Jewel case, no cover or manual','loose',4.0,src='E',noCover=True,jewel=True,art=a('soldier','#2a2f1c','#7f8a4a','#f0f0d8')),
 g("Tom Clancy's Rainbow Six",'Jewel case, no cover or manual','loose',2.99,src='N',note='One jewel case copy sold for $2.99.',noCover=True,jewel=True,art=a('soldier','#0d1a2a','#a02020','#e8e8e8')),
 g('Jazz Jackrabbit 2','Jewel case, no manual','loose',26.05,note='A copy with its jewel case sold for $34.99 in December 2025.',jewel=True,art=a('sunburst','#1f8a3a','#f2d024','#e2341d')),
 g('Tomb Raider III','Jewel case, no manual','loose',5.34,jewel=True,art=a('temple','#1c3a2c','#b8892e','#f6e3a8')),
],
'ds':[g('Big Brain Academy',CIB,'complete',3.17,_,3.36,art=a('dots','#ffffff','#e8503a','#f5c02a'))],
'x360':[
 g('Forza Motorsport 4 (US)',CIB,'complete',8.99,_,9.45,shell='green',art=a('road','#0c0c0c','#c8101c','#ffffff')),
 g('Forza Motorsport 4 (PAL box)','Wrong disc: Forza 3 disc 2, no manual','box',6.18,7.12,8.06,2.85,src='E',extra=1.0,xn='Forza 3 disc 2 only, estimated',note='Box value is estimated.',discs=['Forza Motorsport 3 (disc 2)'],shell='green',art=a('road','#0c0c0c','#c8101c','#ffffff')),
 g('Forza Motorsport 2','No cover, no manual','loose',5.34,_,6.86,shell='green',noCover=True,art=a('road','#e8eaec','#5a6a78','#e06a1a')),
 g('Call of Duty: Black Ops III',CO,'box',7.08,_,7.17,2.87,1.79,discs=[],shell='black',art=a('soldier','#15110d','#c05a16','#f7e2c0')),
 g('Call of Duty: Black Ops II',CO,'box',9.52,_,10.07,3.24,discs=[],shell='black',art=a('soldier','#101010','#d9631e','#ffd3a1')),
 g('Call of Duty: Black Ops',CO,'box',5.77,_,7.50,3.00,1.35,discs=[],shell='black',art=a('soldier','#0c0f12','#6d7a80','#f28c28')),
 g('Grand Theft Auto V',NM,'boxed',6.43,6.76,7.09,discs=['Grand Theft Auto V'],note='Check whether both discs are here. A GTA V play disc is sitting in your GTA IV case.',shell='black',art=a('palms','#1f7a5a','#f08a3a','#ffffff')),
 g('Grand Theft Auto IV','Wrong disc: GTA V play disc, no manual','box',5.26,_,5.45,2.20,src='E',extra=3.0,xn='GTA V play disc, estimated',note='Box and spare disc are estimated.',discs=['Grand Theft Auto V (play disc)'],shell='black',art=a('city','#1a1a1a','#8a8f94','#f2f2f2')),
 g('Far Cry 4','Rayman Origins manual inside','boxed',3.71,5.38,7.04,3.31,extra=1.5,xn='Rayman Origins manual, estimated',manualState='wrong',manualTitle='Rayman Origins',shell='black',art=a('mountains','#c04a7a','#f2b04a','#ffffff')),
 g('Zone of the Enders HD Collection',CO,'box',10.90,_,20.18,8.02,discs=[],shell='black',art=a('speed','#0c1a3a','#3aa0e0','#ffb52e')),
 g('Dance Central 2','Box and manual, no disc','boxman',_,_,7.37,2.95,3.25,src='N',note='US prices, since no PAL listing came up. Includes the Dance Central 1 download code slip.',discs=[],shell='black',art=a('dance','#3a0f5a','#e83a9a','#5af0e0')),
 g('Need for Speed: Hot Pursuit',CO,'box',5.26,5.66,6.05,2.12,discs=[],shell='clear',art=a('road','#0a1a3a','#d2222a','#e9f1ff')),
 g('FIFA 15',CO,'box',2.68,_,4.43,1.70,discs=[],shell='clear',art=a('pitch','#101820','#1f8a5a','#ffffff')),
 g('PES 2017',CO,'box',_,_,_,2.50,src='E',note='The only listed figure ($10) looks unreliable.',discs=[],shell='clear',art=a('pitch','#7a0f3a','#1a2a6a','#f4d13a')),
 g('FIFA 09','Wrong disc: FIFA 14','boxman',2.87,_,3.46,1.38,1.00,src='N',extra=3.58,xn='FIFA 14 disc',note='Manual value is estimated.',discs=['FIFA 14'],shell='clear',art=a('pitch','#e9edf0','#2a8f5a','#e2231a')),
 g('Midnight Club: Los Angeles',CO,'box',_,_,12.55,4.64,discs=[],shell='clear',art=a('palms','#1a1030','#e0862a','#ffe0a0')),
 g('Pure / LEGO Batman combo','Box and manuals, no discs','boxman',_,_,_,4.22,2.00,src='N',note='Manual value is estimated.',discs=[],shell='clear',art=a('split','#e8a21a','#20242c','#f4f4f4')),
 g('Need for Speed: Shift',NM,'boxed',4.82,5.31,5.80,2.32,shell='clear',art=a('road','#1a1a1c','#7a8a96','#ff6a1a')),
 g('Ghost Recon Advanced Warfighter',NM,'boxed',2.74,4.66,4.81,1.92,4.07,shell='clear',art=a('soldier','#26301f','#7f9a4a','#e9f2c9')),
 g('FIFA 16',NM,'boxed',2.26,_,4.44,1.78,shell='clear',art=a('pitch','#0f1f3a','#2f7ad0','#f4f4f4')),
],
'xbox':[
 g('Marvel Nemesis: Rise of the Imperfects','No cover, no manual','loose',12.29,_,16.17,6.44,noCover=True,art=a('clash','#1a0f1f','#b01c1c','#e8c23a')),
 g('The Warriors','No cover, no manual','loose',13.22,15.73,27.25,noCover=True,art=a('city','#2a0f0a','#b8431a','#ffd9a0')),
],
'ps1':[
 g('Castlevania: Symphony of the Night','PAL disc in NTSC case, no manual','loose',217.92,_,511.18,note='Assumes the disc and case are originals. This title is copied often, so check it before selling.',extra=47.17,xn='Original NTSC case and inlay',art=a('castle','#1a0f24','#7a2440','#e8c98a')),
],
'gbc':[g('Woody Woodpecker Racing','Reproduction, wrong shell colour','none',src='E',note='Repro on a black cartridge. It should be on a clear one.',repro=True,art=a('road','#1f6ac0','#e2341d','#f8d23a'))],
}
# The GT5 promo disc is a PS3 disc kept in a jewel case
GAMES['ps3'].append(g('Gran Turismo 5 promo disc','Jewel case, no cover','loose',4.0,src='E',note='No sales of the promo disc found.',noCover=True,jewel=True,art=a('road','#d9dde2','#7d8893','#c8102e')))

def c(t,model,status,price,src,note,factor=1,light='ok',**k): return dict(title=t,model=model,state=status,price=price,src=src,note=note,factor=factor,light=light,**k)
CONSOLES={
'ps1':[c('PSone SCPH-102','psone','Working, chipped',43.65,'G','PAL model. It can play your PAL Castlevania disc.',code='SCPH-102')],
'ps2':[c('PlayStation 2 Slim 75004','ps2','Brand new in box',272.04,'N','Valued as complete in box. If it is still factory sealed, one sealed PAL slim (SCPH-90004) sold for about $1,066 in January 2026.',code='SCPH-75004',boxed=True),
       c('PlayStation 2 Slim 90000','ps2','Chipped, disc drive dead',48.59,'G','Priced at 40% of a working console.',.4,'warn',code='SCPH-90000')],
'ps3':[c('PlayStation 3 CECHA01','ps3','Major fault, cause unknown',75.0,'N','US launch model with full PS2 hardware. A for-parts CECHA01 sold for $75, and others are listed at $65 to $175. Read the syscon error log before assuming it is the RSX.',1,'ylod',code='CECHA01',trim=True),
       c('PlayStation 3 CECHC04','ps3','PS2 backward compatible',213.0,'N','PAL 60GB. Guide pages range from $192 to $213 loose.',code='CECHC04',trim=True),
       c('PlayStation 3 CECHK04','ps3','Faulty: NEC/TOKIN capacitors, error 1002',52.53,'N','Priced at 40% of a working PAL 80GB.',.4,'ylod',code='CECHK04')],
'psp':[c('PSP-1001','psp1','Pristine, never modded',70.07,'G','No scratches, so expect the top of the usual $30 to $100 range.',code='PSP-1001'),
       c('PSP-2006','psp2','Softmodded, AC fuse blown',72.84,'N','Priced at 40% of a working PSP-2000. A blown fuse is usually a cheap board repair.',.4,'dead',code='PSP-2006')],
'x360':[c('Xbox 360 Xenon','x360','Power/wireless controller card missing',66.45,'G','20GB drive included. Priced at 30%.',.3,'dead',code='Xenon, 20GB',hdd='grey',chrome=True),
        c('Xbox 360 Falcon v1','x360','Poor cosmetics, disc drive will not open',66.45,'N','Priced at 35%.',.35,'warn',code='Falcon v1',worn=True),
        c('Xbox 360 Jasper v2 (Arcade)','x360','No faults listed',78.82,'G','Jasper boards are the ones collectors want.',code='Jasper v2'),
        c('Xbox 360 Jasper v2 (black Elite)','x360','No faults listed',89.87,'G','',code='Jasper v2',hdd='black',black=True,chrome=True),
        c('Xbox 360 S Corona A','x360s','False overheating RROD',99.95,'N','Priced at 20%, in line with red ring consoles selling for $13 to $20.',.2,'rrod',code='Corona v1-4'),
        c('Xbox 360 S Corona B','x360s','GLOD (green light, no boot)',99.95,'N','Priced at 20%.',.2,'glod',code='Corona v1-4')],
'xone':[c('Xbox One (matte launch-style)','xone','No faults listed',102.28,'N','The guide figure rests on older sales, so treat it as a ceiling.',code='Post-launch matte case')],
'xs':[c('Xbox Series S','xss','No faults listed',170.0,'E','No reliable used price found.',code='White, launch case')],
'wii':[c('Nintendo Wii (black)','wii','GameCube port covers missing',24.81,'G','Priced at 90% for the missing covers.',.9,code='RVL-001')],
'switch':[c('Nintendo Switch OLED','switch','Chipped, DAT0 solder fault',207.50,'N','Priced at 80%. Back up the NAND next time hekate boots, then have DAT0 resoldered.',.8,'warn',code='Red and blue Joy-Con')],
}
PLATFORMS=[('ps3','PlayStation 3'),('x360','Xbox 360'),('ps2','PlayStation 2'),('ps1','PlayStation'),('ps4','PlayStation 4'),('psp','PSP'),('wii','Wii'),('switch','Switch'),('ds','Nintendo DS'),('gbc','Game Boy Color'),('xbox','Xbox'),('xone','Xbox One'),('xs','Xbox Series S'),('pc','PC')]
RATE=51.61
def value(r):
    if 'model' in r: return r['price']*r['factor']
    mid=lambda x: x['boxed'] if x['boxed'] is not None else (x['loose']+x['complete'])/2
    b=r['basis']
    v={'complete':lambda:r['complete'],'boxed':lambda:mid(r),'loose':lambda:r['loose'],'box':lambda:r['box'],'boxman':lambda:r['box']+r['manual'],'new':lambda:r['new'],'none':lambda:0}[b]()
    return v*r['factor']*r['qty']+r['extra']
if __name__=='__main__':
    tot=0
    for p,n in PLATFORMS:
        G=GAMES.get(p,[]);C=CONSOLES.get(p,[])
        gv=sum(map(value,G));cv=sum(map(value,C));tot+=gv+cv
        print(f'{n:16} games {sum(x["qty"] for x in G):3} ${gv:8.2f}  consoles {len(C)} ${cv:8.2f}')
    print('total',round(tot,2),round(tot*RATE), 'items',sum(x['qty'] for G in GAMES.values() for x in G),sum(map(len,CONSOLES.values())))
