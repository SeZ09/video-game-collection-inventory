from data import *
from urllib.parse import quote_plus
import re
from openpyxl import Workbook
from openpyxl.styles import Font,PatternFill,Alignment,Border,Side
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.formatting.rule import CellIsRule,FormulaRule
wb=Workbook()
F='Arial'; H=PatternFill('solid',fgColor='1B2A33'); IN=Font(name=F,size=10,color='0000FF'); BK=Font(name=F,size=10); GR=Font(name=F,size=10,color='008000')
line=Border(bottom=Side(style='thin',color='E3E7EA'))
BL={'complete':'Complete','boxed':'Boxed without manual','loose':'Disc only','box':'Box only','boxman':'Box and manual','new':'Sealed','none':'No value'}
SL={'G':'Guide price','N':'Nearest match','E':'My estimate'}
pn=dict(PLATFORMS)
def head(ws,r,cols,widths=None):
    for i,c in enumerate(cols,1):
        x=ws.cell(r,i,c); x.font=Font(name=F,size=10,bold=True,color='FFFFFF'); x.fill=H; x.alignment=Alignment(vertical='center',wrap_text=True)
    ws.row_dimensions[r].height=32
    for i,w in enumerate(widths or [],1): ws.column_dimensions[ws.cell(1,i).column_letter].width=w
def put(ws,r,c,v,font=BK,fmt=None,wrap=False):
    x=ws.cell(r,c,v); x.font=font; x.border=line; x.alignment=Alignment(vertical='top',wrap_text=wrap)
    if fmt: x.number_format=fmt
    return x
USD='$#,##0.00;($#,##0.00);-'; TRY='#,##0 "TL";-#,##0 "TL";-'
S=wb.active; S.title='Summary'
G=wb.create_sheet('Games'); C=wb.create_sheet('Consoles'); T=wb.create_sheet('To sort out'); N=wb.create_sheet('How prices work')
# Games
cols=['Platform','Title','Condition','Copies','Value (USD)','Value (TL)','Priced as','Price source','Note','Disc only','Boxed without manual','Complete','Box only','Manual only','Sealed','Condition factor','Extra value','What the extra is','Look up']
head(G,1,cols,[16,42,36,8,12,12,18,15,52,10,11,11,10,10,10,10,10,34,12])
r=2
for p,_n in PLATFORMS:
    for x in GAMES.get(p,[]):
        for i,(v,fmt,f) in enumerate([(pn[p],None,BK),(x['title'],None,Font(name=F,size=10,bold=True)),(x['state'],None,BK),(x['qty'],'0',IN)],1): put(G,r,i,v,f,fmt,i==3)
        base=(f'IF(G{r}="Complete",L{r},IF(G{r}="Boxed without manual",IF(K{r}="",(J{r}+L{r})/2,K{r}),IF(G{r}="Disc only",J{r},IF(G{r}="Box only",M{r},IF(G{r}="Box and manual",M{r}+N{r},IF(G{r}="Sealed",O{r},0))))))')
        put(G,r,5,f'=ROUND({base}*P{r}*D{r}+Q{r},2)',BK,USD); put(G,r,6,f'=E{r}*Summary!$B$6',GR,TRY)
        put(G,r,7,BL[x['basis']]); put(G,r,8,SL[x['src']]); put(G,r,9,x['note'],BK,None,True)
        for c,k in zip(range(10,16),['loose','boxed','complete','box','manual','new']): put(G,r,c,x[k],IN,USD)
        put(G,r,16,x['factor'],IN,'0%'); put(G,r,17,x['extra'] or None,IN,USD); put(G,r,18,x['extraNote'],BK,None,True)
        q=re.sub(r' \(copy \d\)','',x['title'])
        l=put(G,r,19,'PriceCharting',Font(name=F,size=10,color='1155CC',underline='single')); l.hyperlink='https://www.pricecharting.com/search-products?type=prices&q='+quote_plus(q+' '+pn[p] if p!='pc' else q+' PC')
        r+=1
