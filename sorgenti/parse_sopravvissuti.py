"""Legge i Markdown del manuale e del bestiario e scrive sorgenti/sopravvissuti.json.
Uso: python3 sorgenti/parse_sopravvissuti.py   (serve: pip install markdown)
Le segnalazioni stampate sono anomalie dei testi: vanno lette."""
import json, os, re, glob
import markdown

R = os.path.dirname(os.path.abspath(__file__))
MD = os.path.join(R, 'md')
avvisi = []

# Simboli di lavoro tolti dal testo dell'app (🎲 = scelta del master resta)
SIMBOLI = re.compile(r'\s*(🆕|✏️|✅|💡|🧟)')

def pulisci(t):
    t = SIMBOLI.sub('', t)
    return t

def slug(s):
    s = s.lower()
    s = re.sub(r'[àá]', 'a', s); s = re.sub(r'[èé]', 'e', s); s = re.sub(r'[ìí]', 'i', s)
    s = re.sub(r'[òó]', 'o', s); s = re.sub(r'[ùú]', 'u', s)
    return re.sub(r'[^a-z0-9]+', '-', s).strip('-')

LISTA = re.compile(r'^\s*([-*+]|\d+\.)\s')
def md2html(t):
    # python-markdown vuole una riga vuota prima di un elenco o di una tabella: la aggiungo
    righe = t.split('\n'); out = []
    for r in righe:
        if out and out[-1].strip():
            prec = out[-1]
            if (LISTA.match(r) and not LISTA.match(prec) and not prec.startswith(' ')) or (r.startswith('|') and not prec.startswith('|')):
                out.append('')
        out.append(r)
    return markdown.markdown('\n'.join(out), extensions=['tables', 'sane_lists'])

def testo_semplice(t):
    t = re.sub(r'[*_`>#|]', ' ', t)
    return re.sub(r'\s+', ' ', t).strip()

def dividi(testo, livelli=('# ', '## ')):
    """Divide il Markdown in blocchi ai titoli # e ##. Restituisce [(livello, titolo, corpo)]."""
    blocchi = []; cur = [0, '', []]
    for riga in testo.split('\n'):
        m = re.match(r'^(#{1,2}) (.+)$', riga)
        if m:
            blocchi.append(tuple(cur))
            cur = [len(m.group(1)), m.group(2).strip(), []]
        else:
            cur[2].append(riga)
    blocchi.append(tuple(cur))
    return [(l, t, '\n'.join(c).strip()) for l, t, c in blocchi]

SALTA = re.compile(r'^(Indice|Legenda|\d+\.\s*Stato)$')
STATO = re.compile(r'^\*\*Stato \(.*$', re.M)

def capitolo(percorso, gruppo):
    nome = os.path.basename(percorso)[:-3]
    testo = pulisci(open(percorso, encoding='utf8').read())
    testo = STATO.sub('', testo)
    bl = dividi(testo)
    titolo = bl[1][1] if len(bl) > 1 else nome
    num = re.match(r'^(\d+)', nome)
    cid = 'c' + num.group(1).lstrip('0') if num else slug(nome)
    sezioni = []
    intro = bl[1][2] if len(bl) > 1 else ''
    if intro:
        sezioni.append({'id': cid + '-intro', 'titolo': 'Introduzione', 'livello': 1, 'html': md2html(intro), 'testo': testo_semplice(intro)})
    padre = ''
    for liv, tit, corpo in bl[2:]:
        if SALTA.match(tit):
            continue
        corpo = re.sub(r'\n---\s*$', '', corpo).strip()
        if liv == 1:
            padre = tit
        m = re.match(r'^(\d+(?:\.\d+)?)\.?\s', tit)
        sid = cid + '-' + (m.group(1).replace('.', '-') if m else slug(tit))
        if any(s['id'] == sid for s in sezioni):
            sid += '-' + slug(tit)[:20]
        sezioni.append({'id': sid, 'titolo': tit, 'livello': liv, 'padre': padre if liv == 2 else '',
                        'html': md2html(corpo), 'testo': testo_semplice(corpo),
                        'chiavi': ' | '.join(re.findall(r'\*\*([^*]{2,60})\*\*', corpo))})
    return {'id': cid, 'titolo': titolo, 'gruppo': gruppo, 'sezioni': sezioni}

# ---------------------------------------------------------------- regole
regole = []
for f in sorted(glob.glob(os.path.join(MD, 'manuale', '*.md'))):
    regole.append(capitolo(f, 'manuale'))
