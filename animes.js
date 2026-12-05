// ===== CATALOGO =====
// Cada episodio busca su video en  anime/<id>/<file>.  Tambien puedes poner un enlace directo con  src: 'https://...'.
// Para agregar otro anime: copia un bloque, cambia los datos y mete sus
// videos en la carpeta  anime/<id>/  (junto al .exe).
window.ANIMES = [
  {
    id: 'otagal',
    title: 'Otaku ni Yasashii Gal wa Inai!?',
    short: 'OTAGAL',
    jp: 'オタクに優しいギャルはいない!?',
    year: '2026 · Primavera',
    info: 'TV Asahi · BS Asahi · estreno 8 de abril de 2026',
    genres: ['Comedia', 'Romance', 'Escolar'],
    synopsis: 'Conoce a Takuya Seo, un otaku que se sienta detrás de las chicas populares de la clase, Ijichi y Amane. Como son personas de diferentes "castas", no esperarías que tuvieran mucho en común. Pero cuando sus mundos chocan por una goma de borrar prestada, Takuya se equivoca sobre su anime favorito, y Amane... lo corrige rá...',
    cover: 'assets/otagal-cover.png',
    banner: 'assets/otagal-banner.jpg',
    introClip: 'assets/otagal-intro.mp4',   // video que sale dentro de la transicion al darle play
    music: 'assets/otagal-theme.mp3',        // suena (bajito y subiendo) en la pagina del anime
    rpcKey: 'otagal',                        // nombre del asset subido en el portal de Discord
    theme: { a: '#ff9ec7', b: '#7cc4f5', c: '#ffe08a', bg: '#cfe8fb' },
    episodes: [ { n: 1, title: 'Episodio 1', file: 'ep01.mp4' } ]
  },
  {
    id: 'diy',
    title: 'Do It Yourself!!',
    short: 'DIY!!',
    jp: 'どぅー・いっと・ゆあせるふ',
    year: '2022 · Otoño',
    info: 'Pine Jam · TV Tokyo · 12 episodios',
    genres: ['Slice of life', 'Amistad', 'Escolar'],
    synopsis: 'Serufu Yua es una chica soñadora y relajada que no logra entrar a la prestigiosa escuela técnica donde estudia su amiga de la infancia, Miku «Purin» Suride. Termina en otra preparatoria y se une al club de bricolaje (DIY), donde descubre que construir cosas y hacer amigas se parecen más de lo que pensaba.',
    cover: 'assets/diy-cover.png',
    banner: 'assets/diy-banner.jpg',
    logo: 'assets/diy-logo.png',               // logo que aparece "por partes" al entrar
    logoSlices: [[0, 19.7], [19.7, 35.5], [35.5, 100]],   // cortes en % del ancho: "Do" | "It" | "Yourself!!"
    enterFx: 'logo',                          // animacion de entrada propia (logo por partes + PUM)
    playFx: 'workshop',                       // animacion propia al darle "Ver episodio"
    music: 'assets/diy-theme.mp3',
    musicFade: 4, musicVol: .6,               // (el audio ya esta recortado para que empiece en el 3:04)
    beats: [1.41, 2.04, 2.67, 3.32],          // segundos (desde el clic) de: Do, It, Yourself, PUM
    rpcKey: 'diy',
    theme: { a: '#f0804a', b: '#38a8e4', c: '#c7ec82', bg: '#d4f0a0' },
    episodes: [ { n: 1, title: 'Episodio 1', file: 'ep01.mp4' } ]
  },
  {
    id: 'komi',
    title: 'Komi-san no puede comunicarse',
    short: 'KOMI-SAN',
    jp: '古見さんは、コミュ症です。',
    year: '2021 · Otoño',
    info: 'OLM · TV Tokyo · Netflix',
    genres: ['Comedia', 'Romance', 'Escolar'],
    synopsis: 'Es el primer día de Shouko Komi en el prestigioso Instituto Privado Itan y ya la admiran como la «Madonna» de la escuela. Pero detrás de su belleza hay una chica con una enorme dificultad para comunicarse. Hitohito Tadano, su compañero de banca, lo descubre y decide ayudarla a cumplir su meta: hacer 100 amigos.',
    cover: 'assets/komi-cover.png',
    banner: 'assets/komi-banner.jpg',
    logo: 'assets/komi-logo.png',
    logoH: 'clamp(96px,16vh,140px)',
    hideJp: true,                            // el logo ya trae el titulo en japones
    enterFx: 'calm',
    playFx: 'notebook',                          // transicion propia al darle "Ver episodio"                         // intro tranquila: rosas, petalos, brillos, libretas y plumas
    revealAt: 8,                             // segundo en que aparece la pagina del anime
    calm: true,                              // la pagina entra suave (sin rebotes)
    music: 'assets/komi-theme.mp3',
    rpcKey: 'komi',
    theme: { a: '#e7799f', b: '#8f88d6', c: '#ffd6e4', bg: '#f6e6ef' },
    episodes: [ { n: 1, title: 'Episodio 1', file: 'ep01.mp4' } ]
  },
  {
    id: 'elfen',
    title: 'Elfen Lied',
    short: 'ELFEN LIED',
    jp: 'エルフェンリート',
    year: '2004 · Verano',
    info: 'Arms · 13 episodios · Contenido para adultos',
    genres: ['+18', 'Terror', 'Drama', 'Acción'],
    synopsis: 'Lucy es una Diclonius, una mutante nacida con pequeños cuernos y brazos invisibles de poder telequinético, y mantenida como sujeto de experimentos. Tras una masacre logra escapar de las instalaciones, pero queda herida y sin memoria. En la playa de Kamakura la encuentran Kouta y su prima Yuka, quienes la acogen sin saber de lo que es capaz, mientras el gobierno empieza a cazarla. Una historia cruda y perturbadora, con violencia explícita y desnudez.',
    cover: 'assets/elfen-cover.png',
    banner: 'assets/elfen-banner.jpg',
    logo: 'assets/elfen-logo.png',
    logoH: 'clamp(84px,14vh,120px)',
    hideJp: true,
    enterFx: 'dark',
    playFx: 'vectors',                          // transicion propia al darle "Ver episodio"                         // intro inquietante: ojo en la oscuridad, latidos, glitch y cortes
    eye: [0.316, 0.443],                     // posicion del ojo rojo dentro del banner (fraccion x, y)
    revealAt: 10,                            // segundo en que aparece la pagina del anime
    calm: true,
    dark: true,                              // la pagina del anime usa el modo oscuro
    music: 'assets/elfen-theme.mp3',
    rpcKey: 'elfen',
    theme: { a: '#c2173f', b: '#b02446', c: '#c9a24b', bg: '#0b0709', rays: '#6b0f2488', flash: '#12070a' },
    episodes: [ { n: 1, title: 'Episodio 1', file: 'ep01.mp4' } ]
  },
  {
    id: 'polos',
    title: 'Somos polos opuestos',
    short: 'POLOS OPUESTOS',
    jp: '正反対な君と僕',
    year: '2026 · Invierno',
    info: 'Lapin Track · MBS/TBS · Crunchyroll',
    genres: ['Romance', 'Comedia', 'Escolar'],
    synopsis: 'Suzuki, una chica alegre y a la moda, se sienta junto a Tani, un chico tranquilo y sincero que dice las cosas tal como son. Parecen totalmente opuestos, y ella, siempre pendiente de lo que opinan los demás, no sabe cómo expresarle lo que siente. Una comedia romántica escolar sobre dos personas muy distintas que poco a poco se entienden.',
    cover: 'assets/polos-cover.png',
    banner: 'assets/polos-banner.jpg',
    logo: 'assets/polos-logo.png',
    logoH: 'clamp(90px,15vh,140px)',
    hideJp: true,
    logoParts: { top: 'assets/polos/top.png', bottom: 'assets/polos/bottom.png', heart: 'assets/polos/heart.png' },   // el logo en 3 capas
    enterFx: 'pop',                          // intro: dos mitades opuestas chocan, confeti y el logo entra por partes
    playFx: 'heart',                         // al darle "Ver episodio": cortina en forma de corazon
    revealAt: 5,                             // segundo en que aparece la pagina
    beats: [1.55, 2.1, 2.65, 3.2],           // choque, fila de arriba, fila de abajo, corazon (segundos desde el clic)
    music: 'assets/polos-theme.mp3',
    rpcKey: 'polos',
    theme: { a: '#ff5fa2', b: '#3a4a8c', c: '#ffd23f', bg: '#ffe1ee' },
    episodes: [ { n: 1, title: 'Episodio 1', file: 'ep01.mp4' } ]
  },
  {
    id: 'zom',
    title: 'Zom 100: Bucket List of the Dead',
    short: 'ZOM 100',
    jp: 'ゾン100〜ゾンビになるまでにしたい100のこと〜',
    year: '2023 · Verano',
    info: 'Bug Films · Netflix · Crunchyroll · TV-MA',
    genres: ['Comedia', 'Acción', 'Zombis'],
    synopsis: 'Akira Tendo es un joven de 24 años agotado por su trabajo en una empresa que lo explota. Cuando estalla un apocalipsis zombi, descubre que por fin es libre y escribe la lista de 100 cosas que quiere hacer antes de convertirse en zombi. Junto a su amigo Kencho, a Shizuka y más tarde a Beatrix, recorre un Japón invadido tachando, una por una, las cosas de su lista.',
    cover: 'assets/zom-cover.jpg',
    banner: 'assets/zom-banner.jpg',
    logo: 'assets/zom-logo.png',
    logoH: 'clamp(110px,18vh,160px)',
    enterFx: 'paint',                        // intro: contador 1→100, manchas de pintura neon, logo y cortina de pintura
    playFx: 'splat',                         // al darle "Ver episodio": lluvia de manchas, lista con palomita y salpicadura que se abre
    neon: true,                              // pagina oscura con colores neon
    splats: true,                            // manchas de pintura decorando la pagina
    grid: [0.99, 0.347],                     // primer golpe de la cancion y separacion entre golpes (segundos)
    beats: [4.46, 5.15, 6.19],               // el 100, inicio de la cortina, aparece la pagina (segundos desde el clic)
    revealAt: 6.19,
    music: 'assets/zom-theme.mp3',
    rpcKey: 'zom',
    theme: { a: '#ffd800', b: '#ff2d8a', c: '#19e6ff', bg: '#0a0b1a' },
    episodes: [ { n: 1, title: 'Episodio 1', file: 'ep01.mp4' } ]
  }
];
