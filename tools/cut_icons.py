"""GPT 아이콘 시트를 잘라 dev/assets/mi-n-<id>.webp 160×160 으로 넣는다. 칸 id 는 docs/ICON_REQUEST.md.
  python3 tools/cut_icons.py <시트 번호> <그림 파일> [그림이 차지한 한 변(px)]"""
import re,sys
from pathlib import Path
from PIL import Image
R=Path(__file__).resolve().parent.parent
def ids(n):
    L=re.findall(r'^칸 id: (.*)$',(R/'docs/ICON_REQUEST.md').read_text(),re.M)[n-1];return [x.strip() for x in re.split(r'[,/]',L)]
n=int(sys.argv[1]);im=Image.open(sys.argv[2]).convert('RGB');W=int(sys.argv[3]) if len(sys.argv)>3 else im.width;c=W/4
for i,k in enumerate(ids(n)):
    if k=='-':continue
    x,y=i%4*c,i//4*c;b=c*.014   # 칸 사이 검은 줄을 피한다
    im.crop((round(x+b),round(y+b),round(x+c-b),round(y+c-b))).resize((160,160),Image.LANCZOS).save(R/'dev/assets'/('mi-n-'+k.lower().replace('_','-')+'.webp'),quality=86,method=6)
print(n,'번',len(ids(n)),'칸')
