import json, pathlib
OUT = pathlib.Path(__import__('os').environ['MOCKUP_DIR'])
BG, INK, SOFT, MUTE, LINE, CARD = '#141210', '#f4f1ec', '#c3bdb4', '#a39d94', '#2e2a26', '#1e1b18'
COV = {
 'orange': 'radial-gradient(circle at 30% 30%, #f2a65a 0, #c2552d 35%, #3a1420 80%)',
 'teal': 'linear-gradient(140deg, #3aa39b, #0e2f3a 70%)',
 'sand': 'linear-gradient(200deg, #d8c9a3, #6b5a3a 80%)',
 'blue': 'linear-gradient(160deg, #8fa3c7, #2b3550 75%)',
 'pink': 'linear-gradient(160deg, #e0577f, #2a1240 75%)',
 'violet': 'linear-gradient(140deg, #6a4c93, #1d1530)',
 'green': 'linear-gradient(140deg, #2d8a6e, #0f2b22)',
 'gold': 'linear-gradient(140deg, #c9b37a, #4a3d22)',
 'sea': 'linear-gradient(140deg, #3a7fa0, #12263a)',
}
HEAD = '''<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<title>%s</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;800&amp;display=swap" rel="stylesheet">
<style>
body{margin:0}
::placeholder{color:#a39d94;opacity:1}
a{color:inherit}a:hover{opacity:.85}
button{font:inherit;cursor:pointer}
button:focus-visible,a:focus-visible,input:focus-visible,textarea:focus-visible{outline:2px solid currentColor;outline-offset:2px}
@keyframes mfind{0%%{transform:translateX(-100%%)}100%%{transform:translateX(260%%)}}
@keyframes mfshake{0%%,100%%{transform:translateX(0)}15%%{transform:translateX(-7px)}30%%{transform:translateX(7px)}45%%{transform:translateX(-5px)}60%%{transform:translateX(5px)}75%%{transform:translateX(-2px)}}
@media (prefers-reduced-motion: reduce){[data-anim]{animation:none !important;transform:none !important}}
</style>
</helmet>
'''
TAIL = '''
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":390,"height":844}}'>
class Component extends DCLogic {
%s
}
</script>
</body>
</html>
'''
NOJS = '  renderVals() { return {}; }'
SVG = '<svg style="flex: none" width="%d" height="%d" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">%s</svg>'
P = {
 'disc': '<circle cx="12" cy="12" r="9"></circle><path d="M15.5 8.5l-2 5-5 2 2-5z"></path>',
 'rate': '<path d="M4 19h16M7 19v-7M12 19V5M17 19v-10"></path>',
 'prof': '<path d="M3 12h2l2-6 3 12 3-9 2 5 2-2h4"></path>',
 'acc': '<circle cx="12" cy="8" r="4"></circle><path d="M4 20c1.5-4 4.5-6 8-6s6.5 2 8 6"></path>',
 'list': '<path d="M4 7h10M4 12h10M4 17h6M18 18V8l3 1.500"></path><circle cx="16" cy="18" r="2"></circle>',
 'play': '<path d="M8 5l11 7-11 7z"></path>',
 'pause': '<path d="M9 5v14M15 5v14"></path>',
 'stats': '<path d="M4 6h16M4 12h11M4 18h6"></path>',
 'next': '<path d="M9 5l7 7-7 7"></path>',
 'back': '<path d="M15 5l-7 7 7 7"></path>',
 'check': '<path d="M5 12.5l4.5 4.500L19 7.500"></path>',
 'mail': '<rect x="3" y="5" width="18" height="14" rx="3"></rect><path d="M4 8l8 5.500L20 8"></path>',
 'file': '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"></path><path d="M14 3v5h5M12 18v-6M9.500 14.500L12 12l2.500 2.500"></path>',
 'bell': '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.500 2h-15zM10 21h4"></path>',
 'share': '<path d="M12 15V4M8.500 7L12 3.500 15.500 7M7 11H5.500v9.500h13V11H17"></path>',
 'plus': '<rect x="4" y="4" width="16" height="16" rx="4"></rect><path d="M12 8.500v7M8.500 12h7"></path>',
 'phone': '<rect x="7" y="3" width="10" height="18" rx="2.500"></rect><path d="M11 18h2"></path>',
 'warn': '<circle cx="12" cy="12" r="9"></circle><path d="M12 7.500v5.500M12 16.500v.01"></path>',
}
def ic(n, s=24): return SVG % (s, s, P[n])
GREEN = '#6fcf8a'
def spot(n, ok=False): return f'<div style="width: 72px; height: 72px; border-radius: 36px; flex: none; align-self: center; margin-bottom: 14px; background: {GREEN if ok else LINE}; color: {BG if ok else INK}; display: flex; align-items: center; justify-content: center">{ic(n, 32)}</div>'
def done(): return spot('check', True)
# a running job gives no progress figure: a bar that moves towards no value (static under Reduce Motion)
def bar(label): return f'<div role="progressbar" aria-label="{label}" style="align-self: center; width: 200px; height: 6px; border-radius: 3px; overflow: hidden; background: #4a443d"><div data-anim="1" style="width: 40%; height: 6px; border-radius: 3px; background: {INK}; animation: mfind 1.6s ease-in-out infinite"></div></div>'
# a step with a count (the periods of a build, the tracks of an import) draws a real bar
def meter(label, v): return f'<div role="progressbar" aria-label="{label}" aria-valuenow="{v}" aria-valuemin="0" aria-valuemax="100" style="align-self: stretch; height: 6px; border-radius: 3px; background: #4a443d"><div style="width: {v}%; height: 6px; border-radius: 3px; background: {INK}"></div></div>'
def hc(t, d='', s=32, d2=''):
    return f'<div style="display: flex; flex-direction: column; gap: 10px; margin-bottom: 18px; text-align: center">{h1(t, s)}{p(d) if d else ""}{p(d2, 15) if d2 else ""}</div>'

def level(v): return '#6fcf8a' if v < 40 else '#f2cf4a' if v < 60 else '#f29a4a' if v < 80 else '#e5534b'
def pill(v, over=False):
    c = level(v)
    return f'''<a href="V1-Budget.dc.html" aria-label="Budget IA de la semaine : {v} % utilisé. Détails" style="box-sizing: border-box; text-decoration: none; display: flex; flex-direction: column; justify-content: center; gap: 5px; height: 44px; padding: 0 14px; border-radius: 22px; border: 0; background: {'rgba(0,0,0,0.32)' if over else '#2a2622'}; color: #ffffff; font-size: 14px">
<span style="display: flex; align-items: center; gap: 8px"><span style="width: 9px; height: 9px; border-radius: 5px; background: {c}"></span>IA {v} %</span>
<span style="display: block; width: 72px; height: 4px; border-radius: 2px; background: rgba(255,255,255,0.28)"><span style="display: block; width: {v}%; height: 4px; border-radius: 2px; background: {c}"></span></span>
</a>'''

TABS = [('disc','Découvrir'),('rate','Noter'),('prof','Profil'),('stats','Stats'),('acc','Compte')]
def nav(active, links, over=False, badge=None):
    bg, ln, off = ('rgba(0,0,0,0.35)','rgba(255,255,255,0.12)','rgba(255,255,255,0.75)') if over else (BG, LINE, MUTE)
    s = f'<nav aria-label="Navigation" style="height: 76px; flex: none; background: {bg}; border-top: 1px solid {ln}; display: grid; grid-template-columns: repeat({len(TABS)}, minmax(0, 1fr)); font-size: 12px">\n'
    for i,(k,l) in enumerate(TABS):
        on = i == active
        b = '<span style="position: absolute; top: 12px; left: 47px; width: 10px; height: 10px; border-radius: 5px; background: #f2a65a"></span>' if badge == i else ''
        if links[i] == '#':
            s += f'<span aria-disabled="true" style="position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; color: {off}; opacity: 0.4">{ic(k)}{l}<span style="position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%)">, bientôt</span></span>\n'
            continue
        s += f'<a href="{links[i]}"{" aria-current=" + chr(34) + "page" + chr(34) if on else ""} style="position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; color: {"#ffffff" if on else off}; text-decoration: none; font-weight: {600 if on else 400}">{ic(k)}{l}{b}</a>\n'
    return s + '</nav>'

def btn(label, href, kind='main', extra=''):
    st = {'main': f'background: #ffffff; color: #1a1613; border: 0', 'ghost': f'background: transparent; color: {INK}; border: 1px solid #5a534b', 'text': f'background: transparent; color: {INK}; border: 0; text-decoration: underline; text-underline-offset: 3px'}[kind]
    w = 400 if kind == 'text' else 600
    d = '' if kind == 'text' else 'text-decoration: none; '
    return f'<a href="{href}" style="box-sizing: border-box; min-height: {44 if kind=="text" else 52}px; border-radius: 26px; {st}; {d}font-size: 16px; font-weight: {w}; display: flex; align-items: center; justify-content: center; text-align: center; padding: 0 18px{extra}">{label}</a>'
# a paid button says so in fixed text, with no figure (owner, 2026-12-25)
def cost(l, more=False): return f'<span style="display: flex; flex-direction: column; gap: 1px; line-height: 1.25"><span>{l}</span><span style="font-size: 13px; font-weight: 400">utilise {"une plus grande part de " if more else ""}votre budget IA</span></span>'
def root(inner, bg=BG): return f'<div style="width: 390px; height: 844px; box-sizing: border-box; overflow: hidden; position: relative; display: flex; flex-direction: column; font-family: Figtree, system-ui, sans-serif; background: {bg}; color: {INK}">\n{inner}\n</div>'
def backbar(label, href, v=None):
    p = pill(v) if v is not None else ''
    return f'<div style="flex: none; display: flex; align-items: center; justify-content: space-between; padding: 18px 22px 0"><a href="{href}" style="display: flex; align-items: center; gap: 4px; height: 44px; margin-left: -6px; text-decoration: none; font-size: 16px">{ic("back",20)}{label}</a>{p}</div>'
def h1(t, s=32): return f'<h1 style="margin: 0; font-size: {s}px; font-weight: 800; line-height: 1.12; text-wrap: balance">{t}</h1>'
def p(t, s=16, c=SOFT): return f'<p style="margin: 0; font-size: {s}px; line-height: 1.5; color: {c}; text-wrap: pretty">{t}</p>'
def field(label, typ, id, val='', ph='', hint='', auto=''):
    v = f' defaultValue="{val}"' if val else ''
    h = f'<div style="font-size: 14px; color: {SOFT}">{hint}</div>' if hint else ''
    return f'<div style="display: flex; flex-direction: column; gap: 8px"><label for="{id}" style="font-size: 15px; font-weight: 600">{label}</label><input id="{id}" type="{typ}"{v} placeholder="{ph}" autocomplete="{auto}" style="box-sizing: border-box; width: 100%; height: 52px; border-radius: 26px; border: 1px solid #6a625a; background: {CARD}; color: {INK}; font: inherit; font-size: 16px; padding: 0 20px">{h}</div>'
def mock(label, href): return f'<a href="{href}" style="box-sizing: border-box; min-height: 48px; border-radius: 12px; border: 1px dashed #7d756b; color: {SOFT}; text-decoration: none; font-size: 14px; display: flex; align-items: center; justify-content: center; text-align: center; padding: 6px 14px">Maquette seulement : {label}</a>'
def page(body, foot='', bar='', navs='', top=False):
    f = f'<div style="flex: none; display: flex; flex-direction: column; gap: 8px; padding: 12px 22px 24px">{foot}</div>' if foot else ''
    m = '0' if top else 'auto 0'
    return root(f'{bar}<div style="flex: 1; min-height: 0; overflow-y: auto; display: flex; flex-direction: column; padding: 24px 22px 12px"><div style="margin: {m}; display: flex; flex-direction: column; gap: 22px">{body}</div></div>{f}{navs}')
def wr(name, title, html, js=NOJS, w=390, h=844, css=''):
    head = (HEAD % title).replace('</style>', css + '</style>') if css else HEAD % title
    (OUT / f'V1-{name}.dc.html').write_text(head + html + (TAIL % js).replace('"width":390,"height":844', f'"width":{w},"height":{h}'))
L = lambda n: f'V1-{n}.dc.html'

def steps(cur, running=False, ends=None, pct=None):
    names = [('Votre historique', 'Le fichier de vos écoutes Spotify'), ('Votre profil', 'Ce que vos écoutes disent de vous'), ('Votre première playlist', 'Des artistes que vous ne connaissez pas')]
    ends = ends or {}
    s = f'<div style="display: flex; flex-direction: column; gap: 4px">'
    for i,(n,d) in enumerate(names):
        d = ends.get(i, d)
        if i < cur: m = f'<span style="width: 32px; height: 32px; border-radius: 16px; flex: none; background: {LINE}; color: {INK}; display: flex; align-items: center; justify-content: center">{ic("check",18)}</span>'
        elif i == cur and running: m = f'<span style="width: 32px; height: 32px; box-sizing: border-box; border-radius: 16px; flex: none; border: 3px solid #4a443d; border-top-color: {INK}"></span>'
        elif i == cur: m = f'<span style="width: 32px; height: 32px; border-radius: 16px; flex: none; background: {INK}; color: {BG}; display: flex; align-items: center; justify-content: center; font-size: 15px; font-weight: 800">{i+1}</span>'
        else: m = f'<span style="width: 32px; height: 32px; box-sizing: border-box; border-radius: 16px; flex: none; border: 1px solid #5a534b; color: {MUTE}; display: flex; align-items: center; justify-content: center; font-size: 15px">{i+1}</span>'
        c = INK if i <= cur else MUTE
        s += f'<div style="display: flex; gap: 14px; align-items: center; min-height: 56px">{m}<div style="display: flex; flex-direction: column; gap: 2px"><div style="font-size: 16px; font-weight: 600; color: {c}">{n}</div><div style="font-size: 14px; color: {MUTE if i!=cur else SOFT}">{d}</div></div></div>'
        if i == cur and pct is not None: s += f'<div style="display: flex; padding: 2px 0 10px 46px"><div style="flex: 1">{meter(n, pct)}</div></div>'
    return s + '</div>'

