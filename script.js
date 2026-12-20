'use strict';

/* ===== Data (from lib/models/movie.dart) ===== */
const MOVIES = [
  {
    title: 'Hallo Bub',
    description: `
happy birthday!!
to my favorite person, the one who always makes my heart feel safe and happy.
love you, and i hope this year brings you more joy, more strength,
and everything you've been praying for.

happy birthday, Naiya.
hope you enjoy
`,
    image: 'assets/images/captcha.webp',
    rating: 9.5,
    genre: 'About You',
    trailerUrl: 'https://youtu.be/lB8ASupNtlw',
    characterImage: 'assets/images/captcha_ava.webp',
  },
  {
    title: 'How Do You Feel',
    description: `
aku sudah lama berdamai dengan sepi.
lima tahun lebih aku berjalan sendiri, tanpa janji, tanpa peluk,
tanpa harapan yang benar-benar ingin kuperjuangkan.
bukan karena tak ingin mencinta,
tapi karena hatiku terlalu lelah untuk memulai lagi.

aku pikir rasa itu sudah selesai dalam hidupku.
sampai akhirnya aku melihat kamu.

tidak ada yang berlebihan dari pertemuan itu.
tidak dramatis, tidak juga sempurna.
tapi entah kenapa, sejak saat itu,
ada sesuatu yang kembali hidup di dadaku.
perasaan yang dulu kuanggap hilang,
perlahan pulang tanpa permisi.

kamu tidak menjanjikan apa-apa,
dan aku pun belum berani berharap terlalu jauh.
tapi kehadiranmu membuatku ingin mencoba lagi,
mempercayai rasa, membuka hati,
dan menerima kemungkinan terluka.

setelah sekian lama, aku sadar…
cinta ternyata tidak pernah benar-benar pergi.
ia hanya menunggu orang yang tepat
untuk membuatku berani merasakannya lagi.
`,
    image: 'assets/images/usv2.webp',
    rating: 8.8,
    genre: 'Happy Day',
    trailerUrl: 'https://youtu.be/HEAn4FqXFY4',
    characterImage: 'assets/images/us2ava.webp',
  },
  {
    title: 'Pretty Girls',
    description: `
I love the scent of your body,
the color of your skin,
your smile,
the beauty in your eyes,
and your lovely hair.

Everything about you
is something beautiful
that God created.
`,
    image: 'assets/images/HBD2.webp',
    rating: 10,
    genre: 'Act my age',
    trailerUrl: 'https://youtu.be/ttL41AmCXO4',
    characterImage: 'assets/images/nai.webp',
  },
  {
    title: 'So Pretty',
    description: `
honestly, i was a little jealous
when you posted that photo with that guy,
but i also realized i'm nobody to you,
i have no right.

and maybe he's even your type.
and i hope you find somebody
who's got everything you're searching for.
`,
    image: 'assets/images/naiyaa.webp',
    rating: 10,
    genre: 'Fineshyt',
    trailerUrl: 'https://youtu.be/9t3xxOAMh4Q',
    characterImage: 'assets/images/naiv.webp',
  },
  {
    title: 'Favorite Boy',
    description: `
Bagaimana kalau kita jatuh cinta?
maksud aku gini,
bagaimana kalau kita saling berbagi rasa?

your gift reached me,
and mine found its way back to you.

namun kalau kau tidak mau,
dan sedikit kurang berkenan, tak apa,
aku tidak memaksa.

dan kalau begitu,
bagaimana kalau aku saja yang jatuh cinta?

kuberikan selaksa rasa,
sebongkah senang,
segumpal rindu,
segenggam hangat,
dan sehamparan luas langit
atas sebuah rasa cinta.

kau cukup menerima,
tak perlu melakukan apa-apa lagi,
menerima, itu cukup.

sungguh, aku tak bohong.
`,
    image: 'assets/images/us.webp',
    rating: 10,
    genre: 'About You',
    trailerUrl: 'https://youtu.be/nxMokRj0bl8?si=Ak_gnQDY44kpHDf8',
    characterImage: 'assets/images/us_ava.webp',
  },
];

