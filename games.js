/* Fun for Kids — catálogo de 100 juegos.
   Cada juego usa una mecánica (m) y un tema. El motor está en engine.js. */
window.CATS = {
  approach: { name: "Frena justo", color: "#2F8CF0", icon: "🛑" },
  fill:     { name: "Llena justo", color: "#29C4E0", icon: "🥛" },
  reaction: { name: "Reflejos",    color: "#FF7A1A", icon: "⚡" },
  timer:    { name: "Reloj mental",color: "#8B5CF6", icon: "⏱️" },
  needle:   { name: "Puntería",    color: "#F2384B", icon: "🎯" },
  odd:      { name: "Encuentra",   color: "#4CCB2E", icon: "🔎" },
  memory:   { name: "Memoria",     color: "#FF5D8F", icon: "🧠" },
  count:    { name: "Cuenta",      color: "#E0A100", icon: "🔢" },
  shell:    { name: "Sigue la bolita", color: "#1FA98A", icon: "🥤" }
};

window.GAMES = [
  /* ---------- FRENA JUSTO (14) ---------- */
  { m:"approach", t:"¿Estacionas sin chocar?", e:"🚗", goal:"🧱", dir:"up", ground:"#3a3f5c", crash:"¡CRASH!" },
  { m:"approach", t:"Atrapa el huevo antes del piso", e:"🥚", goal:"🍳", dir:"down", ground:"#5b3a2e", crash:"¡SPLAT!" },
  { m:"approach", t:"Frena el tren en la estación", e:"🚆", goal:"🚏", dir:"up", ground:"#4a4a4a", crash:"¡PUM!" },
  { m:"approach", t:"Aterriza el cohete suavecito", e:"🚀", goal:"🌕", dir:"down", ground:"#1b1f4a", crash:"¡BOOM!", rot:135 },
  { m:"approach", t:"Frena el trineo antes del árbol", e:"🛷", goal:"🌲", dir:"up", ground:"#d9ecff", crash:"¡PLAF!" },
  { m:"approach", t:"Para la bici antes del charco", e:"🚲", goal:"💦", dir:"up", ground:"#4b7d3a", crash:"¡SPLASH!" },
  { m:"approach", t:"Frena el barco antes del muelle", e:"⛵", goal:"🏝️", dir:"up", ground:"#1c6fb0", crash:"¡CRAC!" },
  { m:"approach", t:"Que la tortuga no choque la roca", e:"🐢", goal:"🪨", dir:"up", ground:"#6f8f3c", crash:"¡TOC!" },
  { m:"approach", t:"Frena el auto de carreras", e:"🏎️", goal:"🚧", dir:"up", ground:"#33364d", crash:"¡CRASH!" },
  { m:"approach", t:"Atrapa la manzana que cae", e:"🍎", goal:"🧺", dir:"down", ground:"#6b8e23", crash:"¡PLOF!" },
  { m:"approach", t:"Frena el patín antes del cono", e:"🛹", goal:"🔺", dir:"up", ground:"#55506e", crash:"¡ZAS!" },
  { m:"approach", t:"Baja la araña sin tocar el piso", e:"🕷️", goal:"🕸️", dir:"down", ground:"#2b2440", crash:"¡PLIC!" },
  { m:"approach", t:"Frena el colectivo en la parada", e:"🚌", goal:"🚏", dir:"up", ground:"#3d4157", crash:"¡PUM!" },
  { m:"approach", t:"Que el caracol no choque la hoja", e:"🐌", goal:"🍃", dir:"up", ground:"#4e7a33", crash:"¡CHOF!" },

  /* ---------- LLENA JUSTO (10) ---------- */
  { m:"fill", t:"Llena el vaso hasta la línea", e:"🥛", liquid:"#7cc8ff", mode:"fill", over:"¡SE VOLCÓ!" },
  { m:"fill", t:"Infla el globo sin que explote", e:"🎈", liquid:"#ff5d8f", mode:"balloon", over:"¡PUM!" },
  { m:"fill", t:"Sirve el jugo justo", e:"🧃", liquid:"#ffa62b", mode:"fill", over:"¡SE DERRAMÓ!" },
  { m:"fill", t:"Llena la bañera sin inundar", e:"🛁", liquid:"#5fd0ff", mode:"fill", over:"¡INUNDACIÓN!" },
  { m:"fill", t:"Infla el chicle sin que explote", e:"🫧", liquid:"#ff8fc7", mode:"balloon", over:"¡PLOP!" },
  { m:"fill", t:"Carga la batería al 90%", e:"🔋", liquid:"#4CCB2E", mode:"fill", over:"¡SE QUEMÓ!" },
  { m:"fill", t:"Llena la pecera sin salpicar", e:"🐠", liquid:"#3aa8ff", mode:"fill", over:"¡SPLASH!" },
  { m:"fill", t:"Infla el pez globo", e:"🐡", liquid:"#ffd23f", mode:"balloon", over:"¡PFFF!" },
  { m:"fill", t:"Sirve la leche chocolatada", e:"☕", liquid:"#8b5a3c", mode:"fill", over:"¡SE VOLCÓ!" },
  { m:"fill", t:"Llena la regadera", e:"🪴", liquid:"#6ad3ff", mode:"fill", over:"¡CHORRO!" },

  /* ---------- REFLEJOS (12) ---------- */
  { m:"reaction", t:"Duelo: ¿eres más rápido?", idle:"🤠", sig:"💥", sigText:"¡FUEGO!", decoy:"🌵", decoyText:"¡FUE...nada!" },
  { m:"reaction", t:"Arranca cuando se apaga el rojo", idle:"🔴", sig:"🟢", sigText:"¡YA!", decoy:"🟡", decoyText:"¡AMARILLO!" },
  { m:"reaction", t:"Pesca cuando muerda el pez", idle:"🎣", sig:"🐟", sigText:"¡PICÓ!", decoy:"🍂", decoyText:"Una hoja…" },
  { m:"reaction", t:"Atrapa al fantasma", idle:"🏚️", sig:"👻", sigText:"¡BU!", decoy:"🦇", decoyText:"Un murciélago…" },
  { m:"reaction", t:"La rana atrapa la mosca", idle:"🐸", sig:"🪰", sigText:"¡AHORA!", decoy:"🦋", decoyText:"¡Mariposa no!" },
  { m:"reaction", t:"Golpea al topo", idle:"🕳️", sig:"🐹", sigText:"¡TOPO!", decoy:"🐰", decoyText:"¡Conejo no!" },
  { m:"reaction", t:"Ataja el penal", idle:"🧤", sig:"⚽", sigText:"¡PATEÓ!", decoy:"🦶", decoyText:"¡Amagó!" },
  { m:"reaction", t:"Saluda al pollito", idle:"🥚", sig:"🐣", sigText:"¡NACIÓ!", decoy:"🐛", decoyText:"Un gusanito…" },
  { m:"reaction", t:"Atrapa la estrella fugaz", idle:"🌌", sig:"🌠", sigText:"¡PIDE UN DESEO!", decoy:"✈️", decoyText:"¡Es un avión!" },
  { m:"reaction", t:"El ninja esquiva", idle:"🥷", sig:"⭐", sigText:"¡SALTA!", decoy:"🍃", decoyText:"Solo viento…" },
  { m:"reaction", t:"Toca cuando suene el timbre", idle:"🏫", sig:"🔔", sigText:"¡RIIING!", decoy:"📣", decoyText:"Falsa alarma" },
  { m:"reaction", t:"Atrapa al pulpo", idle:"🌊", sig:"🐙", sigText:"¡AHÍ ESTÁ!", decoy:"🐚", decoyText:"Una concha…" },

  /* ---------- RELOJ MENTAL (8) ---------- */
  { m:"timer", t:"Para el reloj en 10 exactos", e:"⏱️", target:10 },
  { m:"timer", t:"Saca la pizza a los 7 segundos", e:"🍕", target:7 },
  { m:"timer", t:"Cuenta regresiva del cohete: 5", e:"🚀", target:5 },
  { m:"timer", t:"Hierve el huevo 8 segundos", e:"🥚", target:8 },
  { m:"timer", t:"Aguanta la respiración 6 seg", e:"🐳", target:6 },
  { m:"timer", t:"Hornea el cupcake 9 segundos", e:"🧁", target:9 },
  { m:"timer", t:"Esconde y cuenta hasta 4", e:"🙈", target:4 },
  { m:"timer", t:"Tuesta el pan 3 segundos", e:"🍞", target:3 },

  /* ---------- PUNTERÍA (14) ---------- */
  { m:"needle", t:"Clava el clavo de un golpe", e:"🔨", win:"¡CLAVADO!", lose:"¡SE DOBLÓ!" },
  { m:"needle", t:"Encesta en el aro", e:"🏀", win:"¡ADENTRO!", lose:"¡AFUERA!" },
  { m:"needle", t:"Dardo al centro", e:"🎯", win:"¡CENTRO!", lose:"¡CASI!" },
  { m:"needle", t:"Hoyo en uno", e:"⛳", win:"¡HOYO!", lose:"¡AL AGUA!" },
  { m:"needle", t:"Flecha a la manzana", e:"🏹", win:"¡PUM!", lose:"¡FALLASTE!" },
  { m:"needle", t:"Chuza en el bowling", e:"🎳", win:"¡CHUZA!", lose:"¡CANALETA!" },
  { m:"needle", t:"Saca un gol al ángulo", e:"⚽", win:"¡GOOOL!", lose:"¡AL PALO!" },
  { m:"needle", t:"Corta la torta justo al medio", e:"🎂", win:"¡PERFECTO!", lose:"¡TORCIDO!" },
  { m:"needle", t:"Salta la soga a tiempo", e:"🪢", win:"¡SALTASTE!", lose:"¡TE ENREDASTE!" },
  { m:"needle", t:"Patea la pelota de rugby", e:"🏉", win:"¡CONVERSIÓN!", lose:"¡DESVIADA!" },
  { m:"needle", t:"Golpe de tenis perfecto", e:"🎾", win:"¡ACE!", lose:"¡RED!" },
  { m:"needle", t:"Martillo de la feria", e:"🔔", win:"¡DING!", lose:"¡FLOJITO!" },
  { m:"needle", t:"Tira el aro al cuello", e:"🦒", win:"¡ENGANCHADO!", lose:"¡CAYÓ!" },
  { m:"needle", t:"Saque de vóley", e:"🏐", win:"¡PUNTO!", lose:"¡AFUERA!" },

  /* ---------- ENCUENTRA (14) ---------- */
  { m:"odd", t:"Encuentra la cara distinta", a:"😀", b:"😃" },
  { m:"odd", t:"¿Dónde está el tomate?", a:"🍎", b:"🍅" },
  { m:"odd", t:"Encuentra al panda", a:"🐻", b:"🐼" },
  { m:"odd", t:"El gato escondido", a:"🐯", b:"🐱" },
  { m:"odd", t:"Encuentra la luna distinta", a:"🌕", b:"🌝" },
  { m:"odd", t:"La pelota de tenis", a:"🟡", b:"🎾" },
  { m:"odd", t:"Encuentra el pingüino", a:"🐦", b:"🐧" },
  { m:"odd", t:"¿Dónde está el limón?", a:"🍌", b:"🍋" },
  { m:"odd", t:"Encuentra el corazón roto", a:"❤️", b:"💔" },
  { m:"odd", t:"El auto de policía", a:"🚗", b:"🚓" },
  { m:"odd", t:"Encuentra la estrella", a:"🌟", b:"⭐" },
  { m:"odd", t:"El pato distinto", a:"🦆", b:"🐥" },
  { m:"odd", t:"Encuentra el dinosaurio", a:"🦖", b:"🦕" },
  { m:"odd", t:"El reloj distinto", a:"⏰", b:"🕰️" },

  /* ---------- MEMORIA (12) ---------- */
  { m:"memory", t:"¿Qué fruta desapareció?", pool:["🍎","🍌","🍇","🍓","🍍","🥝","🍉","🍑","🍒","🍐","🥥"] },
  { m:"memory", t:"¿Qué animal se escapó?", pool:["🐶","🐱","🐰","🦊","🐻","🐼","🐨","🐯","🦁","🐮","🐷"] },
  { m:"memory", t:"¿Qué juguete falta?", pool:["🧸","🪀","🪁","🎮","🧩","🎲","🛼","🪅","🎨","🥁","🪃"] },
  { m:"memory", t:"¿Qué bicho del mar se fue?", pool:["🐠","🐙","🦀","🐬","🐳","🦈","🐢","🦑","🐡","🦞","🪼"] },
  { m:"memory", t:"¿Qué cosa del espacio falta?", pool:["🚀","🌙","⭐","🪐","☄️","🛸","🌍","👽","🛰️","🌞","🔭"] },
  { m:"memory", t:"¿Qué golosina se comieron?", pool:["🍭","🍬","🍫","🍩","🍪","🧁","🍰","🍦","🎂","🥧","🍮"] },
  { m:"memory", t:"¿Qué vehículo falta?", pool:["🚗","🚕","🚌","🚑","🚒","🚜","🚲","🛵","✈️","🚁","🚂"] },
  { m:"memory", t:"¿Qué bicho se escondió?", pool:["🐝","🐞","🦋","🐛","🐌","🐜","🦗","🕷️","🦂","🪲","🪳"] },
  { m:"memory", t:"¿Qué verdura falta?", pool:["🥕","🌽","🥦","🍆","🥔","🧅","🫑","🥒","🍄","🧄","🥬"] },
  { m:"memory", t:"¿Qué deporte desapareció?", pool:["⚽","🏀","🏈","⚾","🎾","🏐","🏉","🎱","🏓","🏸","🥊"] },
  { m:"memory", t:"¿Qué cosa del clima falta?", pool:["☀️","🌧️","⛈️","🌈","❄️","🌪️","☁️","🌤️","💨","🌫️","☔"] },
  { m:"memory", t:"¿Qué instrumento se fue?", pool:["🎸","🎹","🥁","🎺","🎷","🎻","🪕","🪗","🎤","🪘","🪇"] },

  /* ---------- CUENTA (10) ---------- */
  { m:"count", t:"¿Cuántas ovejas quedaron?", e:"🐑", home:"🛖" },
  { m:"count", t:"¿Cuántos peces en la cueva?", e:"🐟", home:"🪸" },
  { m:"count", t:"¿Cuántas abejas en la colmena?", e:"🐝", home:"🍯" },
  { m:"count", t:"¿Cuántos autos en el garaje?", e:"🚙", home:"🏠" },
  { m:"count", t:"¿Cuántos pollitos en el gallinero?", e:"🐤", home:"🛖" },
  { m:"count", t:"¿Cuántos ratones en la cueva?", e:"🐭", home:"🧀" },
  { m:"count", t:"¿Cuántos pingüinos en el iglú?", e:"🐧", home:"🧊" },
  { m:"count", t:"¿Cuántos astronautas en la nave?", e:"🧑‍🚀", home:"🛸" },
  { m:"count", t:"¿Cuántas ranas en el estanque?", e:"🐸", home:"🪷" },
  { m:"count", t:"¿Cuántos osos en la cueva?", e:"🐻", home:"⛰️" },

  /* ---------- SIGUE LA BOLITA (6) ---------- */
  { m:"shell", t:"¿Debajo de qué vaso está?", cup:"🥤", prize:"🟡" },
  { m:"shell", t:"¿Qué sombrero tiene el conejo?", cup:"🎩", prize:"🐰" },
  { m:"shell", t:"¿Qué cofre tiene el tesoro?", cup:"🧰", prize:"💎" },
  { m:"shell", t:"¿Qué regalo tiene la sorpresa?", cup:"🎁", prize:"🧸" },
  { m:"shell", t:"¿Qué balde tiene el cangrejo?", cup:"🪣", prize:"🦀" },
  { m:"shell", t:"¿Qué caja tiene al gatito?", cup:"📦", prize:"🐱" }
];