def home(v, intro, step_html, foot, links, badge=None):
    body = f'''<div style="display: flex; align-items: center; justify-content: space-between">{h1("Découvrir")}{pill(v)}</div>
{intro}
<div style="border: 1px solid {LINE}; background: {CARD}; border-radius: 22px; padding: 16px 18px; display: flex; flex-direction: column; gap: 14px">{step_html}</div>'''
    return root(f'<div style="flex: 1; min-height: 0; overflow-y: auto; display: flex; flex-direction: column; gap: 22px; padding: 24px 22px">{body}</div><div style="flex: none; padding: 12px 22px 16px">{foot}</div>{nav(0, links, badge=badge)}')
def stack(*x): return '<div style="display: flex; flex-direction: column; gap: 10px">' + ''.join(x) + '</div>'
def lead(t, d): return f'<div style="display: flex; flex-direction: column; gap: 8px; text-align: center"><h2 style="margin: 0; font-size: 24px; font-weight: 800; line-height: 1.15; text-wrap: balance">{t}</h2>{p(d)}</div>'

# ---- tabs per stage
A = [L('AccueilDepart'), L('NoterVide'), L('ProfilVide'), L('StatsVide'), L('Compte')]
B = [L('AccueilProfil'), L('NoterVideBientot'), L('ProfilEnCours'), L('Stats'), L('Compte')]
C = [L('AccueilProfilPret'), L('NoterVideBientot'), L('Profil'), L('Stats'), L('Compte')]
D = [L('AccueilPlaylist'), L('NoterPrecis'), L('Profil'), L('Stats'), L('Compte')]
at = lambda t, i, n: [L(n) if j == i else x for j, x in enumerate(t)]

# ---- 1. entrer
tiles = ['orange','teal','pink','sand','blue','violet','gold','green']
mosaic = '<div aria-hidden="true" style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px">' + ''.join(f'<div style="aspect-ratio: 1 / 1; border-radius: 4px; background: {COV[t]}"></div>' for t in tiles) + '</div>'
wr('Connexion', 'Connexion', page(f'''{mosaic}
{hc("MuseFlow", "Vos écoutes vous mènent à de nouveaux artistes.", 38)}
{field("Email", "email", "email", ph="vous@exemple.fr", auto="email")}
{field("Mot de passe", "password", "mdp", auto="current-password")}
{stack(btn("Se connecter", L("AccueilPlaylist")), btn("Mot de passe oublié ?", "#", "text"))}''',
 btn("Créer un compte", L("Inscription"), "ghost"), top=True))

wr('Inscription', 'Créer un compte', page(f'''{hc("Créer un compte", "Donnez votre email : on vous envoie un lien pour choisir votre mot de passe.")}
{field("Email", "email", "email2", ph="vous@exemple.fr", auto="email")}
<div style="display: flex; align-items: center; justify-content: space-between; gap: 12px; border-top: 1px solid {LINE}; padding-top: 14px"><div style="display: flex; flex-direction: column; gap: 2px"><div style="font-size: 15px; font-weight: 600">Langue : français</div><div style="font-size: 14px; color: {SOFT}">Celle de l'app, des emails et de votre profil</div></div><button style="height: 44px; padding: 0 16px; border-radius: 22px; border: 1px solid #5a534b; background: transparent; color: {INK}; font-size: 15px">Changer</button></div>''',
 btn("Recevoir le lien", L("EmailEnvoye")), backbar("Connexion", L("Connexion"))))

wr('EmailEnvoye', 'Regardez vos emails', page(f'''{hc("Regardez vos emails", "Un message vient de partir vers <strong style='color: #f4f1ec'>lea@exemple.fr</strong>. Ouvrez son lien pour choisir votre mot de passe : il marche pendant 24 heures.".replace("'", '"'), d2="Rien reçu ? Regardez dans les indésirables, ou renvoyez-le.")}''',
 btn("Renvoyer l'email", "#", "ghost") + btn("Changer d'adresse", L("Inscription"), "text") + mock("ouvrir le lien de l'email", L("MotDePasse")), backbar("Retour", L("Inscription"))))

wr('MotDePasse', 'Choisir un mot de passe', page(f'''<div style="padding-top: 20px">{hc("Choisissez un mot de passe", "C'est la dernière étape. Votre session restera ouverte sur ce téléphone.")}</div>
{field("Mot de passe", "password", "mdp2", hint="8 caractères au moins", auto="new-password")}''',
 btn("Créer mon compte", L("Spotify"))))

def spotify(notice, label, nxt):
    it = [('list','Créer vos playlists','Elles arrivent dans votre bibliothèque Spotify.'),('play','Lancer un titre','Vous l\'écoutez et le notez sans quitter MuseFlow.'),('warn','Il faut Spotify Premium','Sans lui, la lecture depuis l\'app ne marche pas.')]
    rows = ''.join(f'<div style="display: flex; gap: 14px"><div style="width: 24px; flex: none; color: {SOFT}; padding-top: 1px">{ic(k)}</div><div style="display: flex; flex-direction: column; gap: 2px"><div style="font-size: 16px; font-weight: 600">{t}</div><div style="font-size: 15px; line-height: 1.4; color: {SOFT}">{d}</div></div></div>' for k,t,d in it)
    return page(f'''<div style="padding-top: 20px">{hc("Connectez Spotify", "MuseFlow a besoin de votre compte Spotify pour fonctionner.")}</div>{notice}
<div style="display: flex; flex-direction: column; gap: 20px">{rows}</div>
{p("Spotify vous demandera votre accord sur sa propre page. MuseFlow ne voit jamais votre mot de passe.", 15)}''',
 btn(label, nxt) + btn("Se déconnecter", L("Connexion"), "text"))
wr('Spotify', 'Connecter Spotify', spotify('', 'Continuer vers Spotify', L('AccueilDepart')))
wr('SpotifyRefus', 'Spotify non connecté', spotify(f'<div role="alert" data-anim="1" style="margin: 6px 0; border: 1px solid #e58a5f; background: rgba(229, 138, 95, 0.16); border-radius: 22px; padding: 18px 20px; display: flex; flex-direction: column; gap: 6px; animation: mfshake 0.7s ease-in-out 0.3s 3"><div style="font-size: 16px; font-weight: 600">La connexion n\'a pas abouti</div><div style="font-size: 15px; line-height: 1.4; color: #e9e3da">L\'accord a été refusé ou a expiré. Rien n\'est perdu, recommencez.</div></div>', 'Réessayer', L('AccueilDepart')))

# ---- 2. historique
wr('AccueilDepart', 'Découvrir, premier jour', home(0, lead("Commençons par vos écoutes", "Trois étapes jusqu'à votre première playlist. La première demande un fichier à Spotify."), steps(0),
 stack(btn("J'ai mon fichier Spotify", L("Importer")), btn("Comment l'obtenir ?", L("DemanderHistorique"), "ghost")), at(A,0,'AccueilDepart')))

st = [("Ouvrez la page de confidentialité de Spotify","Rubrique « Télécharger vos données »."),("Cochez « Historique de streaming étendu »","Pas « Données du compte » : il ne contient que la dernière année."),("Confirmez dans l'email de Spotify","Sans cela, la demande ne part pas."),("Attendez l'email avec le fichier","Jusqu'à 30 jours, souvent bien moins. Gardez le ZIP tel quel.")]
lst = ''.join(f'<li style="display: flex; gap: 14px"><span style="width: 32px; height: 32px; border-radius: 16px; flex: none; background: {LINE}; display: flex; align-items: center; justify-content: center; font-size: 15px; font-weight: 800">{i+1}</span><span style="display: flex; flex-direction: column; gap: 3px; padding-top: 4px"><span style="font-size: 16px; font-weight: 600; line-height: 1.3">{t}</span><span style="font-size: 15px; line-height: 1.4; color: {SOFT}">{d}</span></span></li>' for i,(t,d) in enumerate(st))
wr('DemanderHistorique', "Demander l'historique", page(f'''{hc("Demander votre historique", "Seul Spotify détient toutes vos écoutes, et il ne les donne qu'à vous.", 30)}
<ol style="margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 20px">{lst}</ol>''',
 btn("Ouvrir la page de Spotify", "https://www.spotify.com/account/privacy/") + btn("J'ai reçu le fichier", L("Importer"), "ghost"), backbar("Découvrir", L("AccueilDepart"), 0)))

imp = root(f'''{backbar("Découvrir", L("AccueilDepart"), 0)}
<div style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: center; gap: 22px; padding: 24px 22px 12px">
{hc("Importer votre historique", s=30)}
<sc-if value="{{{{vide}}}}" hint-placeholder-val="{{{{ true }}}}">
<button onClick="{{{{choisir}}}}" style="min-height: 190px; border-radius: 22px; border: 2px dashed #6a625a; background: {CARD}; color: {INK}; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; padding: 20px">{ic("file",40)}<span style="font-size: 18px; font-weight: 600">Choisir le fichier ZIP</span><span style="font-size: 14px; color: {SOFT}">Celui de Spotify, sans le décompresser.<br>100 Mo au plus.</span></button>
</sc-if>
<sc-if value="{{{{choisi}}}}" hint-placeholder-val="{{{{ false }}}}">
<div style="box-sizing: border-box; min-height: 190px; border-radius: 22px; border: 1px solid {LINE}; background: {CARD}; padding: 20px; display: flex; flex-direction: column; justify-content: center; gap: 16px">
<div style="display: flex; gap: 14px; align-items: center">{ic("file",32)}<div style="display: flex; flex-direction: column; gap: 2px; min-width: 0"><div style="font-size: 16px; font-weight: 600">my_spotify_data.zip</div><div style="font-size: 14px; color: {SOFT}">{{{{etat}}}}</div></div></div>
<div role="progressbar" aria-label="Envoi du fichier" aria-valuenow="{{{{pct}}}}" style="height: 6px; border-radius: 3px; background: #4a443d"><div style="width: {{{{pct}}}}%; height: 6px; border-radius: 3px; background: {INK}"></div></div>
<div style="font-size: 15px; line-height: 1.4; color: {SOFT}">{{{{conseil}}}}</div>
</div>
</sc-if>
<div style="display: flex; flex-direction: column; gap: 6px">
<div style="font-size: 16px; font-weight: 600">Ce que MuseFlow y lit</div>
{p("Le titre, l'artiste, l'album, la date et la durée de chaque écoute. Ni votre adresse IP, ni votre pays, ni vos appareils.", 15)}
</div>
</div>
<div style="flex: none; min-height: 60px; padding: 12px 22px 24px"><sc-if value="{{{{fini}}}}" hint-placeholder-val="{{{{ false }}}}">{btn("Continuer", L("Prevenir"))}</sc-if></div>''')
wr('Importer', "Importer l'historique", imp, '''  componentWillUnmount() { clearInterval(this.timer); }
  renderVals() {
    const pct = this.state && this.state.pct !== undefined ? this.state.pct : null;
    const fini = pct === 100;
    return { vide: pct === null, choisi: pct !== null, fini, pct: pct || 0,
      etat: fini ? '18 Mo · envoyé' : '18 Mo · ' + (pct || 0) + ' % envoyés',
      conseil: fini ? "C'est bon, vous pouvez fermer l'app : la suite se passe sans vous." : "Gardez l'app ouverte jusqu'à la fin de l'envoi.",
      choisir: () => { clearInterval(this.timer); this.setState({ pct: 0 });
        this.timer = setInterval(() => { const n = Math.min(100, (this.state.pct || 0) + 10); if (n === 100) clearInterval(this.timer); this.setState({ pct: n }); }, 250); } };
  }''')

wr('Prevenir', 'Être prévenu', page(f'''<div style="padding-top: 48px; display: flex; flex-direction: column; gap: 22px">{spot("bell")}{hc("On vous prévient quand c'est prêt ?", "La lecture de votre historique peut prendre un moment. Continuez votre journée : une notification vous dira quand revenir.", d2="Une par travail terminé, jamais de publicité. Vous pourrez changer d'avis dans l'onglet Compte.")}</div>''',
 btn("Oui, me prévenir", L("AccueilImport")) + btn("Non merci", L("AccueilImport"), "text") + mock("la même étape sur iPhone", L("IPhone"))))

ip = [('share','Touchez Partager','Dans la barre de Safari.'),('plus',"Choisissez « Sur l'écran d'accueil »",'Plus bas dans la liste, puis Ajouter.'),('phone',"Ouvrez MuseFlow depuis son icône","Reconnectez-vous une fois, puis acceptez les notifications.")]
ipr = ''.join(f'<li style="display: flex; gap: 16px; align-items: center; min-height: 72px; border: 1px solid {LINE}; background: {CARD}; border-radius: 22px; padding: 10px 18px">{ic(k,28)}<span style="display: flex; flex-direction: column; gap: 3px"><span style="font-size: 16px; font-weight: 600; line-height: 1.3">{t}</span><span style="font-size: 14px; line-height: 1.4; color: {SOFT}">{d}</span></span></li>' for k,t,d in ip)
wr('IPhone', "Sur iPhone : l'écran d'accueil", page(f'''<div style="padding-top: 20px">{hc("Ajoutez MuseFlow à votre écran d'accueil", "Sur iPhone, c'est la condition pour recevoir la notification. Votre import continue pendant ce temps.", 30)}</div>
<ol style="margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 12px">{ipr}</ol>''',
 btn("C'est fait", L("AccueilImport")) + btn("Plus tard", L("AccueilImport"), "text")))

wr('AccueilImport', 'Découvrir, import en cours', home(0, lead("Votre historique s'importe", "Continuez votre journée, on vous prévient quand c'est prêt."), steps(0, True, {0:"1 240 titres enregistrés sur 3 214"}, 39),
 mock("l'import se termine", L("AccueilImporte")), at(A,0,'AccueilImport')))

# ---- 3. profil
wr('AccueilImporte', 'Découvrir, historique importé', home(13, lead("3 214 titres retrouvés", "Et 41 870 écoutes. L'IA peut maintenant les lire et dresser votre profil."), steps(1, False, {0:"Importé aujourd'hui"}),
 btn(cost("Construire mon profil", True), L("ConstruireProfil")), at(A,0,'AccueilImporte')))