/* Home banner slideshow (home_page.dart). The 3rd source file
   'assets/images/fara1.png' was not included in the project zip,
   so naiya.webp is repeated in its place. */
const BANNERS = [
  'assets/images/naiya.webp',
  'assets/images/naiya.webp',
  'assets/images/naiya.webp',
];
const GENRES = ['All', 'About You', 'Drama', 'Funny', 'Beautiful'];

/* ===== State (mirrors FavoriteProvider + ThemeProvider, same storage keys) ===== */
const store = {
  get favorites() {
    try { return JSON.parse(localStorage.getItem('favorites')) || []; }
    catch (e) { return []; }
  },
  set favorites(v) { localStorage.setItem('favorites', JSON.stringify(v)); },
  get wishList() {
    try { return JSON.parse(localStorage.getItem('wishList')) || []; }
    catch (e) { return []; }
  },
  set wishList(v) { localStorage.setItem('wishList', JSON.stringify(v)); },
  get isDark() {
    const v = localStorage.getItem('isDarkMode');
    return v === null ? true : v === 'true';
  },
  set isDark(v) { localStorage.setItem('isDarkMode', String(v)); },
};

let selectedGenre = 'All';
let searchQuery = '';
let navDepth = 0;          // in-app navigation depth, for back buttons
let carouselTimer = null;
let typewriterTimer = null;

const app = document.getElementById('app');

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

/* Dart double.toString(): 9.5 -> "9.5", 10 -> "10.0" */
function ratingText(r) { return Number(r).toFixed(1); }

