# Le catalogue de la visionneuse : les noms français, les groupes et les réglages de chaque modèle (fonctions cat_lobby, cat_toit, cat_ile).
# Un modèle de dessin/modeles/ qui entre dans le jeu doit être ajouté ici, sinon il disparaît de la Bibliothèque et des scènes.
# Pour ajouter un modèle à la liste : l'ajouter dans le bon groupe ci-dessous (clé du modèle dans MODELS, nom français, type), puis
# python3 dessin/fabriquer.py && node dessin/test.js.   (Le texte qui suit explique les champs.)
# ---------------------------------------------------------------- le catalogue : les noms français et les réglages de chaque modèle
# t : bat (niveaux 1 à 6) · niv (niveaux 1 à nmax) · hero (élément + armé) · arme (élément) · el (élément) · std (rien à régler)
# r : rayon d'emprise (m), dessiné au sol par « Emprise » · sol:0 : pas de sol (objet suspendu) · az : angle de départ · ref:0 : repère de 1,70 m caché au départ
# sel : choix supplémentaires ; id = nom du champ de ctx (ou {id} dans tpl, la clé du modèle)
def I(k, n, t='std', **kw):
    d = {'k': k, 'id': k, 'n': n, 't': t}
    d.update(kw)
    return d


ELEM_HERO = {'braise': 'feu', 'roc': 'terre', 'sylve': 'bois', 'volt': 'elec', 'ondine': 'eau', 'zephyr': 'vent'}
NOM_HERO = {'braise': 'Braise (mage de feu)', 'roc': 'Roc (tank)', 'sylve': 'Sylve', 'volt': 'Volt', 'ondine': 'Ondine', 'zephyr': 'Zéphyr'}


def heros():
    return {'nom': 'Héros', 'items': [
        I('hero.' + h, NOM_HERO[h], 'hero', el0=ELEM_HERO[h], az=205, info='Regarde vers −Z · ' + ELEM_HERO[h].replace('elec', 'élec') + ' d’origine') for h in ELEM_HERO]}


def armes(noms):
    az = dict(az=60, ref=0)
    tous = [
        ('vm.pistolet', 'Pistolet'), ('vm.assaut', 'Fusil d’assaut'), ('vm.sniper', 'Fusil de précision'), ('vm.fusil', 'Fusil'),
        ('vm.pompe', 'Fusil à pompe'), ('vm.lance', 'Lance-flammes'), ('vm.pelle', 'Pelle'), ('vm.marteau', 'Marteau'),
        ('vm.masse', 'Masse'), ('vm.leurre', 'Leurre'), ('vm.radio', 'Radio (frappe aérienne)'), ('vm.grappin', 'Grappin')]
    return {'nom': 'Armes', 'items': [I(k, n, 'arme', info='Vue en main : l’avant est vers −Z', **az) for k, n in tous if k in noms]}


NATURE = [
    ('nat.pin1', 'Pin 1'), ('nat.pin2', 'Pin 2'), ('nat.pin3', 'Pin 3'), ('nat.arbre1', 'Arbre 1'), ('nat.arbre2', 'Arbre 2'), ('nat.arbre3', 'Arbre 3'),
    ('nat.palmier', 'Palmier'), ('nat.arbreMort', 'Arbre mort'), ('nat.souche', 'Souche'), ('nat.tronc', 'Tronc couché'),
    ('nat.buisson1', 'Buisson 1'), ('nat.buisson2', 'Buisson 2'), ('nat.fougere', 'Fougère'), ('nat.herbe', 'Touffe d’herbe'),
    ('nat.fleur1', 'Fleur 1'), ('nat.fleur2', 'Fleur 2'), ('nat.fleur3', 'Fleur 3'),
    ('nat.rocher1', 'Rocher 1'), ('nat.rocher2', 'Rocher 2'), ('nat.rocher3', 'Rocher 3'), ('nat.caillou', 'Caillou'), ('nat.rocherMousse', 'Rocher moussu'),
    ('nat.champi', 'Champignons'), ('nat.roseaux', 'Roseaux'), ('nat.nuage1', 'Nuage 1'), ('nat.nuage2', 'Nuage 2'),
    ('nat.recif', 'Récif'), ('nat.ilot', 'Îlot'), ('nat.mouette', 'Mouette')]
SETS = [
    ('set.portail', 'Portail'), ('set.etal', 'Étal'), ('set.marchand', 'Marchand (étal avec personnage)'), ('set.lanterne', 'Lanterne'),
    ('set.statue', 'Statue'), ('set.colonne', 'Colonne'), ('set.arche', 'Arche'), ('set.caisses', 'Caisses'), ('set.barriere', 'Barrière'),
    ('set.panneau', 'Panneau'), ('set.ponton', 'Ponton'), ('set.barque', 'Barque'), ('set.monolithe', 'Monolithe'), ('set.coeur', 'Sanctuaire du cœur'),
    ('set.ratelier', 'Râtelier d’armes'), ('obj.relique', 'Relique')]