wr('ConstruireProfil', 'Construire le profil', page(f'''{hc("Construire votre profil", "L'IA relit vos écoutes époque par époque, puis raconte comment votre goût a changé. Vos prochaines playlists partent de là.", 30)}
{field("Nom du profil", "text", "nomprofil", val="Mon profil", hint="Gardez-le, ou donnez-lui un nom à vous.")}
<div style="border: 1px solid {LINE}; background: {CARD}; border-radius: 22px; padding: 16px 18px; display: flex; flex-direction: column; gap: 10px">
<div style="display: flex; justify-content: space-between; gap: 12px; font-size: 16px; font-weight: 600"><span>Budget IA de la semaine</span><span>13 % utilisé</span></div>
<div style="height: 6px; border-radius: 3px; background: #4a443d"><div style="width: 13%; height: 6px; border-radius: 3px; background: #6fcf8a"></div></div>
<div style="font-size: 14px; line-height: 1.45; color: {SOFT}">C'est l'action la plus chère de l'app : à peu près autant que 4 playlists. Le budget repart de zéro chaque lundi.</div>
<a href="{L('Budget')}" style="align-self: flex-start; min-height: 44px; display: flex; align-items: center; font-size: 15px; font-weight: 600; text-underline-offset: 3px">Comment marche le budget ?</a>
</div>''', btn("Lancer la construction", L("AccueilProfil")), backbar("Découvrir", L("AccueilImporte"), 13)))

wr('AccueilProfil', 'Découvrir, profil en construction', home(17, lead("Votre profil se construit", "Continuez votre journée, on vous prévient quand c'est prêt."), steps(1, True, {0:"3 214 titres", 1:"Époque 3 sur 8"}, 38),
 mock("le profil est prêt", L("AccueilProfilPret")), B))

band = 'linear-gradient(180deg, #8a3a22, #3a1812)'
wr('AccueilProfilPret', 'Découvrir, profil prêt', root(f'''<div style="flex: 1; min-height: 0; overflow-y: auto">
<div style="background: {band}; padding: 24px 22px 26px; display: flex; flex-direction: column; gap: 18px">
<div style="display: flex; align-items: center; justify-content: space-between">{h1("Découvrir")}{pill(24, True)}</div>
<div style="display: flex; flex-direction: column; gap: 8px"><div style="font-size: 14px; color: #f1d7c8">Votre profil est prêt</div>
<h2 style="margin: 0; font-size: 34px; font-weight: 800; line-height: 1.08; text-wrap: balance">L'oreille des nuits lentes</h2>
{p("Des guitares saturées au jazz de fin de soirée : vos écoutes ont ralenti d'année en année, sans jamais perdre le goût des voix cassées.", 16, "#f6e6dc")}</div>
<a href="{L('NouvellePlaylist')}" style="min-height: 52px; border-radius: 26px; background: #ffffff; color: #3a1812; text-decoration: none; font-size: 16px; font-weight: 600; display: flex; align-items: center; justify-content: center; text-align: center; padding: 0 12px">{cost("Créer ma première playlist")}</a>
<a href="{L('Profil')}" style="min-height: 44px; display: flex; align-items: center; justify-content: center; font-size: 16px; color: #f6e6dc; text-underline-offset: 3px">Lire mon profil</a>
</div>
<div style="padding: 22px"><div style="border: 1px solid {LINE}; background: {CARD}; border-radius: 22px; padding: 16px 18px">{steps(2, False, {0:"3 214 titres", 1:"Prêt"})}</div></div>
</div>{nav(0, C, badge=2)}'''))

# ---- 4. playlist
npl = root(f'''{backbar("Découvrir", L("AccueilProfilPret"), 24)}
<div style="flex: 1; min-height: 0; overflow-y: auto; display: flex; flex-direction: column; gap: 22px; padding: 20px 22px 12px">
{hc("Nouvelle playlist", s=30)}
<div style="display: flex; flex-direction: column; gap: 8px"><label for="envie" style="font-size: 15px; font-weight: 600">Une envie ? <span style="font-weight: 400; color: {SOFT}">Facultatif</span></label>
<textarea id="envie" maxLength="500" onInput="{{{{ecrire}}}}" placeholder="Du jazz lent pour une soirée de pluie" style="box-sizing: border-box; width: 100%; height: 88px; resize: none; border-radius: 22px; border: 1px solid #6a625a; background: {CARD}; color: {INK}; font: inherit; font-size: 16px; line-height: 1.4; padding: 14px 20px"></textarea></div>
<div style="display: flex; flex-direction: column; gap: 8px">
<div id="dir" style="font-size: 15px; font-weight: 600">Dans quelle direction ?</div>
<div role="radiogroup" aria-labelledby="dir" style="display: flex; flex-direction: column; gap: 8px">
<sc-for list="{{{{dirs}}}}" as="d" hint-placeholder-count="3">
<button role="radio" aria-checked="{{{{d.on}}}}" onClick="{{{{d.pick}}}}" style="min-height: 64px; border-radius: 22px; border: 1px solid {{{{d.line}}}}; background: {{{{d.bg}}}}; color: {{{{d.fg}}}}; text-align: left; padding: 10px 20px; display: flex; flex-direction: column; justify-content: center; gap: 2px"><span style="font-size: 16px; font-weight: 600">{{{{d.t}}}}</span><span style="font-size: 14px; line-height: 1.35">{{{{d.d}}}}</span></button>
</sc-for></div>
<div style="font-size: 14px; line-height: 1.4; color: {SOFT}">{{{{note}}}}</div></div>
<div style="display: flex; align-items: center; justify-content: space-between"><div style="font-size: 15px; font-weight: 600">Nombre de titres</div>
<div style="display: flex; align-items: center; gap: 6px"><button onClick="{{{{moins}}}}" aria-label="Moins de titres" style="width: 44px; height: 44px; padding: 0; border-radius: 22px; border: 1px solid #5a534b; background: transparent; color: {INK}; font-size: 20px">−</button><span aria-live="polite" style="width: 44px; text-align: center; font-size: 20px; font-weight: 800">{{{{n}}}}</span><button onClick="{{{{plus}}}}" aria-label="Plus de titres" style="width: 44px; height: 44px; padding: 0; border-radius: 22px; border: 1px solid #5a534b; background: transparent; color: {INK}; font-size: 20px">+</button></div></div>
</div>
<div style="flex: none; padding: 12px 22px 24px">{btn(cost("Créer la playlist"), L("Composition"))}</div>''')
wr('NouvellePlaylist', 'Nouvelle playlist', npl, '''  renderVals() {
    const st = Object.assign({ dir: null, envie: '', n: 10 }, this.state || {});
    const cur = st.dir === null && !st.envie ? 0 : st.dir;
    const defs = [['Élargir', 'Des genres cousins des vôtres'], ['Retrouver mes racines', 'Du neuf qui sonne comme vos débuts'], ['Faire le pont', "Entre vos débuts et aujourd'hui"]];
    return { n: st.n, moins: () => this.setState({ n: Math.max(1, st.n - 1) }), plus: () => this.setState({ n: Math.min(30, st.n + 1) }),
      ecrire: (e) => this.setState({ envie: e.target.value.trim() }),
      note: cur === null ? 'Sans direction, la playlist suit seulement votre envie.' : '',
      dirs: defs.map(([t, d], i) => ({ t, d, on: cur === i, pick: () => this.setState({ dir: st.dir === i ? null : i }),
        bg: cur === i ? '#f4f1ec' : 'transparent', fg: cur === i ? '#141210' : '#f4f1ec', line: cur === i ? '#f4f1ec' : '#5a534b' })) };
  }''')

wr('Composition', 'Playlist en préparation', root(f'''<div style="flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 22px; padding: 24px 22px">
<div aria-live="polite" style="display: flex; flex-direction: column; gap: 22px; text-align: center"><h1 style="margin: 0; font-size: 32px; font-weight: 800; line-height: 1.12; text-wrap: balance">{{{{titre}}}}</h1>
<div style="height: 72px; display: flex; align-items: center; justify-content: center">
<sc-if value="{{{{attente}}}}" hint-placeholder-val="{{{{ true }}}}"><div style="display: flex; flex-direction: column; align-items: center; gap: 18px">{bar("Playlist en préparation")}<div style="font-size: 17px; font-weight: 600">{{{{etape}}}}</div></div></sc-if>
<sc-if value="{{{{prete}}}}" hint-placeholder-val="{{{{ false }}}}"><div style="width: 72px; height: 72px; border-radius: 36px; background: {GREEN}; color: {BG}; display: flex; align-items: center; justify-content: center">{ic("check", 32)}</div></sc-if>
</div>
<p style="margin: 0; font-size: 16px; line-height: 1.5; color: {SOFT}; text-wrap: pretty">{{{{texte}}}}</p></div>
</div>
<div style="flex: none; min-height: 116px; box-sizing: border-box; display: flex; flex-direction: column; justify-content: flex-end; gap: 8px; padding: 12px 22px 24px">
<sc-if value="{{{{attente}}}}" hint-placeholder-val="{{{{ true }}}}">{btn("Revenir à Découvrir", L("AccueilProfilPret"), "ghost")}</sc-if>
<sc-if value="{{{{prete}}}}" hint-placeholder-val="{{{{ false }}}}">{btn("Ouvrir la playlist", L("PremierePlaylist"))}</sc-if>
</div>{nav(0, C)}'''), '''  componentDidMount() { this.timer = setInterval(() => { const n = ((this.state && this.state.n) || 0) + 1; if (n > 3) clearInterval(this.timer); this.setState({ n }); }, 1500); }
  componentWillUnmount() { clearInterval(this.timer); }
  renderVals() {
    const n = (this.state && this.state.n) || 0, ok = n > 3;
    const etapes = ["L'IA choisit des artistes pour vous", 'On cherche leurs titres', "L'IA garde les meilleurs", 'On crée la playlist dans Spotify'];
    return { attente: !ok, prete: ok, titre: ok ? "Nuit d'été lente" : 'On compose votre playlist',
      texte: ok ? "10 titres d'artistes que vous ne connaissez pas. Elle est aussi dans votre bibliothèque Spotify." : 'Une petite minute en général. Vous pouvez quitter cet écran.', etape: ok ? '' : etapes[n] };
  }''')

ref = (OUT/'PlaylistSombre.dc.html').read_text()
body = ref[ref.index('</helmet>')+9:ref.index('</x-dc>')]
js = ref[ref.index('class Component extends DCLogic {\n')+len('class Component extends DCLogic {\n'):ref.index('\n}\n</script>')]
def rep(s, a, b, n=1):
    assert s.count(a) >= 1, a
    return s.replace(a, b)
