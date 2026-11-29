"""Dati per la scheda del personaggio, letti dai capitoli del manuale (sorgenti/md/manuale).
Importato da parse_sopravvissuti.py: scheda(MD, avvisi) -> dict."""
import os, re

def _tabelle(testo):
    """Tutte le tabelle Markdown: [(titolo_sezione, intestazione, righe)]"""
    out = []; sez = ''; cur = None
    for r in testo.split('\n'):
        m = re.match(r'^#{1,4} (.+)$', r)
        if m: sez = m.group(1).strip()
        if r.startswith('|'):
            celle = [c.strip() for c in r.strip().strip('|').split('|')]
            if cur is None: cur = (sez, celle, []); out.append(cur)
            elif not set(''.join(celle)) <= set('-: '): cur[2].append(celle)
        else:
            cur = None
    return out

def _pulisci(s):
    return re.sub(r'\*+', '', s).strip()

ABILITA = ['Accademia', 'Armi a Distanza', 'Armi da Fuoco', 'Armi da Lotta', 'Armi da Mischia', 'Atletica', 'Bestialismo', 'Conoscenza Infetti',
           'Elettronica', 'Fabbricare', 'Furtività', 'Geografia', 'Guida', 'Imbroglio', 'Intuito', 'Manualità', 'Meccanica', 'Medicina', 'Natura',
           'Persuasione', 'Riflessi', 'Rovistare', 'Sensorialità', 'Survivalismo', 'Vigore', 'Volontà']

def scheda(MD, avvisi):
    leggi = lambda f: open(os.path.join(MD, 'manuale', f), encoding='utf8').read()
    c3, c4, c5, c6, c7 = (leggi(f) for f in ['03 Creazione del personaggio.md', '04 Esperienza e avanzamento.md', '05 Capacità.md', '06 Doti.md', '07 Equipaggiamento.md'])
    d = {'abilita': ABILITA}

    # tabella dei PF: livello -> 10 colonne (SAL -4 ... +5)
    pf = {}
    for sez, ints, righe in _tabelle(c4):
        if ints[0] == 'Livello' and 'SAL 0' in ints:
            for r in righe: pf[int(r[0])] = [int(x) for x in r[1:]]
        if ints[:3] == ['Liv', 'PC', 'Ottieni']:
            pc = {}
            for r in righe:
                for a in (0, 3):
                    if r[a].strip().isdigit(): pc[int(r[a])] = {'pc': None if r[a + 1] in ('—', '') else int(r[a + 1]), 'ottieni': r[a + 2]}
            d['livelli'] = pc
    if len(pf) != 21: avvisi.append('Scheda: tabella dei PF incompleta')
    d['tabellaPF'] = pf

    # Mestieri e Attitudini
    for sez, ints, righe in _tabelle(c3):
        if ints[:2] == ['Mestiere', 'Abilità']:
            d['mestieri'] = [{'nome': _pulisci(r[0]), 'abilita': r[1], 'specialita': r[2]} for r in righe]
        if ints[:2] == ['Attitudine', 'Abilità']:
            d['attitudini'] = [{'nome': _pulisci(r[0]), 'abilita': r[1]} for r in righe]
    for k in ('mestieri', 'attitudini'):
        if not d.get(k): avvisi.append('Scheda: ' + k + ' non trovati')

    # Capacità: "**Nome (♦) · *Requisito: X***: testo" nelle sezioni di grado
    cap = []; grado = None
    for r in c5.split('\n'):
        m = re.match(r'^# \d+\. Capacità di grado (I+)', r)
        if m: grado = m.group(1); continue
        if r.startswith('# '): grado = None
        if grado and r.startswith('**'):
            m = re.match(r'^\*\*(.+?)\*\*:\s*(.*)$', r)
            if not m: continue
            testa, testo = m.group(1), m.group(2)
            req = ''
            mr = re.search(r'·\s*\*Requisito:\s*([^*]+)\*?', testa)
            if mr: req = mr.group(1).strip(); testa = testa[:mr.start()]
            forte = '♦' in testa
            nome = re.sub(r'\s*\(♦\)', '', testa).replace('*', '').strip()
            cap.append({'nome': nome, 'grado': grado, 'forte': forte, 'requisito': req, 'testo': testo})
    conta = {g: sum(1 for c in cap if c['grado'] == g) for g in ('I', 'II', 'III')}
    attesi = {}
    for sez, ints, righe in _tabelle(c5):
        if ints[:2] == ['Grado', 'Capacità']:
            for r in righe: attesi[r[0]] = int(r[1])
    if attesi and conta != attesi: avvisi.append('Capacità: trovate %s, il manuale dice %s' % (conta, attesi))
    d['capacita'] = cap

    # Doti: ### Nome, *Prerequisiti:* ..., - **[I]** testo
    doti = []; cur = None
    for r in c6.split('\n'):
        m = re.match(r'^### (.+)$', r)
        if m:
            cur = {'nome': m.group(1).strip(), 'prerequisiti': '', 'gradi': {}}; doti.append(cur); continue
        if r.startswith('# '): cur = None
        if not cur: continue
        m = re.match(r'^\*Prerequisiti:\*\s*(.*)$', r)
        if m: cur['prerequisiti'] = m.group(1)
        m = re.match(r'^- \*\*\[(I+)\]\*\*\s*(.*)$', r)
        if m: cur['gradi'][m.group(1)] = m.group(2)
    d['doti'] = doti
    if len(doti) != 26: avvisi.append('Doti: trovate %d invece di 26' % len(doti))

    # Catalogo dell'equipaggiamento: ogni riga di tabella con una colonna Peso
    cat = []
    for sez, ints, righe in _tabelle(c7):
        if 'Peso' not in ints or len(ints) < 3: continue
        sez = re.sub(r'^[\d.]+\s*', '', sez)
        for r in righe:
            if len(r) != len(ints) or not r[0]: continue
            campi = dict(zip(ints, r))
            cat.append({'nome': _pulisci(r[0]), 'sezione': sez, 'tipo': ints[0], 'campi': {k: v for k, v in campi.items() if k != ints[0]}})
    d['catalogo'] = cat
    d['armature'] = [x for x in cat if x['tipo'] == 'Armatura']
    if len(d['armature']) < 10: avvisi.append('Armature: poche righe trovate')
    return d
