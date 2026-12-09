/* Regolamento del Feudo nelle altre lingue: stessa struttura di feudo-rules.js. */
(function (root) {
  'use strict';
  root.FEUDO_RULES_I18N = {
    en: [
      { sec: 'The goal', items: [
        { t: 'What you do', a: 'In turn, each player draws a tile and places it next to the tiles already on the table, so the landscape grows: cities, roads, cloisters and fields. Then they may put one of their followers on part of the tile just placed. Whoever completes cities, roads and cloisters occupied by their followers scores points. The player with the most points when the tiles run out wins.', k: 'goal aim how to play win' },
        { t: 'How many players', a: '2 to 5 players, up to 6 with the Inns and cathedrals expansion. You can also play against bots.', k: 'number of players how many six bots' },
        { t: 'The tiles', a: 'The base game has 72 tiles. Each tile shows pieces of cities (with walls), roads, fields and sometimes a cloister. Some cities have a blue shield, worth extra points.', k: 'tiles how many 72 shield pennant', tiles: ['E', 'U', 'B', 'M'] }
      ]},
      { sec: 'The turn', items: [
        { t: '1. Place the tile', a: 'The drawn tile goes next to at least one tile already on the table, touching it along a full side (not just a corner). Every side that touches another tile must match: city with city, road with road, field with field. You may turn it any way you like.', k: 'place tile match sides rotate turn' },
        { t: 'How to do it in the app', a: 'On your turn, the squares where the tile fits light up in your colour. Tap one: the tile appears there. Tap it again, or use the arrows, to turn it between the valid positions. Then press Place. Drag the board to move it, and zoom with two fingers, the mouse wheel or the + and − buttons.', k: 'app tap highlighted squares arrows rotate place zoom drag' },
        { t: 'If the tile cannot be placed', a: 'If a tile fits nowhere, it is discarded and another is drawn. The app does it for you and tells you.', k: 'discarded cannot be placed impossible' },
        { t: '2. Place a follower', a: 'After placing the tile you may put one of your followers on one of its parts: on a city it becomes a knight, on a road a robber, on a cloister a monk, on a field a farmer (lying down). You cannot place it on a city, road or field already occupied by someone, even far away, if your tile connects to it. Placing a follower is optional.', k: 'follower figure knight robber monk farmer occupied' },
        { t: 'How many followers you have', a: 'Each player has 7 followers. Those on cities, roads and cloisters come back when the feature is completed and scored. Farmers stay on the fields until the end.', k: 'seven followers how many return back' },
        { t: '3. Score', a: 'If the tile you placed completes a city, a road or a cloister, it scores at once and the followers on it go back to their owners. This can also happen to features of other players.', k: 'score points complete immediately' }
      ]},
      { sec: 'Points during the game', items: [
        { t: 'Completed city', a: 'A city is complete when it is enclosed by walls all around, with no gaps. It is worth 2 points per tile and 2 extra points per shield.', k: 'city complete walls points shield two', tiles: ['E', 'E@2'] },
        { t: 'Completed road', a: 'A road is complete when both ends stop at a crossing, a city or a cloister, or when it closes into a loop. It is worth 1 point per tile.', k: 'road complete crossing points one', tiles: ['V', 'U'] },
        { t: 'Completed cloister', a: 'A cloister is complete when it is surrounded by 8 tiles, diagonals included. It is worth 9 points: 1 for itself and 1 for each tile around it.', k: 'cloister monastery complete eight nine points', tiles: ['B', 'A'] },
        { t: 'Several followers on the same feature', a: 'Two separate cities or roads, each with a follower, can be joined by a new tile. Then whoever has the most followers takes the points; in a tie, all tied players score in full.', k: 'majority tie join several followers share steal' }
      ]},
      { sec: 'Points at the end', items: [
        { t: 'When it ends', a: 'The game ends when the last tile is placed. Then unfinished features and fields are scored.', k: 'end game last tile' },
        { t: 'Unfinished cities, roads and cloisters', a: 'An unfinished city is worth 1 point per tile and 1 per shield. An unfinished road is worth 1 point per tile. An unfinished cloister is worth 1 point plus 1 for each tile around it.', k: 'unfinished incomplete end points half' },
        { t: 'Fields and farmers', a: 'A field is a green area bounded by roads, cities, rivers and the edge of the board. At the end, whoever has the most farmers in a field scores 3 points for each completed city that field touches. A city counts once per field, but can score in different fields.', k: 'field farmer end three points completed cities farm' }
      ]},
      { sec: 'Variants', items: [
        { t: 'No farmers', a: 'A simpler variant, ideal for learning: no followers go on fields and fields score nothing.', k: 'variant no farmers simple beginners fields' }
      ]},
      { sec: 'Expansion: The river', items: [
        { t: 'How it works', a: 'Turn it on in the waiting room. Instead of the start tile the game begins with the spring, and the first 12 tiles drawn are river tiles, the last being the lake. Each river tile must continue the river. The river may not make two turns in a row in the same direction, so it never curls back on itself. Then play goes on as usual; the base start tile is shuffled into the pile.', k: 'river spring lake water curves expansion', tiles: ['RS', 'R1', 'R3', 'RL'] },
        { t: 'The river splits fields', a: 'The river separates the fields on its two banks. No followers go on rivers; they can go on the cities, roads, cloisters and fields of river tiles.', k: 'river splits fields banks bridge' }
      ]},
      { sec: 'Expansion: Inns and cathedrals', items: [
        { t: 'What it adds', a: '18 new tiles, one large follower each and the option to play with 6.', k: 'inns cathedrals expansion sixth player eighteen' },
        { t: 'Inns', a: 'A road with an inn (the little lake with the house) is worth 2 points per tile when completed, but 0 points if it is still unfinished at the end.', k: 'inn lake road double zero', tiles: ['I2', 'I5'] },
        { t: 'Cathedrals', a: 'A city with a cathedral is worth 3 points per tile and 3 per shield when completed, but 0 points if it stays unfinished. Big rewards, big risks.', k: 'cathedral city three points zero risk', tiles: ['I1'] },
        { t: 'The large follower', a: 'It is used like a normal follower, but counts as two when deciding the majority. It comes back like the others. Choose the figure to place in the panel at the bottom.', k: 'large follower counts two majority' }
      ]},
      { sec: 'Expansion: Traders and builders', items: [
        { t: 'Goods', a: 'Some cities show wine, grain or cloth. Whoever completes the city takes all the goods in it, even without followers there. At the end, whoever has the most of each kind scores 10 points (all tied players in a tie).', k: 'goods wine grain cloth ten points traders', tiles: ['T1', 'T2', 'T3'] },
        { t: 'The builder', a: 'Instead of a follower you may put the builder on a city or road of the tile just placed, if you already have a follower there. Each time you later extend that city or road with a new tile, you immediately take an extra turn. The builder comes back when the feature is completed.', k: 'builder extra turn double city road' },
        { t: 'The pig', a: 'Instead of a follower you may put the pig on a field of the tile just placed where you already have a farmer. At the end, if you have the majority in that field, you score 4 points per city instead of 3.', k: 'pig field farmer four points' }
      ]},
      { sec: 'Expansion: The king and the robber', items: [
        { t: 'The king', a: 'Whoever completes the first city becomes king. Whoever later completes a bigger city (with more tiles) takes the title. At the end the king scores 1 point for each completed city on the board.', k: 'king largest city crown points' },
        { t: 'The robber', a: 'Likewise, whoever completes the longest road takes the robber. At the end it scores 1 point for each completed road on the board. The title goes to whoever places the completing tile, even without followers there.', k: 'robber longest road points' }
      ]},
      { sec: 'Expansion: The abbey', items: [
        { t: 'How it works', a: 'Each player has one abbey tile. On your turn you may place it instead of the drawn tile, which goes back into the pile. The abbey only fits a hole surrounded on all four sides. It is a cloister and closes everything it touches: cities and roads ending against the abbey can thus be completed.', k: 'abbey hole cloister close four sides', tiles: ['AB'] }
      ]},
      { sec: 'How the app works', items: [
        { t: 'Players and points', a: 'At the top you see the players in turn order, with their points, followers left and special figures. The active player is highlighted. The table button shows points from cities, roads, cloisters and fields.', k: 'players points bar turn table' },
        { t: 'Tiles left', a: 'The button with the squares shows how many tiles of each kind are left in the pile, to help you decide.', k: 'tiles left pile count' },
        { t: 'Time per turn', a: '1 minute per turn by default, changeable in the waiting room. When time runs out the tile is placed automatically.', k: 'time limit minute timer automatic' },
        { t: 'Bots and pause', a: 'In the waiting room you can add bots and choose their level: Easy, Medium or Hard. Against bots only, you can pause with the two-bar button.', k: 'bot level easy medium hard pause' },
        { t: 'Online play and voice', a: 'Create the game and give the 5-character code to friends, or tap “Find players online” to play with other people. Voice chat lets you talk while you play. The device that creates the game must stay on.', k: 'online code friends voice global search connection' },
        { t: 'Other games', a: 'From the home page, the three lines at the top left open the Ludoteca with all the games. There is a single profile: name, picture and language apply everywhere, and in the profile you choose which game\'s statistics to see.', k: 'other games menu three lines ludoteca profile' }
      ]}
    ],
    es: [
      { sec: 'El objetivo', items: [
        { t: 'Qué hay que hacer', a: 'Por turnos, cada jugador roba una loseta y la coloca junto a las que ya están en la mesa, y el paisaje crece: ciudades, caminos, monasterios y prados. Luego puede poner uno de sus seguidores en una parte de la loseta recién colocada. Quien completa ciudades, caminos y monasterios ocupados por sus seguidores gana puntos. Gana quien tenga más puntos cuando se acaban las losetas.', k: 'objetivo cómo se juega ganar' },
        { t: 'Cuántos jugadores', a: 'De 2 a 5 jugadores, hasta 6 con la expansión Posadas y catedrales. También se puede jugar contra bots.', k: 'número jugadores cuántos seis bots' },
        { t: 'Las losetas', a: 'El juego base tiene 72 losetas. Cada una muestra trozos de ciudades (con murallas), caminos, prados y a veces un monasterio. Algunas ciudades tienen un escudo azul, que vale puntos extra.', k: 'losetas cuántas 72 escudo', tiles: ['E', 'U', 'B', 'M'] }
      ]},
      { sec: 'El turno', items: [
        { t: '1. Colocar la loseta', a: 'La loseta robada va junto a al menos una loseta de la mesa, tocándola por un lado entero (no solo por una esquina). Todos los lados que tocan otras losetas deben encajar: ciudad con ciudad, camino con camino, prado con prado. Puedes girarla como quieras.', k: 'colocar loseta encajar lados girar' },
        { t: 'Cómo se hace en la app', a: 'En tu turno, las casillas donde cabe la loseta se iluminan con tu color. Toca una: la loseta aparece allí. Tócala otra vez, o usa las flechas, para girarla entre las posiciones válidas. Luego pulsa Colocar. Arrastra el tablero para moverlo y amplía con dos dedos, la rueda del ratón o los botones + y −.', k: 'app tocar casillas iluminadas flechas girar colocar zoom arrastrar' },
        { t: 'Si la loseta no se puede colocar', a: 'Si una loseta no encaja en ningún sitio, se descarta y se roba otra. La app lo hace sola y te avisa.', k: 'descartada no se puede colocar imposible' },
        { t: '2. Poner un seguidor', a: 'Tras colocar la loseta puedes poner uno de tus seguidores en una de sus partes: en una ciudad es un caballero, en un camino un ladrón, en un monasterio un monje, en un prado un campesino (tumbado). No puedes ponerlo en una ciudad, camino o prado ya ocupado por alguien, aunque esté lejos, si tu loseta lo conecta. Es opcional.', k: 'seguidor figura caballero ladrón monje campesino ocupado' },
        { t: 'Cuántos seguidores tienes', a: 'Cada uno tiene 7 seguidores. Los de ciudades, caminos y monasterios vuelven cuando la construcción se completa y se puntúa. Los campesinos se quedan en los prados hasta el final.', k: 'siete seguidores cuántos vuelven' },
        { t: '3. Puntuar', a: 'Si la loseta colocada completa una ciudad, un camino o un monasterio, se puntúa en el momento y los seguidores vuelven a sus dueños. También puede pasar con construcciones de otros jugadores.', k: 'puntuar puntos completar enseguida' }
      ]},
      { sec: 'Puntos durante la partida', items: [
        { t: 'Ciudad completada', a: 'Una ciudad está completa cuando la rodean murallas por todas partes, sin huecos. Vale 2 puntos por loseta y 2 más por cada escudo.', k: 'ciudad completa murallas puntos escudo dos', tiles: ['E', 'E@2'] },
        { t: 'Camino completado', a: 'Un camino está completo cuando sus dos extremos terminan en un cruce, una ciudad o un monasterio, o se cierra en un anillo. Vale 1 punto por loseta.', k: 'camino completo cruce puntos uno', tiles: ['V', 'U'] },
        { t: 'Monasterio completado', a: 'Un monasterio está completo cuando lo rodean 8 losetas, también en diagonal. Vale 9 puntos: 1 por sí mismo y 1 por cada loseta alrededor.', k: 'monasterio completo ocho nueve puntos', tiles: ['B', 'A'] },
        { t: 'Varios seguidores en la misma construcción', a: 'Dos ciudades o caminos separados, cada uno con un seguidor, pueden unirse con una nueva loseta. Entonces puntúa quien tenga más seguidores; en caso de empate, todos los empatados puntúan entero.', k: 'mayoría empate unir varios seguidores compartir robar' }
      ]},
      { sec: 'Puntos al final', items: [
        { t: 'Cuándo termina', a: 'La partida termina al colocar la última loseta. Entonces se puntúan las construcciones sin terminar y los prados.', k: 'final partida última loseta' },
        { t: 'Ciudades, caminos y monasterios sin terminar', a: 'Una ciudad sin terminar vale 1 punto por loseta y 1 por escudo. Un camino sin terminar vale 1 punto por loseta. Un monasterio sin terminar vale 1 punto más 1 por cada loseta que lo rodea.', k: 'sin terminar incompleta final puntos mitad' },
        { t: 'Prados y campesinos', a: 'Un prado es una zona verde delimitada por caminos, ciudades, ríos y el borde del tablero. Al final, quien tenga más campesinos en un prado gana 3 puntos por cada ciudad completada que toque ese prado. Una ciudad cuenta una vez por prado, pero puede puntuar en prados distintos.', k: 'prado campesino final tres puntos ciudades completadas granja' }
      ]},
      { sec: 'Variantes', items: [
        { t: 'Sin campesinos', a: 'Variante más sencilla, ideal para aprender: no se ponen seguidores en los prados y los prados no dan puntos.', k: 'variante sin campesinos sencilla principiantes prados' }
      ]},
      { sec: 'Expansión: El río', items: [
        { t: 'Cómo funciona', a: 'Se activa en la sala de espera. En lugar de la loseta inicial se empieza por el manantial, y las 12 primeras losetas robadas son de río; la última es el lago. Cada loseta de río debe continuar el río. El río no puede girar dos veces seguidas en el mismo sentido, para no volver sobre sí mismo. Luego se juega con normalidad; la loseta inicial del juego base se mezcla en el montón.', k: 'río manantial lago agua curvas expansión', tiles: ['RS', 'R1', 'R3', 'RL'] },
        { t: 'El río divide los prados', a: 'El río separa los prados de sus dos orillas. En los ríos no se ponen seguidores; en las ciudades, caminos, monasterios y prados de las losetas de río sí.', k: 'río divide prados orillas puente' }
      ]},
      { sec: 'Expansión: Posadas y catedrales', items: [
        { t: 'Qué añade', a: '18 losetas nuevas, un seguidor grande para cada uno y la posibilidad de jugar 6.', k: 'posadas catedrales expansión sexto jugador dieciocho' },
        { t: 'Las posadas', a: 'Un camino con una posada (el laguito con la casita) vale 2 puntos por loseta si se completa, pero 0 puntos si al final sigue sin terminar.', k: 'posada lago camino doble cero', tiles: ['I2', 'I5'] },
        { t: 'Las catedrales', a: 'Una ciudad con catedral vale 3 puntos por loseta y 3 por escudo si se completa, pero 0 puntos si queda sin terminar. Grandes premios, grandes riesgos.', k: 'catedral ciudad tres puntos cero riesgo', tiles: ['I1'] },
        { t: 'El seguidor grande', a: 'Se usa como uno normal, pero para decidir la mayoría cuenta como dos. Vuelve como los demás. Elige la figura en el panel de abajo.', k: 'seguidor grande vale dos mayoría' }
      ]},
      { sec: 'Expansión: Mercaderes y constructores', items: [
        { t: 'Las mercancías', a: 'Algunas ciudades muestran vino, trigo o tela. Quien completa la ciudad se lleva todas sus mercancías, aunque no tenga seguidores en ella. Al final, quien tenga más de cada tipo gana 10 puntos (en empate, todos los empatados).', k: 'mercancías vino trigo tela diez puntos mercaderes', tiles: ['T1', 'T2', 'T3'] },
        { t: 'El constructor', a: 'En lugar de un seguidor puedes poner el constructor en una ciudad o camino de la loseta recién colocada, si ya tienes allí un seguidor. Cada vez que amplíes esa ciudad o camino con una loseta nueva, juegas enseguida un turno extra. El constructor vuelve cuando la construcción se completa.', k: 'constructor turno extra doble ciudad camino' },
        { t: 'El cerdo', a: 'En lugar de un seguidor puedes poner el cerdo en un prado de la loseta recién colocada donde ya tengas un campesino. Al final, si tienes la mayoría en ese prado, ganas 4 puntos por ciudad en vez de 3.', k: 'cerdo prado campesino cuatro puntos' }
      ]},
      { sec: 'Expansión: El rey y el bandido', items: [
        { t: 'El rey', a: 'Quien completa la primera ciudad se convierte en rey. Quien después completa una ciudad más grande (con más losetas) le quita el título. Al final el rey gana 1 punto por cada ciudad completada del tablero.', k: 'rey ciudad más grande corona puntos' },
        { t: 'El bandido', a: 'Del mismo modo, quien completa el camino más largo se lleva el bandido. Al final vale 1 punto por cada camino completado del tablero. El título es para quien coloca la loseta que completa, aunque no tenga seguidores allí.', k: 'bandido camino más largo puntos' }
      ]},
      { sec: 'Expansión: La abadía', items: [
        { t: 'Cómo funciona', a: 'Cada uno tiene una loseta de abadía. En tu turno puedes colocarla en lugar de la loseta robada, que vuelve al montón. La abadía solo va en un hueco rodeado por los cuatro lados. Es un monasterio y cierra todo lo que toca: ciudades y caminos que terminan contra la abadía pueden completarse así.', k: 'abadía hueco monasterio cerrar cuatro lados', tiles: ['AB'] }
      ]},
      { sec: 'Cómo funciona la app', items: [
        { t: 'Jugadores y puntos', a: 'Arriba ves a los jugadores en orden de turno, con sus puntos, los seguidores que les quedan y las figuras especiales. Quien juega aparece iluminado. El botón de la tabla muestra los puntos por ciudades, caminos, monasterios y prados.', k: 'jugadores puntos barra turno tabla' },
        { t: 'Losetas restantes', a: 'El botón de los cuadrados muestra cuántas losetas de cada tipo quedan en el montón, para decidir mejor.', k: 'losetas restantes montón contar' },
        { t: 'Tiempo por turno', a: '1 minuto por turno por defecto, modificable en la sala de espera. Si se acaba el tiempo, la loseta se coloca automáticamente.', k: 'tiempo límite minuto temporizador automático' },
        { t: 'Bots y pausa', a: 'En la sala de espera puedes añadir bots y elegir su nivel: Fácil, Medio o Difícil. Contra solo bots puedes pausar con el botón de las dos barras.', k: 'bot nivel fácil medio difícil pausa' },
        { t: 'Partida en línea y voz', a: 'Creas la partida y das el código de 5 caracteres a tus amigos, o tocas «Buscar jugadores en línea» para jugar con otras personas. Con el chat de voz os oís mientras jugáis. El dispositivo que crea la partida debe seguir encendido.', k: 'en línea código amigos voz búsqueda global conexión' },
        { t: 'Los otros juegos', a: 'Desde la página de inicio, las tres líneas arriba a la izquierda abren la Ludoteca con todos los juegos. El perfil es uno solo: nombre, imagen e idioma valen en todas partes, y en el perfil eliges de qué juego ver las estadísticas.', k: 'otros juegos menú tres líneas ludoteca perfil' }
      ]}
    ],
    fr: [
      { sec: 'Le but du jeu', items: [
        { t: 'Ce qu\'il faut faire', a: 'À tour de rôle, chacun pioche une tuile et la pose à côté de celles déjà sur la table, et le paysage grandit : villes, routes, abbayes et prés. Puis il peut placer un de ses partisans sur une partie de la tuile posée. Qui achève des villes, routes et abbayes occupées par ses partisans marque des points. Le gagnant est celui qui a le plus de points quand les tuiles sont épuisées.', k: 'but objectif comment jouer gagner' },
        { t: 'Combien de joueurs', a: 'De 2 à 5 joueurs, jusqu\'à 6 avec l\'extension Auberges et cathédrales. On peut aussi jouer contre des bots.', k: 'nombre joueurs combien six bots' },
        { t: 'Les tuiles', a: 'Le jeu de base compte 72 tuiles. Chacune montre des morceaux de villes (avec remparts), des routes, des prés et parfois une abbaye. Certaines villes ont un blason bleu, qui rapporte des points en plus.', k: 'tuiles combien 72 blason', tiles: ['E', 'U', 'B', 'M'] }
      ]},
      { sec: 'Le tour', items: [
        { t: '1. Poser la tuile', a: 'La tuile piochée se pose à côté d\'au moins une tuile déjà sur la table, en la touchant par un côté entier (pas seulement par un coin). Tous les côtés qui touchent d\'autres tuiles doivent correspondre : ville avec ville, route avec route, pré avec pré. Tu peux la tourner comme tu veux.', k: 'poser tuile correspondre côtés tourner' },
        { t: 'Comment faire dans l\'app', a: 'À ton tour, les cases où la tuile peut aller s\'éclairent de ta couleur. Touches-en une : la tuile y apparaît. Touche-la encore, ou utilise les flèches, pour la tourner entre les positions valides. Puis appuie sur Poser. Fais glisser le plateau pour le déplacer et zoome avec deux doigts, la molette ou les boutons + et −.', k: 'app toucher cases éclairées flèches tourner poser zoom glisser' },
        { t: 'Si la tuile ne peut pas être posée', a: 'Si une tuile ne va nulle part, elle est écartée et on en pioche une autre. L\'app le fait toute seule et te prévient.', k: 'écartée impossible poser' },
        { t: '2. Placer un partisan', a: 'Après avoir posé la tuile, tu peux placer un de tes partisans sur une de ses parties : sur une ville c\'est un chevalier, sur une route un voleur, sur une abbaye un moine, sur un pré un paysan (couché). Tu ne peux pas le mettre sur une ville, route ou pré déjà occupé, même loin, si ta tuile s\'y relie. C\'est facultatif.', k: 'partisan figurine chevalier voleur moine paysan occupé' },
        { t: 'Combien de partisans', a: 'Chacun a 7 partisans. Ceux sur les villes, routes et abbayes reviennent quand la construction est achevée et comptée. Les paysans restent sur les prés jusqu\'à la fin.', k: 'sept partisans combien reviennent' },
        { t: '3. Compter les points', a: 'Si la tuile posée achève une ville, une route ou une abbaye, on compte tout de suite et les partisans reviennent à leurs propriétaires. Cela peut arriver aussi aux constructions des autres.', k: 'compter points achever tout de suite' }
      ]},
      { sec: 'Les points en cours de partie', items: [
        { t: 'Ville achevée', a: 'Une ville est achevée quand des remparts l\'entourent complètement, sans trou. Elle vaut 2 points par tuile et 2 points de plus par blason.', k: 'ville achevée remparts points blason deux', tiles: ['E', 'E@2'] },
        { t: 'Route achevée', a: 'Une route est achevée quand ses deux bouts finissent sur un carrefour, une ville ou une abbaye, ou quand elle forme une boucle. Elle vaut 1 point par tuile.', k: 'route achevée carrefour points un', tiles: ['V', 'U'] },
        { t: 'Abbaye achevée', a: 'Une abbaye est achevée quand elle est entourée de 8 tuiles, diagonales comprises. Elle vaut 9 points : 1 pour elle et 1 par tuile autour.', k: 'abbaye monastère achevée huit neuf points', tiles: ['B', 'A'] },
        { t: 'Plusieurs partisans sur la même construction', a: 'Deux villes ou routes séparées, chacune avec un partisan, peuvent être reliées par une nouvelle tuile. Alors c\'est celui qui a le plus de partisans qui marque ; en cas d\'égalité, tous marquent les points entiers.', k: 'majorité égalité relier plusieurs partisans partager voler' }
      ]},
      { sec: 'Les points à la fin', items: [
        { t: 'Quand ça se termine', a: 'La partie se termine quand la dernière tuile est posée. On compte alors les constructions inachevées et les prés.', k: 'fin partie dernière tuile' },
        { t: 'Villes, routes et abbayes inachevées', a: 'Une ville inachevée vaut 1 point par tuile et 1 par blason. Une route inachevée vaut 1 point par tuile. Une abbaye inachevée vaut 1 point plus 1 par tuile qui l\'entoure.', k: 'inachevée fin points moitié' },
        { t: 'Les prés et les paysans', a: 'Un pré est une zone verte délimitée par des routes, des villes, des rivières et le bord du plateau. À la fin, qui a le plus de paysans dans un pré marque 3 points par ville achevée que ce pré touche. Une ville compte une fois par pré, mais peut rapporter dans des prés différents.', k: 'pré paysan fin trois points villes achevées ferme' }
      ]},
      { sec: 'Variantes', items: [
        { t: 'Sans paysans', a: 'Variante plus simple, idéale pour apprendre : on ne pose pas de partisans sur les prés et les prés ne rapportent rien.', k: 'variante sans paysans simple débutants prés' }
      ]},
      { sec: 'Extension : La rivière', items: [
        { t: 'Comment ça marche', a: 'Elle s\'active dans la salle d\'attente. À la place de la tuile de départ, on commence par la source, et les 12 premières tuiles piochées sont des tuiles de rivière, la dernière étant le lac. Chaque tuile de rivière doit prolonger la rivière. La rivière ne peut pas tourner deux fois de suite dans le même sens, pour ne pas revenir sur elle-même. Ensuite on joue normalement ; la tuile de départ du jeu de base est mélangée à la pioche.', k: 'rivière source lac eau virages extension', tiles: ['RS', 'R1', 'R3', 'RL'] },
        { t: 'La rivière sépare les prés', a: 'La rivière sépare les prés de ses deux rives. On ne pose pas de partisans sur les rivières ; sur les villes, routes, abbayes et prés des tuiles de rivière, si.', k: 'rivière sépare prés rives pont' }
      ]},
      { sec: 'Extension : Auberges et cathédrales', items: [
        { t: 'Ce qu\'elle ajoute', a: '18 nouvelles tuiles, un grand partisan pour chacun et la possibilité de jouer à 6.', k: 'auberges cathédrales extension sixième joueur dix-huit' },
        { t: 'Les auberges', a: 'Une route avec une auberge (le petit lac avec la maisonnette) vaut 2 points par tuile si elle est achevée, mais 0 point si elle reste inachevée à la fin.', k: 'auberge lac route double zéro', tiles: ['I2', 'I5'] },
        { t: 'Les cathédrales', a: 'Une ville avec une cathédrale vaut 3 points par tuile et 3 par blason si elle est achevée, mais 0 point si elle reste inachevée. Gros gains, gros risques.', k: 'cathédrale ville trois points zéro risque', tiles: ['I1'] },
        { t: 'Le grand partisan', a: 'Il s\'utilise comme un partisan normal, mais compte pour deux pour la majorité. Il revient comme les autres. Choisis la figurine à poser dans le panneau du bas.', k: 'grand partisan compte deux majorité' }
      ]},
      { sec: 'Extension : Marchands et bâtisseurs', items: [
        { t: 'Les marchandises', a: 'Certaines villes montrent du vin, du blé ou du tissu. Qui achève la ville prend toutes ses marchandises, même sans partisans dedans. À la fin, qui en a le plus de chaque type marque 10 points (tous les ex æquo en cas d\'égalité).', k: 'marchandises vin blé tissu dix points marchands', tiles: ['T1', 'T2', 'T3'] },
        { t: 'Le bâtisseur', a: 'À la place d\'un partisan, tu peux mettre le bâtisseur sur une ville ou une route de la tuile posée, si tu y as déjà un partisan. Chaque fois que tu agrandis ensuite cette ville ou cette route avec une nouvelle tuile, tu joues aussitôt un tour de plus. Le bâtisseur revient quand la construction est achevée.', k: 'bâtisseur tour bonus double ville route' },
        { t: 'Le cochon', a: 'À la place d\'un partisan, tu peux mettre le cochon sur un pré de la tuile posée où tu as déjà un paysan. À la fin, si tu as la majorité dans ce pré, tu marques 4 points par ville au lieu de 3.', k: 'cochon pré paysan quatre points' }
      ]},
      { sec: 'Extension : Le roi et le brigand', items: [
        { t: 'Le roi', a: 'Qui achève la première ville devient roi. Qui achève ensuite une ville plus grande (avec plus de tuiles) lui prend le titre. À la fin, le roi marque 1 point par ville achevée sur le plateau.', k: 'roi plus grande ville couronne points' },
        { t: 'Le brigand', a: 'De même, qui achève la plus longue route prend le brigand. À la fin, il rapporte 1 point par route achevée sur le plateau. Le titre va à celui qui pose la tuile qui achève, même sans partisans.', k: 'brigand plus longue route points' }
      ]},
      { sec: 'Extension : L\'abbaye', items: [
        { t: 'Comment ça marche', a: 'Chacun a une tuile abbaye. À ton tour, tu peux la poser à la place de la tuile piochée, qui retourne dans la pioche. L\'abbaye ne va que dans un trou entouré sur les quatre côtés. C\'est une abbaye au sens du jeu et elle ferme tout ce qu\'elle touche : villes et routes qui butent contre elle peuvent ainsi s\'achever.', k: 'abbaye trou fermer quatre côtés', tiles: ['AB'] }
      ]},
      { sec: 'Comment fonctionne l\'app', items: [
        { t: 'Joueurs et points', a: 'En haut, tu vois les joueurs dans l\'ordre des tours, avec leurs points, les partisans restants et les figurines spéciales. Le joueur actif est mis en lumière. Le bouton du tableau montre les points des villes, routes, abbayes et prés.', k: 'joueurs points barre tour tableau' },
        { t: 'Tuiles restantes', a: 'Le bouton avec les carrés montre combien de tuiles de chaque type restent dans la pioche, pour mieux décider.', k: 'tuiles restantes pioche compter' },
        { t: 'Temps par tour', a: '1 minute par tour par défaut, modifiable dans la salle d\'attente. À la fin du temps, la tuile est posée automatiquement.', k: 'temps limite minute minuteur automatique' },
        { t: 'Bots et pause', a: 'Dans la salle d\'attente, tu peux ajouter des bots et choisir leur niveau : Facile, Moyen ou Difficile. Contre des bots seulement, tu peux mettre en pause avec le bouton à deux barres.', k: 'bot niveau facile moyen difficile pause' },
        { t: 'En ligne et vocal', a: 'Crée la partie et donne le code à 5 caractères à tes amis, ou touche « Trouver des joueurs en ligne » pour jouer avec d\'autres personnes. Le chat vocal permet de se parler en jouant. L\'appareil qui crée la partie doit rester allumé.', k: 'en ligne code amis vocal recherche globale connexion' },
        { t: 'Les autres jeux', a: 'Depuis la page d\'accueil, les trois lignes en haut à gauche ouvrent la Ludoteca avec tous les jeux. Il n\'y a qu\'un profil : nom, image et langue valent partout, et dans le profil tu choisis de quel jeu voir les statistiques.', k: 'autres jeux menu trois lignes ludoteca profil' }
      ]}
    ],
    de: [
      { sec: 'Ziel des Spiels', items: [
        { t: 'Was man tut', a: 'Reihum zieht jeder ein Plättchen und legt es an die Plättchen auf dem Tisch an, so wächst die Landschaft: Städte, Straßen, Klöster und Wiesen. Danach darf man einen eigenen Gefolgsmann auf einen Teil des gerade gelegten Plättchens setzen. Wer Städte, Straßen und Klöster mit eigenen Gefolgsleuten vollendet, bekommt Punkte. Wenn die Plättchen ausgehen, gewinnt, wer die meisten Punkte hat.', k: 'ziel wie spielt man gewinnen' },
        { t: 'Wie viele Spieler', a: '2 bis 5 Spieler, mit der Erweiterung Gasthäuser und Kathedralen bis zu 6. Man kann auch gegen Bots spielen.', k: 'anzahl spieler wie viele sechs bots' },
        { t: 'Die Plättchen', a: 'Das Grundspiel hat 72 Plättchen. Jedes zeigt Teile von Städten (mit Mauern), Straßen, Wiesen und manchmal ein Kloster. Manche Städte haben ein blaues Wappen, das Extrapunkte bringt.', k: 'plättchen wie viele 72 wappen', tiles: ['E', 'U', 'B', 'M'] }
      ]},
      { sec: 'Der Zug', items: [
        { t: '1. Plättchen legen', a: 'Das gezogene Plättchen kommt neben mindestens ein Plättchen auf dem Tisch und berührt es mit einer ganzen Seite (nicht nur an einer Ecke). Alle Seiten, die andere Plättchen berühren, müssen passen: Stadt an Stadt, Straße an Straße, Wiese an Wiese. Du darfst es beliebig drehen.', k: 'legen plättchen passen seiten drehen' },
        { t: 'So geht es in der App', a: 'Bist du dran, leuchten die Felder, auf die das Plättchen passt, in deiner Farbe. Tippe auf eines: Dort erscheint das Plättchen. Tippe noch einmal oder nutze die Pfeile, um es zwischen den gültigen Lagen zu drehen. Dann drücke Legen. Ziehe das Spielfeld zum Verschieben und zoome mit zwei Fingern, dem Mausrad oder den Knöpfen + und −.', k: 'app tippen leuchtende felder pfeile drehen legen zoom ziehen' },
        { t: 'Wenn das Plättchen nicht passt', a: 'Passt ein Plättchen nirgends, wird es abgelegt und ein neues gezogen. Die App erledigt das und sagt es dir.', k: 'abgelegt passt nicht unmöglich' },
        { t: '2. Gefolgsmann setzen', a: 'Nach dem Legen darfst du einen Gefolgsmann auf einen Teil des Plättchens setzen: auf einer Stadt ist er Ritter, auf einer Straße Wegelagerer, auf einem Kloster Mönch, auf einer Wiese Bauer (liegend). Du darfst ihn nicht auf eine Stadt, Straße oder Wiese setzen, die schon besetzt ist, auch weit weg, wenn dein Plättchen sie verbindet. Das ist freiwillig.', k: 'gefolgsmann figur ritter wegelagerer mönch bauer besetzt' },
        { t: 'Wie viele Gefolgsleute', a: 'Jeder hat 7 Gefolgsleute. Die auf Städten, Straßen und Klöstern kommen zurück, wenn der Bau vollendet und gewertet ist. Bauern bleiben bis zum Ende auf den Wiesen.', k: 'sieben gefolgsleute wie viele zurück' },
        { t: '3. Werten', a: 'Vollendet das gelegte Plättchen eine Stadt, Straße oder ein Kloster, wird sofort gewertet und die Gefolgsleute gehen an ihre Besitzer zurück. Das kann auch Bauten anderer Spieler betreffen.', k: 'werten punkte vollenden sofort' }
      ]},
      { sec: 'Punkte während des Spiels', items: [
        { t: 'Vollendete Stadt', a: 'Eine Stadt ist vollendet, wenn sie ringsum von Mauern umschlossen ist, ohne Lücke. Sie bringt 2 Punkte pro Plättchen und 2 Extrapunkte pro Wappen.', k: 'stadt vollendet mauern punkte wappen zwei', tiles: ['E', 'E@2'] },
        { t: 'Vollendete Straße', a: 'Eine Straße ist vollendet, wenn beide Enden an einer Kreuzung, einer Stadt oder einem Kloster enden oder sie einen Ring bildet. Sie bringt 1 Punkt pro Plättchen.', k: 'straße vollendet kreuzung punkte eins', tiles: ['V', 'U'] },
        { t: 'Vollendetes Kloster', a: 'Ein Kloster ist vollendet, wenn es von 8 Plättchen umgeben ist, auch diagonal. Es bringt 9 Punkte: 1 für sich und 1 für jedes Plättchen ringsum.', k: 'kloster vollendet acht neun punkte', tiles: ['B', 'A'] },
        { t: 'Mehrere Gefolgsleute im selben Bau', a: 'Zwei getrennte Städte oder Straßen mit je einem Gefolgsmann können durch ein neues Plättchen verbunden werden. Dann wertet, wer mehr Gefolgsleute hat; bei Gleichstand bekommen alle die vollen Punkte.', k: 'mehrheit gleichstand verbinden mehrere gefolgsleute teilen stehlen' }
      ]},
      { sec: 'Punkte am Ende', items: [
        { t: 'Wann es endet', a: 'Das Spiel endet, wenn das letzte Plättchen gelegt ist. Dann werden unvollendete Bauten und Wiesen gewertet.', k: 'ende spiel letztes plättchen' },
        { t: 'Unvollendete Städte, Straßen und Klöster', a: 'Eine unvollendete Stadt bringt 1 Punkt pro Plättchen und 1 pro Wappen. Eine unvollendete Straße bringt 1 Punkt pro Plättchen. Ein unvollendetes Kloster bringt 1 Punkt plus 1 für jedes Plättchen ringsum.', k: 'unvollendet ende punkte hälfte' },
        { t: 'Wiesen und Bauern', a: 'Eine Wiese ist eine grüne Fläche, begrenzt von Straßen, Städten, Flüssen und dem Rand des Spielfelds. Am Ende bekommt, wer die meisten Bauern auf einer Wiese hat, 3 Punkte für jede vollendete Stadt, die diese Wiese berührt. Eine Stadt zählt pro Wiese einmal, kann aber in verschiedenen Wiesen punkten.', k: 'wiese bauer ende drei punkte vollendete städte' }
      ]},
      { sec: 'Varianten', items: [
        { t: 'Ohne Bauern', a: 'Einfachere Variante, ideal zum Lernen: Auf Wiesen kommen keine Gefolgsleute und Wiesen bringen keine Punkte.', k: 'variante ohne bauern einfach anfänger wiesen' }
      ]},
      { sec: 'Erweiterung: Der Fluss', items: [
        { t: 'So geht es', a: 'Sie wird im Warteraum eingeschaltet. Statt mit dem Startplättchen beginnt man mit der Quelle, und die ersten 12 gezogenen Plättchen sind Flussplättchen, das letzte ist der See. Jedes Flussplättchen muss den Fluss fortsetzen. Der Fluss darf nicht zweimal hintereinander in dieselbe Richtung abbiegen, damit er nicht in sich zurückläuft. Danach geht es normal weiter; das Startplättchen des Grundspiels kommt in den Stapel.', k: 'fluss quelle see wasser kurven erweiterung', tiles: ['RS', 'R1', 'R3', 'RL'] },
        { t: 'Der Fluss teilt Wiesen', a: 'Der Fluss trennt die Wiesen an seinen beiden Ufern. Auf Flüsse kommen keine Gefolgsleute; auf Städte, Straßen, Klöster und Wiesen der Flussplättchen schon.', k: 'fluss teilt wiesen ufer brücke' }
      ]},
      { sec: 'Erweiterung: Gasthäuser und Kathedralen', items: [
        { t: 'Was sie bringt', a: '18 neue Plättchen, einen großen Gefolgsmann für jeden und die Möglichkeit, zu sechst zu spielen.', k: 'gasthäuser kathedralen erweiterung sechster spieler achtzehn' },
        { t: 'Gasthäuser', a: 'Eine Straße mit Gasthaus (der kleine See mit dem Häuschen) bringt vollendet 2 Punkte pro Plättchen, ist sie am Ende unvollendet, aber 0 Punkte.', k: 'gasthaus see straße doppelt null', tiles: ['I2', 'I5'] },
        { t: 'Kathedralen', a: 'Eine Stadt mit Kathedrale bringt vollendet 3 Punkte pro Plättchen und 3 pro Wappen, bleibt sie unvollendet, aber 0 Punkte. Großer Gewinn, großes Risiko.', k: 'kathedrale stadt drei punkte null risiko', tiles: ['I1'] },
        { t: 'Der große Gefolgsmann', a: 'Er wird wie ein normaler Gefolgsmann eingesetzt, zählt bei der Mehrheit aber doppelt. Er kommt wie die anderen zurück. Wähle die Figur im Feld unten.', k: 'großer gefolgsmann zählt doppelt mehrheit' }
      ]},
      { sec: 'Erweiterung: Händler und Baumeister', items: [
        { t: 'Waren', a: 'Manche Städte zeigen Wein, Getreide oder Stoff. Wer die Stadt vollendet, nimmt alle ihre Waren, auch ohne eigene Gefolgsleute darin. Am Ende bekommt, wer von jeder Sorte die meisten hat, 10 Punkte (bei Gleichstand alle Gleichen).', k: 'waren wein getreide stoff zehn punkte händler', tiles: ['T1', 'T2', 'T3'] },
        { t: 'Der Baumeister', a: 'Statt eines Gefolgsmanns darfst du den Baumeister auf eine Stadt oder Straße des gerade gelegten Plättchens setzen, wenn dort schon dein Gefolgsmann steht. Jedes Mal, wenn du diese Stadt oder Straße später mit einem neuen Plättchen erweiterst, bist du sofort noch einmal dran. Der Baumeister kommt zurück, wenn der Bau vollendet ist.', k: 'baumeister extrazug doppelt stadt straße' },
        { t: 'Das Schwein', a: 'Statt eines Gefolgsmanns darfst du das Schwein auf eine Wiese des gerade gelegten Plättchens setzen, auf der du schon einen Bauern hast. Hast du am Ende dort die Mehrheit, bekommst du 4 statt 3 Punkte pro Stadt.', k: 'schwein wiese bauer vier punkte' }
      ]},
      { sec: 'Erweiterung: König und Raubritter', items: [
        { t: 'Der König', a: 'Wer die erste Stadt vollendet, wird König. Wer später eine größere Stadt (mit mehr Plättchen) vollendet, übernimmt den Titel. Am Ende bekommt der König 1 Punkt für jede vollendete Stadt auf dem Spielfeld.', k: 'könig größte stadt krone punkte' },
        { t: 'Der Raubritter', a: 'Ebenso bekommt, wer die längste Straße vollendet, den Raubritter. Am Ende bringt er 1 Punkt für jede vollendete Straße auf dem Spielfeld. Den Titel bekommt, wer das vollendende Plättchen legt, auch ohne Gefolgsleute dort.', k: 'raubritter längste straße punkte' }
      ]},
      { sec: 'Erweiterung: Die Abtei', items: [
        { t: 'So geht es', a: 'Jeder hat ein Abteiplättchen. In deinem Zug darfst du es statt des gezogenen Plättchens legen, das zurück in den Stapel kommt. Die Abtei passt nur in eine Lücke, die auf allen vier Seiten umgeben ist. Sie ist ein Kloster und schließt alles ab, was sie berührt: Städte und Straßen, die an der Abtei enden, können so vollendet werden.', k: 'abtei lücke kloster schließen vier seiten', tiles: ['AB'] }
      ]},
      { sec: 'So funktioniert die App', items: [
        { t: 'Spieler und Punkte', a: 'Oben siehst du die Spieler in Zugreihenfolge mit ihren Punkten, den übrigen Gefolgsleuten und den Sonderfiguren. Wer am Zug ist, leuchtet. Der Tabellen-Knopf zeigt die Punkte aus Städten, Straßen, Klöstern und Wiesen.', k: 'spieler punkte leiste zug tabelle' },
        { t: 'Übrige Plättchen', a: 'Der Knopf mit den Quadraten zeigt, wie viele Plättchen jeder Sorte noch im Stapel sind, damit du besser entscheiden kannst.', k: 'übrige plättchen stapel zählen' },
        { t: 'Zeit pro Zug', a: 'Standardmäßig 1 Minute pro Zug, im Warteraum änderbar. Läuft die Zeit ab, wird das Plättchen automatisch gelegt.', k: 'zeit limit minute timer automatisch' },
        { t: 'Bots und Pause', a: 'Im Warteraum kannst du Bots hinzufügen und ihre Stärke wählen: Leicht, Mittel oder Schwer. Nur gegen Bots kannst du mit dem Knopf mit den zwei Balken pausieren.', k: 'bot stärke leicht mittel schwer pause' },
        { t: 'Online spielen und Sprachchat', a: 'Erstelle das Spiel und gib den 5-stelligen Code deinen Freunden, oder tippe auf „Mitspieler online suchen“, um mit anderen zu spielen. Mit dem Sprachchat hört ihr euch beim Spielen. Das Gerät, das das Spiel erstellt, muss eingeschaltet bleiben.', k: 'online code freunde sprachchat weltweite suche verbindung' },
        { t: 'Die anderen Spiele', a: 'Auf der Startseite öffnen die drei Linien oben links die Ludoteca mit allen Spielen. Es gibt nur ein Profil: Name, Bild und Sprache gelten überall, und im Profil wählst du, von welchem Spiel du die Statistiken siehst.', k: 'andere spiele menü drei linien ludoteca profil' }
      ]}
    ]
  };
})(typeof self !== 'undefined' ? self : this);