body = rep(body, 'linear-gradient(180deg, #1f6f6a, #12484a)', band)
body = rep(body, COV['teal'], COV['orange'])
body = rep(body, 'Marée basse, jazz modal', "Nuit d'été lente")
body = rep(body, '#d3ece9', '#f1d7c8')
body = rep(body, '20 titres · {{left}}', '10 titres · {{left}}')
body = body[:body.index('<nav')] + nav(0, D) + '\n</div>\n'
i = body.index('<button aria-label="Budget IA'); j = body.index('</button>', i) + 9
body = body[:i] + pill(27, True) + body[j:]
body = rep(body, 'href="Decouvrir.dc.html"', f'href="{L("AccueilPlaylist")}"')
why = f'''<div style="flex: none; padding: 10px 22px 8px; display: flex; flex-direction: column; gap: 8px">
<button onClick="{{{{pourquoi}}}}" aria-expanded="{{{{ouvert}}}}" style="min-height: 44px; padding: 0; border: 0; background: transparent; color: {INK}; text-align: left; font-size: 15px; font-weight: 600; text-decoration: underline; text-underline-offset: 3px">Pourquoi ces titres ?</button>
<sc-if value="{{{{ouvert}}}}" hint-placeholder-val="{{{{ false }}}}">{p("Vos soirées récentes penchent vers le jazz lent et les voix graves. J'ai cherché des artistes voisins, encore absents de votre historique, en gardant un grain un peu rugueux qui rappelle vos débuts.", 15)}</sc-if>
</div>'''
k = body.index('<sc-for list="{{tracks}}"')
body = body[:k] + why + body[k:]
# bouton noter en plein écran, sous l'avis
k = body.index('<div style="flex: 1; min-height: 0; overflow-y: auto')
pre = body[:k].rstrip(); assert pre.endswith('</div>')
body = pre[:-6] + f'<a href="{L("NoterPrecis")}" style="min-height: 48px; border-radius: 24px; background: #ffffff; color: #3a1812; text-decoration: none; font-size: 16px; font-weight: 600; display: flex; align-items: center; justify-content: center">Noter en plein écran</a>\n</div>\n' + body[k:]
js = rep(js, '#12484a', '#3a1812'); js = rep(js, '#1f6f6a', '#8a3a22') ; js = rep(js, "'#1d3b3b'", "'#3a211a'")
tr = [("Les heures bleues","Maëlle Orsini",'orange'),("Braise","Ines Valcourt",'pink'),("Sel","Okonkwo Quartet",'gold'),("Dorian du soir","Léa Marchetti",'violet'),("Contre-courant","Bassin Nord",'green'),("Dernier ferry","Trio Céleste",'sea'),("Velours usé","Sacha Dorn",'sand'),("Minuit moins dix","Ama Delorme",'blue'),("Le bar du port","Vieux Phare",'teal'),("Cendre claire","Noor Attal",'orange')]
a = js.index('const base = ['); b = js.index('];', a) + 2
js = js[:a] + 'const base = ' + json.dumps([{'t':t,'a':x,'s':None,'c':COV[c]} for t,x,c in tr], ensure_ascii=False) + ';' + js[b:]
js = rep(js, 'on: 2, open: 2,', 'on: null, open: null, why: false,')
js = rep(js, 'const n = 6 -', 'const n = 10 -')
js = rep(js, "return { tracks,", "return { tracks, ouvert: st.why, pourquoi: () => this.setState({ why: !st.why }),")
js = rep(js, "left: n + ' à noter'", "left: n ? n + ' à noter' : 'tout est noté'")
body = rep(body, '<div style="flex: 1; min-height: 0; overflow-y: auto; display: flex; flex-direction: column; padding: 6px 0">', '<div style="display: flex; flex-direction: column; padding: 6px 0">')
k = body.index('<div style="flex: none; background: linear'); m = body.index('<nav')
body = body[:k] + '<div style="flex: 1; min-height: 0; overflow-y: auto">\n' + body[k:m] + '</div>\n' + body[m:]
# the playing row: its title is the position bar, "pause" replaces "à noter" as its scores are unfolded below
a = body.index('<button onClick="{{t.play}}"'); b = body.index('</button>', a) + 9
off = body[a:b]
a2 = body.index('<button onClick="{{t.edit}}"'); b2 = body.index('</button>', a2) + 9
rate_btn = body[a2:b2]
body = body[:a] + '<sc-if value="{{t.off}}" hint-placeholder-val="{{ true }}">' + off + rate_btn + """</sc-if>
<sc-if value="{{t.on}}" hint-placeholder-val="{{ false }}"><span style="width: 44px; height: 44px; border-radius: 4px; flex: none; background: {{t.c}}"></span>
<div class="seek" style="position: relative; flex: 1; min-width: 0; height: 48px; border-radius: 10px; overflow: hidden; background: rgba(255,255,255,0.1)">
<div aria-hidden="true" style="position: absolute; left: 0; top: 0; bottom: 0; width: {{t.pct}}%; box-sizing: border-box; border-right: 2px solid rgba(255,255,255,0.4); background: rgba(255,255,255,0.2)"></div>
<div style="position: relative; height: 48px; box-sizing: border-box; padding: 0 12px; display: flex; flex-direction: column; justify-content: center"><span style="font-size: 15px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">{{t.t}}</span><span style="display: flex; justify-content: space-between; gap: 8px; font-size: 13px; color: #e9e3da"><span style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis">{{t.sub}}</span><span style="flex: none">{{t.temps}}</span></span></div>
<input type="range" min="0" max="228" value="{{t.sec}}" onInput="{{t.seek}}" aria-label="Position dans {{t.t}}" aria-valuetext="{{t.temps}}" style="position: absolute; left: 0; top: 0; width: 100%; height: 48px; margin: 0; opacity: 0; cursor: pointer; touch-action: pan-y">
</div>
<button onClick="{{t.pause}}" aria-label="{{t.pauseLabel}}" style="width: 44px; height: 44px; flex: none; padding: 0; border: 0; border-radius: 22px; background: #ffffff; color: #3a1812; display: flex; align-items: center; justify-content: center"><sc-if value="{{t.joue}}" hint-placeholder-val="{{ true }}">""" + ic('pause', 20) + '</sc-if><sc-if value="{{t.arret}}" hint-placeholder-val="{{ false }}">' + ic('play', 20) + '</sc-if></button></sc-if>' + body[b2:]
body = rep(body, 'background: rgba(255,255,255,0.14); color: #ffffff">{{k.v}}', 'background: {{k.bg}}; color: {{k.fg}}">{{k.v}}')
js = rep(js, "why: false,", "why: false, sec: 0, paused: false,")
js = rep(js, "sub: st.on === i ? 'En lecture · ' + b.a : b.a,", """sub: b.a, on: st.on === i, off: st.on !== i, sec: st.sec, pct: st.sec / 2.28, temps: this.mmss(st.sec) + ' / 3:48',
        joue: !st.paused, arret: st.paused, pauseLabel: st.paused ? 'Lire' : 'Mettre en pause', pause: () => this.setState({ paused: !st.paused }), seek: (e) => this.setState({ sec: Number(e.target.value), paused: false }),""")
js = rep(js, "play: () => this.setState({ on: i, open: s === null ? i : null }),", "play: () => this.setState({ on: i, open: i, sec: 0, paused: false }),")
js = rep(js, "edit: () => this.setState({ open: st.open === i ? null : i, on: i }),", "edit: () => this.setState({ on: i, open: i, sec: 0, paused: false }),")
js = rep(js, "{ given, open: null } : { given, open: next, on: next }", "{ given } : { given, open: next, on: next, sec: 0, paused: false }")
js = rep(js, "({ v, pick: () => rate(i, v) })", "({ v, pick: () => rate(i, v), bg: s === v ? '#ffffff' : 'rgba(255,255,255,0.14)', fg: s === v ? '#3a1812' : '#ffffff' })")
js = """  componentDidMount() { this.clock = setInterval(() => { const st = this.state || {}; if (st.on === undefined || st.on === null || st.paused) return; this.setState(st.sec >= 227 ? { paused: true } : { sec: (st.sec || 0) + 1 }); }, 1000); }
  componentWillUnmount() { clearInterval(this.clock); }
  mmss(s) { return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
""" + js
wr('PremierePlaylist', 'Première playlist', body, js, css='.seek:focus-within{outline:2px solid #ffffff;outline-offset:2px}\n')

wr('AccueilPlaylist', 'Découvrir, une playlist', root(f'''<div style="flex: 1; min-height: 0; overflow-y: auto">
<div style="background: {band}; padding: 24px 22px 22px; display: flex; flex-direction: column; gap: 18px">
<div style="display: flex; align-items: center; justify-content: space-between">{h1("Découvrir")}{pill(27, True)}</div>
<a href="{L('PremierePlaylist')}" style="display: flex; gap: 16px; align-items: center; text-decoration: none"><div style="width: 112px; height: 112px; border-radius: 4px; flex: none; background: {COV['orange']}; box-shadow: 0 12px 30px rgba(0,0,0,0.35)"></div>
<div style="display: flex; flex-direction: column; gap: 6px"><div style="font-size: 13px; color: #f1d7c8">Votre dernière playlist</div><div style="font-size: 22px; font-weight: 800; line-height: 1.15">Nuit d'été lente</div><div style="font-size: 14px; color: #f1d7c8">10 titres à noter</div></div></a>
<a href="{L('NoterPrecis')}" style="height: 48px; border-radius: 24px; background: #ffffff; color: #3a1812; text-decoration: none; font-size: 16px; font-weight: 600; display: flex; align-items: center; justify-content: center">Noter maintenant</a>
</div>
<div style="display: flex; flex-direction: column; gap: 16px; padding: 24px 22px 96px">
<div style="font-size: 16px; font-weight: 600">Vos playlists</div>
<div style="border: 1px solid {LINE}; border-radius: 22px; padding: 18px">{p("Les prochaines s'afficheront ici. Plus vous notez, mieux elles visent.", 15)}</div>
</div></div>
<div style="position: absolute; left: 22px; right: 22px; bottom: 90px">{btn(cost("Nouvelle playlist"), L("NouvellePlaylist"), "ghost", "; background: #2a2622")}</div>
{nav(0, D)}'''))

# ---- 5. noter
ref = (OUT/'NoterEventail.dc.html').read_text()
ebody = ref[ref.index('</helmet>')+9:ref.index('</x-dc>')]
ejs = ref[ref.index('class Component extends DCLogic {\n')+len('class Component extends DCLogic {\n'):ref.index('\n}\n</script>')]
i = ebody.index('<button aria-label="Budget IA'); j = ebody.index('</button>', i) + 9
ebody = ebody[:i] + pill(27, True) + ebody[j:]
i = ebody.index('<nav'); ebody = ebody[:i] + nav(1, at(D,1,'NoterPrecis'), True) + '\n</div>\n'
def mode(other, href):
    return f'<div style="display: flex; align-items: center; justify-content: space-between; padding: 0 22px; font-size: 14px; color: rgba(255,255,255,0.85)"><span>Vos découvertes · {{{{pos}}}} sur 10</span><a href="{L(href)}" style="display: flex; align-items: center; height: 44px">Mode {other}</a></div>'
old = '''<div style="padding: 0 22px; font-size: 14px; color: rgba(255,255,255,0.82)">Nuit d'été lente · {{pos}} sur 9</div>'''
T3 = ejs[ejs.index('  tracks() {'):ejs.index('  go(d)')]
DEEP = {'orange':('#7a2e1c','#3a1410','#1a0c0a'),'teal':('#17595a','#0d3238','#081a1e'),'pink':('#74264a','#351238','#180a1c'),'sand':('#6b5a3a','#352c1c','#17130c'),'blue':('#42507a','#222a42','#0e121e'),'violet':('#4b3570','#251a3c','#100b1a'),'green':('#1f6a53','#0f352a','#071a14'),'gold':('#6a582e','#352b16','#171309'),'sea':('#28607c','#122f42','#08161f')}
ten = json.dumps([{'t':t,'a':x,'c':COV[c],'bg':'linear-gradient(180deg, %s 0, %s 55%%, %s 100%%)' % DEEP[c],'ink':DEEP[c][1]} for t,x,c in tr], ensure_ascii=False)
CORE = '  tracks() { return ' + ten + """; }
  st() { return Object.assign({ i: 0, given: {}, zone: null, dx: 0, dy: 0, paused: false, sec: 0 }, this.state || {}); }
  go(d) { clearTimeout(this.timer); const i = Math.max(0, Math.min(10, this.st().i + d)); this.setState({ i, zone: null, paused: false, dx: 0, dy: 0, sec: 0 }); }
  rate(v) { clearTimeout(this.timer); const st = this.st(); this.setState({ given: Object.assign({}, st.given, { [st.i]: v }) }); this.timer = setTimeout(() => this.go(1), 500); }
  componentDidMount() { this.clock = setInterval(() => { const st = this.st(); if (!st.paused && st.i <= 9) this.setState(st.sec >= 227 ? { paused: true } : { sec: st.sec + 1 }); }, 1000); }
  componentWillUnmount() { clearTimeout(this.timer); clearInterval(this.clock); }
  mmss(s) { return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
  common(st, cur) {
    const n = Object.keys(st.given).length, fin = st.i > 9;
    return { title: cur.t, artist: cur.a, cover: cur.c, bg: fin ? '#141210' : cur.bg, pos: Math.min(10, st.i + 1), encours: !fin, fin,
      finTitre: n === 10 ? 'Tout est noté' : "C'est tout pour l'instant",
      finTexte: n === 10 ? '10 titres de plus. Ce que vous avez aimé, ou pas, guidera votre prochaine playlist.' : n + (n > 1 ? ' titres notés, ' : ' titre noté, ') + (10 - n) + (10 - n > 1 ? ' passés. Les titres passés' : ' passé. Les titres passés') + ' reviendront la prochaine fois.',
      playing: !st.paused, paused: st.paused, sec: st.sec, ecoule: this.mmss(st.sec), duree: this.mmss(228), lu: this.mmss(st.sec) + ' sur ' + this.mmss(228),
      seek: (e) => this.setState({ sec: Number(e.target.value), paused: false }), garde: (e) => e.stopPropagation(), playLabel: st.paused ? 'Lire' : 'Mettre en pause',
      toggle: () => this.setState({ paused: !st.paused }), prev: () => this.go(-1), next: () => this.go(1) };
  }
"""
FIN = f'''<sc-if value="{{{{fin}}}}" hint-placeholder-val="{{{{ false }}}}"><div style="flex: 1; display: flex; flex-direction: column; justify-content: flex-start; gap: 22px; padding: 72px 22px 40px">{done()}<div style="display: flex; flex-direction: column; gap: 8px; text-align: center"><h2 style="margin: 0; font-size: 26px; font-weight: 800; line-height: 1.15">{{{{finTitre}}}}</h2><p style="margin: 0; font-size: 16px; line-height: 1.5; color: {SOFT}">{{{{finTexte}}}}</p></div>{stack(btn(cost("Nouvelle playlist"), L("NouvellePlaylist")), btn("Revoir la playlist", L("PremierePlaylist"), "ghost"))}</div></sc-if>'''
STATE = '<div style="font-size: 13px; color: rgba(255,255,255,0.8)">{{state}}</div>\n'
SEEK = '''<div onPointerDown="{{garde}}" style="display: flex; align-items: center; gap: 12px; margin: -6px 0; font-size: 13px; color: rgba(255,255,255,0.85)"><span style="width: 32px">{{ecoule}}</span><input type="range" min="0" max="228" value="{{sec}}" onInput="{{seek}}" aria-label="Position dans le titre" aria-valuetext="{{lu}}" style="flex: 1; min-width: 0; height: 44px; margin: 0; accent-color: #ffffff"><span style="width: 32px; text-align: right">{{duree}}</span></div>
'''
def wrap_fin(b):
    i = b.index('<div style="display: flex; align-items: center; justify-content: space-between; padding: 0 22px; font-size: 14px'); j = b.index('<nav')
    return b[:i] + '<sc-if value="{{encours}}" hint-placeholder-val="{{ true }}">' + b[i:j] + '</sc-if>\n' + FIN + b[j:]
ebody = rep(ebody, STATE, '')
ebody = rep(ebody, '<div style="position: relative; width: 346px; height: 134px">', SEEK + '<div style="position: relative; width: 346px; height: 134px">')
pbody = rep(ebody, old, mode('Swipe', 'NoterSwipe'))
pbody = rep(pbody, 'padding: 18px 22px 16px', 'padding: 4px 22px 16px')
pjs = CORE + """  renderVals() {
    const st = this.st(), cur = this.tracks()[Math.min(9, st.i)], picked = st.given[st.i];
    const scores = [0,1,2,3,4,5,6,7,8,9,10].map((v) => {
      const top = v < 6, cx = top ? 25 + v * 59.2 : 54.6 + (v - 6) * 59.2, d = (cx - 173) / 148;
      return { v, x: Math.round(cx - 24), y: Math.round((top ? 0 : 60) + 26 * d * d), pick: () => this.rate(v),
        bg: picked === v ? '#ffffff' : 'rgba(255,255,255,0.16)', fg: picked === v ? cur.ink : '#ffffff' };
    });
    return Object.assign(this.common(st, cur), { scores });
  }"""
wr('NoterPrecis', 'Noter, mode Précis', wrap_fin(pbody), pjs)