gl=r-1; G.freeze_panes='C2'; G.auto_filter.ref=f'A1:S{gl}'
dv=DataValidation(type='list',formula1='"'+','.join(['Complete','Boxed without manual','Disc only','Box only','Box and manual','Sealed','No value'])+'"',allow_blank=False,showErrorMessage=False); G.add_data_validation(dv); dv.add(f'G2:G{gl}')
# Consoles
head(C,1,['Platform','Console','Model','Condition','Value (USD)','Value (TL)','Working price (USD)','Condition factor','Price source','Note','Look up'],[16,38,24,38,12,12,14,11,15,60,14])
r=2
for p,_n in PLATFORMS:
    for x in CONSOLES.get(p,[]):
        put(C,r,1,pn[p]);put(C,r,2,x['title'],Font(name=F,size=10,bold=True));put(C,r,3,x['code']);put(C,r,4,x['state'],BK,None,True)
        put(C,r,5,f'=ROUND(G{r}*H{r},2)',BK,USD);put(C,r,6,f'=E{r}*Summary!$B$6',GR,TRY)
        put(C,r,7,x['price'],IN,USD);put(C,r,8,x['factor'],IN,'0%');put(C,r,9,SL[x['src']]);put(C,r,10,x['note'],BK,None,True)
        l=put(C,r,11,'PriceCharting',Font(name=F,size=10,color='1155CC',underline='single')); l.hyperlink='https://www.pricecharting.com/search-products?type=prices&q='+quote_plus(x['title']+' console'); r+=1
cl=r-1; C.freeze_panes='C2'; C.auto_filter.ref=f'A1:K{cl}'
# Summary
S['A1']='Game and console collection'; S['A1'].font=Font(name=F,size=16,bold=True)
for rr,(a_,b_,fm,fo) in enumerate([('Total value (USD)',None,USD,BK),('Total value (TL)',None,TRY,BK),('Games and consoles',None,'0',BK),('TL per US dollar (edit me)',RATE,'0.00',IN)],3):
    S.cell(rr,1,a_).font=Font(name=F,size=10,bold=True); x=S.cell(rr,2,b_); x.font=fo if rr==6 else Font(name=F,size=12,bold=True); x.number_format=fm
S['B6'].fill=PatternFill('solid',fgColor='FFFF00')
S['C6']='Rate on 25 December 2026, from tradingeconomics.com'; S['C6'].font=Font(name=F,size=9,italic=True,color='66757F')
head(S,8,['Platform','Games','Consoles','Games (USD)','Consoles (USD)','Total (USD)','Total (TL)'],[30,14,12,14,15,14,16])
r=9
for p,n in PLATFORMS:
    put(S,r,1,n); put(S,r,2,f'=SUMIF(Games!$A$2:$A${gl},A{r},Games!$D$2:$D${gl})',GR,'0;-0;-'); put(S,r,3,f'=COUNTIF(Consoles!$A$2:$A${cl},A{r})',GR,'0;-0;-')
    put(S,r,4,f'=SUMIF(Games!$A$2:$A${gl},A{r},Games!$E$2:$E${gl})',GR,USD); put(S,r,5,f'=SUMIF(Consoles!$A$2:$A${cl},A{r},Consoles!$E$2:$E${cl})',GR,USD)
    put(S,r,6,f'=D{r}+E{r}',BK,USD); put(S,r,7,f'=F{r}*$B$6',BK,TRY); r+=1