function youtubeId(url) {
  const m = String(url).match(
    /(?:youtube\.com\/(?:shorts\/|watch\?v=|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/
  );
  return m ? m[1] : null;
}

function applyTheme() {
  document.body.dataset.theme = store.isDark ? 'dark' : 'light';
}

let snackTimer = null;
function snackbar(msg) {
  const el = document.getElementById('snackbar');
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(snackTimer);
  snackTimer = setTimeout(() => { el.hidden = true; }, 4000);
}

/* ===== Navigation (hash routing) ===== */
function go(hash) {
  if (location.hash === hash) { render(); return; }
  navDepth++;
  location.hash = hash;
}
function goBack() {
  if (navDepth > 0) { navDepth--; history.back(); }
  else { location.hash = '#/home'; }
}
function replaceGo(hash) {
  /* pushReplacement equivalent: swap current history entry */
  history.replaceState(null, '', hash);
  render();
}

function bottomNav(active, variant) {
  /* Home page: Home / Wish / Profile. Profile page: Home / Search / Profile
     (and its Search tab also leads Home, as coded in profile_page.dart). */
  const items = variant === 'profile'
    ? [
        { icon: 'home', cls: 'mir', label: 'Home', act: "replaceGo('#/home')" },
        { icon: 'search', cls: 'mir', label: 'Search', act: "replaceGo('#/home')" },
        { icon: 'person', cls: 'mir', label: 'Profile', act: '' },
      ]
    : [
        { icon: 'home', cls: 'mir', label: 'Home', act: '' },
        { icon: 'favorite_border', cls: 'mi', label: 'Wish', act: "go('#/wish')" },
        { icon: 'person', cls: 'mir', label: 'Profile', act: "go('#/profile')" },
      ];
  return '<nav class="bottom-nav">' + items.map((it, i) =>
    '<button class="' + (i === active ? 'active' : '') + '"' +
    (it.act ? ' onclick="' + it.act + '"' : '') + '>' +
    '<span class="' + it.cls + '">' + it.icon + '</span>' + it.label +
    '</button>'
  ).join('') + '</nav>';
}

/* Top navigation for desktop widths (hidden on phones, where the
   bottom navigation is used instead). */
function topNav(active) {
  const links = [
    { key: 'home', label: 'Home', hash: '#/home' },
    { key: 'wish', label: 'Wish', hash: '#/wish' },
    { key: 'profile', label: 'Profile', hash: '#/profile' },
  ];
  return '<nav class="top-nav">' + links.map((l) =>
    '<button class="' + (l.key === active ? 'active' : '') +
    '" onclick="go(\'' + l.hash + '\')">' + l.label + '</button>'
  ).join('') + '</nav>';
}

function movieCard(movie, index) {
  return '<button class="movie-card" onclick="go(\'#/detail/' + index + '\')" aria-label="' + esc(movie.title) + '">' +
    '<img class="poster" src="' + movie.image + '" alt="">' +
    '<span class="panel">' +
      '<span class="card-title">' + esc(movie.title) + '</span>' +
      '<span class="card-desc">' + esc(movie.description.trim()) + '</span>' +
      '<span class="card-rating"><span class="mi star">star</span>' + ratingText(movie.rating) + '</span>' +
    '</span></button>';
}

/* ===== Home (home_page.dart) ===== */
function filteredMovies() {
  return MOVIES
    .map((movie, index) => ({ movie, index }))
    .filter(({ movie }) =>
      (selectedGenre === 'All' || movie.genre.includes(selectedGenre)) &&
      movie.title.toLowerCase().includes(searchQuery.trim().toLowerCase()));
}

function viewHome() {
  const isDark = store.isDark;
  app.innerHTML =
  '<div class="view">' +
    '<header class="appbar">' +
      '<div class="title home-title">Hallo, Naiyaaa</div>' +
      topNav('home') +
      '<button class="icon-btn" onclick="toggleTheme()" aria-label="Ganti tema">' +
        '<span class="mi">' + (isDark ? 'light_mode' : 'dark_mode') + '</span></button>' +
      '<button class="icon-btn" onclick="go(\'#/favorites\')" aria-label="Favorit">' +
        '<span class="mi" style="color:var(--accent)">favorite</span></button>' +
      '<button class="icon-btn" onclick="go(\'#/about\')" aria-label="Tentang aplikasi">' +
        '<span class="mio">info</span></button>' +
    '</header>' +
    '<div class="scroll" id="home-scroll"><div class="home-inner">' +
      '<div class="home-tools">' +
      '<div class="search-wrap"><label class="search-box">' +
        '<span class="mi">search</span>' +
        '<input id="search-input" type="search" placeholder="Gausah cari yg lain, kan ada aku ;)" value="' + esc(searchQuery) + '">' +
      '</label></div>' +
      '<div class="genres" id="genres">' +
        GENRES.map((g) =>
          '<button class="chip' + (g === selectedGenre ? ' selected' : '') +
          '" onclick="pickGenre(\'' + g + '\')">' + g + '</button>').join('') +
      '</div></div>' +
      '<div class="carousel" id="carousel"><div class="carousel-track" id="carousel-track">' +
        BANNERS.map((src) =>
          '<div class="carousel-slide"><img src="' + src + '" alt=""></div>').join('') +
      '</div></div>' +
      '<div class="movie-grid" id="movie-grid"></div>' +
    '</div></div>' +
    bottomNav(0, 'home') +
  '</div>';

  renderGrid();
  startCarousel();

  const input = document.getElementById('search-input');
  input.addEventListener('input', () => {
    searchQuery = input.value;
    renderGrid();
  });
}

function renderGrid() {
  const grid = document.getElementById('movie-grid');
  if (!grid) return;
  grid.innerHTML = filteredMovies()
    .map(({ movie, index }) => movieCard(movie, index)).join('');
}

function pickGenre(g) {
  selectedGenre = g;
  document.querySelectorAll('#genres .chip').forEach((chip) => {
    chip.classList.toggle('selected', chip.textContent === g);
  });
  renderGrid();
}

function toggleTheme() {
  store.isDark = !store.isDark;
  applyTheme();
  render(); /* refresh theme-dependent icons */
}

/* Carousel: autoplay 5s (carousel_slider), swipe to change */
let carouselIndex = 0;
function startCarousel() {
  const track = document.getElementById('carousel-track');
  const box = document.getElementById('carousel');
  if (!track || !box) return;
  carouselIndex = 0;
  const show = () => {
    track.style.transform = 'translateX(-' + carouselIndex * 100 + '%)';
  };
  const restart = () => {
    clearInterval(carouselTimer);
    carouselTimer = setInterval(() => {
      carouselIndex = (carouselIndex + 1) % BANNERS.length;
      show();
    }, 5000);
  };
  show();
  restart();

  let startX = null;
  box.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; }, { passive: true });
  box.addEventListener('touchend', (e) => {
    if (startX === null) return;
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 40) {
      carouselIndex = (carouselIndex + (dx < 0 ? 1 : -1) + BANNERS.length) % BANNERS.length;
      show();
      restart();
    }
    startX = null;
  }, { passive: true });
}