sbody = rep(ebody, old, mode('Précis', 'NoterPrecis'))
sbody = rep(sbody, 'padding: 18px 22px 16px', 'padding: 4px 22px 16px')
a = sbody.index('<div style="width: 290px'); b = sbody.index('</div>', a) + 6
sbody = sbody[:a] + '''<button onClick="{{milieu}}" aria-label="Entre les deux, note de 4 à 6" style="width: 290px; height: 290px; padding: 0; border: 0; align-self: center; border-radius: 4px; background: {{cover}}; box-shadow: 0 20px 40px rgba(0,0,0,0.4)"></button>
<div style="display: flex; flex-direction: column; gap: 14px; transform: translateX({{dx}}px)">''' + sbody[b:]
sbody = rep(sbody, '<div style="flex: 1; display: flex; flex-direction: column; justify-content: space-between; padding: 4px 22px 16px">', '<div onPointerDown="{{down}}" onPointerMove="{{move}}" onPointerUp="{{up}}" onPointerCancel="{{cancel}}" style="flex: 1; display: flex; flex-direction: column; justify-content: space-between; padding: 4px 22px 16px; touch-action: none">')
a = sbody.index('<div style="position: relative; width: 346px; height: 134px">'); b = sbody.index('</sc-for>\n</div>', a) + len('</sc-for>\n</div>')
sbody = sbody[:a] + '''<div style="height: 134px; display: flex; flex-direction: column; justify-content: center; gap: 12px">
<div aria-live="polite" style="text-align: center; font-size: 15px; color: rgba(255,255,255,0.9)">{{consigne}}</div>
<sc-if value="{{zonesOn}}" hint-placeholder-val="{{ true }}"><div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px">
<sc-for list="{{zones}}" as="z" hint-placeholder-count="3"><button onClick="{{z.pick}}" style="height: 64px; padding: 0 4px; border-radius: 32px; border: 0; background: {{z.bg}}; color: {{z.fg}}; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px"><span style="font-size: 15px; font-weight: 600">{{z.l}}</span><span style="font-size: 13px">{{z.r}}</span></button></sc-for></div></sc-if>
</div>
</div>''' + sbody[b:]
sjs = CORE + '''  aim(dx, dy) { if (dy < -70 && Math.abs(dy) > Math.abs(dx)) return 'up'; if (dx < -60) return 0; if (dx > 60) return 2; return null; }
  renderVals() {
    const st = this.st(), cur = this.tracks()[Math.min(9, st.i)];
    const aim = this.drag ? this.aim(st.dx, st.dy) : null;
    const zone = (z) => this.setState({ zone: z, dx: 0, dy: 0 });
    const defs = [['Pas pour moi', '← · 0 à 3', [0,1,2,3]], ['Entre les deux', 'touchez · 4 à 6', [4,5,6]], ["J'aime", '7 à 10 · →', [7,8,9,10]]];
    const lit = (on) => ({ bg: on ? '#ffffff' : 'rgba(255,255,255,0.16)', fg: on ? cur.ink : '#ffffff' });
    return Object.assign(this.common(st, cur), { dx: st.dx, dy: st.dy,
      zonesOn: true, notesOn: st.zone !== null && st.i <= 9, question: st.zone !== null ? defs[st.zone][0] + ' : quelle note ?' : '', annuler: () => zone(null),
      consigne: aim === 'up' ? 'Lâchez pour passer' : '↑ Vers le haut pour passer',
      zones: defs.map(([l, r], z) => Object.assign({ l, r, pick: () => zone(z) }, lit(aim === z))),
      notes: st.zone === null ? [] : defs[st.zone][2].map((v) => Object.assign({ v, pick: () => this.rate(v) }, { bg: st.given[st.i] === v ? '#ffffff' : '#34302b', fg: st.given[st.i] === v ? cur.ink : '#ffffff' })),
      milieu: () => { if (this.moved) { this.moved = false; return; } zone(1); },
      down: (e) => { this.drag = { x: e.clientX, y: e.clientY }; this.moved = false; },
      move: (e) => { if (!this.drag) return; const r = e.currentTarget.getBoundingClientRect(); const k = r.width / 390 || 1;
        const dx = Math.round((e.clientX - this.drag.x) / k), dy = Math.round(Math.min(0, e.clientY - this.drag.y) / k);
        if (!this.moved && Math.abs(dx) + Math.abs(dy) > 8) { this.moved = true; try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) {} } if (this.moved) this.setState({ dx, dy }); },
      up: () => { if (!this.drag) return; this.drag = null; const a = this.aim(st.dx, st.dy); if (a === 'up') this.go(1); else if (a !== null) zone(a); else this.setState({ dx: 0, dy: 0 }); },
      cancel: () => { this.drag = null; this.setState({ dx: 0, dy: 0 }); } });
  }'''
sbody = rep(sbody, '<div style="width: 390px; height: 844px; box-sizing: border-box; overflow: hidden; display: flex;', '<div style="width: 390px; height: 844px; box-sizing: border-box; overflow: hidden; position: relative; display: flex;')
i = sbody.index('<nav')
sbody = sbody[:i] + '''<sc-if value="{{notesOn}}" hint-placeholder-val="{{ false }}"><div role="dialog" aria-modal="true" aria-labelledby="quelle" style="position: absolute; left: 0; right: 0; top: 0; bottom: 76px; z-index: 2; background: rgba(12, 9, 8, 0.95); display: flex; flex-direction: column; justify-content: center; gap: 14px; padding: 24px 48px">
<div id="quelle" style="text-align: center; font-size: 24px; font-weight: 800; margin-bottom: 10px">{{question}}</div>
<sc-for list="{{notes}}" as="s" hint-placeholder-count="4"><button onClick="{{s.pick}}" aria-label="Note {{s.v}} sur 10" style="height: 72px; padding: 0; border-radius: 36px; border: 0; font-size: 30px; font-weight: 800; background: {{s.bg}}; color: {{s.fg}}">{{s.v}}</button></sc-for>
<button onClick="{{annuler}}" style="height: 48px; margin-top: 6px; padding: 0; border: 0; background: transparent; color: #ffffff; font-size: 16px; text-decoration: underline; text-underline-offset: 3px">Annuler</button>
</div></sc-if>
''' + sbody[i:]
wr('NoterSwipe', 'Noter, mode Swipe', wrap_fin(sbody), sjs)

dark = 'linear-gradient(180deg, #7a2e1c 0, #3a1410 55%, #1a0c0a 100%)'
abody = rep(pbody, mode('Swipe', 'NoterSwipe'), mode('Swipe', 'NoterSwipe'))
a = abody.index('<button onClick="{{toggle}}"'); b = abody.index('</button>', a) + 9
abody = abody[:a] + abody[b:]
abody = rep(abody, SEEK, '')
abody = rep(abody, 'width: 290px; height: 290px;', 'width: 216px; height: 216px;')
a = abody.index('<div style="position: relative; width: 346px; height: 134px">')
abody = abody[:a] + '''<div role="status" style="border-radius: 22px; background: rgba(0,0,0,0.35); padding: 14px 16px; display: flex; align-items: center; gap: 14px"><div style="flex: 1; display: flex; flex-direction: column; gap: 2px"><div style="font-size: 16px; font-weight: 600">Spotify est endormi</div><div style="font-size: 14px; line-height: 1.4; color: rgba(255,255,255,0.85)">Lancez-y un titre, n'importe lequel, puis revenez ici.</div></div><a href="https://open.spotify.com" style="height: 44px; padding: 0 18px; border-radius: 22px; background: #ffffff; color: #3a1410; text-decoration: none; font-size: 15px; font-weight: 600; display: flex; align-items: center">Ouvrir</a></div>
''' + abody[a:]
wr('SansAppareil', 'Aucun appareil Spotify actif', wrap_fin(abody), pjs)

def center(n, t, d, acts, navs, v, ti, top=False):
    j = 'flex-start; padding: 72px 22px 40px' if top else 'center; padding: 12px 22px 40px'
    return root(f'<div style="flex: none; display: flex; align-items: center; justify-content: space-between; padding: 24px 22px 0">{h1(ti)}{pill(v)}</div><div style="flex: 1; display: flex; flex-direction: column; justify-content: {j}; gap: 22px">{n}<div style="display: flex; flex-direction: column; gap: 8px; text-align: center"><h2 style="margin: 0; font-size: 26px; font-weight: 800; line-height: 1.15; text-wrap: balance">{t}</h2>{p(d)}</div>{stack(*acts) if acts else ""}</div>{navs}')
wr('NoterFini', 'Noter, tout est noté', center(done(), "Tout est noté", "10 titres de plus. Ce que vous avez aimé, ou pas, guidera votre prochaine playlist.", [btn(cost("Nouvelle playlist"), L("NouvellePlaylist")), btn("Revoir la playlist", L("PremierePlaylist"), "ghost")], nav(1, at(D,1,'NoterFini')), 27, 'Noter', True))

# ---- 6. onglets
wr('NoterVide', "Noter, avant l'import", center(spot('rate'), "Rien à noter pour l'instant", "Vous noterez ici les titres de vos playlists, de 0 à 10. Il vous manque d'abord votre historique Spotify.", [btn("Importer mon historique", L("Importer"))], nav(1, A), 0, 'Noter'))
wr('NoterVideBientot', 'Noter, avant la première playlist', center(spot('rate'), "Bientôt vos premiers titres", "Vous noterez ici les titres de vos playlists, de 0 à 10. La première se crée dès que votre profil est prêt.", [btn("Voir où ça en est", L("AccueilProfil"), "ghost")], nav(1, at(B,1,'NoterVideBientot')), 17, 'Noter'))
wr('ProfilVide', "Profil, avant l'import", center(spot('prof'), "Votre portrait musical", "Vos époques, vos genres, la façon dont votre goût a bougé. Il se dessine à partir de votre historique Spotify, qui manque encore.", [btn("Importer mon historique", L("Importer"))], nav(2, A), 0, 'Profil'))
wr('StatsVide', "Statistiques, avant l'import", center(spot('stats'), "Vos écoutes en chiffres", "Vos artistes, vos titres et vos genres les plus présents. Tout part de votre historique Spotify, qui manque encore.", [btn("Importer mon historique", L("Importer"))], nav(3, A), 0, 'Statistiques'))
wr('ProfilEnCours', 'Profil en construction', center(spot('prof'), "Votre profil se construit", "L'IA relit vos écoutes, époque par époque. Continuez votre journée, on vous prévient quand c'est prêt.", [meter("Profil en construction", 38), '<div style="text-align: center; font-size: 15px; font-weight: 600">Époque 3 sur 8</div>'], nav(2, B), 17, 'Profil'))

def sect(t, items):
    li = ''.join(f'<li style="display: flex; justify-content: space-between; gap: 12px; min-height: 44px; align-items: center; border-top: 1px solid {LINE}; font-size: 15px"><span>{a}</span><span style="color: {SOFT}; text-align: right">{b}</span></li>' for a,b in items)
    return f'<div style="display: flex; flex-direction: column; gap: 6px"><h2 style="margin: 0; font-size: 18px; font-weight: 800">{t}</h2><ul style="margin: 0; padding: 0; list-style: none">{li}</ul></div>'
wr('Budget', 'Le budget IA', page(f'''{hc("Votre budget IA", "L'IA qui lit vos écoutes et choisit vos artistes est payante. MuseFlow vous en offre une part chaque semaine.", 30)}
<div style="border: 1px solid {LINE}; background: {CARD}; border-radius: 22px; padding: 16px 18px; display: flex; flex-direction: column; gap: 10px">
<div style="display: flex; align-items: center; gap: 8px; font-size: 16px; font-weight: 600"><span style="width: 10px; height: 10px; border-radius: 5px; background: {GREEN}"></span>27 % utilisé cette semaine</div>
<div style="height: 6px; border-radius: 3px; background: #4a443d"><div style="width: 27%; height: 6px; border-radius: 3px; background: {GREEN}"></div></div>
<div style="font-size: 14px; line-height: 1.45; color: {SOFT}">Il repart de zéro lundi 28 décembre à 1 h, puis chaque lundi.</div></div>
{sect("Ce qui le consomme", [("Construire un profil", "le plus cher"), ("Créer une playlist", "environ 4 fois moins"), ("Reconnaître vos nouveaux titres", "une seule fois")])}
{p("Chaque bouton payant le dit. La reconnaissance des titres (genre, ambiance) suit un import ou une playlist, sans bouton : la jauge peut donc monter toute seule.", 14)}
<div style="display: flex; flex-direction: column; gap: 6px"><h2 style="margin: 0; font-size: 18px; font-weight: 800">Ce qui est gratuit</h2>{p("Noter et écouter vos titres, les ouvrir dans Spotify.", 15)}</div>
<div style="display: flex; flex-direction: column; gap: 6px"><h2 style="margin: 0; font-size: 18px; font-weight: 800">Une fois épuisé</h2>
{p("Profils et playlists attendent lundi ; tout le reste marche. Une playlist déjà lancée va jusqu'au bout. Un profil en cours fait une pause : relancez-le lundi, il reprend où il en était.", 15)}</div>''', bar=backbar("Retour", L("AccueilPlaylist"))))

def seg(key, label):
    return f'''<div style="display: flex; flex-direction: column; gap: 8px"><div id="{key}" style="font-size: 15px; font-weight: 600">{label}</div><div role="radiogroup" aria-labelledby="{key}" style="display: flex; border: 1px solid #5a534b; border-radius: 24px; padding: 2px"><sc-for list="{{{{{key}}}}}" as="o" hint-placeholder-count="2"><button role="radio" aria-checked="{{{{o.on}}}}" onClick="{{{{o.pick}}}}" style="flex: 1; height: 44px; padding: 0; border: 0; border-radius: 22px; font-size: 15px; font-weight: 600; background: {{{{o.bg}}}}; color: {{{{o.fg}}}}">{{{{o.l}}}}</button></sc-for></div></div>'''
def row(l, v, act=''):
    return f'<div style="display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 52px; border-top: 1px solid {LINE}"><span style="font-size: 15px; font-weight: 600">{l}</span><span style="font-size: 15px; color: {SOFT}">{v}</span></div>'