for nome, cid in [('Regole delle creature', 'b-regole'), ('Zombi - base', 'b-zombi'), ('PNG umani', 'b-png'), ('Animali', 'b-animali'), ('Format nuova creatura', 'b-format')]:
    c = capitolo(os.path.join(MD, 'bestiario', nome + '.md'), 'bestiario')
    vecchio = c['id']; c['id'] = cid
    for s in c['sezioni']:
        s['id'] = cid + s['id'][len(vecchio):]
    regole.append(c)

# ---------------------------------------------------------------- saccheggio
def tabelle(corpo):
    righe = [r for r in corpo.split('\n') if r.startswith('|')]
    out = []
    for r in righe:
        celle = [c.strip() for c in r.strip().strip('|').split('|')]
        if set(''.join(celle)) <= set('-: '):
            continue
        out.append(celle)
    return out[1:]  # senza intestazione

def intervallo(s):
    a = s.split('-'); da = int(a[0]) or 100; fino = int(a[-1]) or 100
    return da, fino

cap13 = open(os.path.join(MD, 'manuale', '13 Saccheggio.md'), encoding='utf8').read()
bl = dividi(cap13)
zone = []; spazzatura = []; tipica = {}
sezione = ''
for liv, tit, corpo in bl:
    if liv == 1:
        sezione = tit; continue
    if sezione.startswith('2.'):
        voci = []
        for c in tabelle(corpo):
            da, fino = intervallo(c[0])
            voci.append({'da': da, 'a': fino, 'testo': c[1], 'rarita': c[2] if c[2] != '—' else '', 'spazzatura': c[1].startswith('Spazzatura')})
        coperti = sorted(n for v in voci for n in range(v['da'], v['a'] + 1))
        if coperti != list(range(1, 101)):
            avvisi.append(f'Saccheggio, {tit}: il d100 non copre 1-100 esattamente')
        zone.append({'nome': tit, 'voci': voci})
    elif tit.startswith('3.1'):
        for c in tabelle(corpo):
            da, fino = intervallo(c[0])
            spazzatura.append({'da': da, 'a': fino, 'testo': c[1], 'rarita': c[2]})
        coperti = sorted(n for v in spazzatura for n in range(v['da'], v['a'] + 1))
        if coperti != list(range(1, 101)):
            avvisi.append('Spazzatura: il d100 non copre 1-100 esattamente')
    elif tit.startswith('3.2'):
        for c in tabelle(corpo):
            tipica[c[0]] = c[1:7]
for z in zone:
    if z['nome'] not in tipica:
        avvisi.append('Spazzatura tipica mancante per ' + z['nome'])

# ---------------------------------------------------------------- bestiario
def blocchi3(testo):
    """[(h1, titolo3 o None, corpo)] dividendo a #, ##, ###."""
    out = []; h1 = ''; tit = None; corpo = []
    for riga in testo.split('\n'):
        m = re.match(r'^(#{1,3}) (.+)$', riga)
        if m:
            out.append((h1, tit, '\n'.join(corpo).strip()))
            corpo = []
            if len(m.group(1)) == 1:
                h1 = m.group(2).strip(); tit = None
            elif len(m.group(1)) == 3:
                tit = m.group(2).strip()
            else:
                tit = None
        else:
            corpo.append(riga)
    out.append((h1, tit, '\n'.join(corpo).strip()))
    return out

ZONE_UMANE = [('Braccio sx', '1', 'Braccia'), ('Braccio dx', '2', 'Braccia'), ('Gamba sx', '3', 'Gambe'), ('Gamba dx', '4', 'Gambe'),
              ('Torso', '5-7', 'Torso'), ('Ventre', '8-9', 'Ventre'), ('Testa', '0', 'Testa')]

