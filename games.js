/* Всё, что меняется на сайте, лежит здесь.
   Новая игра: добавь строку, положи в img/ файлы ИМЯ-icon.png (ярлычок), ИМЯ-0.jpg (широкая обложка) и ИМЯ-sq.jpg (квадратная).
   link: адрес страницы игры на Playgama. Пустая строка значит «скоро».
   fresh: true вешает на ярлычок метку «новая»; когда выйдет следующая игра, убери её здесь. */
const GAMES = [
  { id: "tram", link: "https://playgama.ai/play/75mwtglgwql4i6", fresh: true,
    ru: ["Последний трамвай",
         "Последний трамвай уходит после полуночи, и живых в нём нет. Рассади призраков так, чтобы никто не обиделся на соседа."],
    en: ["The Last Tram",
         "The last tram leaves after midnight, and nobody on board is alive. Seat every ghost next to someone they can stand."] },
  { id: "cat", link: "https://playgama.ai/play/tmiwtp7x7x3aiu",
    ru: ["Кот сквозь этажи",
         "Голубь украл рыбу и улетел на крышу. У кота есть пружина в подвале, а над ним 30 потолков. Пробей их все."],
    en: ["Cat Through the Ceiling",
         "A pigeon stole your fish and flew off to the roof. The cat has a spring in the basement and 30 ceilings in the way. Smash through them all."] },
  { id: "cafe", link: "https://playgama.ai/play/53fy6zh7bawoqd",
    ru: ["Кафе монстров",
         "Готовь глазунью из глаз и червячную лапшу, пока гости терпят. Кто заждался, тот съедает соседа."],
    en: ["Don't Eat the Guests!",
         "Fry eyeballs and boil worm noodles while the guests are still patient. Anyone who waits too long swallows a neighbour."] },
  { id: "pizza", link: "https://playgama.ai/play/krfd6c6rioipsh",
    ru: ["Оборона кухни",
         "Полночь, осталась одна пицца, и про неё знают все тараканы дома. Расставляй злые тостеры и держи тапок наготове."],
    en: ["Hands Off My Pizza!",
         "It is midnight, there is one pizza left, and every roach in the building knows it. Line up grumpy toasters and keep the slipper close."] },
  { id: "flowers", link: "https://playgama.ai/play/zopb7ygcngq3re",
    ru: ["Куда столько цветов?!",
         "Бабушка-медведица проспала весну. Собери самый большой букет в мире, чтобы она чихнула и проснулась."],
    en: ["Too Many Flowers!",
         "Grandma Bear slept right through spring. Stack the biggest bouquet in the world to make her sneeze and wake up."] },
  { id: "fish", link: "https://playgama.ai/play/gpf42edcinxxup",
    ru: ["Рыба в рыбе!",
         "Левиафан проглотил бутерброд выдры. Лови рыбу на рыбу, а ту на рыбу побольше, и так до самого дна."],
    en: ["Fish in a Fish!",
         "The Leviathan swallowed the otter's sandwich. Catch a fish with a fish, then a bigger one with that, all the way to the bottom."] },
  { id: "hole", link: "https://playgama.ai/play/3jo3nvklcr3pro",
    ru: ["Нора мечты",
         "Крыса получила в наследство дыру в стене. Собирай сыр и крышечки три в ряд и обставляй нору чужим хламом."],
    en: ["Home Sweet Hole!",
         "A rat has inherited a hole in the wall. Match cheese and bottle caps and furnish it with other people's junk."] },
  { id: "turtle", link: "https://playgama.ai/play/vpejb73oakedhd",
    ru: ["Огород на черепахе",
         "На спине у трёхсотлетней черепахи растёт огород. Сажай, пеки, корми гостей и плыви к Лунному берегу."],
    en: ["Shell We Farm?",
         "A farm grows on the back of a three-hundred-year-old turtle. Plant, bake, feed the guests and swim to the Moon Shore."] },
  { id: "snails", link: "https://playgama.ai/play/mw4jvheiyuind5",
    ru: ["Улитки опаздывают!",
         "Улитки опять опаздывают, а велосипеды стоят вперемешку. Распутай парковку и рассади всех по цветам."],
    en: ["Snails Running Late",
         "The snails are late again and the bikes are parked in a mess. Untangle the lot and seat everyone by color."] },
  { id: "soup", link: "https://playgama.ai/play/md7jnj7lzauclh",
    ru: ["Не пролей суп!",
         "Собери из коробок, колёс и шариков машину и довези горячий суп до гостя. Капибара спокойна, суп нет."],
    en: ["Don't Spill the Soup!",
         "Build a contraption from boxes, wheels and balloons and bring hot soup to a guest. The capybara is calm. The soup is not."] },
  { id: "blink", link: "https://playgama.ai/play/xsekmyc5xyvljt",
    ru: ["Не моргать!",
         "Десять пластилиновых монстров хотят общее фото, но никто не хочет сидеть там, куда его посадили."],
    en: ["Nobody Blink!",
         "Ten clay monsters want one nice group photo, and none of them wants to sit where you put them."] },
];