wr('Compte', 'Compte', root(f'''<div style="flex: 1; min-height: 0; overflow-y: auto; display: flex; flex-direction: column; gap: 20px; padding: 24px 22px 20px">
<div style="display: flex; align-items: center; min-height: 44px">{h1("Compte")}</div>
<div style="border: 1px solid {LINE}; background: {CARD}; border-radius: 22px; padding: 16px 18px; display: flex; flex-direction: column; gap: 10px">
<div style="display: flex; align-items: center; gap: 8px; font-size: 16px; font-weight: 600"><span style="width: 10px; height: 10px; border-radius: 5px; background: #6fcf8a"></span>Budget IA : 27 % utilisé</div>
<div style="height: 6px; border-radius: 3px; background: #4a443d"><div style="width: 27%; height: 6px; border-radius: 3px; background: #6fcf8a"></div></div>
<div style="font-size: 14px; line-height: 1.45; color: {SOFT}">Il repart de zéro chaque lundi.</div>
<a href="{L('Budget')}" style="align-self: flex-start; min-height: 44px; display: flex; align-items: center; font-size: 15px; font-weight: 600; text-underline-offset: 3px">Comment marche le budget ?</a></div>
{seg("mode","Façon de noter")}
{seg("theme","Thème")}
<div style="font-size: 14px; line-height: 1.4; color: {SOFT}">Ces deux choix vous suivent sur tous vos appareils.</div>
<div style="display: flex; flex-direction: column">{row("Mon historique","3 214 titres")}{row("Langue","Français")}{row("Notifications","Activées sur ce téléphone")}{row("Spotify","Connecté le 17 décembre")}{row("Email","lea@exemple.fr")}</div>
{btn("Se déconnecter", L("Connexion"), "ghost")}
</div>{nav(4, D)}'''), '''  renderVals() {
    const st = Object.assign({ mode: 0, theme: 0 }, this.state || {});
    const mk = (k, ls) => ls.map((l, i) => ({ l, on: st[k] === i, pick: () => this.setState({ [k]: i }), bg: st[k] === i ? '#f4f1ec' : 'transparent', fg: st[k] === i ? '#141210' : '#f4f1ec' }));
    return { mode: mk('mode', ['Swipe', 'Précis']), theme: mk('theme', ['Téléphone', 'Clair', 'Sombre']) };
  }''')

# ---- step 2: profile and statistics, with the fields of the backend's openapi.json only
import math
ACC = '#e08a4a'
CORE_G = [('Rock',92),('Rock alternatif',81),('Jazz',74),('Rock indé',66),('Néo-soul',52),('Post-rock',48),('Nu jazz',44),('Cool jazz',38)]
NOW_G = [('Jazz',88),('Nu jazz',71),('Néo-soul',63),('Cool jazz',58),('Auteurs-compositeurs',41),('Rock',34)]
CORE_M = [('Introspectif',68),('Mélancolique',61),('Énergique',44)]
NOW_M = [('Paisible',70),('Introspectif',66),('Sombre',40)]
# latest first, as the API answers; the fingerprint: energy, acousticness, rhythmic_complexity, atmospheric, instrumentalness
ERAS = [
 ('Les fins de soirée', 'janv. 2024 – déc. 2026', ['Paisible','Introspectif','Sombre'], (34,66,58,74,52)),
 ('Le virage jazz', 'mars 2021 – déc. 2023', ['Introspectif','Concentré','Paisible'], (41,61,72,63,58)),
 ('Les longues plages', 'juin 2018 – févr. 2021', ['Concentré','Sombre','Introspectif'], (55,30,49,86,81)),
 ('Les voix cassées', 'sept. 2015 – mai 2018', ['Mélancolique','Romantique','Introspectif'], (48,57,35,52,12)),
 ('Le garage du samedi', 'avril 2013 – août 2015', ['Énergique','Fête','Entraînant'], (82,22,40,24,9)),
 ('Les guitares saturées', 'févr. 2011 – mars 2013', ['Énergique','Agressif','Sombre'], (89,14,43,31,11)),
]
LIFE = ["Vers 2015, les guitares se taisent : les voix passent devant, plus fragiles, plus proches.", "De 2018 à 2021, de longs morceaux sans paroles, écoutés d'affilée, sans doute en travaillant.", "Depuis 2024, le soir a pris le dessus : tempos lents, contrebasse, peu d'écoutes en journée."]
TRAITS = [('Ouverture',72),('Goût de l\'aventure',58),('Nostalgie',64),('Besoin de rythme',37)]
SUM = "Des guitares saturées au jazz de fin de soirée : vos écoutes ont ralenti d'année en année, sans jamais perdre le goût des voix cassées."
def h2(t, s=18): return f'<h2 style="margin: 0; font-size: {s}px; font-weight: 800; line-height: 1.2">{t}</h2>'
def chips(items, s=15): return '<div style="display: flex; flex-wrap: wrap; gap: 8px">' + ''.join(f'<span style="border-radius: 18px; background: #2a2622; padding: 8px 14px; font-size: {s}px; line-height: 20px">{x}</span>' for x in items) + '</div>'
def jump(k, l, href): return f'<a href="{href}" style="flex: 1; min-height: 48px; border-radius: 24px; background: rgba(0,0,0,0.28); color: #ffffff; text-decoration: none; font-size: 15px; font-weight: 600; display: flex; align-items: center; justify-content: center; gap: 8px">{ic(k, 20)}{l}</a>'

wr('Profil', 'Profil', root(f'''<div style="flex: 1; min-height: 0; overflow-y: auto">
<div style="background: {band}; padding: 24px 22px 26px; display: flex; flex-direction: column; gap: 18px">
<div style="display: flex; align-items: center; justify-content: space-between">{h1("Profil")}{pill(27, True)}</div>
<div style="display: flex; flex-direction: column; gap: 8px"><div style="font-size: 14px; color: #f1d7c8">Mon profil · 3 214 titres · 24 décembre</div>
<h2 style="margin: 0; font-size: 34px; font-weight: 800; line-height: 1.08; text-wrap: balance">L'oreille des nuits lentes</h2>
{p(SUM, 16, "#f6e6dc")}
<div style="font-size: 15px; color: #f6e6dc">Votre façon de découvrir : <strong style="font-weight: 600; color: #ffffff">l'explorateur patient</strong></div></div>
<div style="display: flex; gap: 10px">{jump("list", "Mes profils", L("Profils"))}</div>
</div>
<div style="padding: 26px 22px 28px; display: flex; flex-direction: column; gap: 30px">
<div style="display: flex; flex-direction: column; gap: 12px">{h2("Ce que racontent vos écoutes")}{"".join(p(x, 16, INK) for x in LIFE)}</div>
<div style="display: flex; flex-direction: column; gap: 12px">{h2("En ce moment")}{chips([g for g,_ in NOW_G[:5]])}</div>
<div style="display: flex; flex-direction: column; gap: 12px">{h2("Depuis toujours")}{chips([g for g,_ in CORE_G[:6]])}</div>
<div style="display: flex; flex-direction: column; gap: 6px">{h2("Vos époques")}
<div><sc-for list="{{{{eras}}}}" as="e" hint-placeholder-count="4">
<div style="border-top: 1px solid {LINE}"><button onClick="{{{{e.toggle}}}}" aria-expanded="{{{{e.on}}}}" style="width: 100%; min-height: 64px; padding: 8px 0; border: 0; background: transparent; color: {INK}; text-align: left; display: flex; align-items: center; justify-content: space-between; gap: 12px"><span style="display: flex; flex-direction: column; gap: 2px"><span style="font-size: 16px; font-weight: 600">{{{{e.t}}}}</span><span style="font-size: 14px; color: {SOFT}">{{{{e.d}}}}</span></span><span style="display: flex; transform: rotate({{{{e.rot}}}}deg)">{ic("next", 20)}</span></button>
<sc-if value="{{{{e.on}}}}" hint-placeholder-val="{{{{ false }}}}"><div style="display: flex; flex-wrap: wrap; gap: 8px; padding: 2px 0 16px"><sc-for list="{{{{e.m}}}}" as="m" hint-placeholder-count="3"><span style="border-radius: 18px; background: #2a2622; padding: 8px 14px; font-size: 15px; line-height: 20px">{{{{m}}}}</span></sc-for></div></sc-if></div>
</sc-for></div>
<sc-if value="{{{{reste}}}}" hint-placeholder-val="{{{{ true }}}}"><button onClick="{{{{tout}}}}" style="align-self: flex-start; min-height: 44px; padding: 0; border: 0; background: transparent; color: {INK}; font-size: 15px; font-weight: 600; text-decoration: underline; text-underline-offset: 3px">Voir les 2 époques d'avant</button></sc-if></div>
{btn(cost("Nouvelle playlist"), L("NouvellePlaylist"))}
{p("Sur un ordinateur, cette page montre aussi le poids de chaque genre et le détail des époques.", 14)}
<a href="{L("ProfilSupprimer")}" style="align-self: center; min-height: 44px; display: flex; align-items: center; font-size: 15px; text-underline-offset: 3px">Supprimer ce profil</a>
</div></div>{nav(2, D)}'''), '  eras() { return ' + json.dumps([{'t':t,'d':d,'m':m} for t,d,m,_ in ERAS], ensure_ascii=False) + '''; }
  renderVals() {
    const st = Object.assign({ open: null, tout: false }, this.state || {});
    return { reste: !st.tout, tout: () => this.setState({ tout: true }),
      eras: this.eras().slice(0, st.tout ? 15 : 4).map((e, i) => Object.assign({ on: st.open === i, rot: st.open === i ? 90 : 0, toggle: () => this.setState({ open: st.open === i ? null : i }) }, e)) };
  }''')
wr('ProfilSupprimer', 'Supprimer un profil', page(f'''{hc("Supprimer « Mon profil » ?", "Il disparaît pour de bon. Vos playlists, vos notes et votre historique restent.", 30)}
<div style="border: 1px solid {LINE}; background: {CARD}; border-radius: 22px; padding: 16px 18px; display: flex; flex-direction: column; gap: 10px">{p("« Avant l'été » guidera vos prochaines playlists.", 15, INK)}{p("Pour retrouver celui-ci, il faudra le reconstruire en entier, sur votre budget IA.", 15)}</div>''',
 btn("Supprimer le profil", L("Profils"), "main", "; background: #f0776f") + btn("Le garder", L("Profil"), "ghost"), backbar("Profil", L("Profil"))))
# several profiles: one more line on the new playlist, absent with a single profile
CHOIX = f'''<div style="display: flex; align-items: center; justify-content: space-between; gap: 12px"><label for="profil" style="font-size: 15px; font-weight: 600">Profil de départ</label>
<select id="profil" style="height: 44px; border-radius: 22px; border: 1px solid #5a534b; background: {CARD}; color: {INK}; font: inherit; font-size: 15px; padding: 0 14px"><option>Mon profil</option><option>Avant l'été</option></select></div>
'''
npl_src = (OUT/L('NouvellePlaylist')).read_text(); mark = '<div style="display: flex; align-items: center; justify-content: space-between"><div style="font-size: 15px; font-weight: 600">Nombre de titres</div>'
assert npl_src.count(mark) == 1
(OUT/L('NouvellePlaylistProfils')).write_text(npl_src.replace(mark, CHOIX + mark))

def card(t, meta, tag=''):
    b = f'<span style="align-self: flex-start; border-radius: 14px; background: {INK}; color: {BG}; padding: 4px 12px; font-size: 13px; font-weight: 600">{tag}</span>' if tag else ''
    return f'<a href="{L("Profil")}" style="border: 1px solid {LINE}; background: {CARD}; border-radius: 22px; padding: 16px 18px; text-decoration: none; display: flex; align-items: center; gap: 12px"><span style="flex: 1; display: flex; flex-direction: column; gap: 6px"><span style="font-size: 18px; font-weight: 800">{t}</span><span style="font-size: 14px; color: {SOFT}">{meta}</span>{b}</span>{ic("next", 20)}</a>'
wr('Profils', 'Mes profils', page(f'''{h1("Mes profils", 30)}
{p("Le plus récent guide vos playlists.")}
<div style="display: flex; flex-direction: column; gap: 12px">{card("Mon profil", "3 214 titres · 24 décembre 2026", "Guide vos playlists")}{card("Avant l'été", "2 871 titres · 18 juin 2026")}</div>''',
 btn(cost("Construire un autre profil", True), L("ConstruireProfil"), "ghost"), backbar("Profil", L("Profil"), 27), nav(2, D), top=True))

# statistics: rank as the backend does (application/utils/stats.py), so that every order shown is one the API can answer
MEAN, CONF = 6.4, 5
def ranked(rows):
    out = []
    for n,t,pl,rc,av in rows:
        q = (CONF*MEAN + rc*av)/(CONF+rc) if rc else None
        out.append({'n':n,'track_count':t,'plays_count':pl,'rated_count':rc,'rate_avg':av if rc else None,'quality':round(q,1) if rc else None,'overall':round(math.log(1+t)*math.log(1+pl)*((q or MEAN)/MEAN),3)})
    return sorted(out, key=lambda x: -x['overall'])
