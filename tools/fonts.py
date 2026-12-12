# 文字を足したら実行し直す：使っている文字だけに絞ったフォントを game/fonts/ に作る
# 準備：game フォルダで `npm i --no-save @fontsource/dotgothic16 @fontsource/m-plus-1p` と `pip install fonttools brotli`
# 実行：python3 tools/fonts.py
import glob, os, re, sys, tempfile
G=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); NM=os.path.join(G,'node_modules','@fontsource'); TMP=tempfile.mkdtemp()
from fontTools.ttLib import TTFont
from fontTools import subset
from fontTools.merge import Merger
src=''.join(open(f,encoding='utf8').read() for f in glob.glob(G+'/*.js')+[G+'/index.html'])
chars=set(ord(c) for c in src if ord(c)>=32)|set(range(32,127))|set(range(0x3041,0x3097))|set(range(0x30a1,0x30fb))|set(range(0xff01,0xff5f))|{0x3000,0x3001,0x3002,0x30fc,0x300c,0x300d}
out=os.path.join(G,'fonts'); os.makedirs(out,exist_ok=True)
for fam,pat,name in [('dotgothic16',NM+'/dotgothic16/files/dotgothic16-*-400-normal.woff2','dot'),
                     ('mplus500',NM+'/m-plus-1p/files/m-plus-1p-*-500-normal.woff2','mp500'),
                     ('mplus800',NM+'/m-plus-1p/files/m-plus-1p-*-800-normal.woff2','mp800')]:
    parts=[]; got=set()
    for f in sorted(glob.glob(pat)):
        if re.search(r'-(latin|latin-ext|cyrillic|vietnamese|greek)-',f) : pass
        t=TTFont(f); cm=set(t.getBestCmap().keys()); need=(cm&chars)-got
        if not need: continue
        opt=subset.Options(); opt.flavor=None; opt.layout_features=['*']; opt.notdef_outline=True
        s=subset.Subsetter(opt); s.populate(unicodes=need); s.subset(t)
        p=f'{TMP}/{name}-{len(parts)}.ttf'; t.flavor=None; t.save(p); parts.append(p); got|=need
    print(fam, len(parts),'parts', len(got),'chars of',len(chars), 'missing sample', ''.join(chr(c) for c in sorted(chars-got)[:40]))
    if len(parts)>1:
        m=Merger(); f=m.merge(parts)
    else: f=TTFont(parts[0])
    f.flavor='woff2'; f.save(f'{out}/{name}.woff2'); print(name, os.path.getsize(f'{out}/{name}.woff2'))