SANS_SOL = {'nat.nuage1', 'nat.nuage2', 'nat.mouette'}
ELEMENTAIRES = {'set.monolithe': 'feu'}


def decors(cles):
    items = []
    for k, n in NATURE + SETS:
        if k in cles:
            kw = {}
            if k in SANS_SOL:
                kw['sol'] = 0
            t = 'std'
            if k in ELEMENTAIRES:
                t = 'el'
            items.append(I(k, n, t, **kw))
    return items


def habitants(cles):
    out = []
    if 'pnj.villageois' in cles:
        out.append(I('pnj.villageois', 'Villageois', sel=[{'id': 'v', 'nom': 'Variante', 'vals': [['0', 'Variante 1'], ['1', 'Variante 2'], ['2', 'Variante 3']]}], az=205))
    if 'pnj.armurier' in cles:
        out.append(I('pnj.armurier', 'Armurier', az=205))
    if 'pnj.animal' in cles:
        out.append(I('pnj.animal', 'Animal', az=205))
    if 'pnj.guide' in cles:
        out.append(I('pnj.guide', 'Guide', az=205))
    return {'nom': 'Habitants', 'items': out}


def cat_lobby():
    bats = [
        I('vil.hall', 'Cathédrale (Hall des héros)', 'bat', r=10.6, info='Emprise 10,6 m · on y entre · plus haute que les autres'),
        I('vil.armes', 'Arsenal (salle d’armes)', 'bat', r=8.7, info='Emprise 8,7 m · on y entre'),
        I('vil.musee', 'Musée', 'bat', r=9.4, info='Emprise 9,4 m · on y entre'),
        I('vil.maison', 'Maison', 'bat', r=8.2, info='Emprise 8,2 m · on y entre'),
        I('vil.taverne', 'Taverne', 'bat', r=8.5, info='Emprise 8,5 m · on y entre'),
        I('vil.marchand', 'Marchand', 'bat', r=8.4, info='Emprise 8,4 m · on y entre'),
        I('vil.mine', 'Mine d’étoiles', 'bat', r=8.5, info='Emprise 8,5 m · on y entre'),
        I('vil.elem', 'Hall des éléments', 'bat', r=8.5, info='Emprise 8,5 m · on y entre'),
        I('vil.fontaine', 'Fontaine', r=2.4, info='Emprise 2,4 m'),
        I('lob.astre', 'Astrolabe', r=3.7, info='Emprise 3,7 m'),
        I('vil.dessous', 'Dessous de l’île (la roche)', sol=0, info='Sous l’île flottante', ref=0),
    ]
    deco = decors({k for k, _ in NATURE + SETS} - {'nat.arbreMort', 'nat.souche', 'nat.tronc', 'nat.fougere', 'nat.herbe', 'nat.caillou', 'nat.rocherMousse', 'nat.roseaux', 'nat.recif', 'nat.ilot', 'nat.mouette', 'set.monolithe', 'set.panneau', 'set.ponton', 'set.barque', 'set.coeur', 'set.ratelier', 'obj.relique'})
    deco += [
        I('lob.banniere', 'Bannière', 'el'),
        I('lob.ilot', 'Îlot à la dérive', sol=0, ref=0, sel=[{'id': 'v', 'nom': 'Variante', 'vals': [['0', 'Variante 1'], ['1', 'Variante 2'], ['2', 'Variante 3']]}]),
        I('lob.sceau', 'Sceau du portail fermé (chaînes)', sol=0),
    ]
    for g, nom in (('arbre', 'Arbre céleste (cerisier)'), ('roc', 'Roc céleste'), ('sol', 'Sol céleste')):
        deco.append(I('pay.cel.' + g, nom, sel=[{'id': 'v', 'nom': 'Variante', 'vals': [['0', 'Variante 1'], ['1', 'Variante 2'], ['2', 'Variante 3']]}]))
    deco.append(I('pay.cel.grotte', 'Grotte céleste'))
    deco.append(I('pay.cel.monument', 'Monument céleste', ref=0))
    deco.append(I('pay.cel.flot', 'Îlot flottant (décor)', sol=0, sel=[{'id': 'v', 'nom': 'Variante', 'vals': [['0', 'Variante 1'], ['1', 'Variante 2']]}]))
    exp = [
        I('hall.voile', 'Cathédrale : statue sous son voile'),
        I('arm.housse', 'Arsenal : housse d’arme'),
        I('arm.expo', 'Arsenal : arme exposée', 'el', sel=[{'id': 'a', 'nom': 'Arme', 'vals': [['pistolet', 'Pistolet'], ['assaut', 'Fusil d’assaut'], ['sniper', 'Fusil de précision'], ['fusil', 'Fusil'], ['pompe', 'Fusil à pompe'], ['lance', 'Lance-flammes'], ['pelle', 'Pelle'], ['marteau', 'Marteau']]}], ref=0),
        I('mus.pieces', 'Musée : pièces exposées'),
        I('mar.articles', 'Marchand : marchandises'),
        I('tav.trophees', 'Taverne : trophées du manteau', ctx={'t': [1, 1, 1, 1]}),
        I('mine.charge', 'Mine : wagonnet', sel=[{'id': 'n', 'nom': 'Remplissage', 'vals': [['6', 'Plein'], ['3', 'À moitié'], ['1', 'Presque vide']]}], ref=0),
        I('elem.autels', 'Hall des éléments : autels', ctx={'ma': 5}),
        I('lob.butin', 'Butin (trophée du musée)', sel=[{'id': 'kind', 'nom': 'Trophée', 'vals': [[e, e.capitalize()] for e in ('feu', 'eau', 'bois', 'terre', 'elec', 'vent', 'relique', 'couronne', 'sceau')]}], ref=0),
    ]
    # (entrés dans le jeu le 14/12 : ils ne sont plus des propositions, leur place est ici)
    creatures = [I('requin.eau', 'Requin, type eau'), I('requin.eau.lisse', 'Requin, type eau (lissé)')]
    return {'jeu': 'lobby', 'titre': 'Île céleste', 'groupes': [
        {'nom': 'Bâtiments du village', 'items': bats}, heros(), armes({'vm.pistolet', 'vm.assaut', 'vm.sniper', 'vm.fusil', 'vm.pompe', 'vm.lance', 'vm.pelle', 'vm.marteau', 'vm.masse', 'vm.leurre', 'vm.radio', 'vm.grappin'}),
        {'nom': 'Décors et nature', 'items': deco}, habitants({'pnj.villageois', 'pnj.animal', 'pnj.guide'}),
        {'nom': 'Créatures', 'items': creatures}, {'nom': 'Expositions et accessoires', 'items': exp}]}