ARTS = ranked([('Vieux Phare',46,1204,21,8.1),('Ama Delorme',38,968,17,8.4),('Trio Céleste',41,812,14,7.6),('Bassin Nord',52,1377,19,6.2),('Les Néons Morts',61,1630,12,5.8),('Sacha Dorn',24,540,11,8.7),('Okonkwo Quartet',29,488,13,7.9),('Hangar 9',57,1288,6,5.5),('Ines Valcourt',19,402,9,8.2),('Noor Attal',22,377,8,7.4),('La Digue',34,731,0,0),('Maëlle Orsini',15,288,7,8.0),('Rouille',44,905,10,5.1),('Léa Marchetti',17,261,5,7.8),('Grand Large',26,419,4,6.5),('Kaolin Bleu',21,350,0,0),('Tessa Mirande',12,214,6,8.9),('Contrebande',31,476,3,6.0),('Pavillon Est',18,239,2,7.0),('Soleil Mat',14,198,4,7.3)])
GENS = ranked([('Rock',1120,15240,96,6.3),('Rock alternatif',842,11310,71,6.1),('Jazz',618,7420,88,7.8),('Rock indé',590,7015,54,6.6),('Néo-soul',402,4630,47,7.5),('Post-rock',361,3988,22,6.9),('Nu jazz',298,3104,41,7.9),('Cool jazz',214,2050,33,8.0),('Auteurs-compositeurs',236,2411,28,7.2),('Électronique',310,2870,19,5.7),('Folk',188,1720,15,7.0),('Grunge',173,2204,9,5.9)])
MOODS = ranked([('Introspectif',1206,14980,118,7.2),('Mélancolique',1011,12870,97,7.4),('Énergique',934,13120,61,5.9),('Paisible',702,7340,92,7.8),('Sombre',655,8010,58,6.8),('Concentré',540,6120,34,6.9),('Détendu',498,5230,49,7.3),('Agressif',377,5480,18,5.2),('Romantique',301,3010,27,7.1),('Entraînant',288,3340,16,6.0),('Euphorique',142,1490,8,5.8),('Fête',131,1602,7,5.4)])
LANGS = ranked([('Anglais',1984,26310,141,6.5),('Français',412,5120,63,7.3),('Portugais',96,870,14,7.9),('Arabe',58,512,11,7.6),('Espagnol',44,390,5,6.8)])
TRKS = [('Velours usé','Sacha Dorn',10,64,'sand'),('Minuit moins dix','Ama Delorme',10,58,'blue'),('La marée monte','Vieux Phare',9,71,'teal'),('Sans adresse','Tessa Mirande',9,47,'pink'),('Troisième quai','Vieux Phare',9,44,'sea'),('Cendre claire','Noor Attal',9,31,'orange'),('Sel','Okonkwo Quartet',9,28,'gold'),('Une chambre au nord','Ama Delorme',8,66,'violet'),('Les heures bleues','Maëlle Orsini',8,39,'orange'),('Dernier ferry','Trio Céleste',8,36,'sea'),('Dorian du soir','Léa Marchetti',8,22,'violet'),('Contre-courant','Bassin Nord',7,83,'green'),('Braise','Ines Valcourt',7,41,'pink'),('Béton doux','Hangar 9',7,29,'blue')]
CANDS = [('Marius Vela',9.0,2,2),('Olga Ferrant',8.7,3,4),('Port Franc',8.5,2,3),('Idriss Lamy',8.0,4,5),('Nuit Blanche Trio',7.8,4,4),('Petite Ourse',7.5,2,5)]
fr = lambda n: f'{n:,}'.replace(',', ' ')
def srow(x): return {'t':x['n'],'d':f"{fr(x['track_count'])} titres · {fr(x['plays_count'])} écoutes",'v':str(x['rate_avg']).replace('.',',') if x['rate_avg'] is not None else '–','c':'','cov':False}
PH3 = {'Artistes':[srow(x) for x in ARTS[:10]],'Titres':[{'t':t,'d':a,'v':str(s),'c':COV[c],'cov':True} for t,a,s,_,c in TRKS[:10]],'Genres':[srow(x) for x in GENS[:10]]}
wr('Stats', 'Statistiques', root(f'''<div style="flex: none; padding: 24px 22px 14px; display: flex; flex-direction: column; gap: 20px"><div style="display: flex; align-items: center; justify-content: space-between">{h1("Statistiques", 30)}{pill(27)}</div>
<div role="group" aria-label="Liste affichée" style="display: flex; border: 1px solid #5a534b; border-radius: 24px; padding: 2px"><sc-for list="{{{{onglets}}}}" as="o" hint-placeholder-count="3"><button aria-pressed="{{{{o.on}}}}" onClick="{{{{o.pick}}}}" style="flex: 1; height: 44px; padding: 0; border: 0; border-radius: 22px; font-size: 15px; font-weight: 600; background: {{{{o.bg}}}}; color: {{{{o.fg}}}}">{{{{o.l}}}}</button></sc-for></div>
<div style="display: flex; justify-content: space-between; gap: 12px; font-size: 14px; color: {SOFT}"><span>{{{{tri}}}}</span><span style="flex: none">{{{{col}}}}</span></div></div>
<div style="flex: 1; min-height: 0; overflow-y: auto; padding: 0 22px 20px">
<ol style="margin: 0; padding: 0; list-style: none"><sc-for list="{{{{rows}}}}" as="r" hint-placeholder-count="10"><li style="min-height: 60px; border-top: 1px solid {LINE}; display: flex; align-items: center; gap: 12px"><span style="width: 24px; flex: none; font-size: 15px; color: {SOFT}">{{{{r.k}}}}</span><sc-if value="{{{{r.cov}}}}" hint-placeholder-val="{{{{ false }}}}"><span style="width: 44px; height: 44px; border-radius: 4px; flex: none; background: {{{{r.c}}}}"></span></sc-if><span style="flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px"><span style="font-size: 16px; font-weight: 600">{{{{r.t}}}}</span><span style="font-size: 14px; color: {SOFT}">{{{{r.d}}}}</span></span><span style="flex: none; font-size: 18px; font-weight: 800">{{{{r.v}}}}</span></li></sc-for></ol>
<div style="border-top: 1px solid {LINE}; padding-top: 14px">{p("{{pied}}", 14)}</div>
</div>{nav(3, D)}'''), '  data() { return ' + json.dumps(PH3, ensure_ascii=False) + '''; }
  renderVals() {
    const cur = (this.state && this.state.tab) || 'Artistes', d = this.data();
    const tri = { Artistes: 'Les plus présents et les mieux notés', Titres: 'Vos titres notés, les meilleurs', Genres: 'Les plus présents et les mieux notés' };
    const pied = { Artistes: "– : aucun titre noté de cet artiste.", Titres: 'Seuls les titres que vous avez notés sont classés.', Genres: "Un titre compte dans chacun de ses genres. 212 titres attendent encore d'être reconnus." };
    return { tri: tri[cur], pied: pied[cur], col: cur === 'Titres' ? 'Note' : 'Note moyenne', rows: d[cur].map((r, i) => Object.assign({ k: i + 1 }, r)),
      onglets: Object.keys(d).map((l) => ({ l, on: l === cur, pick: () => this.setState({ tab: l }), bg: l === cur ? '#f4f1ec' : 'transparent', fg: l === cur ? '#141210' : '#f4f1ec' })) };
  }''')

# ---- desktop: the left column has room for a link of its own to the statistics
PH, SH = 1500, 1330
def side(active):
    it = [('Découvrir','#'),('Noter','#'),('Profil',L('ProfilBureau')),('Statistiques',L('StatsBureau')),('Compte','#')]
    li = ''.join(f'<a href="{h}"{" aria-current=" + chr(34) + "page" + chr(34) if l==active else ""} style="height: 44px; display: flex; align-items: center; padding: 0 14px; border-radius: 22px; text-decoration: none; font-size: 15px; font-weight: 600; background: {INK if l==active else "transparent"}; color: {BG if l==active else MUTE}">{l}</a>' for l,h in it)
    return f'<nav aria-label="Navigation" style="width: 240px; box-sizing: border-box; flex: none; border-right: 1px solid {LINE}; display: flex; flex-direction: column; padding: 24px 14px; gap: 4px"><div style="font-size: 24px; font-weight: 800; padding: 0 12px 20px">MuseFlow</div>{li}<div style="margin-top: 24px; border: 1px solid {LINE}; border-radius: 20px; padding: 14px; display: flex; flex-direction: column; gap: 10px"><div style="display: flex; align-items: center; gap: 8px; font-size: 14px; font-weight: 600"><span style="width: 10px; height: 10px; border-radius: 5px; background: {GREEN}"></span>Budget IA : 27 %</div><div style="height: 6px; border-radius: 3px; background: {LINE}"><div style="width: 27%; height: 6px; border-radius: 3px; background: {GREEN}"></div></div><div style="font-size: 13px; line-height: 1.4; color: {MUTE}">Renouvelé lundi</div></div></nav>'
def desk(active, inner, h): return f'<div style="width: 1344px; height: {h}px; box-sizing: border-box; overflow: hidden; background: {BG}; color: {INK}; font-family: Figtree, system-ui, sans-serif; display: flex">{side(active)}<main style="flex: 1; min-width: 0; display: flex; flex-direction: column">{inner}</main></div>'
def gauge(v): return f'<span style="display: flex; align-items: center; gap: 10px"><span style="flex: 1; height: 6px; border-radius: 3px; background: {LINE}"><span style="display: block; width: {v}%; height: 6px; border-radius: 3px; background: {ACC}"></span></span><span style="width: 24px; text-align: right; font-size: 14px; color: {SOFT}">{v}</span></span>' if v is not None else f'<span style="font-size: 14px; color: {MUTE}">–</span>'
def weights(title, core, now):
    names = [n for n,_ in core] + [n for n,_ in now if n not in dict(core)]
    rows = ''.join(f'<div role="row" style="display: grid; grid-template-columns: 180px 1fr 1fr; gap: 24px; align-items: center; min-height: 38px; border-top: 1px solid {LINE}"><span role="rowheader" style="font-size: 15px; font-weight: 600">{n}</span><span role="cell">{gauge(dict(core).get(n))}</span><span role="cell">{gauge(dict(now).get(n))}</span></div>' for n in names)
    return f'<div role="table" aria-label="{title}"><div role="row" style="display: grid; grid-template-columns: 180px 1fr 1fr; gap: 24px; min-height: 34px; align-items: center; font-size: 14px; color: {SOFT}"><span role="columnheader" style="font-size: 16px; font-weight: 800; color: {INK}">{title}</span><span role="columnheader">Depuis toujours</span><span role="columnheader">En ce moment</span></div>{rows}</div>'
FP = ['Énergie','Acoustique','Rythme complexe','Atmosphère','Instrumental']
EG = 'display: grid; grid-template-columns: 210px 250px repeat(5, minmax(0, 1fr)); gap: 20px; align-items: center'
erat = ''.join(f'<div role="row" style="{EG}; min-height: 60px; border-top: 1px solid {LINE}"><span role="rowheader" style="display: flex; flex-direction: column; gap: 2px"><span style="font-size: 15px; font-weight: 600">{t}</span><span style="font-size: 13px; color: {SOFT}">{d}</span></span><span role="cell" style="font-size: 14px; line-height: 1.4; color: {SOFT}">{", ".join(m)}</span>' + ''.join(f'<span role="cell">{gauge(v)}</span>' for v in f) + '</div>' for t,d,m,f in ERAS)
def tabp(l, on=False): return f'<a href="#"{" aria-current=" + chr(34) + "true" + chr(34) if on else ""} style="height: 44px; padding: 0 18px; border-radius: 22px; display: flex; align-items: center; text-decoration: none; font-size: 15px; font-weight: 600; background: {"#ffffff" if on else "rgba(0,0,0,0.28)"}; color: {"#3a1812" if on else "#ffffff"}">{l}</a>'
wr('ProfilBureau', 'Profil, bureau', desk('Profil', f'''<div style="background: linear-gradient(90deg, #8a3a22, #3a1812); padding: 24px 32px 30px; display: flex; flex-direction: column; gap: 24px">
<div style="display: flex; align-items: center; gap: 10px"><span style="display: flex; gap: 10px; flex: 1">{tabp("Mon profil", True)}{tabp("Avant l'été")}</span><a href="#" style="height: 44px; display: flex; align-items: center; font-size: 15px; color: #ffffff; text-underline-offset: 3px">Construire un autre profil (utilise votre budget IA)</a></div>
<div style="display: flex; align-items: flex-end; gap: 32px"><div style="flex: 1; display: flex; flex-direction: column; gap: 10px"><div style="font-size: 14px; color: #f1d7c8">3 214 titres · 24 décembre 2026 · guide vos playlists</div><h1 style="margin: 0; font-size: 46px; font-weight: 800; line-height: 1.05">L'oreille des nuits lentes</h1><div style="max-width: 660px">{p(SUM, 17, "#f6e6dc")}</div><div style="font-size: 16px; color: #f6e6dc">Votre façon de découvrir : <strong style="font-weight: 600; color: #ffffff">l'explorateur patient</strong></div></div>
<div style="flex: none; width: 240px">{btn(cost("Nouvelle playlist"), "#")}</div></div></div>
<div style="padding: 32px; display: flex; flex-direction: column; gap: 40px">
<div style="display: grid; grid-template-columns: minmax(0, 1fr) 330px; gap: 48px"><div style="display: flex; flex-direction: column; gap: 26px">{weights("Genres", CORE_G, NOW_G)}{weights("Ambiances", CORE_M, NOW_M)}</div>
<div style="display: flex; flex-direction: column; gap: 32px"><div style="display: flex; flex-direction: column; gap: 14px">{h2("Votre tempérament")}{''.join(f'<div style="display: flex; flex-direction: column; gap: 6px"><span style="font-size: 15px">{l}</span>{gauge(v)}</div>' for l,v in TRAITS)}</div>
<div style="display: flex; flex-direction: column; gap: 14px">{h2("Ce que racontent vos écoutes")}{''.join(p(x, 15) for x in LIFE)}</div></div></div>
<div style="display: flex; flex-direction: column; gap: 10px">{h2("Vos époques")}<div role="table" aria-label="Vos époques"><div role="row" style="{EG}; min-height: 34px; font-size: 13px; color: {SOFT}"><span role="columnheader">Époque</span><span role="columnheader">Ambiances</span>{''.join(f'<span role="columnheader">{x}</span>' for x in FP)}</div>{erat}</div>
{p("Toutes les barres vont de 0 à 100.", 14)}</div>
</div>''', PH), w=1344, h=PH)

