const lookup=Object.fromEntries(ideas.map(t=>[t.id,t]));
const colors={b:'#f9a6d7',e:'#80dfce',s:'#9dbfff',l:'#ffcf7e',n:'#5df2c1',f:'#72dfff',a:'#ff9c91',m:'#c7a6ff'};
const roots={b:'sun',e:'food',s:'sleep',f:'focus',l:'sun',a:'sport',n:'food',m:'mind'};
const names={b:'Biohacking',e:'Environnement',s:'Sommeil',f:'Concentration',l:'Lumière & biologie',a:'Mouvement',n:'Nutrition',m:'Stress & émotions'};
const homeNodes=[
 ['sleep',.5,.415,145],['sup',.225,.21,106],['focus',.778,.21,110],['food',.203,.659,115],['mind',.8,.66,112],['sport',.5,.814,111],
 ['sun',.50,.114,'up'],['clock',.371,.265,'up'],['mg',.098,.124,'down'],['crea',.315,.062,'up'],['omega',.106,.324,'down'],['cafe',.655,.089,'up'],['work',.917,.115,'down'],['dop',.91,.336,'down'],
 ['exposure',.086,.507,'up'],['protein',.224,.477,'up'],['fiber',.077,.715,'down'],['carbs',.319,.583,'up'],['calories',.242,.869,'down'],
 ['mito',.36,.74,'down'],['vo2',.64,.74,'down'],['force',.655,.907,'down'],['hot',.648,.48,'up'],['biohack',.615,.265,'up'],['breath',.91,.536,'up'],['life',.875,.865,'down']
];
const mobileNodes=[
 ['sleep',.5,.404,96],['sup',.2,.156,78],['focus',.80,.156,80],['food',.19,.623,78],['mind',.775,.623,78],['sport',.5,.838,83],
 ['crea',.18,.044,'up'],['cafe',.81,.044,'up'],['sun',.5,.195,'up'],['exposure',.163,.353,'up'],['biohack',.827,.353,'up'],['hot',.81,.46,'down'],['protein',.146,.494,'up'],['carbs',.39,.609,'down'],['fiber',.093,.879,'down'],['calories',.29,.915,'down'],['mito',.248,.78,'down'],['vo2',.753,.78,'down'],['life',.81,.92,'down']
];
const homeLines='sleep-sun sleep-clock clock-sun sleep-focus sleep-sup sleep-mind sleep-food sleep-sport sleep-hot sleep-biohack biohack-hot biohack-life biohack-sup sleep-life sup-mg sup-crea sup-omega sup-food cafe-focus cafe-sleep focus-work focus-dop focus-mind mind-breath food-exposure food-fiber food-carbs food-protein food-calories sport-mito sport-vo2 sport-force sport-food vo2-mito life-vo2 life-exposure'.split(' ').map((s,i)=>[...s.split('-'),i%2?.13:-.13]);