def statistiche(corpo, base=None):
    s = dict(base or {})
    m = re.search(r'\*\*(\d+) PF\*\*(?:\s*\[\+(\d+)L\])?', corpo) or re.search(r'\*\*(\d+) PF\*\*', corpo)
    if m:
        s['pf'] = int(m.group(1)); s['pfL'] = int(m.group(2)) if m.lastindex and m.lastindex > 1 and m.group(2) else s.get('pfL', 0)
    m = re.search(r'Strategia (\d+)', corpo)
    if m: s['strategia'] = int(m.group(1))
    m = re.search(r'Movimento ([\d½,]+)', corpo)
    if m: s['mov'] = m.group(1)
    m = re.search(r'Prontezza (\d+)', corpo)
    if m: s['pro'] = int(m.group(1))
    m = re.search(r'Percezione (\d+)', corpo)
    if m: s['per'] = int(m.group(1))
    m = re.search(r'\*\*Tipologia\*\*: ([^\n]+)', corpo)
    if m:
        tip = m.group(1).rstrip('.')
        st = re.search(r'stazza (\w+)', tip)
        if st: s['stazza'] = st.group(1)
        s['sottotipi'] = [x.strip() for x in tip.split(';')[1].split(',')] if ';' in tip else s.get('sottotipi', [])
        s['tipologia'] = tip
    m = re.search(r'Ribellione\*\*: ([^\n.]+)', corpo)
    if m: s['ribellione'] = m.group(1)
    # zone: animali "Nome (1-2) 3", umani "Braccia 5, Gambe 5, Torso 7, Ventre 4, Testa 3"
    m = re.search(r'^- ((?:[^\n]*?\(\d(?:-\d)?\) \d+,?\s*){2,})\.?$', corpo, re.M)
    if m:
        s['zone'] = [{'nome': z[0].strip(), 'cifre': z[1], 'pr': int(z[2])} for z in re.findall(r'([^,(]+?) \((\d(?:-\d)?)\) (\d+)', m.group(1))]
    else:
        m = re.search(r'Braccia (\d+), Gambe (\d+), Torso (\d+), Ventre (\d+), Testa (\d+)', corpo)
        if m:
            v = dict(zip(['Braccia', 'Gambe', 'Torso', 'Ventre', 'Testa'], map(int, m.groups())))
            s['zone'] = [{'nome': n, 'cifre': c, 'pr': v[g]} for n, c, g in ZONE_UMANE]
    att = re.findall(r'^- \*\*([^*]+)\*\*: (?:[A-Za-zà ]+ )?(\d+)%; ([^\n]+)', corpo, re.M)
    if att:
        s['attacchi'] = [{'nome': a[0], 'perc': int(a[1]), 'testo': a[2]} for a in att]
    return s

bestiario = []
def aggiungi(nome, categoria, corpo, base=None, h1=''):
    corpo = pulisci(corpo)
    descr = ''
    m = re.match(r'^\*([^*][^\n]*?)\*\s*$', corpo.split('\n')[0]) if corpo else None
    if m: descr = m.group(1)
    st = statistiche(corpo, base)
    for k in ('pf', 'strategia', 'zone'):
        if k not in st and not (k == 'zone' and 'Nessuna zona' in corpo):
            avvisi.append(f'Bestiario, {nome}: manca {k}')
    bestiario.append(dict(id=slug(categoria + '-' + nome), nome=nome, categoria=categoria, gruppo=h1, descr=descr,
                          html=md2html(corpo), testo=testo_semplice(corpo), **st))

an = open(os.path.join(MD, 'bestiario', 'Animali.md'), encoding='utf8').read()
for h1, tit, corpo in blocchi3(an):
    if tit and re.match(r'^\d\.', h1) and 'Strategia' in corpo:
        aggiungi(pulisci(tit), 'Animali', corpo, h1=re.sub(r'^\d+\.\s*', '', pulisci(h1)))

png = open(os.path.join(MD, 'bestiario', 'PNG umani.md'), encoding='utf8').read()
for h1, tit, corpo in blocchi3(png):
    if tit and h1.startswith('4.') and 'Strategia' in corpo:
        aggiungi(pulisci(tit), 'PNG umani', corpo, base={'stazza': 'normale'}, h1='Profili pronti')

zb = open(os.path.join(MD, 'bestiario', 'Zombi - base.md'), encoding='utf8').read()
comune = None
for h1, tit, corpo in blocchi3(zb):
    if h1.startswith('6.') and tit is None and 'Strategia' in corpo:
        aggiungi('Zombi comune', 'Zombi', corpo, h1='Zombi')
        comune = {k: v for k, v in bestiario[-1].items() if k in ('pf', 'pfL', 'strategia', 'mov', 'pro', 'per', 'stazza', 'sottotipi', 'tipologia', 'zone', 'attacchi')}
    elif h1.startswith('7.') and tit:
        aggiungi(pulisci(tit), 'Zombi', corpo, base=comune, h1='Varianti dello zombi comune')

# ---------------------------------------------------------------- uscita
from parse_scheda import scheda
from parse_gruppo import gruppo
dati = {'scheda': scheda(MD, avvisi), 'gruppo': gruppo(MD, avvisi), 'regole': regole, 'saccheggio': {'zone': zone, 'spazzatura': spazzatura, 'tipica': tipica}, 'bestiario': bestiario}
json.dump(dati, open(os.path.join(R, 'sopravvissuti.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
print('capitoli', len(regole), 'sezioni', sum(len(c['sezioni']) for c in regole),
      '| zone saccheggio', len(zone), '| creature', len(bestiario))
for a in avvisi:
    print('SEGNALAZIONE:', a)