DATA = {'Artistes':ARTS,'Titres':[{'n':t,'a':a,'score':s,'played_count':pl,'c':COV[c]} for t,a,s,pl,c in TRKS],'Genres':GENS,'Ambiances':MOODS,'Langues':LANGS,'À explorer':[{'n':n,'avg_score':v,'rated_count':r_,'total_count':t} for n,v,r_,t in CANDS]}
def sel(id, label, opts, cur): return f'<label for="{id}" style="display: flex; align-items: center; gap: 10px; font-size: 14px; color: {SOFT}">{label}<select id="{id}" style="height: 44px; border-radius: 22px; border: 1px solid #5a534b; background: {CARD}; color: {INK}; font: inherit; font-size: 15px; padding: 0 14px">' + ''.join(f'<option{" selected" if o==cur else ""}>{o}</option>' for o in opts) + '</select></label>'
TEN = [str(i) for i in range(11)]
wr('StatsBureau', 'Statistiques, bureau', desk('Statistiques', f'''<div style="padding: 28px 32px 32px; display: flex; flex-direction: column; gap: 20px">
{h1("Statistiques", 36)}
<div role="group" aria-label="Liste affichée" style="display: flex; gap: 8px"><sc-for list="{{{{onglets}}}}" as="o" hint-placeholder-count="6"><button aria-pressed="{{{{o.on}}}}" onClick="{{{{o.pick}}}}" style="height: 44px; padding: 0 20px; border-radius: 22px; border: 1px solid {{{{o.bd}}}}; font-size: 15px; font-weight: 600; background: {{{{o.bg}}}}; color: {{{{o.fg}}}}">{{{{o.l}}}}</button></sc-for></div>
<div style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px 28px; min-height: 44px">
<sc-if value="{{{{fSource}}}}" hint-placeholder-val="{{{{ true }}}}">{sel("src", "Titres venus de", ["Tout", "Mon historique", "Mes découvertes"], "Tout")}</sc-if>
<sc-if value="{{{{fNote}}}}" hint-placeholder-val="{{{{ true }}}}"><span style="display: flex; gap: 10px">{sel("nmin", "Notes de", TEN, "0")}{sel("nmax", "à", TEN, "10")}</span></sc-if>
<sc-if value="{{{{fConf}}}}" hint-placeholder-val="{{{{ true }}}}">{sel("conf", "Note fiable à partir de", ["3 titres notés", "5 titres notés", "10 titres notés", "20 titres notés"], "5 titres notés")}</sc-if>
<sc-if value="{{{{fCand}}}}" hint-placeholder-val="{{{{ false }}}}"><span style="display: flex; gap: 28px">{sel("maxt", "Titres au plus", TEN[1:], "5")}{sel("mina", "Moyenne d'au moins", TEN, "7")}</span></sc-if>
</div>
<div style="display: flex; align-items: center; justify-content: space-between; gap: 24px; min-height: 44px"><div style="font-size: 15px; line-height: 1.45; color: {SOFT}">{{{{note}}}}</div><sc-if value="{{{{aGeneral}}}}" hint-placeholder-val="{{{{ true }}}}"><button onClick="{{{{general}}}}" aria-pressed="{{{{estGeneral}}}}" style="flex: none; height: 44px; padding: 0 18px; border-radius: 22px; border: 1px solid #5a534b; font-size: 14px; font-weight: 600; background: {{{{gBg}}}}; color: {{{{gFg}}}}">Classement général</button></sc-if></div>
<div role="table" aria-label="{{{{tab}}}}">
<div role="row" style="display: grid; grid-template-columns: {{{{grille}}}}; gap: 20px; align-items: center; height: 44px; font-size: 14px; color: {SOFT}"><span role="columnheader">Rang</span><span role="columnheader">{{{{nom}}}}</span><sc-for list="{{{{tetes}}}}" as="h" hint-placeholder-count="5"><span role="columnheader" aria-sort="{{{{h.aria}}}}" style="display: flex; justify-content: flex-end"><sc-if value="{{{{h.tri}}}}" hint-placeholder-val="{{{{ true }}}}"><button onClick="{{{{h.pick}}}}" style="height: 44px; padding: 0; border: 0; background: transparent; font-size: 14px; font-weight: {{{{h.fw}}}}; color: {{{{h.fg}}}}; text-decoration: underline; text-underline-offset: 4px">{{{{h.l}}}}</button></sc-if><sc-if value="{{{{h.fixe}}}}" hint-placeholder-val="{{{{ false }}}}"><span>{{{{h.l}}}}</span></sc-if></span></sc-for></div>
<sc-for list="{{{{rows}}}}" as="r" hint-placeholder-count="20"><div role="row" style="display: grid; grid-template-columns: {{{{grille}}}}; gap: 20px; align-items: center; height: {{{{haut}}}}px; box-sizing: border-box; border-top: 1px solid {LINE}; font-size: 15px"><span role="cell" style="color: {SOFT}">{{{{r.k}}}}</span><span role="rowheader" style="display: flex; align-items: center; gap: 12px"><sc-if value="{{{{r.cov}}}}" hint-placeholder-val="{{{{ false }}}}"><span style="width: 40px; height: 40px; border-radius: 4px; flex: none; background: {{{{r.c}}}}"></span></sc-if><span style="display: flex; flex-direction: column"><span style="font-weight: 600">{{{{r.n}}}}</span><sc-if value="{{{{r.cov}}}}" hint-placeholder-val="{{{{ false }}}}"><span style="font-size: 13px; color: {SOFT}">{{{{r.a}}}}</span></sc-if></span></span><sc-for list="{{{{r.cells}}}}" as="c" hint-placeholder-count="5"><span role="cell" style="display: flex; flex-direction: column; align-items: flex-end; gap: 4px"><span style="font-weight: {{{{c.fw}}}}; font-variant-numeric: tabular-nums">{{{{c.v}}}}</span><sc-if value="{{{{c.bar}}}}" hint-placeholder-val="{{{{ false }}}}"><span style="align-self: stretch; height: 4px; display: flex; justify-content: flex-end"><span style="width: {{{{c.w}}}}%; height: 4px; border-radius: 2px; background: {ACC}"></span></span></sc-if></span></sc-for></div></sc-for>
</div>
<sc-if value="{{{{plus}}}}" hint-placeholder-val="{{{{ true }}}}"><button style="align-self: center; height: 48px; padding: 0 24px; border-radius: 24px; border: 1px solid #5a534b; background: transparent; color: {INK}; font-size: 15px; font-weight: 600">Afficher les 50 premiers</button></sc-if>
</div>''', SH), '  data() { return ' + json.dumps(DATA, ensure_ascii=False) + '''; }
  renderVals() {
    const st = Object.assign({ tab: 'Artistes', sort: null }, this.state || {}), d = this.data();
    const std = [['track_count', 'Titres', 1], ['plays_count', 'Écoutes', 1], ['rated_count', 'Titres notés', 0], ['rate_avg', 'Note moyenne', 1], ['quality', 'Note ajustée', 1]];
    const trk = [['played_count', 'Écoutes', 1], ['score', 'Note', 1]], cand = [['total_count', 'Titres', 0], ['rated_count', 'Titres notés', 0], ['avg_score', 'Note moyenne', 0]];
    const T = st.tab === 'Titres', X = st.tab === 'À explorer', G = !T && !X, cols = T ? trk : X ? cand : std;
    const sort = st.sort || (T ? 'score' : X ? 'avg_score' : 'overall');
    const list = d[st.tab].slice().sort((a, b) => (b[sort] === null ? -1 : b[sort]) - (a[sort] === null ? -1 : a[sort]));
    const max = Math.max.apply(null, list.map((r) => r[sort] || 0));
    const fmt = (k, v) => v === null || v === undefined ? '–' : /avg|quality/.test(k) ? v.toFixed(1).replace('.', ',') : String(v).replace(/\\B(?=(\\d{3})+$)/g, ' ');
    const notes = { Titres: 'Seuls les titres que vous avez notés sont classés.', 'À explorer': 'Des artistes dont vous avez peu de titres, mais bien notés.', Genres: "Un titre compte dans chacun de ses genres. 212 titres attendent encore d'être reconnus.", Ambiances: 'Un titre compte dans chacune de ses ambiances.', Langues: "La langue chantée. Les titres sans paroles n'y sont pas." };
    return { tab: st.tab, note: notes[st.tab] || 'La note ajustée se rapproche de votre moyenne quand peu de titres sont notés.', nom: { Titres: 'Titre', Genres: 'Genre', Ambiances: 'Ambiance', Langues: 'Langue' }[st.tab] || 'Artiste',
      fSource: !T, fNote: !X, fConf: G, fCand: X, aGeneral: G, plus: st.tab === 'Artistes', estGeneral: sort === 'overall', general: () => this.setState({ sort: null }),
      gBg: sort === 'overall' ? '#f4f1ec' : 'transparent', gFg: sort === 'overall' ? '#141210' : '#f4f1ec', haut: T ? 56 : 44,
      grille: '44px minmax(0, 1fr) ' + cols.map(() => '120px').join(' '),
      tetes: cols.map(([k, l, s]) => ({ l, tri: !!s, fixe: !s, aria: sort === k ? 'descending' : 'none', fw: sort === k ? 600 : 400, fg: sort === k ? '#f4f1ec' : '#c3bdb4', pick: () => this.setState({ sort: k }) })),
      rows: list.map((r, i) => ({ k: i + 1, n: r.n, a: r.a || '', c: r.c || '', cov: T, cells: cols.map(([k]) => ({ v: fmt(k, r[k]), fw: sort === k ? 600 : 400, bar: sort === k && !!r[k], w: max ? Math.round(100 * (r[k] || 0) / max) : 0 })) })),
      onglets: Object.keys(d).map((l) => ({ l, on: l === st.tab, pick: () => this.setState({ tab: l, sort: null }), bg: l === st.tab ? '#f4f1ec' : 'transparent', fg: l === st.tab ? '#141210' : '#f4f1ec', bd: l === st.tab ? '#f4f1ec' : '#5a534b' })) };
  }''', w=1344, h=SH)

# ---- canvas
rows = [
 ("1. Entrer et connecter Spotify", [('Connexion','Connexion'),('Inscription','Créer un compte'),('EmailEnvoye','Email envoyé'),('MotDePasse',"Le mot de passe, ouvert depuis l'email"),('Spotify','Spotify, obligatoire'),('SpotifyRefus',"Spotify, l'accord refusé")]),
 ("2. L'historique", [('AccueilDepart','Découvrir, premier jour'),('DemanderHistorique','Demander le fichier à Spotify'),('Importer','Importer : touchez la zone'),('Prevenir','La permission de prévenir'),('IPhone',"iPhone : l'écran d'accueil"),('AccueilImport','Découvrir, import en cours')]),
 ("3. Le profil", [('AccueilImporte','Découvrir, historique importé'),('ConstruireProfil','Construire le profil'),('AccueilProfil','Découvrir, profil en construction'),('AccueilProfilPret','Découvrir, profil prêt')]),
 ("4. La première playlist", [('NouvellePlaylist','Nouvelle playlist'),('Composition','La petite minute'),('PremierePlaylist','La playlist, à écouter et noter'),('AccueilPlaylist','Découvrir, avec une playlist')]),
 ("5. Noter", [('NoterPrecis','Précis'),('NoterSwipe','Swipe : glissez la pochette'),('NoterFini','Tout est noté'),('SansAppareil','Proposition : aucun appareil actif')]),
 ("6. Les autres onglets", [('NoterVide',"Noter, avant l'import"),('NoterVideBientot','Noter, avant la playlist'),('ProfilVide',"Profil, avant l'import"),('ProfilEnCours','Profil en construction'),('Compte','Compte'),('Budget','Le budget, depuis sa pastille')]),
]
idx = json.loads((OUT/'canvas.json').read_text())
for f in [x for x in idx['order'] if x.startswith('V1-') and not (OUT/x).exists()]: idx['order'].remove(f); idx['boards'].pop(f)
if not any(x['id']=='parcours' for x in idx['pages']): idx['pages'].append({'id':'parcours','name':'Parcours vague 1'})
for r,(t,bs) in enumerate(rows):
    y = r*1244
    idx['notes'][f'titlep{r+1}'] = {'x':0,'y':y-300,'text':t,'kind':'title1','maxW':470*len(bs)-80,'page':'parcours'}
    for c,(n,ti) in enumerate(bs):
        f = L(n); assert (OUT/f).exists(), f
        idx['boards'][f] = {'x':c*470,'y':y,'w':390,'h':844,'title':ti,'page':'parcours','is_interactive':True}
        if f not in idx['order']: idx['order'].append(f)
# step 2, on its own page: the phone screens in a row, each desktop screen under them
if not any(x['id']=='etape2' for x in idx['pages']): idx['pages'].append({'id':'etape2','name':'Étape 2 : Profil et statistiques'})
def place(n, ti, x, y, w=390, h=844):
    idx['boards'][L(n)] = {'x':x,'y':y,'w':w,'h':h,'title':ti,'page':'etape2','is_interactive':True}
    if L(n) not in idx['order']: idx['order'].append(L(n))
idx['notes']['titles1'] = {'x':0,'y':-300,'text':'Téléphone','kind':'title1','maxW':2740,'page':'etape2'}
for c,(n,ti) in enumerate([('Profil',"L'onglet Profil : faites défiler"),('Profils','Mes profils'),('Stats','Statistiques : trois listes'),('StatsVide',"Statistiques, avant l'import")]): place(n, ti, c*470, 0)
for c,(n,ti) in enumerate([('ProfilSupprimer','Supprimer un profil'),('NouvellePlaylistProfils','Nouvelle playlist, avec plusieurs profils')]): place(n, ti, (c+4)*470, 0)
idx['notes']['titles2'] = {'x':0,'y':1244,'text':'Bureau','kind':'title1','maxW':2768,'page':'etape2'}
place('ProfilBureau', 'Profil, bureau', 0, 1544, 1344, PH)
place('StatsBureau', 'Statistiques, bureau : cliquez les onglets et les colonnes', 1424, 1544, 1344, SH)
idx['launch'] = {'view':'canvas','page':'etape2'}
(OUT/'canvas.json').write_text(json.dumps(idx, ensure_ascii=False))
import re
for f in OUT.glob('V1-*'):
    assert f.name in idx['boards'], f
    for h in re.findall(r'href="(V1-[^"]+)"', f.read_text()): assert (OUT/h).exists(), (f.name,h)
print(len(list(OUT.glob('V1-*'))))