const bridges={};
function link(a,b,t){(bridges[a]??={})[b]=t;(bridges[b]??={})[a]=t}
for(let s of `sun sleep Le signal lumineux du matin aide à synchroniser le prochain cycle veille-sommeil.
sun clock La lumière captée par la rétine fournit à l’horloge son repère quotidien.
sun focus L’éveil favorisé par le jour prépare le terrain pour une tâche attentive.
sun walk Une sortie à pied combine lumière extérieure et activité douce.
sun mind Le rythme quotidien de lumière et de repos participe à la régulation de l’humeur.
sun food La lumière et l’heure du premier repas donnent des repères temporels complémentaires.
sun mel La lumière du matin et l’obscurité du soir encadrent la période de sécrétion de mélatonine.
sun cort Le cortisol varie naturellement autour du réveil, au moment où la lumière signale le début du jour.
sun vision Certaines cellules de la rétine renseignent l’horloge sur la lumière ambiante.
sun skin Recevoir de la lumière du jour et protéger sa peau des UV sont compatibles.
sun vitd L’horloge utilise la lumière reçue par les yeux. La synthèse de vitamine D dépend des UVB sur la peau.
sun dop L’éveil et l’envie d’agir sont deux composantes distinctes de la mise en route matinale.
sun sport La lumière et l’activité physique donnent toutes deux des repères à l’organisme sur l’heure du jour.
sun cafe Le jour aide à synchroniser l’horloge, la caféine atténue temporairement la sensation de fatigue.
sleep cafe La caféine masque la pression de sommeil et une prise tardive peut retarder l’endormissement.
sleep clock L’horloge détermine en partie quand le besoin de dormir devient le plus perceptible.
sleep night Un éclairage intense tardif peut décaler la préparation au sommeil.
sleep mel Cette hormone renseigne le corps sur la nuit biologique. Elle ne mesure pas la profondeur du sommeil.
sleep deep Les proportions de sommeil lent profond et paradoxal évoluent au fil de la nuit.
sleep recovery Le sommeil est l’un des temps de récupération entre deux entraînements.
sleep focus Une mauvaise nuit rend le maintien de l’attention plus difficile le lendemain.
sleep food Les horaires de repas et de coucher participent à la régularité des rythmes quotidiens.
sleep mg Les épisodes confrontent l’intérêt du magnésium et les limites des données sur l’endormissement.
sleep hot Le refroidissement qui suit un bain chaud est discuté en lien avec l’endormissement.
sleep nsdr Le repos guidé fait partie des pauses en journée, avec un rôle différent de celui du sommeil.
sleep alcohol La somnolence liée à l’alcool peut masquer une nuit plus fragmentée.
sleep learn Le repos qui suit le travail de rappel aide à consolider les souvenirs.
sleep mind Les pensées récurrentes peuvent retarder le coucher. La fatigue complique ensuite la régulation émotionnelle.
clock fast Les horaires des repas envoient des repères aux horloges périphériques.
clock night Le moment d’exposition à la lumière peut avancer ou retarder l’horloge.
clock mel La sécrétion nocturne de mélatonine est un signal de l’horloge.
deep food Les épisodes relient l’horaire du dîner à la qualité de la nuit et examinent aussi le rôle des phases de sommeil.
focus cafe La caféine augmente surtout la vigilance. Diriger son attention reste une compétence distincte.
focus work Une période sans distractions permet d’exercer l’attention soutenue sur un problème.
focus dop L’anticipation d’un résultat peut soutenir l’effort exigé par une tâche.
focus plastic L’attention sélectionne les informations que l’apprentissage pourra stabiliser.
focus breath Prendre le souffle pour cible rend perceptible le moment où l’attention s’échappe.
focus mind Une forte tension peut détourner l’attention de la tâche vers la menace perçue.
focus adhD Dans le TDAH, diriger et maintenir l’attention peut demander des stratégies adaptées.
focus learn Rappeler une idée sans notes demande de sélectionner et de maintenir les indices utiles.
focus creat La créatine est étudiée pour le fonctionnement cognitif, avec des résultats moins solides que pour l’effort musculaire.
focus medit Revenir à la cible après une distraction est au cœur de la pratique d’attention focalisée.
focus habit Un rituel de démarrage simplifie la transition vers une tâche exigeante.
focus sport Wendy Suzuki décrit les liens entre activité aérobie, attention et mémoire.
focus vision Un point de fixation peut servir de cible à l’attention visuelle.
work plastic Alterner travail concentré et repos sépare l’encodage de la consolidation.
work cafe Une hausse de vigilance peut aider à démarrer, mais ne supprime pas les interruptions.
work habit Réserver le même créneau peut alléger la décision de se remettre au travail.
dop drive Les circuits de récompense participent à l’estimation de l’effort que vaut un résultat.
dop sport Un progrès perçu pendant l’effort peut devenir un motif de répétition.
dop addict Les indices qui prédisent une récompense peuvent déclencher une envie même lorsque le plaisir baisse.
dop habit Une conséquence attendue influence la répétition de l’action qui l’a précédée.
dop tyro La tyrosine est un précurseur de la dopamine, sans effet garanti sur la motivation.
dop sugar Une saveur sucrée peut servir d’indice prédictif de récompense.
food fiber Les fibres modifient la structure des repas et fournissent des substrats au microbiote.
food gut Une partie des aliments que nous ne digérons pas directement nourrit des microbes intestinaux.
food fast La fenêtre alimentaire ajoute la dimension du temps à la composition de l’assiette.
food protein Les aliments riches en protéines apportent des matériaux pour le renouvellement des tissus.
food sport L’effort modifie les besoins en énergie, en eau et en nutriments.
food walk Les muscles actifs utilisent de l’énergie et peuvent capter du glucose après un repas.
food sup Les apports alimentaires existants sont le point de départ de l’évaluation d’un complément.
food omega Le poisson gras constitue une source alimentaire d’EPA et de DHA.
food mood L’appétit varie avec l’humeur et le système digestif envoie des signaux au cerveau.
food sugar La matrice des aliments change la vitesse d’absorption des glucides.
fiber gut Certains microbes transforment des fibres en acides gras à chaîne courte.
gut ferment La fermentation introduit des aliments transformés par des micro-organismes.
gut pro Un effet sur la flore dépend de la souche et du contexte étudiés.
gut mood L’axe intestin-cerveau comprend des voies nerveuses, immunitaires et métaboliques.
fiber sugar Les fibres peuvent ralentir l’absorption des sucres d’un aliment.
protein force La résistance stimule l’adaptation musculaire et les acides aminés fournissent les matériaux.
protein whey La whey est une façon parmi d’autres de couvrir une partie des apports protéiques.
sport force La résistance entraîne les muscles à produire davantage de force.
sport endure L’endurance permet de répéter ou de maintenir un effort dans le temps.
sport recovery Les intervalles entre séances permettent de dissiper la fatigue et de s’adapter.
sport walk La marche permet d’ajouter de l’activité au quotidien hors des séances structurées.
sport protein Les apports en acides aminés soutiennent le renouvellement musculaire après l’effort.
sport mind L’activité peut faire varier le niveau de tension. Une charge excessive ajoute aussi du stress.
sport mobility La mobilité détermine l’amplitude que l’on peut contrôler pendant un exercice.
sport breath La ventilation s’adapte à la demande en énergie et à l’élimination du CO₂.
sport crea Les efforts courts et répétés sollicitent le système de la phosphocréatine.
sport plan Un objectif mesurable aide à répartir les différents types d’effort dans la semaine.
force mass Muscle plus volumineux et meilleure coordination nerveuse peuvent tous deux contribuer à la force.
force crea La phosphocréatine participe aux répétitions intenses et brèves.
force cold Les immersions froides répétées juste après la musculation peuvent limiter l’hypertrophie.
force recovery La fatigue accumulée peut masquer un gain de force lors d’un test.
endure zone Les efforts à allure conversationnelle développent la capacité à soutenir un travail aérobie.
endure interval Les alternances d’effort et de récupération entraînent la capacité à répéter une intensité élevée.
endure electro La durée et la chaleur modifient les pertes de sodium dans la sueur.
electro water L’équilibre hydrique dépend de la quantité d’eau et des sels dissous.
mind breath La respiration est une des rares fonctions automatiques que l’on peut aussi moduler volontairement.
mind medit Observer une émotion permet de repérer le délai entre la sensation et la réaction.
mind mood Des épisodes de tension répétés peuvent colorer l’humeur sur plusieurs jours.
mind recovery La charge mentale contribue aussi à la fatigue que l’on apporte à la séance suivante.
mind bonds Les relations peuvent apporter du soutien ou constituer une source durable de tension.
mind emotion Un mot précis aide à décider si l’on a besoin de calme, de recul ou de soutien.
mind cort Une réponse de stress aiguë mobilise l’énergie. Sa durée et son contexte comptent.
mind fear Une alerte corporelle peut réapparaître en présence d’un indice associé à un danger passé.
mind self Prendre une perspective extérieure aide à changer l’interprétation d’une situation stressante.
breath sigh Une double inspiration suivie d’une expiration lente reproduit le motif du soupir naturel.
breath box Les quatre temps égaux structurent l’attention autour d’un rythme.
breath medit Le souffle sert de point de retour quand les pensées s’éloignent.
bonds talk La reformulation permet de vérifier sa compréhension avant de répondre.
mood omega Des études explorent l’EPA dans certains troubles de l’humeur, avec des résultats variables.
recovery cold Une diminution des courbatures ne garantit pas une meilleure adaptation à long terme.
recovery mg Le magnésium intervient dans la fonction musculaire et apparaît aussi dans les discussions sur le repos.
crea protein La créatine soutient des efforts courts. Les protéines fournissent les acides aminés nécessaires au muscle.
crea sup Le type d’effort visé détermine ce que l’on peut attendre de la créatine.
sup omega Les besoins dépendent en partie de la consommation de poissons gras.
sup mg Les formes de magnésium diffèrent par leur tolérance et les usages étudiés.
sup vitd Un bilan médical peut guider les décisions en cas de risque de déficit.
sup cafe La caféine d’une boisson et celle d’un mélange sportif s’additionnent.
sup thea Les effets d’un composé pris seul sont plus faciles à distinguer que ceux d’une association.
sup ash Les extraits végétaux peuvent avoir des effets indésirables et des interactions médicamenteuses.`.replace('adhD','adhd').replace('focus creat ','focus crea ').split('\n')){let [a,b,...rest]=s.split(' ');if(!lookup[a]||!lookup[b])throw Error(a+b);link(a,b,rest.join(' '))}
function shared(a,b){return Object.keys(lookup[a].refs).filter(i=>i in lookup[b].refs)}
function neighbors(id){
 let obj=lookup[id],links=bridges[id]||{};
 let all=ideas.filter(t=>t.id!==id).map(t=>{let mutual=shared(id,t.id),rel=links[t.id],same=t.g===obj.g;
 let reason=rel||(mutual.length?tr('Épisode commun · ','Shared episode · ')+episodes[mutual[0]].title:'');
 let score=rel?500-Object.keys(links).indexOf(t.id):mutual.length*3+(same?1:0);
 return {t,score,reason,mutual}}).filter(x=>x.reason).sort((a,b)=>b.score-a.score);
 const first=(pinned[id]||'').split(' ');
 const priority=x=>first.includes(x.t.id)?first.indexOf(x.t.id):99;
 return all.sort((a,b)=>priority(a)-priority(b));
}
for(let line of `learn plastic La récupération en mémoire et les corrections successives transforment la trace d’un apprentissage.
learn error Se tester sans support permet de repérer une erreur que la relecture seule peut masquer.
learn balance Une habileté motrice s’affine en comparant les résultats attendus et les sensations réelles.
learn creative Reformuler de mémoire et faire des associations personnelles offrent deux manières de retravailler une idée.
habit goals La répétition d’un geste observable traduit un objectif de long terme en action quotidienne.
habit journal Consigner des répétitions permet de distinguer une routine installée d’un effort ponctuel.
habit drive Une routine bien préparée demande moins de décisions lors des jours de faible motivation.
goals self La façon de se raconter une difficulté influe sur la possibilité d’adapter ses objectifs.
goals creative L’écriture libre peut faire ressortir des intérêts qui reviennent et orienter un projet.
goals journal Un critère de progrès consigné à chaque étape facilite la révision d’un objectif.
error plastic Le décalage entre le geste prévu et le geste réalisé sert de signal de correction.
error self Décrire précisément un geste à corriger évite de transformer un échec en jugement global.
adhd dop La dopamine fait partie des messagers impliqués dans la motivation et le contrôle de l’attention.
adhd nicotine Le bref effet ressenti sur l’attention ne fait pas du tabac un traitement du TDAH.
adhd phos Le podcast examine des pistes nutritionnelles sans les placer au même niveau que les traitements évalués.
adhd omega L’épisode sur le TDAH discute des études sur l’EPA et le DHA sans établir d’alternative aux soins.
vision eyes Les pauses au loin interrompent la mise au point prolongée de près.
vision lute La lutéine et la zéaxanthine sont des pigments de la macula, la zone de vision centrale.
vision scent Les sens transmettent des indices que le cerveau interprète selon le contexte et les expériences passées.
vision skin Les épisodes sur la vision et la peau distinguent les effets de la lumière visible des risques des UV.
eyes work Une pause visuelle peut prendre place entre deux périodes de travail sur écran.
scent bonds L’odeur d’une personne familière peut être associée à des souvenirs sociaux.
sleep gly Les deux substances font partie des pistes étudiées pour faciliter l’endormissement, avec des données limitées.
sleep api Les échanges sur l’endormissement distinguent une boisson à la camomille du principe actif isolé.
sleep thea La théanine revient dans les discussions sur l’apaisement avant la nuit.
sleep ino Le myo-inositol est évoqué à propos des réveils nocturnes et des pensées qui les accompagnent.
sleep cherry Le sommeil fait partie des critères évalués dans les recherches sur la cerise acidulée.
sleep val Les préparations à base de valériane sont une des options végétales examinées avec Matt Walker.
deep alcohol L’alcool peut modifier l’alternance des phases de sommeil au cours de la nuit.
nsdr medit Les deux pratiques peuvent s’appuyer sur l’attention aux sensations corporelles.
nsdr recovery Une pause guidée fournit un moment de repos éveillé quand on se sent fatigué.
hot water Transpirer dans un sauna entraîne des pertes d’eau qu’il faut prendre en compte.
hot cold Le chaud et le froid sollicitent la thermorégulation par des voies différentes.
cafe thea Le thé contient à la fois un stimulant et un acide aminé étudié pour la détente.
cafe taur Les boissons énergisantes associent souvent les deux substances, ce qui complique l’attribution des effets.
cafe endure La caféine est étudiée pour la perception de l’effort lors d’activités prolongées.
gpc cho L’alpha-GPC apporte de la choline, également disponible dans certains aliments.
gpc focus La synthèse d’acétylcholine constitue le lien étudié entre cette substance et l’attention.
gpc pea Le podcast les évoque ensemble dans sa discussion des substances actives sur l’éveil.
dop pea L’épisode sur la motivation compare des composés agissant sur les signaux liés à la récompense.
dop muc La L-DOPA contenue dans cette plante participe directement à la voie de synthèse de la dopamine.
dop nicotine La libération de dopamine contribue au renforcement de l’usage de nicotine.
hunger fast La faim peut se caler sur les heures habituelles des repas et varier quand on les déplace.
hunger fiber Le volume et la texture d’un repas peuvent modifier la sensation de satiété.
hunger protein La teneur d’un repas en protéines peut influencer le retour de la faim.
sugar berb La berbérine est étudiée pour ses effets sur la régulation du glucose, avec un risque d’interactions.
sugar calf Le travail musculaire est une voie par laquelle le glucose sanguin peut être utilisé.
sugar glut Le podcast évoque la glutamine dans les discussions sur les envies de sucre, avec peu de preuves.
keto fast Repousser un repas et restreindre les glucides peuvent modifier la répartition des carburants utilisés.
keto car La carnitine participe au transport de lipides nécessaires à certaines voies énergétiques.
keto mental Les travaux présentés en psychiatrie métabolique testent des hypothèses encore en cours d’évaluation.
keto nad Le NAD+ participe à des réactions essentielles pour produire de l’énergie à partir des nutriments.
life nad Un changement de concentration de NAD+ ne renseigne pas directement sur la durée de vie.
life res Des travaux sur les mécanismes du vieillissement explorent le resvératrol sans preuve de gain de longévité humaine.
life force La force musculaire soutient l’autonomie dans les gestes de la vie courante.
life endure Pouvoir maintenir un effort permet de conserver la capacité de faire des trajets à pied.
life balance Le contrôle des appuis intervient dans les déplacements et la prévention des chutes.
life grip La force de préhension est un marqueur associé à la santé fonctionnelle, avec des limites individuelles.
force grip La prise peut limiter la charge portée même si les autres muscles seraient capables de la soutenir.
force push Les pompes utilisent le poids du corps comme résistance pour le haut du corps.
force warmup Répéter progressivement le geste prépare l’amplitude et la coordination utiles à une série chargée.
force cycle Le suivi des performances sur plusieurs cycles peut guider des adaptations individuelles.
force journal À exercice identique, la charge et les répétitions témoignent de la progression.
force plan La fréquence et la difficulté des séances dépendent de la qualité physique recherchée.
mass plan Volume hebdomadaire et récupération sont deux paramètres de programmation de l’hypertrophie.
mobility stretch Les étirements statiques visent l’amplitude accessible dans une position maintenue.
mobility warmup Les mouvements dynamiques explorent activement l’amplitude utile pour la séance.
mobility balance L’amplitude accessible et la stabilité contribuent ensemble au contrôle du mouvement.
endure beet Les études sur les nitrates examinent notamment la consommation d’oxygène à allure constante.
interval beta L’acidité intramusculaire figure parmi les limites de certains efforts intenses répétés.
interval push Une série de pompes répétée à intervalles réguliers sollicite l’endurance locale.
citr beet Deux voies différentes de production du monoxyde d’azote relient ces substances.
citr sex Les mécanismes de vasodilatation sont aussi étudiés en santé sexuelle.
recovery cur La curcumine fait partie des produits étudiés pour la douleur musculaire après l’effort.
recovery cherry Les recherches sur les courbatures évaluent cet extrait après des séances exigeantes.
recovery rhodi Le ressenti de fatigue et les marqueurs hormonaux sont deux dimensions de la récupération.
recovery peptide Les promesses de réparation des tissus dépassent parfois les données humaines disponibles.
recovery glut L’intérêt d’un apport supplémentaire pour le sportif dépend du contexte nutritionnel.
recovery cold L’immersion peut modifier les douleurs ressenties sans garantir une meilleure adaptation.
hormone cycle La variation des hormones ovariennes participe aux différentes phases du cycle.
hormone hair La sensibilité locale des follicules aux androgènes varie selon les personnes.
hormone sex La libido dépend en partie des hormones, mais aussi de facteurs relationnels et médicaux.
hormone plant Ces plantes sont discutées dans le contexte des promesses d’augmentation de la testostérone.
hormone zinc Les fonctions des micronutriments dans les voies hormonales ne justifient pas un apport excessif.
skin vitc La vitamine C joue un rôle dans la formation du collagène.
skin col L’élasticité de la peau est un des critères examinés dans les études sur le collagène.
skin vitd Les UVB permettent la synthèse de vitamine D mais augmentent aussi les dommages cutanés.
peptide hair Cet épisode aborde le rôle des signaux de croissance dans le cycle des follicules.
sex bonds Dans une relation, sécurité émotionnelle et communication modifient la façon de vivre le désir.
bonds thanks Un souvenir d’aide reçue peut rendre plus visible le soutien présent dans une relation.
bonds emotion Préciser une émotion facilite l’expression d’un besoin au cours d’un échange.
emotion talk Nommer la tension ressentie peut aider à vérifier la perception de son interlocuteur.
mood thanks Le récit d’un geste de soutien peut faire revenir les émotions liées à ce moment.
mood mental Une perte durable d’intérêt associée à d’autres symptômes mérite une évaluation clinique.
mental bipolar Des épisodes dépressifs peuvent exister dans les deux cas, d’où l’importance de rechercher d’autres phases.
mental psy L’épisode sur la psilocybine examine des essais cliniques sur des symptômes dépressifs.
mental crea Certains travaux explorent le métabolisme énergétique cérébral dans la dépression. Ce rôle reste à établir.
mood canna Les effets ressentis à court terme et les associations observées avec un usage fréquent doivent être distingués.
addict canna Les épisodes sur les addictions et le cannabis examinent le risque de dépendance avec un usage régulier.
addict nicotine La rapidité de l’effet et la répétition des prises entretiennent la dépendance.
addict alcohol Le soulagement à court terme peut contribuer à la répétition des prises malgré les conséquences.
fear saff L’épisode aborde les limites de plusieurs extraits végétaux évoqués pour l’anxiété.
fear breath Une respiration confortable peut aider à apaiser momentanément la réaction corporelle d’alerte.
cort ash Les recherches sur le stress distinguent les taux de cortisol et la tension ressentie.
cort rhodi La rhodiole est discutée dans le cadre du suivi de la fatigue et du cortisol.
cort phos L’épisode sur les hormones aborde les essais portant sur la réponse au stress.
cort cycle Les épisodes interrogent ensemble stress, disponibilité énergétique et fonction reproductive.
medit box La régularité des quatre phases peut servir de support à l’attention.
sigh box Une pratique allonge surtout l’expiration, l’autre répartit le rythme en quatre temps.
walk zone Une marche soutenue peut constituer une activité aérobie d’intensité modérée.
walk mood Une promenade associe l’effet de l’activité, du contexte extérieur et parfois du contact social.`.split('\n')){let [a,b,...s]=line.split(' ');if(!lookup[a]||!lookup[b])throw Error(a+b);link(a,b,s.join(' '))}