/* ===== Detail (detail_page.dart) ===== */
function viewDetail(index) {
  const movie = MOVIES[index];
  if (!movie) { replaceGo('#/home'); return; }
  const isFav = store.favorites.includes(movie.title);
  const vid = youtubeId(movie.trailerUrl);

  app.innerHTML =
  '<div class="view">' +
    '<div class="scroll detail-scroll" id="detail-scroll">' +
      '<img class="detail-hero" src="' + movie.image + '" alt="">' +
      '<div class="detail-sheet"><div class="detail-body">' +
        '<img class="detail-char" src="' + movie.characterImage + '" alt="">' +
        '<h1 class="detail-title">' + esc(movie.title) + '</h1>' +
        '<div class="detail-meta">' +
          '<span class="mi star">star</span><span>' + ratingText(movie.rating) + '</span>' +
          '<span class="genre">' + esc(movie.genre) + '</span>' +
        '</div>' +
        '<p class="detail-desc">' + esc(movie.description.trim()) + '</p>' +
        (vid ?
        '<div class="trailer" id="trailer-box">' +
          '<button class="trailer-thumb" onclick="playTrailer(\'' + vid + '\')" aria-label="Putar trailer">' +
            '<img src="https://img.youtube.com/vi/' + vid + '/maxresdefault.jpg" alt=""' +
            ' onerror="this.onerror=null;this.src=\'https://img.youtube.com/vi/' + vid + '/hqdefault.jpg\'">' +
            '<span class="play-badge"><span class="mi">play_circle_filled</span></span>' +
          '</button>' +
        '</div>' : '') +
        '<div class="detail-actions">' +
          '<button class="watch-btn" onclick="playTrailer(\'' + vid + '\')">' +
            '<span class="mi">play_arrow</span>Watch Movie</button>' +
          '<button class="fav-btn' + (isFav ? ' is-fav' : '') + '" id="fav-btn" ' +
            'onclick="toggleFavorite(' + index + ')" aria-label="Favorit">' +
            '<span class="mi">' + (isFav ? 'favorite' : 'favorite_border') + '</span></button>' +
        '</div>' +
        '<h2 class="others-title">Pilihan Lainnya</h2>' +
        '<div class="others-row">' +
          MOVIES.map((m, i) =>
            '<button class="other-item" onclick="replaceGo(\'#/detail/' + i + '\')">' +
              '<img src="' + m.image + '" alt="">' +
              '<div class="other-title">' + esc(m.title) + '</div>' +
            '</button>').join('') +
        '</div>' +
      '</div></div>' +
    '</div>' +
    '<div class="detail-back">' +
      '<button class="icon-btn" onclick="goBack()" aria-label="Kembali">' +
      '<span class="mi">arrow_back_ios</span></button>' +
    '</div>' +
  '</div>';
}