/* Туман: ярлычки и обложки розовые, а свои цвета показывают при наведении.
   Поставь false, и всё станет цветным сразу. */
const MIST = true;

/* Музыка из игр: файл в audio/, длина в секундах, данные файла и пресет для кнопки «Авто». */
const TRACKS = [
  { id: "fish", len: 44, kbps: 96, stereo: true, eq: "water" },
  { id: "cafe", len: 38, kbps: 80, stereo: true, eq: "bass" },
  { id: "cat", len: 46, kbps: 80, stereo: false, eq: "soft" },
  { id: "turtle", len: 77, kbps: 80, stereo: true, eq: "mist" },
];

/* Все надписи сайта на двух языках. */
const TEXT = {
  ru: {
    home: "главная", games: "игры", lucky: "случайная игра", music: "музыка", soon: "скоро", fresh: "новая",
    sub: "☆ мои мини-игры, заходи и тыкай ☆", all: "все игры", hello: "привет!",
    helloText: "тут живут все мои игры. нажми на любую, и откроется страница, где в неё можно поиграть.",
    l1: "все игры", l2: "случайная игра", l3: "музыка из игр", l4: "что скоро выйдет",
    b1: "мини-игр", b2: "♥ играй ♥", b3: "лучше смотреть ночью", mistOn: "туман: вкл", mistOff: "туман: выкл",
    spin: "СЛУЧАЙНАЯ ИГРА\u00a0✦", spinning: "КРУТИТСЯ...", again: "ЕЩЁ РАЗ ✦", spinHint: "крутани и узнаешь, во что играть", got: "играть: ",
    covers: "полистать обложки", play: "играть ✦", prev: "Назад", next: "Вперёд", other: "Switch to English",
    p: { vol: "ГРОМК.", shuf: "СЛУЧ.", rep: "ПОВТ.", on: "ВКЛ", auto: "АВТО", presets: "ПРЕСЕТЫ", pre: "ПРЕД", db: "дБ", track: "ТРЕК", of: "ИЗ", game: "К ИГРЕ",
      lPrev: "Предыдущий трек", lPlay: "Играть", lPause: "Пауза", lStop: "Стоп", lNext: "Следующий трек", lGame: "Открыть игру с этой музыкой", lVol: "Громкость", lSeek: "Место в песне", lUp: "Громче", lDown: "Тише", lMute: "Без звука", lRand: "Случайный трек", lMin: "Свернуть", lMax: "Развернуть", lClose: "Закрыть", lBand: "Полоса",
      soft: "МЯГКО", flat: "РОВНО", bass: "БАСЫ", water: "ПОД ВОДОЙ", mist: "ТУМАН", radio: "РАДИО", own: "СВОЙ", preset: "ПРЕСЕТ", volume: "ГРОМКОСТЬ", hi: "НАЖМИ PLAY ★ МУЗЫКА ИЗ МОИХ ИГР", fail: "МУЗЫКА НЕ ЗАГРУЗИЛАСЬ" },
  },
  en: {
    home: "home", games: "games", lucky: "random game", music: "music", soon: "soon", fresh: "new",
    sub: "☆ my mini games, come in and click around ☆", all: "all games", hello: "hello!",
    helloText: "all my games live here. click any of them and you will land on the page where you can play it.",
    l1: "all games", l2: "random game", l3: "music from the games", l4: "coming soon",
    b1: "mini games", b2: "♥ play ♥", b3: "best viewed at night", mistOn: "mist: on", mistOff: "mist: off",
    spin: "RANDOM GAME\u00a0✦", spinning: "SPINNING...", again: "ONE MORE ✦", spinHint: "spin it and see what to play", got: "play: ",
    covers: "flip through the covers", play: "play ✦", prev: "Back", next: "Next", other: "Переключить на русский",
    p: { vol: "VOLUME", shuf: "SHUF.", rep: "REPEAT", on: "ON", auto: "AUTO", presets: "PRESETS", pre: "PRE", db: "dB", track: "TRACK", of: "OF", game: "GAME",
      lPrev: "Previous track", lPlay: "Play", lPause: "Pause", lStop: "Stop", lNext: "Next track", lGame: "Open the game with this music", lVol: "Volume", lSeek: "Position in the song", lUp: "Louder", lDown: "Quieter", lMute: "Mute", lRand: "Random track", lMin: "Collapse", lMax: "Expand", lClose: "Close", lBand: "Band",
      soft: "SOFT", flat: "FLAT", bass: "BASS", water: "UNDERWATER", mist: "MIST", radio: "RADIO", own: "CUSTOM", preset: "PRESET", volume: "VOLUME", hi: "PRESS PLAY ★ MUSIC FROM MY GAMES", fail: "COULD NOT LOAD THE MUSIC" },
  },
};