// Populate the gaps between large stars at three levels of zoom.
// Each new point is attached to an existing, editorially linked idea.
function expandMap(points,connections,w,h,font,large){
 if(w<480&&h<390)return;
 const used=[],widthOf=surfaceText();
 function surfaceText(){let ctx=document.createElement('canvas').getContext('2d');return (s,z)=>{ctx.font=z+'px Arial';return ctx.measureText(s).width}}
 function box(x,y,ww,hh){return [x-ww/2,y-hh/2,x+ww/2,y+hh/2]}
 for(let [key,p] of Object.entries(points)){
  let ww=widthOf(lookup[key].title,p.r?large:font),hh=p.r?large:font,lr=(p.pos==='left'?-1:p.pos==='right'?1:0);
  let dy=p.r?p.r*.50+9+hh/2:lr?0:p.pos==='up'?-15-hh/2:16+hh/2;
  used.push(box(p.x,p.y,(p.r||16)+8,(p.r||16)+8),box(p.x+lr*(15+ww/2),p.y+dy,ww+10,hh*1.35+6))
 }
 let priority=[...targeted,...'bpa endocrine phthalates pfas micro packaging waterfilter indoorair aerobic anaerobic insulin inflammation life mg fast habit drive hydrate water zone recovery life plastic learn cort cycle fear bonds nsdr vision sup endure mobility hot cold thea fiber sigh goals mood sugar night gut hunger'.split(' ')];
 let extras=ideas.filter(t=>!points[t.id]).sort((a,b)=>(priority.indexOf(a.id)+1||800)-(priority.indexOf(b.id)+1||800));
 const levels=[[1,1.48,14,9],[2,2.1,17,7.7],[3,2.95,19,6]];
 for(let [level,scale,quota,sz] of levels){
   let count=0,target=level===3?110:Math.max(4,Math.round(w*h/670000*quota));
   for(let t of extras){
    if(points[t.id]||count>=target)continue;
    let valid=Object.keys(bridges[t.id]||{}).filter(k=>points[k]&&(!points[k].level||points[k].level<level));
    if(!valid.length&&level===3)valid=neighbors(t.id).map(a=>a.t.id).filter(k=>points[k]&&!points[k].level);
    let next=null,ww=widthOf(t.title,sz)+13,hgt=sz*1.6+10;
    for(let id of valid.slice(0,4)){
      let p=points[id],r=(p.r||18)*.49+min(w,h)*.039+7;
      for(let j=0;j<100;j++){
       let ang=(j*2.39996+t.id.charCodeAt(1)*.94),mid=j%2===0?-1:1;
       let d=r+(j/100)*(min(w,h)*(level===3?.46:.22)),x=p.x+d*cos(ang),y=p.y+d*sin(ang),tx=x+mid*(ww/2+3);
       let b=box(tx,y,ww+10,hgt);
       if(b[0]<6||b[1]<9||b[2]>w-6||b[3]>h-8)continue;
       if(used.some(a=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3]))continue;
       if(!next||d<next.d)next={id,d,b,x,y,mid};break
      }
    }
    if(!next)continue;
    count++;used.push(next.b);
    points[t.id]={x:next.x,y:next.y,pos:next.mid===-1?'left':'right',r:0,level,sz};
    connections.push([next.id,t.id,.11*(next.mid),true,level]);
   }
 }
}


for(const t of ideas)if(t.parent)link(t.id,t.parent,t.take);
link('hot','recovery','Les études sur la chaleur après l’effort distinguent le confort immédiat et les adaptations après plusieurs séances.');
link('hot','endure','Le temps tenu à vitesse fixe et le temps pour parcourir une distance donnée sont deux mesures différentes.');
link('hot','life','Les cohortes finlandaises comparent la mortalité de groupes qui fréquentent le sauna à des rythmes différents.');