function playTrailer(vid) {
  if (!vid) { snackbar('URL trailer tidak valid'); return; }
  const box = document.getElementById('trailer-box');
  const bgm = document.getElementById('intro-music'); if (bgm) bgm.pause();
  if (!box) return;
  if (!box.querySelector('iframe')) {
    box.innerHTML =
      '<iframe class="trailer-frame" ' +
      'src="https://www.youtube-nocookie.com/embed/' + vid + '?autoplay=1&rel=0" ' +
      'title="Trailer" allow="accelerometer; autoplay; encrypted-media; picture-in-picture" ' +
      'allowfullscreen></iframe>';
  }
  box.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function toggleFavorite(index) {
  const title = MOVIES[index].title;
  const favs = store.favorites;
  const at = favs.indexOf(title);
  if (at >= 0) favs.splice(at, 1); else favs.push(title);
  store.favorites = favs;
  const btn = document.getElementById('fav-btn');
  if (btn) {
    const isFav = at < 0;
    btn.classList.toggle('is-fav', isFav);
    btn.querySelector('.mi').textContent = isFav ? 'favorite' : 'favorite_border';
  }
}

/* ===== Favorites (favorite_page.dart) ===== */
function viewFavorites() {
  const favorites = MOVIES
    .map((movie, index) => ({ movie, index }))
    .filter(({ movie }) => store.favorites.includes(movie.title));
  const wishes = store.wishList;
  const isAllEmpty = favorites.length === 0 && wishes.length === 0;

  let body;
  if (isAllEmpty) {
    body = '<div class="fav-empty"><p>May I be your favorite person? 💙</p></div>';
  } else {
    body = '<div class="scroll"><div class="fav-content">' +
      '<p class="fav-subtitle">May I be your favorite person? 💙</p>' +
      (wishes.length ?
        '<h2 class="section-title">Your Wishes</h2>' +
        '<div id="wish-list">' + wishes.map((w, i) => wishTile(w, i)).join('') + '</div>'
        : '') +
      (favorites.length ?
        '<h2 class="section-title movies">Movie Favorites</h2>' +
        '<div class="movie-grid fav-grid">' +
          favorites.map(({ movie, index }) => movieCard(movie, index)).join('') +
        '</div>'
        : '') +
    '</div></div>';
  }

  app.innerHTML =
  '<div class="view">' +
    '<header class="appbar">' +
      '<button class="icon-btn" onclick="goBack()" aria-label="Kembali">' +
        '<span class="mi">arrow_back</span></button>' +
      '<div class="title page-title">Favorit Saya</div>' +
      topNav('') +
    '</header>' + body +
  '</div>';
}

function wishTile(wish, index) {
  return '<div class="wish-tile" id="wish-tile-' + index + '">' +
    '<div class="wish-text">' + esc(wish) + '</div>' +
    '<button class="tile-btn" onclick="editWish(' + index + ')" aria-label="Edit wish">' +
      '<span class="mi">edit</span></button>' +
    '<button class="tile-btn" onclick="removeWish(' + index + ')" aria-label="Hapus wish">' +
      '<span class="mi">delete</span></button>' +
  '</div>';
}

function removeWish(index) {
  const tile = document.getElementById('wish-tile-' + index);
  const doRemove = () => {
    const wishes = store.wishList;
    if (index < 0 || index >= wishes.length) return;
    wishes.splice(index, 1);
    store.wishList = wishes;
    render();
  };
  if (tile) {
    tile.classList.add('leaving');
    setTimeout(doRemove, 340);
  } else {
    doRemove();
  }
}

function editWish(index) {
  const wish = store.wishList[index];
  if (wish === undefined) return;
  const root = document.getElementById('dialog-root');
  root.innerHTML =
    '<div class="dialog-overlay" id="dialog-overlay">' +
      '<div class="dialog" role="dialog" aria-label="Edit Wish">' +
        '<h3>Edit Wish</h3>' +
        '<input id="edit-wish-input" type="text" value="' + esc(wish) + '">' +
        '<div class="dialog-actions">' +
          '<button class="cancel" onclick="closeDialog()">Cancel</button>' +
          '<button class="save" onclick="saveWish(' + index + ')">Save</button>' +
        '</div>' +
      '</div>' +
    '</div>';
  const input = document.getElementById('edit-wish-input');
  input.focus();
  input.setSelectionRange(input.value.length, input.value.length);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') saveWish(index);
    if (e.key === 'Escape') closeDialog();
  });
  document.getElementById('dialog-overlay').addEventListener('click', (e) => {
    if (e.target.id === 'dialog-overlay') closeDialog();
  });
}