ZT = [('a', 'Rôdeur (chemise bleu canard)'), ('b', 'Rôdeur (chemise claire tachée)'), ('c', 'Coureur (sweat rouge)'), ('d', 'Colosse (bleu de travail)'),
      ('e', 'Sprinteur (veste jaune)'), ('f', 'Casseur (casque et gilet orange)'), ('g', 'Porteur (sac d’argent)'), ('h', 'Hurleur (blouse d’hôpital)')]
ZP = [('w1', 'Debout, bras tendus'), ('w0', 'Marche, pas 1'), ('w2', 'Marche, pas 2'), ('c0', 'Escalade 1'), ('c1', 'Escalade 2'), ('lie', 'À terre')]


def cat_toit():
    immeuble = [
        I('imm', 'Immeuble', az=28, info='26 × 26 m · 5 niveaux + toit', ref=1),
        I('volets', 'Volets des fenêtres', sel=[{'id': 'open', 'nom': 'Volets', 'vals': [['0', 'Fermés'], ['1', 'Ouverts']]}], info='Façades de l’immeuble'),
        I('ville', 'Ville (place et avenues)', sel=[{'id': 'geante', 'nom': 'Avenue', 'vals': [['0', 'Normale'], ['1', 'Géante (mode fuite)']]}], ref=0, info='280 m de côté'),
        I('tyro', 'Tyroliennes et passerelles', ref=0),
    ]
    tours = [I('tour.mg', 'Tourelle mitrailleuse'), I('tour.la', 'Tourelle laser'), I('tour.mo', 'Tourelle mortier'), I('tour.fl', 'Tourelle lance-flammes'),
             I('barricade', 'Barricade de route', sel=[{'id': 'n', 'nom': 'Variante', 'vals': [['0', 'Variante 1'], ['1', 'Variante 2'], ['2', 'Variante 3']]}]),
             I('mur', 'Mur d’avenue', sel=[{'id': 'long', 'nom': 'Longueur', 'vals': [['0', '15 m'], ['1', '32 m (mode fuite)']]}], ref=0),
             I('nid', 'Nid de sacs de sable')]
    objets = [I('heli', 'Hélicoptère des secours', ref=0), I('boutique', 'Boutique (station d’achat)'), I('leurre', 'Leurre'), I('missile', 'Missile'),
              I('cloison', 'Cloison cassable', sel=[{'id': 'lv', 'nom': 'Teinte', 'vals': [[str(i), 'Étage ' + str(i)] for i in range(5)]}, {'id': 'bad', 'nom': 'État', 'vals': [['0', 'Intacte'], ['1', 'Abîmée']]}]),
              I('trou', 'Trou dans une cloison'), I('gravats', 'Gravats'),
              I('planche', 'Planche de barricade', sel=[{'id': 'v', 'nom': 'Bois', 'vals': [['0', 'Clair'], ['1', 'Grisé']]}])]
    zomb = [I('zombie', 'Zombie', tpl='z.{tenue}.{pose}', az=25,
              sel=[{'id': 'tenue', 'nom': 'Tenue', 'vals': [list(x) for x in ZT]}, {'id': 'pose', 'nom': 'Pose', 'vals': [list(x) for x in ZP]}])]
    return {'jeu': 'toit', 'titre': 'Dernier Toit', 'groupes': [
        {'nom': 'Immeuble et ville', 'items': immeuble}, {'nom': 'Tourelles et barricades', 'items': tours}, {'nom': 'Zombies', 'items': zomb},
        {'nom': 'Objets', 'items': objets}, heros(),
        armes({'vm.pistolet', 'vm.assaut', 'vm.sniper', 'vm.fusil', 'vm.pompe', 'vm.lance', 'vm.pelle', 'vm.marteau', 'vm.masse', 'vm.leurre', 'vm.radio', 'vm.grappin'}),
        habitants({'pnj.villageois', 'pnj.animal', 'pnj.guide'})]}


