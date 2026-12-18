S=${MOCKUP_WORK:?set MOCKUP_WORK}
# planches : une page d'iframes par rangée
python3 - <<'P'
import json
import os; S=os.environ['MOCKUP_WORK']+'/'
i=json.load(open(S+'canvas/project/canvas.json')); rows={}
for k,b in i['boards'].items():
    if b.get('page')=='parcours': rows.setdefault(b['y'],[]).append(k)
for n,(y,ks) in enumerate(sorted(rows.items()),1):
    open(S+f'canvas/project/row{n}.html','w').write('<body style="margin:0;background:#777;display:flex;gap:12px">'+''.join(f'<iframe src="{k}" style="border:0;width:390px;height:844px;flex:none"></iframe>' for k in ks))
P
for n in 1 2 3 4 5 6; do google-chrome --headless=new --disable-gpu --no-first-run --user-data-dir=$S/chrome --allow-file-access-from-files --hide-scrollbars --window-size=2412,844 --virtual-time-budget=3500 --screenshot=$S/shots/row$n.png file://$S/canvas/project/row$n.html >/dev/null 2>&1; done; ls $S/shots