put(S,r,1,'Total')
for c in 'BCDEFG': S[f'{c}{r}']=f'=SUM({c}9:{c}{r-1})'; S[f'{c}{r}'].number_format='0' if c in 'BC' else TRY if c=='G' else USD
for c in 'ABCDEFG': S[f'{c}{r}'].font=Font(name=F,size=10,bold=True); S[f'{c}{r}'].border=Border(top=Side(style='medium',color='1B2A33'))
S['B3']=f'=F{r}'; S['B4']=f'=G{r}'; S['B5']=f'=B{r}+C{r}'
# To sort out
todo=[('Check','Castlevania: Symphony of the Night (PS1)','Confirm the PAL disc and NTSC case are originals. Together they are about $265, most of it in the disc.'),
('Check','PlayStation 2 Slim 75004','Is the box still factory sealed? Boxed is about $272, sealed can pass $1,000.'),
('Check',"Assassin's Creed III limited (PS3)",'Which limited edition is it? Special Edition is about $4, Join or Die about $62.'),
('Check','Grand Theft Auto V (360)','Is the play disc missing from this case? There is one inside your GTA IV case.'),
('Back up','Nintendo Switch OLED','Save a NAND and keys backup the next time hekate boots, then have DAT0 resoldered.'),
('Repair','PlayStation 3 CECHA01','Read the syscon error log first to find out whether it is the RSX.'),
('Repair','PSP-2006','Replace the blown fuse.'),
('Repair','PlayStation 3 CECHK04','Replace the NEC/TOKIN capacitors.'),
('Repair','Xbox 360 Xenon','Find a replacement power/wireless controller card.'),
('Find disc','Fallout: New Vegas (PS3)','Box and manual are here. A loose disc is about $8.'),
('Find disc','Dance Central 2 (360)','Box and manual are here.'),
('Find disc','Pure / LEGO Batman (360)','Box and manuals are here.'),
('Find disc','Black Ops, Black Ops II, Black Ops III, Zone of the Enders HD, NFS Hot Pursuit, FIFA 15, PES 2017, Midnight Club LA (360)','Box and cover only.'),
('Find disc','Grand Theft Auto IV (360)','Case holds a GTA V play disc.'),
('Find disc','Forza Motorsport 4 PAL box (360)','Case holds Forza 3 disc 2. You own a complete US Forza 4.'),
('Find disc','Racket Sports (PS3)','Case holds three FIFA 11 discs.'),
('Find disc','FIFA 08 (PS3)','Case holds an Xbox One PES 2018 disc.'),
('Find disc','PES 2010 (Wii)','Case holds Mario & Sonic at the Olympic Games.'),
('Find disc','Victorious Boxers: Challenge (Wii)','Case holds Cars.'),
('Find disc','FIFA 09 (360)','Case holds FIFA 14.'),
('Find disc','Need for Speed: Most Wanted 2012 (PC)','Case holds the 2005 game, which is worth more.'),
('Sell spare','Family Trainer: Extreme Challenge (Wii)','You have four copies.'),
('Sell spare','Call of Duty: Black Ops II (PS3)','You have two complete copies.')]
head(T,1,['Job','Item','What to do','Done'],[14,52,80,10])
for r,t in enumerate(todo,2):
    for c,v in enumerate(t,1): put(T,r,c,v,Font(name=F,size=10,bold=c==2),None,True)
    put(T,r,4,'No',IN)
d2=DataValidation(type='list',formula1='"Yes,No"'); T.add_data_validation(d2); d2.add(f'D2:D{len(todo)+1}'); T.freeze_panes='A2'
T.conditional_formatting.add(f'A2:D{len(todo)+1}',FormulaRule(formula=['$D2="Yes"'],font=Font(color='9AA5AC',strike=True)))
head(N,1,['Topic','Explanation'],[26,110])
for r,t in enumerate([
('Where prices come from','PriceCharting guide figures in US dollars, collected from search results on 27 December 2026. They are built from completed eBay sales. PriceCharting blocks automated visits, so I read its prices through search results and not on the live pages.'),
('Guide price','The guide figure for that exact game and region.'),
('Nearest match','Another region or edition, a console for-parts sale, or a correction where the guide figures contradicted recent sales. The note says which.'),
('My estimate','No figure found. This is my own judgement, so check it before selling.'),
('Priced as','Decides which price column is used. Change it, a blue number or the exchange rate and every total updates.'),
('Boxed without manual','Uses the guide figure for item and box. Where there is none, it is the average of disc only and complete.'),
('Condition factor','Share of the working price given to faulty hardware and damaged discs. These percentages are my judgement.'),
('Extra value','Spare or mismatched discs found inside a case, added on top.'),
('Reproductions','Given no value. Original discs in reproduction boxes are priced as loose discs.'),
('Turkish prices','The TL column is a straight currency conversion. I found no reliable Turkish second-hand prices, and local prices can be quite different.')],2):
    put(N,r,1,t[0],Font(name=F,size=10,bold=True),None,True); put(N,r,2,t[1],BK,None,True)
for ws in (S,N): ws.sheet_view.showGridLines=False
for ws,l in((G,gl),(C,cl)):
    col='H' if ws is G else 'I'
    ws.conditional_formatting.add(f'{col}2:{col}{l}',CellIsRule(operator='equal',formula=['"My estimate"'],fill=PatternFill('solid',bgColor='FCE8D5')))
    ws.page_setup.orientation='landscape'; ws.page_setup.fitToWidth=1; ws.page_setup.fitToHeight=0; ws.sheet_properties.pageSetUpPr.fitToPage=True
wb.save('collection.xlsx')