BEST = [('enemy.b', 'Lutin', 'feu'), ('enemy.tank', 'Bélier', 'terre'), ('enemy.air', 'Raie des vents', 'vent'), ('enemy.dig', 'Foreur', 'terre'), ('enemy.ste', 'Spectre', 'elec'),
        ('enemy.rng', 'Mage', 'feu'), ('enemy.inc', 'Incendiaire', 'feu'), ('enemy.soi', 'Soigneur', 'eau'), ('enemy.bro', 'Brouilleur', 'elec'), ('enemy.gol', 'Golem', 'terre'),
        ('enemy.ecl', 'Éclat', 'terre'), ('enemy.sem', 'Semeur', 'bois'), ('enemy.tou', 'Tourbillon', 'vent'), ('enemy.gra', 'Graine', 'bois'),
        ('boss.1', 'Boss 1 : la Brute', 'feu'), ('boss.2', 'Boss 2 : le Seigneur invocateur', 'eau'), ('boss.3', 'Boss 3 : le Titan des Cinq', 'terre')]
ELS_ACHETES = [['feu', '1 élément : feu'], ['eau', '1 élément : eau'], ['feu,eau', '2 éléments : feu, eau'], ['feu,feu,feu', '3 fois feu (spécialité)'],
               ['feu,eau,bois,terre,elec', '5 éléments différents'], ['feu,feu,feu,eau,eau,eau,bois,bois,bois', '9 éléments (maximum)']]


def cat_ile():
    best = [I(k, n, 'el', el0=e, az=25) for k, n, e in BEST]
    defs = [I('tower.mortier', 'Bombarde (tour)', az=25, sel=[{'id': 'els', 'nom': 'Éléments achetés', 'vals': ELS_ACHETES}]),
            I('tower.canon', 'Canon (tour)', az=25, sel=[{'id': 'els', 'nom': 'Éléments achetés', 'vals': ELS_ACHETES}]),
            I('tower.archer', 'Tour de guet', az=25, sel=[{'id': 'els', 'nom': 'Éléments achetés', 'vals': ELS_ACHETES}]),
            I('wall', 'Mur du joueur', 'niv', nmax=3, az=25),
            I('shot.bomb', 'Projectile : bombe', 'el'), I('shot.ball', 'Projectile : boulet', 'el'), I('shot.arrow', 'Projectile : flèche', 'el')]
    nat = decors({k for k, _ in NATURE + SETS if k not in ('set.monolithe', 'set.ratelier')})
    nat.append(I('set.monolithe', 'Monolithe', 'el'))
    for it in nat:
        if it['k'] == 'set.coeur':
            it['t'] = 'el'
    return {'jeu': 'ile', 'titre': 'L’Île des Cinq', 'groupes': [
        {'nom': 'Bestiaire (attaquants et boss)', 'items': best}, {'nom': 'Défenses', 'items': defs}, {'nom': 'Navire des envahisseurs', 'items': [I('set.navire', 'Navire de guerre', ref=0, az=25)]},
        heros(), armes({'vm.pistolet', 'vm.assaut', 'vm.sniper', 'vm.fusil', 'vm.pompe', 'vm.lance', 'vm.pelle', 'vm.marteau', 'vm.grappin'}),
        {'nom': 'Décors et nature', 'items': nat}, habitants({'pnj.villageois', 'pnj.animal', 'pnj.guide'})]}