function saveWish(index) {
  const input = document.getElementById('edit-wish-input');
  const value = input.value.trim();
  if (value) {
    const wishes = store.wishList;
    if (index >= 0 && index < wishes.length) {
      wishes[index] = value;
      store.wishList = wishes;
    }
  }
  closeDialog();
  render();
}

function closeDialog() {
  document.getElementById('dialog-root').innerHTML = '';
}

/* ===== Search Wish (search_wish.dart) ===== */
function viewWish() {
  app.innerHTML =
  '<div class="view">' +
    '<header class="appbar">' +
      '<button class="icon-btn" onclick="goBack()" aria-label="Kembali">' +
        '<span class="mi">arrow_back</span></button>' +
      '<div class="title page-title bold">Your Wishes</div>' +
      topNav('wish') +
    '</header>' +
    '<div class="wish-page">' +
      '<div class="typewriter" id="typewriter"></div>' +
      '<form class="wish-input-wrap" id="wish-form">' +
        '<label class="wish-input">' +
          '<span class="mi">favorite_border</span>' +
          '<input id="wish-input" type="text" placeholder="Tulis wish kamu..." autocomplete="off">' +
        '</label>' +
      '</form>' +
      '<div class="wish-note">Wish kamu akan muncul di halaman Favorit ✨</div>' +
    '</div>' +
  '</div>';

  /* TypewriterAnimatedText, 70ms per character, runs once */
  const text = 'Write your hopes for the future...💙';
  const el = document.getElementById('typewriter');
  let i = 0;
  clearInterval(typewriterTimer);
  typewriterTimer = setInterval(() => {
    i++;
    el.textContent = text.slice(0, i);
    if (i >= text.length) {
      clearInterval(typewriterTimer);
      el.classList.add('done');
    }
  }, 70);

  document.getElementById('wish-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = document.getElementById('wish-input');
    const value = input.value.trim();
    if (!value) return;
    const wishes = store.wishList;
    wishes.push(value);
    store.wishList = wishes;
    input.value = '';
    snackbar('Wish berhasil ditambahkan!');
  });
}

/* ===== Profile (profile_page.dart) ===== */
function infoItem(icon, cls, title, value) {
  return '<div class="info-item">' +
    '<span class="' + cls + '">' + icon + '</span>' +
    '<div><div class="info-label">' + title + '</div>' +
    '<div class="info-value">' + value + '</div></div></div>';
}

function viewProfile() {
  /* Avatar in code: assets/images/fara.jpg — not included in the project
     zip, so the banner photo naiya.webp is used in its place. */
  app.innerHTML =
  '<div class="view">' +
    '<header class="appbar center">' +
      '<button class="icon-btn" onclick="goBack()" aria-label="Kembali">' +
        '<span class="mi">arrow_back</span></button>' +
      '<div class="title profile-title">MY PROFILE</div>' +
      '<div class="spacer"></div>' +
      topNav('profile') +
    '</header>' +
    '<div class="profile-body">' +
      '<img class="avatar" src="assets/images/profil-naila.jpg" alt="">' +
      '<div class="profile-name">Naila Alisia Namira</div>' +
      '<div class="profile-quote">“keep being you”</div>' +
      '<div class="info-card">' +
        infoItem('person', 'mio', 'Nama', 'Naila Alisia Namira') +
        '<hr class="info-divider">' +
        infoItem('cake', 'mio', 'Tanggal Lahir', '21 Desember 2004') +
        '<hr class="info-divider">' +
        infoItem('star_border', 'mir', 'Zodiak', 'Sagitarius ♐') +
        '<hr class="info-divider">' +
        infoItem('restaurant_menu', 'mir', 'Makanan Favorit', 'Rizfa Ardyafa Syauqi 😜') +
        '<hr class="info-divider">' +
        infoItem('palette', 'mir', 'Minuman Favorit', 'Rumput A.K.A Matcha') +
      '</div>' +
    '</div>' +
    bottomNav(2, 'profile') +
  '</div>';
}

