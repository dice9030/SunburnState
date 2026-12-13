from PIL import Image
d="sunburn/docs/frames/"
def p(f,pts):
    im=Image.open(d+f).convert("RGB")
    for n,xy in pts.items(): print(f,n,'#%02x%02x%02x'%im.getpixel(xy))
p("f_0975.jpg",{"panel":(850,300),"btn_l":(735,566),"btn_r":(935,566),"ink":(735,92),"nav":(500,10),"cash":(820,21),"pink_dot":(924,21),"bg_hdr":(300,20)})
p("f_0555.jpg",{"modal_r":(700,150),"modal_l":(140,100),"modal_l2":(140,500),"addbtn":(620,362),"addR":(800,362),"sel":(600,300),"price":(540,142)})
p("f_1245.jpg",{"bg":(20,300),"bgb":(20,500),"sun":(480,150),"stripe":(240,290),"btn1":(560,429),"btn2":(660,429),"card":(150,80),"txt":(240,200)})
p("f_0045.jpg",{"gradS_top":(70,240),"gradS_bot":(70,300),"mission":(900,520),"bar":(702,520),"cta1":(55,437),"cta2":(140,437),"sub":(60,367)})
p("f_0180.jpg",{"rail":(500,150),"stat":(880,300)})
