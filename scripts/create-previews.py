"""Desenha prévias estáticas da interface MovieMag e um GIF de apresentação. Requer Pillow."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

OUT = Path(__file__).resolve().parents[1] / "assets" / "previews"
OUT.mkdir(parents=True, exist_ok=True)
W, H = 1440, 960
PAPER, CARD, INK, MUTED, LINE = "#f5f2eb", "#fffdf8", "#292e2a", "#7b8078", "#e3e0d7"
FOREST, LEAF, CLAY, GOLD = "#263731", "#617a63", "#b46f58", "#b6924f"
FONT_CANDIDATES = {
    "regular": ["/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", "C:/Windows/Fonts/arial.ttf", "/System/Library/Fonts/Supplemental/Arial.ttf"],
    "bold": ["/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", "C:/Windows/Fonts/arialbd.ttf", "/System/Library/Fonts/Supplemental/Arial Bold.ttf"],
    "serif": ["/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf", "C:/Windows/Fonts/georgia.ttf", "/System/Library/Fonts/Supplemental/Georgia.ttf"],
}


def font(size, bold=False, serif=False):
    family = "serif" if serif else "bold" if bold else "regular"
    for path in FONT_CANDIDATES[family]:
        if Path(path).exists():
            return ImageFont.truetype(path, size)
    return ImageFont.load_default(size=size)


def text(draw, xy, value, size=12, color=INK, bold=False, serif=False):
    draw.text(xy, value, font=font(size,bold,serif), fill=color)


def roundbox(draw, coords, radius=8, fill=CARD, outline=None, width=1):
    draw.rounded_rectangle(coords, radius, fill=fill, outline=outline, width=width)


def shell(page="Visão geral"):
    image = Image.new("RGB", (W,H), PAPER)
    d = ImageDraw.Draw(image)
    d.rectangle((0,0,244,H), fill=FOREST)
    roundbox(d,(22,22,53,53),9,"#31453a","#839286")
    d.line((29,41,35,31),fill="#e5e9de",width=3);d.line((36,31,42,44),fill="#d0bc8d",width=3);d.line((43,44,48,34),fill="#e5e9de",width=3)
    text(d,(63,24),"movie",18,"#fffdf8",True);text(d,(111,24),"mag",18,"#d0bc8d",True);text(d,(63,45),"SUA FILMOTECA PESSOAL",7,"#aab6a9",True)
    text(d,(33,88),"MINHA SESSÃO",8,"#94a398",True)
    nav=[("⌂","Visão geral"),("▦","Meu catálogo"),("◷","Quero assistir"),("⚙","Organizar")]
    for i,(glyph,label) in enumerate(nav):
        y=108+i*42
        if label==page:roundbox(d,(23,y,222,y+35),7,"#3a4e42")
        text(d,(37,y+9),glyph,14,"#dbc794" if label==page else "#a8b8a9",True);text(d,(65,y+11),label,10,"#fffdf8" if label==page else "#bdc9bd",label==page)
    d.line((30,293,220,293),fill="#ffffff24");text(d,(33,311),"GÊNEROS",8,"#94a398",True);text(d,(195,307),"＋",15,"#d4dece")
    for i,g in enumerate(["Drama","Comédia","Ficção científica","Animação","Suspense"]):
        y=337+i*30;d.ellipse((39,y+3,47,y+11),fill=["#c3a578","#8aa18b","#bd8c76","#798c9a","#b595a4"][i]);text(d,(59,y),g,9,"#bdc9bd")
    roundbox(d,(23,739,222,849),8,"#2b3b32","#526258");text(d,(37,754),"✳",13,"#d5bf8d");text(d,(37,775),"Uma boa história",13,"#f4f2ea",serif=True);text(d,(37,793),"sempre fica com a gente.",13,"#f4f2ea",serif=True);text(d,(37,818),"Seu próximo filme pode estar",8,"#a9b6aa");text(d,(37,833),"mais perto do que parece.",8,"#a9b6aa")
    d.line((24,875,220,875),fill="#ffffff22");d.ellipse((31,890,59,918),fill="#cabf9b");text(d,(37,899),"MM",8,"#344237",True);text(d,(70,891),"Minha filmoteca",9,"#f5f3ec",True);text(d,(70,907),"Coleção pessoal",7,"#aab6a9")
    d.rectangle((244,0,W,61),fill="#fbfaf5");d.line((244,60,W,60),fill=LINE);text(d,(278,25),"Minha filmoteca",9,"#a0a39b");text(d,(359,25),"›",10,"#c4c5bd");text(d,(374,25),page,9,"#48534a",True)
    roundbox(d,(1012,15,1274,46),6,CARD,LINE);text(d,(1025,24),"⌕",15,"#9a9d95");text(d,(1049,25),"Buscar título, diretor, ator...",8,"#9a9d95");roundbox(d,(1229,22,1263,39),3,"#f4f3ed",LINE);text(d,(1238,25),"/",8,"#9a9d95")
    roundbox(d,(1287,16,1317,46),6,CARD,LINE);text(d,(1297,24),"◐",12,"#657366");d.ellipse((1332,16,1361,45),fill="#cabf9b");text(d,(1341,25),"M",9,"#344237",True)
    return image,d


def cover(d, x, y, w, h, title, art=1, radius=4):
    colors=[("#d6c19c","#bd7359","#485344"),("#506d70","#d4a575","#253e43"),("#d6c0ac","#b46d55","#4b5350"),("#c1c9b7","#d59a69","#596a58"),("#b0b9b9","#d6c193","#343e43"),("#c4a78e","#a95143","#343e34"),("#e0d1ad","#c9794f","#384d42"),("#a8bab2","#d0a85e","#455b54"),("#d5bfa9","#9e5948","#4c403d"),("#b9c4b7","#c59b61","#364c3e")]
    paper,sun,land=colors[(art-1)%len(colors)]
    roundbox(d,(x,y,x+w,y+h),radius,paper)
    d.ellipse((x+w*.47,y+h*.12,x+w*.91,y+h*.48),fill=sun)
    d.polygon([(x,y+h*.66),(x+w*.22,y+h*.48),(x+w*.42,y+h*.69),(x+w*.65,y+h*.46),(x+w,y+h*.66),(x+w,y+h),(x,y+h)],fill=land)
    text(d,(x+w*.1,y+h*.075),"MOVIEMAG",max(6,int(w*.052)),"#fffaf0",True)
    d.rectangle((x,y+h*.73,x+w,y+h),fill="#1e2a2350")
    words=title.upper().split(); lines=[]; current=""
    for word in words:
        test=(current+" "+word).strip()
        if len(test)>14 and current:lines.append(current);current=word
        else:current=test
    if current:lines.append(current)
    yy=y+h*.77
    for line in lines[:3]:text(d,(x+w*.1,yy),line,max(8,int(w*.105)),"#fffdf7",True,True);yy+=max(10,int(w*.12))


def dashboard():
    im,d=shell();text(d,(278,91),"SUA FILMOTECA · SEXTA-FEIRA, 12 DE DEZEMBRO",8,LEAF,True);text(d,(278,113),"Uma boa história",35,INK,serif=True);text(d,(278,151),"sempre encontra espaço.",35,"#77836f",serif=True);text(d,(280,199),"Cuide dos filmes que já fazem parte de você — e escolha com calma o que vem depois.",9,MUTED)
    roundbox(d,(1147,119,1261,153),6,CARD,LINE);text(d,(1165,131),"✳  Me surpreenda",8,"#46544a",True);roundbox(d,(1272,119,1384,153),6,FOREST);text(d,(1288,131),"＋ Adicionar filme",8,"#fffdf8",True)
    # spotlight
    roundbox(d,(278,226,1384,427),9,"#e7e6d9","#dcddd1");cover(d,300,244,112,160,"Central do Brasil",1)
    text(d,(437,251),"NO MEIO DA HISTÓRIA",8,"#7f785e",True);text(d,(437,276),"Central do Brasil",26,"#29362e",serif=True);text(d,(439,310),"1998  ·  Walter Salles  ·  1h53",9,"#687168");text(d,(439,337),"Dora ajuda Josué a encontrar o pai no interior do Brasil.",9,"#5e685e");text(d,(439,354),"Uma viagem que começa por acaso e muda os dois pelo caminho.",9,"#5e685e")
    roundbox(d,(439,376,583,407),6,FOREST);text(d,(455,387),"▶  Registrar sessão",8,"#fffdf8",True);roundbox(d,(592,376,690,407),6,CARD,"#d9ddd3");text(d,(611,387),"Ficha do filme",8,"#46544a",True)
    d.line((1193,244,1193,409),fill="#d1d3c7");text(d,(1214,269),"NA SUA ESTANTE",8,"#7a8177",True);text(d,(1214,294),"Assistindo",20,"#485a4b",serif=True);text(d,(1214,323),"Drama · Favorito",8,"#737b70")
    metrics=[("FILMES NO ACERVO","10","11 gêneros organizados","green"),("NA LISTA PARA VER","5","Histórias esperando por você","clay"),("JÁ ASSISTIDOS","4","4 sessões registradas","blue"),("SUA NOTA MÉDIA","4,5","Entre os filmes avaliados","gold")]
    for i,(label,val,note,col) in enumerate(metrics):
        x=278+i*279;roundbox(d,(x,443,x+267,525),7,CARD,LINE);text(d,(x+14,458),label,7,"#7c837b",True);roundbox(d,(x+230,452,x+249,471),6,{"green":"#edf1e9","clay":"#f6ebe5","blue":"#eaf0ef","gold":"#f5f0e1"}[col]);text(d,(x+236,455),["▦","◷","✓","★"][i],9,{"green":"#57725a","clay":"#a36953","blue":"#657f8a","gold":"#a18146"}[col],True);text(d,(x+14,479),val,22,"#34443a",serif=True);text(d,(x+14,507),note,7,MUTED)
    # lower cards
    roundbox(d,(278,541,811,791),8,CARD,LINE);text(d,(296,560),"UM OLHAR DE PERTO",7,LEAF,True);text(d,(296,578),"Seu gosto em gêneros",16,"#334137",serif=True);text(d,(723,567),"Ver catálogo →",8,LEAF)
    for i,(genre,n,bar) in enumerate([("Drama",4,1.0),("Comédia",3,.75),("Animação",1,.45),("Ficção científica",1,.34)]):
        yy=623+i*36;text(d,(297,yy),genre,8,"#677168");roundbox(d,(403,yy+3,741,yy+10),4,"#eeefe9");roundbox(d,(403,yy+3,403+338*bar,yy+10),4,"#8fa18b" if i%2==0 else "#c79a78");text(d,(766,yy),str(n),8,"#47564a",True)
    roundbox(d,(828,541,1384,791),8,CARD,LINE);text(d,(847,560),"RECÉM-CHEGADOS",7,LEAF,True);text(d,(847,578),"Entraram na estante",16,"#334137",serif=True);text(d,(1295,567),"Todos →",8,LEAF)
    for i,(name,sub,art) in enumerate([("Central do Brasil","1998 · Drama",1),("O Auto da Compadecida","2000 · Comédia",2),("Que Horas Ela Volta?","2015 · Drama",3),("Bacurau","2019 · Suspense",4)]):
        yy=608+i*43;cover(d,848,yy,25,34,name,art,2);text(d,(885,yy+4),name,8,INK,True);text(d,(885,yy+20),sub,7,MUTED);text(d,(1328,yy+10),f"{i+1}d",7,"#92978f")
    text(d,(278,824),"A PRÓXIMA SESSÃO",7,LEAF,True);text(d,(278,842),"Esperando na sua lista",17,"#334137",serif=True);text(d,(1291,838),"Abrir lista →",8,LEAF)
    for i,(name,art) in enumerate([("Bacurau",4),("O Grande Hotel Budapeste",5),("Dias Perfeitos",6),("Whiplash",9),("Pequena Miss Sunshine",10)]):
        cover(d,280+i*77,871,58,75,name,art,3)
    return im


def catalog():
    im,d=shell("Meu catálogo");text(d,(278,91),"TODA A SUA COLEÇÃO, EM UM SÓ LUGAR",8,LEAF,True);text(d,(278,116),"Meu catálogo",31,INK,serif=True);text(d,(280,150),"Encontre um título, ajuste os detalhes ou descubra o que merece uma sessão.",9,MUTED)
    roundbox(d,(1200,113,1261,149),6,CARD,LINE);text(d,(1211,126),"↥",8,"#46544a",True);roundbox(d,(1272,113,1384,149),6,FOREST);text(d,(1288,126),"＋ Adicionar filme",8,"#fffdf8",True)
    roundbox(d,(278,177,1384,219),7,"#eeece4","#e3e0d7");text(d,(294,193),"10 filmes",9,"#3d4940",True);text(d,(350,193),"na sua estante",9,MUTED);text(d,(1306,193),"Importar arquivo ↑",8,LEAF,True)
    roundbox(d,(278,232,1384,281),7,CARD,LINE);text(d,(294,248),"⌕",15,"#9a9d95");text(d,(321,251),"Título, diretor, elenco ou gênero...",8,"#9a9d95")
    for x,w,label in [(704,142,"Todos os gêneros"),(855,125,"Qualquer nota"),(989,217,"Adicionados recentemente")]:roundbox(d,(x,241,x+w,272),5,CARD,LINE);text(d,(x+9,252),label,7,"#5d665e");text(d,(x+w-17,251),"⌄",9,MUTED)
    tabs=[("Todos",10,True),("Quero assistir",5,False),("Assistindo",1,False),("Assistidos",4,False)];x=294
    for label,n,on in tabs:text(d,(x,304),f"{label}  {n}",8,LEAF if on else "#82877f",on);x+=127 if label!="Quero assistir" else 147
    d.line((278,326,1384,326),fill=LINE)
    data=[("Central do Brasil",1998,"Drama",1,"Assistindo"),("O Auto da Compadecida",2000,"Comédia",2,"Assistido"),("Que Horas Ela Volta?",2015,"Drama",3,"Assistido"),("Bacurau",2019,"Suspense",4,"Quero assistir"),("O Grande Hotel Budapeste",2014,"Comédia",5,"Quero assistir"),("Dias Perfeitos",2023,"Drama",6,"Quero assistir"),("Ela",2013,"Ficção científica",7,"Assistido"),("A Viagem de Chihiro",2001,"Animação",8,"Assistido"),("Whiplash",2014,"Drama",9,"Quero assistir"),("Pequena Miss Sunshine",2006,"Comédia",10,"Quero assistir")]
    for i,(name,year,genre,art,status) in enumerate(data):
        col=i%5;row=i//5;x=280+col*221;y=341+row*268
        cover(d,x,y,196,205,name,art,4)
        text(d,(x+2,y+213),name[:26]+("…" if len(name)>26 else ""),9,INK,True);text(d,(x+2,y+231),f"{year} · {genre}",7,MUTED)
        color="#f4eadb" if status=="Assistindo" else "#edf0e9";fg="#946f3e" if status=="Assistindo" else "#5d705e";roundbox(d,(x+2,y+245,x+104,y+263),9,color);text(d,(x+10,y+250),status,7,fg,True)
        text(d,(x+145,y+249),"★★★★★" if status=="Assistido" else "♡",8,GOLD if status=="Assistido" else "#a3a69b")
    return im


def form_view():
    im=catalog();overlay=Image.new("RGBA",(W,H),(17,27,22,130));im=Image.alpha_composite(im.convert("RGBA"),overlay).convert("RGB");d=ImageDraw.Draw(im)
    roundbox(d,(422,75,1110,882),10,CARD,"#e4e0d7")
    text(d,(450,99),"SUA ESTANTE PESSOAL",8,LEAF,True);text(d,(450,120),"Adicionar filme",22,"#344238",serif=True);text(d,(450,153),"Preencha o que sabe. Os detalhes podem esperar.",9,MUTED);text(d,(1073,96),"×",19,"#8b9088");d.line((447,174,1085,174),fill=LINE);text(d,(450,194),"IDENTIFICAÇÃO",8,"#72806f",True)
    def field(x,y,w,label,value,height=33):
        text(d,(x,y),label,8,"#586258",True);roundbox(d,(x,y+15,x+w,y+15+height),5,CARD,"#deded6");text(d,(x+10,y+25),value,8,"#a6aaa2")
    field(450,215,635,"Título *","O nome do filme")
    field(450,273,297,"Ano de lançamento","1998");field(763,273,322,"Duração em minutos","113")
    field(450,331,297,"Direção","Quem dirigiu?");field(763,331,322,"Gênero principal","Drama  ⌄")
    field(450,389,635,"Elenco principal","Separe os nomes por vírgula")
    field(450,447,297,"Status","Quero assistir  ⌄");field(763,447,322,"Sua nota","Sem nota ainda  ⌄")
    field(450,505,635,"Onde assistir (opcional)","Ex.: MUBI, Netflix, DVD...")
    field(450,563,635,"Cartaz (link opcional)","https://...")
    field(450,621,635,"Sinopse ou suas anotações","Uma lembrança, uma indicação, o que você achou...",74)
    d.line((447,825,1085,825),fill="#eeece5");roundbox(d,(884,839,975,871),5,CARD,LINE);text(d,(910,850),"Cancelar",8,"#536057",True);roundbox(d,(987,839,1085,871),5,FOREST);text(d,(1004,850),"Salvar filme",8,"#fffdf8",True)
    return im

screens=[dashboard(),catalog(),form_view()]
optimized=[]
for name,image in zip(("visao-geral.png","catalogo.png","cadastro.png"),screens):
    quantized=image.quantize(colors=128,method=Image.Quantize.MEDIANCUT)
    quantized.save(OUT/name,optimize=True)
    optimized.append(quantized)
frames=optimized
frames[0].save(OUT/"moviemag-tour.gif",save_all=True,append_images=frames[1:],duration=[1500,1500,1600],loop=0,optimize=True,disposal=2)
print("Pré-prévias geradas:",*[path.name for path in OUT.iterdir()])
