"""Dati per le schede del mezzo e del rifugio, dai capitoli 7 (§17), 11 e 12 del manuale.
Importato da parse_sopravvissuti.py: gruppo(MD, avvisi) -> dict."""
import os, re
from parse_scheda import _tabelle, _pulisci

def _num(s, base=0):
    m = re.search(r'-?\d+(?:[.,]\d+)?', s or '')
    return float(m.group(0).replace(',', '.')) if m else base

# effetti automatici delle modifiche (cap. 11 §5), letti dal testo e qui resi numeri
EFFETTI = {
    'Rostro spartizombi': {'str': 1},
    'Lamiere sulla carrozzeria': {'res': 1, 'instab': 1, 'copertura': -50},
    'Gomme piene o antiforatura': {'vel': 0.75},
    'Serbatoio supplementare': {'serbatoio': 1.5},
    'Portapacchi o box sul tetto': {'casse': 2},
    'Grate ai finestrini': {'grate': True},
    'Motore insonorizzato': {'rumore': 'Normale'},
    'Cuccette nel vano': {'occupaCasse': 6, 'letti': 2},
    'Gancio di traino': {'gancio': True},
}
SENZA_SPAZIO = ('Luci schermate', 'Feritoie nelle portiere', 'Interruttore nascosto')

def gruppo(MD, avvisi):
    leggi = lambda f: open(os.path.join(MD, 'manuale', f), encoding='utf8').read()
    c7, c11, c12 = leggi('07 Equipaggiamento.md'), leggi('11 Veicoli.md'), leggi('12 Costruzioni e rifugi.md')
    d = {}
    # veicoli: profilo (cap. 7 §17) + posti, carico e spazio (cap. 11 §2) + spazi di modifica (cap. 11 §4)
    prof, posti, spazi = {}, {}, {}
    for sez, ints, righe in _tabelle(c7):
        if ints[:2] == ['Veicolo', 'CC']:
            for r in righe:
                c = dict(zip(ints, r))
                cil = c['Cilindrata']
                prof[r[0]] = {'nome': r[0], 'cc': _num(c['CC']), 'cilindrata': cil, 'vel': 30 if 'max 30' in cil else {'Bassa': 90, 'Media': 180, 'Alta': 270}.get(cil, 90),
                              'instab': _num(c['Instabilità']), 'serbatoio': _num(c['Serbatoio (l)']), 'kml': _num(c['Autonomia (km/l)']), 'str': _num(c['Str']), 'res': _num(c['Res']),
                              'danni': c['Danni'], 'les': _num(c['Les']), 'valore': c['Valore'], 'carburante': 'nessuno' if c['Serbatoio (l)'] in ('—', '') else 'benzina o gasolio',
                              'rumore': 'Silenziosa' if r[0] == 'Bicicletta' else 'Forte'}
    for sez, ints, righe in _tabelle(c11):
        if ints[:2] == ['Veicolo', 'Posti']:
            for r in righe:
                m = re.match(r'(\d+)(?:\s*\(\+?(\d+)[^)]*\))?', r[1])
                posti[r[0]] = {'posti': int(m.group(1)), 'fortuna': int(m.group(2) or 0), 'carico': _num(r[2]), 'casse': 0.5 if r[3].startswith('½') else _num(r[3]), 'noteCarico': r[4]}
        if ints[:2] == ['Veicolo', 'Spazi']:
            for r in righe:
                for nome in re.split(r',\s*', r[0]):
                    spazi[nome.strip().lower()] = int(_num(r[1]))
    def spazio(n):
        n = n.lower()
        for k, v in spazi.items():
            if k in n or n in k or (k.startswith('furgone') and 'blindato' in n and 'blindato' in k): return v
        return 0
    spazi_alias = {'Auto sportiva': 'auto sportiva', 'Fuoristrada o pick-up': 'fuoristrada o pick-up', 'Furgone portavalori blindato': 'furgone blindato'}
    veicoli = []
    for n, p in prof.items():
        x = dict(p); x.update(posti.get(n, {})); x['spazi'] = spazi.get(spazi_alias.get(n, n.lower()), spazio(n))
        veicoli.append(x)
    if len(veicoli) != 9 or any('carico' not in v or not v['spazi'] for v in veicoli): avvisi.append('Veicoli: profilo incompleto %s' % [v['nome'] for v in veicoli if 'carico' not in v or not v['spazi']])
    d['veicoli'] = veicoli
    # modifiche (cap. 11 §5)
    mod = []
    for sez, ints, righe in _tabelle(c11):
        if ints[:2] == ['Modifica', 'Abilità']:
            for r in righe:
                c = dict(zip(ints, r)); nome = _pulisci(r[0]); breve = re.sub(r'\s*\(.*\)$', '', nome)
                e = dict(EFFETTI.get(breve, {}))
                kml = re.search(r'-(\d+) km/l', c['Consumo']); e['kml'] = -int(kml.group(1)) if kml else 0
                if '+1 Instabilità' in c['Consumo']: e['instab'] = e.get('instab', 0) or 1
                if 'velocità massima -¼' in c['Consumo']: e['vel'] = 0.75
                mod.append({'nome': nome, 'breve': breve, 'sezione': re.sub(r'^[\d.]+\s*', '', sez), 'abilita': c['Abilità'], 'cc': _num(c['CC']), 'materiali': c['Materiali'],
                            'peso': _num(c['Peso']), 'effetto': c['Effetto'], 'consumo': c['Consumo'], 'spazi': 0 if breve in SENZA_SPAZIO else 1, 'e': e})
    if len(mod) != 19: avvisi.append('Modifiche ai veicoli: trovate %d' % len(mod))
    d['modifiche'] = mod
    rim = []
    for sez, ints, righe in _tabelle(c11):
        if ints[:2] == ['Rimorchio', 'Carico utile (kg)']:
            for r in righe:
                ef = r[4]; ins = re.search(r'\+(\d+) Instabilità', ef); kml = re.search(r'-(\d+) km/l', ef); vel = re.search(r'velocità massima (\d+)', ef); letti = re.search(r'(\d+) posti letto', ef)
                rim.append({'nome': r[0], 'carico': _num(r[1]), 'casse': _num(r[2]), 'peso': _num(r[3]), 'effetto': ef, 'instab': int(ins.group(1)) if ins else 0, 'kml': -int(kml.group(1)) if kml else 0,
                            'vel': int(vel.group(1)) if vel else 0, 'letti': int(letti.group(1)) if letti else 0, 'valore': r[5]})
    d['rimorchi'] = rim
    # rifugio: elementi, edifici, opere, trappole, pressione, Attenzione (cap. 12)
    for sez, ints, righe in _tabelle(c12):
        if ints[:2] == ['Elemento', 'RES']:
            d['elementi'] = [{'nome': r[0], 'res': _num(r[1]), 'str': _num(r[2]), 'ad': r[3], 'note': r[4], 'noPressione': 'non subisce la pressione' in r[4]} for r in righe]
        if ints[:2] == ['Edificio', 'Str']:
            d['edifici'] = [{'nome': r[0], 'str': _num(r[1])} for r in righe]
        if ints[:2] == ['Opera', 'Abilità']:
            d['opere'] = [{'nome': _pulisci(r[0]), 'abilita': r[1], 'cc': _num(r[2]), 'tempo': r[3], 'ore': _num(r[3]) * (8 if 'giorn' in r[3] and 'ore' not in r[3] else 1), 'materiali': r[4],
                           'res': None if r[5] in ('—', '') else _num(r[5]), 'str': None if r[6] in ('—', '') else _num(r[6]), 'strPiu': r[6].startswith('+'), 'rumore': r[7], 'note': r[8],
                           'tratto': 'tratto' in r[0]} for r in righe]
        if ints[:2] == ['Trappola', 'Abilità (grado)']:
            d['trappole'] = [{'nome': r[0], 'abilita': r[1], 'cc': r[2], 'tempo': r[3], 'effetto': r[4], 'rumore': r[5]} for r in righe]
        if ints[:2] == ['Zombi che premono', 'Pressione']:
            d['pressione'] = [[int(_num(r[0].split('-')[0])), int(_num(r[1]))] for r in righe]
        if ints[:2] == ['Accesso', 'Massimo']:
            d['affollamento'] = [{'accesso': r[0], 'max': int(_num(r[1]))} for r in righe]
        if ints[:2] == ['Base (zona)', 'Attenzione']:
            d['zone'] = [{'nome': r[0], 'base': int(_num(r[1]))} for r in righe]
        if ints[0] == 'Modificatori':
            d['attenzione'] = [{'nome': r[0], 'mod': int(_num(r[1]))} for r in righe]
        if ints[:2] == ['Riposo', 'Condizioni']:
            d['riposi'] = [{'nome': r[0], 'condizioni': r[1], 'effetto': _pulisci(r[2])} for r in righe]
        if ints[:2] == ['Livello', 'Esempi']:
            d['rumori'] = [{'livello': r[0], 'esempi': r[1], 'distanza': r[2]} for r in righe]
    for k, n in (('elementi', 19), ('edifici', 6), ('opere', 17), ('trappole', 9), ('pressione', 7), ('zone', 4), ('attenzione', 8)):
        if len(d.get(k, [])) != n: avvisi.append('Rifugio: %s trovati %d invece di %d' % (k, len(d.get(k, [])), n))
    return d
