/* Duello dei Prodigi: il regolamento in inglese, spagnolo, francese e tedesco (stessa struttura di duello-rules.js). */
(function (root) {
  'use strict';
  root.DUELLO_RULES_I18N = {
    en: [
      { sec: 'The goal', items: [
        { t: 'Three ways to win', a: 'Two players, three ages. You win at once with military supremacy (the conflict pawn reaches the opposing capital) or scientific supremacy (6 different scientific symbols). If nobody manages it, at the end of the third age whoever has more points wins: the civilian victory.', k: 'victory win supremacy civilian' },
        { t: 'Your city', a: 'All the cards you build and the marvels you raise form your city. Your opponent\'s is always at the top, yours at the bottom (on a wide screen: yours on the left, theirs on the right). Tap one to see it in full.', k: 'city cards buildings' }
      ] },
      { sec: 'Setup', items: [
        { t: 'Coins and tokens', a: 'Each player starts with 7 coins. 5 random progress tokens are placed on the board; the other 5 stay out of the game (only the Archive of Stars uses them).', k: 'start coins tokens' },
        { t: 'Choosing the marvels', a: '4 marvels are revealed: the first player takes 1, the other takes 2, the last one goes to the first player. Then 4 more: this time the other player picks first, with the same pattern. In the end each player has 4 marvels.', k: 'marvels draft choice' },
        { t: 'The age decks', a: 'Each age has its own deck: 23 cards for Ages I and II, 20 for Age III. 3 random cards are removed unseen from each deck; 3 random guilds are added to Age III. 20 cards per age remain.', k: 'deck cards guilds age' }
      ] },
      { sec: 'The pyramid and your turn', items: [
        { t: 'The pyramid', a: 'At the start of each age the 20 cards are laid out as a pyramid: some rows face up, others face down. Its shape changes from age to age.', k: 'pyramid structure rows' },
        { t: 'Available cards', a: 'You may only take an available card, that is, one not covered (even partly) by other cards. When a face-down card becomes available, it is turned over at once. Face-down guilds can be recognised by their purple back.', k: 'available covered flip' },
        { t: 'Your turn', a: 'Take an available card and do one of three things: build the building, discard the card for coins, or use it to build one of your marvels. Then it is your opponent\'s turn.', k: 'turn action build discard marvel' }
      ] },
      { sec: 'Building', items: [
        { t: 'The cost', a: 'On its left each card shows what it needs: coins and/or resources (wood, clay, stone, glass, papyrus). Coins are paid to the bank. Resources are not spent: you just need to produce them. Some cards are free.', k: 'cost resources coins pay' },
        { t: 'Production', a: 'Brown cards produce raw materials (wood, clay, stone), grey cards manufactured goods (glass, papyrus). Every turn your city produces everything they show: it is like having those resources for every construction.', k: 'production brown grey' },
        { t: 'Trading', a: 'You buy the resources you lack from the bank. Each costs 2 coins plus 1 for every symbol of that resource your opponent produces with brown and grey cards. So producing a resource also makes it dearer for the other player. The game works out the lowest price for you.', k: 'trade buy price bank' },
        { t: 'Stores and customs', a: 'The Stone, Clay and Timber stores and the Customs house (glass and papyrus) fix the price of that resource at 1 coin, whatever your opponent produces.', k: 'store customs fixed price' },
        { t: 'Resources of your choice', a: 'Forum, Caravanserai, Crystal Lighthouse and Harbour of a Hundred Sails produce one resource of your choice each turn among those shown. They do not count towards your opponent\'s price.', k: 'choice forum caravanserai' },
        { t: 'Chains', a: 'Many cards show a small white symbol (mask, moon, book, tower…). Later, the card with the same symbol in its cost is built for free. Cards that are free thanks to a chain have a green border.', k: 'chain link symbol free' },
        { t: 'Discarding', a: 'You can always discard an available card: take 2 coins plus 1 for each yellow card in your city. Discarded cards stay visible (button with two cards at the top).', k: 'discard coins yellow' }
      ] },
      { sec: 'Marvels', items: [
        { t: 'Building a marvel', a: 'Take an available card and use it to build one of your marvels, paying its cost: the card is tucked under the marvel and does not count as a building. The marvel\'s effect applies at once.', k: 'marvel build cost' },
        { t: 'At most 7', a: 'Only 7 marvels can be built in the whole game. When the seventh is built, the eighth leaves the game.', k: 'seven marvels limit' },
        { t: 'Another turn', a: 'Some marvels (Way of the Consuls, Flowering Terraces, Harbour of a Hundred Sails, Stone Guardian, Sanctuary of the Moon) let you play another turn at once. If it was the last card of the age, the extra turn is lost.', k: 'extra turn play again' },
        { t: 'Effects', a: 'Throne of Thunder and Great Hippodrome make your opponent discard one of their brown or grey cards; the Archive of Stars lets you pick a token among 3 of those left out; the Crypt of Kings lets you build a discarded card for free; the Bronze Giant gives 2 shields. Tap a marvel to read it.', k: 'effects destroy archive crypt' }
      ] },
      { sec: 'The conflict', items: [
        { t: 'Shields', a: 'Each shield on red cards (and some marvels) moves the conflict pawn one space towards the opposing capital.', k: 'shields military red pawn' },
        { t: 'Plunder', a: 'There are tokens on the track: when the pawn first enters the zone 3 spaces from the centre, your opponent loses 2 coins; at 6 spaces they lose 5. Each token is used only once.', k: 'plunder coins lose' },
        { t: 'Military supremacy', a: 'If the pawn reaches the opposing capital (9 spaces from the centre), you win at once.', k: 'military supremacy capital victory' },
        { t: 'Military points', a: 'At the end, whoever has the pawn on their side scores 2 points (1-2 spaces), 5 points (3-5) or 10 points (6-8). In the centre nobody scores.', k: 'military points zone' }
      ] },
      { sec: 'Science', items: [
        { t: 'Scientific symbols', a: 'Green cards have a scientific symbol. There are 7 different symbols; each (except the scales) appears on two cards.', k: 'science symbols green' },
        { t: 'Pairs and tokens', a: 'When you have two cards with the same symbol, immediately choose one of the progress tokens on the board.', k: 'pair token progress' },
        { t: 'Scientific supremacy', a: 'If you collect 6 different scientific symbols (the scales of the Law token count), you win at once.', k: 'scientific supremacy six symbols' }
      ] },
      { sec: 'Progress tokens', items: [
        { t: 'Harvests', a: '6 coins at once and 4 points at the end.', k: 'token' },
        { t: 'Architecture', a: 'Marvels you build from now on cost 2 fewer resources (the dearest).', k: 'token discount' },
        { t: 'Economy', a: 'The coins your opponent spends buying resources go to you.', k: 'token trade' },
        { t: 'Law', a: 'Counts as an extra scientific symbol: the scales.', k: 'token science' },
        { t: 'Masonry', a: 'Blue buildings you build from now on cost 2 fewer resources.', k: 'token discount blue' },
        { t: 'Mathematics', a: 'At the end, 3 points for each progress token you have, this one included.', k: 'token points' },
        { t: 'Philosophy', a: '7 points at the end.', k: 'token points' },
        { t: 'Strategy', a: 'Each military building you build from now on gives 1 extra shield.', k: 'token shields' },
        { t: 'Theology', a: 'Every marvel you build from now on gives you another turn.', k: 'token turn' },
        { t: 'Urbanism', a: '6 coins at once, and 4 coins each time you build for free thanks to a chain.', k: 'token chain' }
      ] },
      { sec: 'The cards', items: [
        { t: 'Colours', a: 'Brown: raw materials. Grey: manufactured goods. Yellow: commerce (coins, fixed prices, resources of your choice; Age III ones also give 3 points). Red: shields. Blue: points. Green: scientific symbols and some points. Purple: guilds.', k: 'colours types cards' },
        { t: 'Guilds', a: 'Guilds only come in Age III. They count the cards (or marvels, or coins) of whichever of the two cities has the most: they give coins at once and, at the end, points counted again. The Builders\' and Moneylenders\' guilds give only points.', k: 'guild purple' }
      ] },
      { sec: 'Ages and the end', items: [
        { t: 'End of an age', a: 'The age ends when all 20 cards have been taken. Whoever is weaker in the conflict (the pawn is on their side) chooses who starts the next age; if the pawn is in the centre, whoever took the last card chooses.', k: 'age end who starts' },
        { t: 'Final scoring', a: 'At the end of Age III add up: points from blue, green, yellow and guild cards, points from marvels, tokens and the conflict, and 1 point per 3 coins. The current score is always visible with the table button at the top.', k: 'points scoring final' },
        { t: 'Tie', a: 'On a tie, whoever has more points from civilian (blue) buildings wins. If it is still a tie, the victory is shared.', k: 'tie draw' }
      ] },
      { sec: 'Differences', items: [
        { t: 'Names and illustrations', a: 'The rules faithfully follow the original two-player game; the names of cards, marvels and tokens and all illustrations are new. Each card\'s effects are the same.', k: 'differences original' },
        { t: 'Online and bots', a: 'Play with a friend (with a code or the global search) or against a bot at three levels. The time per turn is chosen in the waiting room; if it runs out, the game makes a move for you.', k: 'online bot time' }
      ] }
    ],
    es: [
      { sec: 'El objetivo', items: [
        { t: 'Tres maneras de ganar', a: 'Se juega a dos, en tres eras. Ganas al instante con la supremacía militar (el peón del conflicto llega a la capital rival) o con la supremacía científica (6 símbolos científicos distintos). Si nadie lo logra, al final de la tercera era gana quien tenga más puntos: es la victoria civil.', k: 'victoria ganar supremacía civil' },
        { t: 'La ciudad', a: 'Todas las cartas que construyes y los prodigios que levantas forman tu ciudad. Arriba siempre está la del rival, abajo la tuya (en pantalla ancha: la tuya a la izquierda, la suya a la derecha). Tócalas para verlas enteras.', k: 'ciudad cartas edificios' }
      ] },
      { sec: 'Preparación', items: [
        { t: 'Monedas y fichas', a: 'Cada uno empieza con 7 monedas. En el tablero hay 5 fichas de progreso al azar; las otras 5 quedan fuera del juego (solo las usa el Archivo de las Estrellas).', k: 'inicio monedas fichas' },
        { t: 'La elección de prodigios', a: 'Se descubren 4 prodigios: quien empieza toma 1, el otro 2 y el último va a quien empezó. Luego otros 4: esta vez elige primero el otro jugador, con el mismo esquema. Al final cada uno tiene 4 prodigios.', k: 'prodigios elección' },
        { t: 'Los mazos de las eras', a: 'Cada era tiene su mazo: 23 cartas para las Eras I y II, 20 para la Era III. De cada mazo se quitan 3 cartas al azar sin mirarlas; en la Era III se añaden 3 gremios al azar. Quedan 20 cartas por era.', k: 'mazo cartas gremios era' }
      ] },
      { sec: 'La pirámide y el turno', items: [
        { t: 'La pirámide', a: 'Al inicio de cada era las 20 cartas se colocan en pirámide: unas filas boca arriba y otras boca abajo. La forma cambia de una era a otra.', k: 'pirámide estructura filas' },
        { t: 'Cartas libres', a: 'Solo puedes tomar una carta libre, es decir, no cubierta (ni en parte) por otras. Cuando una carta boca abajo queda libre, se gira enseguida. Los gremios boca abajo se reconocen por el dorso morado.', k: 'libre cubierta girar' },
        { t: 'Tu turno', a: 'Toma una carta libre y haz una de estas tres cosas: construye el edificio, descarta la carta para ganar monedas o úsala para construir uno de tus prodigios. Luego le toca al rival.', k: 'turno acción construir descartar prodigio' }
      ] },
      { sec: 'Construir', items: [
        { t: 'El coste', a: 'Cada carta indica a la izquierda lo que necesita: monedas y/o recursos (madera, arcilla, piedra, vidrio, papiro). Las monedas se pagan al banco. Los recursos no se gastan: basta con producirlos. Algunas cartas son gratis.', k: 'coste recursos monedas pagar' },
        { t: 'Producción', a: 'Las cartas marrones producen materias primas (madera, arcilla, piedra) y las grises manufacturas (vidrio, papiro). Cada turno tu ciudad produce todo lo que indican: es como tener esos recursos para cada construcción.', k: 'producción marrón gris' },
        { t: 'Comercio', a: 'Los recursos que te faltan los compras al banco. Cada uno cuesta 2 monedas más 1 por cada símbolo de ese recurso que produce el rival con sus cartas marrones y grises. Así, producir un recurso también lo encarece para el otro. El juego calcula solo el precio más bajo.', k: 'comercio comprar precio banco' },
        { t: 'Depósitos y aduana', a: 'Los depósitos de piedra, arcilla y madera y la Aduana (vidrio y papiro) fijan el precio de ese recurso en 1 moneda, produzca lo que produzca el rival.', k: 'depósito aduana precio fijo' },
        { t: 'Recursos a elegir', a: 'Foro, Caravasar, Faro de Cristal y Puerto de las Cien Velas producen cada turno un recurso a elegir entre los indicados. No cuentan para el precio que paga el rival.', k: 'elegir foro caravasar' },
        { t: 'Encadenamientos', a: 'Muchas cartas muestran un pequeño símbolo blanco (máscara, luna, libro, torre…). Más adelante, la carta con el mismo símbolo en el coste se construye gratis. Las cartas gratis por encadenamiento tienen borde verde.', k: 'encadenamiento cadena símbolo gratis' },
        { t: 'Descartar', a: 'Siempre puedes descartar una carta libre: tomas 2 monedas más 1 por cada carta amarilla de tu ciudad. Las cartas descartadas siguen a la vista (botón con dos cartas arriba).', k: 'descartar monedas amarilla' }
      ] },
      { sec: 'Los prodigios', items: [
        { t: 'Construir un prodigio', a: 'Toma una carta libre y úsala para construir uno de tus prodigios pagando su coste: la carta queda debajo del prodigio y no cuenta como edificio. El efecto del prodigio se aplica enseguida.', k: 'prodigio construir coste' },
        { t: 'Como máximo 7', a: 'En toda la partida solo se pueden construir 7 prodigios. Cuando se construye el séptimo, el octavo sale del juego.', k: 'siete prodigios límite' },
        { t: 'Otro turno', a: 'Algunos prodigios (Vía de los Cónsules, Terrazas Floridas, Puerto de las Cien Velas, Guardián de Piedra, Santuario de la Luna) te dan otro turno enseguida. Pero si era la última carta de la era, el turno extra se pierde.', k: 'turno extra jugar otra vez' },
        { t: 'Los efectos', a: 'Trono del Trueno y Gran Hipódromo hacen descartar al rival una carta marrón o gris; el Archivo de las Estrellas te deja elegir una ficha entre 3 de las que quedaron fuera; la Cripta de los Reyes te deja construir gratis una carta descartada; el Gigante de Bronce da 2 escudos. Toca un prodigio para leerlo.', k: 'efectos destruir archivo cripta' }
      ] },
      { sec: 'El conflicto', items: [
        { t: 'Escudos', a: 'Cada escudo de las cartas rojas (y de algunos prodigios) mueve el peón del conflicto una casilla hacia la capital rival.', k: 'escudos militar rojo peón' },
        { t: 'Saqueos', a: 'En el recorrido hay fichas: cuando el peón entra por primera vez en la zona a 3 casillas del centro, el rival pierde 2 monedas; a 6 casillas pierde 5. Cada ficha se usa una sola vez.', k: 'saqueo monedas perder' },
        { t: 'Supremacía militar', a: 'Si el peón llega a la capital rival (9 casillas del centro), ganas al instante.', k: 'supremacía militar capital victoria' },
        { t: 'Puntos militares', a: 'Al final, quien tenga el peón de su lado gana 2 puntos (1-2 casillas), 5 puntos (3-5) o 10 puntos (6-8). En el centro nadie gana puntos.', k: 'puntos militares zona' }
      ] },
      { sec: 'La ciencia', items: [
        { t: 'Símbolos científicos', a: 'Las cartas verdes tienen un símbolo científico. Hay 7 símbolos distintos; cada uno (salvo la balanza) aparece en dos cartas.', k: 'ciencia símbolos verde' },
        { t: 'Parejas y fichas', a: 'Cuando tienes dos cartas con el mismo símbolo, eliges enseguida una de las fichas de progreso del tablero.', k: 'pareja ficha progreso progresos' },
        { t: 'Supremacía científica', a: 'Si reúnes 6 símbolos científicos distintos (cuenta la balanza de la ficha Ley), ganas al instante.', k: 'supremacía científica seis símbolos' }
      ] },
      { sec: 'Fichas de progreso', items: [
        { t: 'Cosechas', a: '6 monedas al instante y 4 puntos al final.', k: 'ficha progresos' },
        { t: 'Arquitectura', a: 'Los prodigios que construyas cuestan 2 recursos menos (los más caros).', k: 'ficha descuento' },
        { t: 'Economía', a: 'Las monedas que el rival gasta en comprar recursos van para ti.', k: 'ficha comercio' },
        { t: 'Ley', a: 'Vale como un símbolo científico más: la balanza.', k: 'ficha ciencia' },
        { t: 'Albañilería', a: 'Los edificios azules que construyas cuestan 2 recursos menos.', k: 'ficha descuento azul' },
        { t: 'Matemáticas', a: 'Al final, 3 puntos por cada ficha de progreso que tengas, incluida esta.', k: 'ficha puntos' },
        { t: 'Filosofía', a: '7 puntos al final.', k: 'ficha puntos' },
        { t: 'Estrategia', a: 'Cada edificio militar que construyas da 1 escudo más.', k: 'ficha escudos' },
        { t: 'Teología', a: 'Todos los prodigios que construyas te dan otro turno.', k: 'ficha turno' },
        { t: 'Urbanismo', a: '6 monedas al instante y 4 monedas cada vez que construyas gratis por un encadenamiento.', k: 'ficha encadenamiento' }
      ] },
      { sec: 'Las cartas', items: [
        { t: 'Los colores', a: 'Marrones: materias primas. Grises: manufacturas. Amarillas: comercio (monedas, precios fijos, recursos a elegir; las de la Era III dan también 3 puntos). Rojas: escudos. Azules: puntos. Verdes: símbolos científicos y algunos puntos. Moradas: gremios.', k: 'colores tipos cartas' },
        { t: 'Gremios', a: 'Los gremios solo llegan en la Era III. Cuentan las cartas (o los prodigios, o las monedas) de la ciudad que tenga más de las dos: dan monedas al instante y, al final, puntos contados de nuevo. Los gremios de constructores y de prestamistas solo dan puntos.', k: 'gremio morado' }
      ] },
      { sec: 'Las eras y el final', items: [
        { t: 'Fin de una era', a: 'La era termina cuando se han tomado las 20 cartas. Quien es más débil en el conflicto (el peón está de su lado) elige quién empieza la era siguiente; si el peón está en el centro, elige quien tomó la última carta.', k: 'era fin quién empieza' },
        { t: 'Recuento final', a: 'Al final de la Era III se suman: puntos de las cartas azules, verdes, amarillas y de los gremios, puntos de los prodigios, de las fichas, del conflicto y 1 punto por cada 3 monedas. La puntuación del momento se ve siempre con el botón de la tabla arriba.', k: 'puntos recuento final' },
        { t: 'Empate', a: 'Con empate a puntos gana quien tenga más puntos de edificios civiles (azules). Si sigue el empate, la victoria se comparte.', k: 'empate' }
      ] },
      { sec: 'Las diferencias', items: [
        { t: 'Nombres e ilustraciones', a: 'Las reglas siguen fielmente las del juego original para dos; los nombres de cartas, prodigios y fichas y todas las ilustraciones son nuevos. Los efectos de cada carta son los mismos.', k: 'diferencias original' },
        { t: 'En línea y bots', a: 'Se juega con un amigo (con un código o con la búsqueda global) o contra un bot de tres niveles. El tiempo por turno se elige en la sala de espera; si se acaba, el juego hace una jugada por ti.', k: 'en línea bot tiempo' }
      ] }
    ],
    fr: [
      { sec: 'Le but', items: [
        { t: 'Trois façons de gagner', a: 'On joue à deux, en trois âges. Tu gagnes aussitôt par suprématie militaire (le pion du conflit atteint la capitale adverse) ou par suprématie scientifique (6 symboles scientifiques différents). Si personne n\'y arrive, à la fin du troisième âge celui qui a le plus de points gagne : c\'est la victoire civile.', k: 'victoire gagner suprématie civile' },
        { t: 'La cité', a: 'Toutes les cartes que tu construis et les prodiges que tu élèves forment ta cité. En haut il y a toujours celle de l\'adversaire, en bas la tienne (sur un grand écran : la tienne à gauche, la sienne à droite). Touche-les pour les voir en entier.', k: 'cité cartes bâtiments' }
      ] },
      { sec: 'Mise en place', items: [
        { t: 'Pièces et jetons', a: 'Chacun commence avec 7 pièces. Sur le plateau il y a 5 jetons progrès tirés au hasard ; les 5 autres restent hors du jeu (seule l\'Archive des Étoiles s\'en sert).', k: 'début pièces jetons' },
        { t: 'Le choix des prodiges', a: 'On révèle 4 prodiges : le premier joueur en prend 1, l\'autre 2, le dernier va au premier joueur. Puis 4 autres : cette fois l\'autre joueur choisit en premier, selon le même schéma. À la fin chacun a 4 prodiges.', k: 'prodiges choix' },
        { t: 'Les paquets des âges', a: 'Chaque âge a son paquet : 23 cartes pour les Âges I et II, 20 pour l\'Âge III. On retire 3 cartes au hasard de chaque paquet sans les regarder ; on ajoute 3 guildes au hasard à l\'Âge III. Il reste 20 cartes par âge.', k: 'paquet cartes guildes âge' }
      ] },
      { sec: 'La pyramide et le tour', items: [
        { t: 'La pyramide', a: 'Au début de chaque âge, les 20 cartes sont disposées en pyramide : certaines rangées face visible, d\'autres face cachée. La forme change d\'un âge à l\'autre.', k: 'pyramide structure rangées' },
        { t: 'Cartes libres', a: 'Tu ne peux prendre qu\'une carte libre, c\'est-à-dire non couverte (même en partie) par d\'autres cartes. Quand une carte face cachée devient libre, on la retourne aussitôt. Les guildes face cachée se reconnaissent à leur dos violet.', k: 'libre couverte retourner' },
        { t: 'Ton tour', a: 'Prends une carte libre et fais l\'une de ces trois choses : construis le bâtiment, défausse la carte pour prendre des pièces, ou utilise-la pour construire un de tes prodiges. Puis c\'est au tour de l\'adversaire.', k: 'tour action construire défausser prodige' }
      ] },
      { sec: 'Construire', items: [
        { t: 'Le coût', a: 'Chaque carte indique à gauche ce qu\'il faut : des pièces et/ou des ressources (bois, argile, pierre, verre, papyrus). Les pièces se paient à la banque. Les ressources ne se dépensent pas : il suffit de les produire. Certaines cartes sont gratuites.', k: 'coût ressources pièces payer' },
        { t: 'Production', a: 'Les cartes marron produisent des matières premières (bois, argile, pierre), les grises des produits manufacturés (verre, papyrus). À chaque tour ta cité produit tout ce qu\'elles indiquent : c\'est comme avoir ces ressources pour chaque construction.', k: 'production marron grise' },
        { t: 'Commerce', a: 'Les ressources qui te manquent s\'achètent à la banque. Chacune coûte 2 pièces plus 1 par symbole de cette ressource produit par l\'adversaire avec ses cartes marron et grises. Produire une ressource la rend donc aussi plus chère pour l\'autre. Le jeu calcule tout seul le prix le plus bas.', k: 'commerce acheter prix banque' },
        { t: 'Réserves et douane', a: 'Les réserves de pierre, d\'argile et de bois et la Douane (verre et papyrus) fixent le prix de cette ressource à 1 pièce, quoi que produise l\'adversaire.', k: 'réserve douane prix fixe' },
        { t: 'Ressources au choix', a: 'Forum, Caravansérail, Phare de Cristal et Port aux Cent Voiles produisent à chaque tour une ressource au choix parmi celles indiquées. Elles ne comptent pas pour le prix que paie l\'adversaire.', k: 'choix forum caravansérail' },
        { t: 'Chaînages', a: 'Beaucoup de cartes montrent un petit symbole blanc (masque, lune, livre, tour…). Plus tard, la carte qui porte le même symbole dans son coût se construit gratuitement. Les cartes gratuites grâce à un chaînage ont un bord vert.', k: 'chaînage chaîne symbole gratuit' },
        { t: 'Défausser', a: 'Tu peux toujours défausser une carte libre : tu prends 2 pièces plus 1 par carte jaune de ta cité. Les cartes défaussées restent visibles (bouton avec deux cartes en haut).', k: 'défausser pièces jaune' }
      ] },
      { sec: 'Les prodiges', items: [
        { t: 'Construire un prodige', a: 'Prends une carte libre et utilise-la pour construire un de tes prodiges en payant son coût : la carte est glissée sous le prodige et ne compte pas comme bâtiment. L\'effet du prodige s\'applique aussitôt.', k: 'prodige construire coût' },
        { t: '7 au maximum', a: 'Dans toute la partie, on ne peut construire que 7 prodiges. Quand le septième est construit, le huitième quitte le jeu.', k: 'sept prodiges limite' },
        { t: 'Un autre tour', a: 'Certains prodiges (Voie des Consuls, Terrasses Fleuries, Port aux Cent Voiles, Gardien de Pierre, Sanctuaire de la Lune) te font rejouer aussitôt. Mais si c\'était la dernière carte de l\'âge, le tour supplémentaire est perdu.', k: 'tour supplémentaire rejouer' },
        { t: 'Les effets', a: 'Trône du Tonnerre et Grand Hippodrome font défausser à l\'adversaire une de ses cartes marron ou grises ; l\'Archive des Étoiles te fait choisir un jeton parmi 3 de ceux restés hors du jeu ; la Crypte des Rois te fait construire gratuitement une carte défaussée ; le Géant de Bronze donne 2 boucliers. Touche un prodige pour le lire.', k: 'effets détruire archive crypte' }
      ] },
      { sec: 'Le conflit', items: [
        { t: 'Boucliers', a: 'Chaque bouclier des cartes rouges (et de certains prodiges) déplace le pion du conflit d\'une case vers la capitale adverse.', k: 'boucliers militaire rouge pion' },
        { t: 'Pillages', a: 'Il y a des jetons sur la piste : quand le pion entre pour la première fois dans la zone à 3 cases du centre, l\'adversaire perd 2 pièces ; à 6 cases il en perd 5. Chaque jeton ne sert qu\'une fois.', k: 'pillage pièces perdre' },
        { t: 'Suprématie militaire', a: 'Si le pion atteint la capitale adverse (9 cases du centre), tu gagnes aussitôt.', k: 'suprématie militaire capitale victoire' },
        { t: 'Points militaires', a: 'En fin de partie, celui qui a le pion de son côté marque 2 points (1-2 cases), 5 points (3-5) ou 10 points (6-8). Au centre, personne ne marque.', k: 'points militaires zone' }
      ] },
      { sec: 'La science', items: [
        { t: 'Symboles scientifiques', a: 'Les cartes vertes ont un symbole scientifique. Il y a 7 symboles différents ; chacun (sauf la balance) apparaît sur deux cartes.', k: 'science symboles vert' },
        { t: 'Paires et jetons', a: 'Quand tu as deux cartes avec le même symbole, choisis aussitôt un des jetons progrès du plateau.', k: 'paire jeton progrès' },
        { t: 'Suprématie scientifique', a: 'Si tu réunis 6 symboles scientifiques différents (la balance du jeton Loi compte), tu gagnes aussitôt.', k: 'suprématie scientifique six symboles' }
      ] },
      { sec: 'Jetons progrès', items: [
        { t: 'Récoltes', a: '6 pièces aussitôt et 4 points en fin de partie.', k: 'jeton' },
        { t: 'Architecture', a: 'Les prodiges que tu construiras coûtent 2 ressources de moins (les plus chères).', k: 'jeton réduction' },
        { t: 'Économie', a: 'Les pièces que l\'adversaire dépense pour acheter des ressources te reviennent.', k: 'jeton commerce' },
        { t: 'Loi', a: 'Compte comme un symbole scientifique de plus : la balance.', k: 'jeton science' },
        { t: 'Maçonnerie', a: 'Les bâtiments bleus que tu construiras coûtent 2 ressources de moins.', k: 'jeton réduction bleu' },
        { t: 'Mathématiques', a: 'En fin de partie, 3 points par jeton progrès que tu possèdes, celui-ci compris.', k: 'jeton points' },
        { t: 'Philosophie', a: '7 points en fin de partie.', k: 'jeton points' },
        { t: 'Stratégie', a: 'Chaque bâtiment militaire que tu construiras donne 1 bouclier de plus.', k: 'jeton boucliers' },
        { t: 'Théologie', a: 'Tous les prodiges que tu construiras te font rejouer un tour.', k: 'jeton tour' },
        { t: 'Urbanisme', a: '6 pièces aussitôt, et 4 pièces chaque fois que tu construis gratuitement grâce à un chaînage.', k: 'jeton chaînage' }
      ] },
      { sec: 'Les cartes', items: [
        { t: 'Les couleurs', a: 'Marron : matières premières. Grises : produits manufacturés. Jaunes : commerce (pièces, prix fixes, ressources au choix ; celles de l\'Âge III donnent aussi 3 points). Rouges : boucliers. Bleues : points. Vertes : symboles scientifiques et quelques points. Violettes : guildes.', k: 'couleurs types cartes' },
        { t: 'Guildes', a: 'Les guildes n\'arrivent qu\'à l\'Âge III. Elles comptent les cartes (ou les prodiges, ou les pièces) de la cité qui en a le plus des deux : elles donnent aussitôt des pièces et, en fin de partie, des points recomptés. Les guildes des bâtisseurs et des prêteurs ne donnent que des points.', k: 'guilde violette' }
      ] },
      { sec: 'Les âges et la fin', items: [
        { t: 'Fin d\'un âge', a: 'L\'âge se termine quand les 20 cartes ont été prises. Celui qui est le plus faible dans le conflit (le pion est de son côté) choisit qui commence l\'âge suivant ; si le pion est au centre, c\'est celui qui a pris la dernière carte qui choisit.', k: 'âge fin qui commence' },
        { t: 'Décompte final', a: 'À la fin de l\'Âge III on additionne : points des cartes bleues, vertes, jaunes et des guildes, points des prodiges, des jetons, du conflit et 1 point par lot de 3 pièces. Le score du moment est toujours visible avec le bouton du tableau en haut.', k: 'points décompte final' },
        { t: 'Égalité', a: 'En cas d\'égalité, celui qui a le plus de points de bâtiments civils (bleus) gagne. S\'il y a encore égalité, la victoire est partagée.', k: 'égalité' }
      ] },
      { sec: 'Les différences', items: [
        { t: 'Noms et illustrations', a: 'Les règles suivent fidèlement celles du jeu original pour deux ; les noms des cartes, des prodiges et des jetons et toutes les illustrations sont nouveaux. Les effets de chaque carte sont les mêmes.', k: 'différences original' },
        { t: 'En ligne et bots', a: 'On joue avec un ami (avec un code ou la recherche globale) ou contre un bot à trois niveaux. Le temps par tour se choisit dans la salle d\'attente ; s\'il s\'écoule, le jeu joue un coup pour toi.', k: 'en ligne bot temps' }
      ] }
    ],
    de: [
      { sec: 'Das Ziel', items: [
        { t: 'Drei Wege zum Sieg', a: 'Gespielt wird zu zweit über drei Zeitalter. Du gewinnst sofort durch militärische Vorherrschaft (die Konfliktfigur erreicht die gegnerische Hauptstadt) oder wissenschaftliche Vorherrschaft (6 verschiedene Wissenschaftssymbole). Schafft das niemand, gewinnt am Ende des dritten Zeitalters, wer mehr Punkte hat: der zivile Sieg.', k: 'Sieg gewinnen Vorherrschaft zivil' },
        { t: 'Die Stadt', a: 'Alle Karten, die du baust, und die Wunderwerke, die du errichtest, bilden deine Stadt. Oben ist immer die des Gegners, unten deine (auf breitem Bildschirm: deine links, seine rechts). Tippe sie an, um sie ganz zu sehen.', k: 'Stadt Karten Gebäude' }
      ] },
      { sec: 'Vorbereitung', items: [
        { t: 'Münzen und Plättchen', a: 'Jeder beginnt mit 7 Münzen. Auf dem Spielplan liegen 5 zufällige Fortschrittsplättchen; die anderen 5 bleiben aus dem Spiel (nur das Archiv der Sterne nutzt sie).', k: 'Start Münzen Plättchen' },
        { t: 'Die Wahl der Wunderwerke', a: 'Es werden 4 Wunderwerke aufgedeckt: Der Startspieler nimmt 1, der andere 2, das letzte geht an den Startspieler. Dann 4 weitere: Diesmal wählt der andere Spieler zuerst, nach demselben Schema. Am Ende hat jeder 4 Wunderwerke.', k: 'Wunderwerke Wahl' },
        { t: 'Die Stapel der Zeitalter', a: 'Jedes Zeitalter hat seinen Stapel: 23 Karten für Zeitalter I und II, 20 für Zeitalter III. Aus jedem Stapel werden 3 zufällige Karten ungesehen entfernt; zu Zeitalter III kommen 3 zufällige Gilden. Es bleiben 20 Karten pro Zeitalter.', k: 'Stapel Karten Gilden Zeitalter' }
      ] },
      { sec: 'Die Pyramide und dein Zug', items: [
        { t: 'Die Pyramide', a: 'Zu Beginn jedes Zeitalters werden die 20 Karten als Pyramide ausgelegt: manche Reihen offen, andere verdeckt. Die Form ändert sich von Zeitalter zu Zeitalter.', k: 'Pyramide Struktur Reihen' },
        { t: 'Freie Karten', a: 'Du darfst nur eine freie Karte nehmen, also eine, die von keiner anderen Karte (auch nicht teilweise) bedeckt ist. Wird eine verdeckte Karte frei, wird sie sofort umgedreht. Verdeckte Gilden erkennt man an der violetten Rückseite.', k: 'frei bedeckt umdrehen' },
        { t: 'Dein Zug', a: 'Nimm eine freie Karte und mach eins von drei Dingen: Baue das Gebäude, wirf die Karte für Münzen ab oder verwende sie, um eines deiner Wunderwerke zu bauen. Dann ist der Gegner dran.', k: 'Zug Aktion bauen abwerfen Wunderwerk' }
      ] },
      { sec: 'Bauen', items: [
        { t: 'Die Kosten', a: 'Links auf jeder Karte steht, was nötig ist: Münzen und/oder Rohstoffe (Holz, Lehm, Stein, Glas, Papyrus). Münzen zahlt man an die Bank. Rohstoffe werden nicht verbraucht: Man muss sie nur produzieren. Manche Karten sind kostenlos.', k: 'Kosten Rohstoffe Münzen zahlen' },
        { t: 'Produktion', a: 'Braune Karten produzieren Rohstoffe (Holz, Lehm, Stein), graue Manufakturwaren (Glas, Papyrus). Jede Runde produziert deine Stadt alles, was sie zeigen: als hättest du diese Rohstoffe für jeden Bau.', k: 'Produktion braun grau' },
        { t: 'Handel', a: 'Fehlende Rohstoffe kaufst du bei der Bank. Jeder kostet 2 Münzen plus 1 für jedes Symbol dieses Rohstoffs, das der Gegner mit braunen und grauen Karten produziert. Einen Rohstoff zu produzieren macht ihn also auch für den anderen teurer. Das Spiel berechnet den niedrigsten Preis selbst.', k: 'Handel kaufen Preis Bank' },
        { t: 'Lager und Zollhaus', a: 'Stein-, Lehm- und Holzlager sowie das Zollhaus (Glas und Papyrus) legen den Preis dieses Rohstoffs auf 1 Münze fest, egal was der Gegner produziert.', k: 'Lager Zoll fester Preis' },
        { t: 'Rohstoffe nach Wahl', a: 'Forum, Karawanserei, Kristallleuchtturm und Hafen der hundert Segel produzieren jede Runde einen Rohstoff nach Wahl aus den gezeigten. Sie zählen nicht für den Preis des Gegners.', k: 'Wahl Forum Karawanserei' },
        { t: 'Verkettungen', a: 'Viele Karten zeigen ein kleines weißes Symbol (Maske, Mond, Buch, Turm…). Später wird die Karte mit demselben Symbol in den Kosten kostenlos gebaut. Dank Verkettung kostenlose Karten sind grün umrandet.', k: 'Verkettung Kette Symbol kostenlos' },
        { t: 'Abwerfen', a: 'Du kannst immer eine freie Karte abwerfen: Nimm 2 Münzen plus 1 für jede gelbe Karte deiner Stadt. Abgelegte Karten bleiben sichtbar (Knopf mit zwei Karten oben).', k: 'abwerfen Münzen gelb' }
      ] },
      { sec: 'Die Wunderwerke', items: [
        { t: 'Ein Wunderwerk bauen', a: 'Nimm eine freie Karte und verwende sie, um eines deiner Wunderwerke zu bauen, indem du die Kosten zahlst: Die Karte kommt unter das Wunderwerk und zählt nicht als Gebäude. Der Effekt des Wunderwerks gilt sofort.', k: 'Wunderwerk bauen Kosten' },
        { t: 'Höchstens 7', a: 'Im ganzen Spiel können nur 7 Wunderwerke gebaut werden. Wird das siebte gebaut, scheidet das achte aus.', k: 'sieben Wunderwerke Grenze' },
        { t: 'Ein weiterer Zug', a: 'Manche Wunderwerke (Straße der Konsuln, Blühende Terrassen, Hafen der hundert Segel, Steinerner Wächter, Heiligtum des Mondes) geben dir sofort einen weiteren Zug. War es aber die letzte Karte des Zeitalters, verfällt der Zusatzzug.', k: 'Zusatzzug nochmal spielen' },
        { t: 'Die Effekte', a: 'Thron des Donners und Großes Hippodrom lassen den Gegner eine braune oder graue Karte abwerfen; das Archiv der Sterne lässt dich ein Plättchen aus 3 der aussortierten wählen; die Gruft der Könige lässt dich eine abgelegte Karte kostenlos bauen; der Bronzene Riese gibt 2 Schilde. Tippe ein Wunderwerk an, um es zu lesen.', k: 'Effekte zerstören Archiv Gruft' }
      ] },
      { sec: 'Der Konflikt', items: [
        { t: 'Schilde', a: 'Jeder Schild auf roten Karten (und einigen Wunderwerken) bewegt die Konfliktfigur ein Feld zur gegnerischen Hauptstadt.', k: 'Schilde Militär rot Figur' },
        { t: 'Plünderung', a: 'Auf der Leiste liegen Plättchen: Betritt die Figur zum ersten Mal die Zone 3 Felder von der Mitte, verliert der Gegner 2 Münzen; bei 6 Feldern verliert er 5. Jedes Plättchen wirkt nur einmal.', k: 'Plünderung Münzen verlieren' },
        { t: 'Militärische Vorherrschaft', a: 'Erreicht die Figur die gegnerische Hauptstadt (9 Felder von der Mitte), gewinnst du sofort.', k: 'militärische Vorherrschaft Hauptstadt Sieg' },
        { t: 'Militärpunkte', a: 'Am Ende bekommt, auf wessen Seite die Figur steht, 2 Punkte (1-2 Felder), 5 Punkte (3-5) oder 10 Punkte (6-8). In der Mitte bekommt niemand Punkte.', k: 'Militärpunkte Zone' }
      ] },
      { sec: 'Die Wissenschaft', items: [
        { t: 'Wissenschaftssymbole', a: 'Grüne Karten haben ein Wissenschaftssymbol. Es gibt 7 verschiedene Symbole; jedes (außer der Waage) ist auf zwei Karten.', k: 'Wissenschaft Symbole grün' },
        { t: 'Paare und Plättchen', a: 'Hast du zwei Karten mit demselben Symbol, wählst du sofort eins der Fortschrittsplättchen auf dem Spielplan.', k: 'Paar Plättchen Fortschritte' },
        { t: 'Wissenschaftliche Vorherrschaft', a: 'Sammelst du 6 verschiedene Wissenschaftssymbole (die Waage des Plättchens Gesetz zählt), gewinnst du sofort.', k: 'wissenschaftliche Vorherrschaft sechs Symbole' }
      ] },
      { sec: 'Fortschrittsplättchen', items: [
        { t: 'Ernten', a: 'Sofort 6 Münzen und am Ende 4 Punkte.', k: 'Plättchen Fortschritte' },
        { t: 'Architektur', a: 'Wunderwerke, die du baust, kosten 2 Rohstoffe weniger (die teuersten).', k: 'Plättchen Rabatt' },
        { t: 'Wirtschaft', a: 'Die Münzen, die der Gegner für Rohstoffe ausgibt, gehen an dich.', k: 'Plättchen Handel' },
        { t: 'Gesetz', a: 'Zählt als zusätzliches Wissenschaftssymbol: die Waage.', k: 'Plättchen Wissenschaft' },
        { t: 'Mauerwerk', a: 'Blaue Gebäude, die du baust, kosten 2 Rohstoffe weniger.', k: 'Plättchen Rabatt blau' },
        { t: 'Mathematik', a: 'Am Ende 3 Punkte pro Fortschrittsplättchen, das du hast, dieses eingeschlossen.', k: 'Plättchen Punkte' },
        { t: 'Philosophie', a: 'Am Ende 7 Punkte.', k: 'Plättchen Punkte' },
        { t: 'Strategie', a: 'Jedes Militärgebäude, das du baust, gibt 1 Schild mehr.', k: 'Plättchen Schilde' },
        { t: 'Theologie', a: 'Jedes Wunderwerk, das du baust, gibt dir einen weiteren Zug.', k: 'Plättchen Zug' },
        { t: 'Städtebau', a: 'Sofort 6 Münzen, und 4 Münzen jedes Mal, wenn du dank einer Verkettung kostenlos baust.', k: 'Plättchen Verkettung' }
      ] },
      { sec: 'Die Karten', items: [
        { t: 'Die Farben', a: 'Braun: Rohstoffe. Grau: Manufakturwaren. Gelb: Handel (Münzen, feste Preise, Rohstoffe nach Wahl; die aus Zeitalter III geben auch 3 Punkte). Rot: Schilde. Blau: Punkte. Grün: Wissenschaftssymbole und einige Punkte. Violett: Gilden.', k: 'Farben Arten Karten' },
        { t: 'Gilden', a: 'Gilden kommen nur in Zeitalter III. Sie zählen die Karten (oder Wunderwerke, oder Münzen) der Stadt, die davon mehr hat: Sie geben sofort Münzen und am Ende neu gezählte Punkte. Baumeister- und Geldverleihergilde geben nur Punkte.', k: 'Gilde violett' }
      ] },
      { sec: 'Die Zeitalter und das Ende', items: [
        { t: 'Ende eines Zeitalters', a: 'Das Zeitalter endet, wenn alle 20 Karten genommen sind. Wer im Konflikt schwächer ist (die Figur steht auf seiner Seite), wählt, wer das nächste Zeitalter beginnt; steht die Figur in der Mitte, wählt, wer die letzte Karte genommen hat.', k: 'Zeitalter Ende wer beginnt' },
        { t: 'Schlusswertung', a: 'Am Ende von Zeitalter III werden addiert: Punkte der blauen, grünen, gelben Karten und der Gilden, Punkte der Wunderwerke, der Plättchen, des Konflikts und 1 Punkt je 3 Münzen. Den aktuellen Stand siehst du jederzeit über den Tabellen-Knopf oben.', k: 'Punkte Wertung Ende' },
        { t: 'Gleichstand', a: 'Bei Punktgleichstand gewinnt, wer mehr Punkte aus zivilen (blauen) Gebäuden hat. Herrscht weiter Gleichstand, wird der Sieg geteilt.', k: 'Gleichstand Unentschieden' }
      ] },
      { sec: 'Die Unterschiede', items: [
        { t: 'Namen und Illustrationen', a: 'Die Regeln folgen getreu dem Originalspiel für zwei; die Namen von Karten, Wunderwerken und Plättchen sowie alle Illustrationen sind neu. Die Effekte jeder Karte sind gleich.', k: 'Unterschiede Original' },
        { t: 'Online und Bots', a: 'Man spielt mit einem Freund (mit Code oder globaler Suche) oder gegen einen Bot in drei Stufen. Die Zeit pro Zug wird im Warteraum gewählt; läuft sie ab, macht das Spiel einen Zug für dich.', k: 'online Bot Zeit' }
      ] }
    ]
  };
})(typeof self !== 'undefined' ? self : this);