/* ===== About (about_page.dart) ===== */
function viewAbout() {
  app.innerHTML =
  '<div class="view">' +
    '<header class="appbar center">' +
      '<button class="icon-btn" onclick="goBack()" aria-label="Kembali">' +
        '<span class="mi">arrow_back</span></button>' +
      '<div class="title about-title">ABOUT APP</div>' +
      '<div class="spacer"></div>' +
      topNav('') +
    '</header>' +
    '<div class="about-body">' +
      '<div class="about-icon"><span class="mir">cake</span></div>' +
      '<h1 class="about-heading">Special Birthday App</h1>' +
      '<p class="about-text">Aplikasi sederhana yang aku bikin khusus buat kamu.\n' +
      'Semoga suka yaaak, maaf kalo masih banyak kurangnya.\n' +
      "'diperjalanan yg panjang ini'.\n" +
      'tolong jangan jdi milik siapa siapa dulu.\n' +
      '-3726 MDPL</p>' +
      '<div class="about-bar"></div>' +
      '<p class="about-signature">Created with ❤️ by Rizfa</p>' +
    '</div>' +
  '</div>';
}

/* ===== Router ===== */
function render() {
  clearInterval(carouselTimer);
  clearInterval(typewriterTimer);
  const hash = location.hash || '#/home';
  const detail = hash.match(/^#\/detail\/(\d+)$/);
  if (detail) viewDetail(Number(detail[1]));
  else if (hash === '#/favorites') viewFavorites();
  else if (hash === '#/profile') viewProfile();
  else if (hash === '#/about') viewAbout();
  else if (hash === '#/wish') viewWish();
  else viewHome();
}
window.addEventListener('hashchange', render);

/* ===== Splash + intro music (splash_page.dart) ===== */
function initSplash() {
  const hearts = document.getElementById('hearts');
  let html = '';
  for (let i = 0; i < 15; i++) {
    const size = 20 + Math.random() * 20;
    const left = 50 + (Math.random() * 56 - 28);
    const delay = -(i / 15) * 12;
    html += '<span class="heart mir" style="left:' + left + '%;font-size:' +
      size.toFixed(0) + 'px;animation-delay:' + delay.toFixed(2) + 's">favorite</span>';
  }
  hearts.innerHTML = html;

  const splash = document.getElementById('splash');
  const music = document.getElementById('intro-music');
  const tapHint = splash.querySelector('.splash-tap');
  let musicStarted = false;
  let advanced = false;
  let advanceTimer = null;

  const advance = () => {
    if (advanced) return;
    advanced = true;
    if (advanceTimer) clearTimeout(advanceTimer);
    splash.classList.add('gone');
    setTimeout(() => splash.remove(), 1500);
  };

  /* Poster stays up while the music plays; it only leaves after the
     music has had time to be heard with the poster on screen. */
  const scheduleAdvance = (ms) => {
    if (advanceTimer) clearTimeout(advanceTimer);
    advanceTimer = setTimeout(advance, ms);
  };

  const startMusic = () => {
    if (musicStarted) return Promise.resolve(true);
    musicStarted = true;
    const p = music.play();
    if (p && p.then) {
      return p.then(() => true).catch(() => { musicStarted = false; return false; });
    }
    return Promise.resolve(true);
  };

  /* Try to start the music the moment the poster appears. Browsers
     usually block sound before any interaction; if blocked, the poster
     waits for a tap instead of auto-advancing in silence. */
  startMusic().then((ok) => {
    if (ok) scheduleAdvance(12000);
  });

  splash.addEventListener('click', () => {
    if (!musicStarted) {
      /* First tap: start the music NOW, keep the poster on screen so
         the music is heard together with it, then move on. */
      startMusic().then((ok) => {
        if (ok) {
          if (tapHint) tapHint.textContent = 'Ketuk lagi untuk masuk 🩷';
          scheduleAdvance(12000);
        }
      });
    } else {
      /* Music already playing: a tap means "enter now". */
      advance();
    }
  });
}

/* ===== Init ===== */
applyTheme();
if (!location.hash) history.replaceState(null, '', '#/home');
initSplash();
render();
