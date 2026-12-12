(() => {
  'use strict';

  const STORAGE_KEY = 'moviemag_library_v1';
  const GENRE_DEFAULTS = ['Drama', 'Comédia', 'Ficção científica', 'Animação', 'Suspense', 'Documentário', 'Romance', 'Aventura', 'Fantasia', 'Ação', 'Outros'];
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const escapeHTML = (value = '') => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const uid = () => `movie-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  const today = () => new Date().toISOString().slice(0, 10);
  const timestampDaysAgo = days => Date.now() - days * 86_400_000;
  const formatDate = value => value ? new Date(`${value}T12:00:00`).toLocaleDateString('pt-BR', {day:'2-digit',month:'short',year:'numeric'}) : '—';
  const runtimeText = n => n ? `${Math.floor(n / 60)}h${String(n % 60).padStart(2,'0')}` : 'Duração não informada';
  const statusLabels = {watchlist:'Quero assistir', watching:'Assistindo', watched:'Assistido', stopped:'Deixei para depois'};

  const demoMovies = [
    {id:'demo-central',title:'Central do Brasil',year:1998,runtime:113,director:'Walter Salles',cast:'Fernanda Montenegro, Vinícius de Oliveira',genre:'Drama',status:'watching',rating:0,platform:'',posterUrl:'',notes:'Dora ajuda Josué a encontrar o pai no interior do Brasil.',favorite:true,art:1,addedAt:timestampDaysAgo(1),watchedAt:'',viewings:[]},
    {id:'demo-auto',title:'O Auto da Compadecida',year:2000,runtime:104,director:'Guel Arraes',cast:'Matheus Nachtergaele, Selton Mello',genre:'Comédia',status:'watched',rating:5,platform:'',posterUrl:'',notes:'Humor, amizade e memória afetiva do cinema brasileiro.',favorite:true,art:2,addedAt:timestampDaysAgo(3),watchedAt:today(),viewings:[{date:today(),rating:5,note:'Uma sessão leve e cheia de frases que ficam.'}]},
    {id:'demo-que-horas',title:'Que Horas Ela Volta?',year:2015,runtime:114,director:'Anna Muylaert',cast:'Regina Casé, Camila Márdila',genre:'Drama',status:'watched',rating:4,platform:'',posterUrl:'',notes:'Uma visita muda os acordos silenciosos de uma casa.',favorite:false,art:3,addedAt:timestampDaysAgo(5),watchedAt:today(),viewings:[{date:today(),rating:4,note:'Rever com atenção para os detalhes da casa.'}]},
    {id:'demo-bacurau',title:'Bacurau',year:2019,runtime:131,director:'Kleber Mendonça Filho, Juliano Dornelles',cast:'Sônia Braga, Udo Kier',genre:'Suspense',status:'watchlist',rating:0,platform:'',posterUrl:'',notes:'',favorite:false,art:4,addedAt:timestampDaysAgo(7),watchedAt:'',viewings:[]},
    {id:'demo-budapest',title:'O Grande Hotel Budapeste',year:2014,runtime:100,director:'Wes Anderson',cast:'Ralph Fiennes, Tony Revolori',genre:'Comédia',status:'watchlist',rating:0,platform:'',posterUrl:'',notes:'Indicado por: sessão de domingo.',favorite:false,art:5,addedAt:timestampDaysAgo(9),watchedAt:'',viewings:[]},
    {id:'demo-perfect',title:'Dias Perfeitos',year:2023,runtime:124,director:'Wim Wenders',cast:'Kōji Yakusho, Tokio Emoto',genre:'Drama',status:'watchlist',rating:0,platform:'',posterUrl:'',notes:'',favorite:false,art:6,addedAt:timestampDaysAgo(11),watchedAt:'',viewings:[]},
    {id:'demo-her',title:'Ela',year:2013,runtime:126,director:'Spike Jonze',cast:'Joaquin Phoenix, Scarlett Johansson',genre:'Ficção científica',status:'watched',rating:4,platform:'',posterUrl:'',notes:'Uma história delicada sobre intimidade e tecnologia.',favorite:false,art:7,addedAt:timestampDaysAgo(14),watchedAt:today(),viewings:[{date:today(),rating:4,note:'A trilha sonora também merece uma sessão.'}]},
    {id:'demo-spirited',title:'A Viagem de Chihiro',year:2001,runtime:125,director:'Hayao Miyazaki',cast:'Rumi Hiiragi, Miyu Irino',genre:'Animação',status:'watched',rating:5,platform:'',posterUrl:'',notes:'',favorite:true,art:8,addedAt:timestampDaysAgo(18),watchedAt:today(),viewings:[{date:today(),rating:5,note:'Uma das minhas animações para rever.'}]},
    {id:'demo-whiplash',title:'Whiplash: Em Busca da Perfeição',year:2014,runtime:107,director:'Damien Chazelle',cast:'Miles Teller, J. K. Simmons',genre:'Drama',status:'watchlist',rating:0,platform:'',posterUrl:'',notes:'',favorite:false,art:9,addedAt:timestampDaysAgo(20),watchedAt:'',viewings:[]},
    {id:'demo-little',title:'Pequena Miss Sunshine',year:2006,runtime:101,director:'Jonathan Dayton, Valerie Faris',cast:'Abigail Breslin, Alan Arkin',genre:'Comédia',status:'watchlist',rating:0,platform:'',posterUrl:'',notes:'',favorite:false,art:10,addedAt:timestampDaysAgo(25),watchedAt:'',viewings:[]}
  ];

  function safePosterUrl(value) {
    if (!value) return '';
    try { const url = new URL(String(value)); return ['http:','https:'].includes(url.protocol) ? url.href : ''; }
    catch { return ''; }
  }

  function normalizeMovie(movie, index = 0) {
    const validStatuses = new Set(['watchlist','watching','watched','stopped']);
    const viewings = Array.isArray(movie.viewings) ? movie.viewings.filter(viewing => viewing && typeof viewing === 'object').map(viewing => ({
      id:String(viewing.id || uid()), date:/^\d{4}-\d{2}-\d{2}$/.test(String(viewing.date || '')) ? String(viewing.date) : today(),
      rating:Math.max(0,Math.min(5,Number(viewing.rating) || 0)), note:String(viewing.note || '')
    })) : [];
    return {
      id:String(movie.id || uid()), title:String(movie.title || `Filme ${index + 1}`), originalTitle:String(movie.originalTitle || ''),
      year:Number(movie.year) >= 1888 && Number(movie.year) <= 2100 ? Number(movie.year) : '',
      runtime:Number(movie.runtime) > 0 && Number(movie.runtime) < 1000 ? Number(movie.runtime) : '',
      director:String(movie.director || ''), cast:String(movie.cast || ''), genre:String(movie.genre || ''),
      status:validStatuses.has(movie.status) ? movie.status : 'watchlist', rating:Math.max(0,Math.min(5,Number(movie.rating) || 0)),
      platform:String(movie.platform || ''), posterUrl:safePosterUrl(movie.posterUrl), notes:String(movie.notes || ''),
      favorite:Boolean(movie.favorite), art:Math.max(1,Math.min(10,Number(movie.art) || (index % 10) + 1)),
      addedAt:Number(movie.addedAt) || Date.now(), watchedAt:String(movie.watchedAt || ''), viewings
    };
  }

  function readState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (saved && Array.isArray(saved.movies) && Array.isArray(saved.genres)) {
        return {...saved, movies:saved.movies.filter(movie => movie && typeof movie.title === 'string').map(normalizeMovie), genres:[...new Set(saved.genres.filter(genre => typeof genre === 'string').map(genre => genre.trim()).filter(Boolean))], theme:saved.theme === 'dark' ? 'dark' : 'light'};
      }
    } catch { /* Dados inválidos são tratados como primeiro acesso. */ }
    return {movies:demoMovies.map(movie => ({...movie,viewings:[...movie.viewings]})),genres:[...GENRE_DEFAULTS],theme:'light'};
  }

  const state = {
    ...readState(), page:'home', query:'', genreFilter:'', ratingFilter:0, sort:'recent', statusFilter:'all', listView:false, featuredPick:''
  };
  let toastTimer;

  function persist(message = '') {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({movies:state.movies,genres:state.genres,theme:state.theme}));
      renderAll();
      if (message) toast(message);
    } catch {
      renderAll();
      toast('Não consegui salvar no navegador. Exporte um backup e confira o espaço disponível.');
    }
  }

  function toast(message) {
    const node = $('#toast');
    node.textContent = message;
    node.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => node.classList.remove('show'), 2300);
  }

  function movieById(id) { return state.movies.find(movie => movie.id === id); }
  function movieRating(movie) { return Number(movie.rating) || 0; }
  function countSessions(movie) { return Array.isArray(movie.viewings) && movie.viewings.length ? movie.viewings.length : (movie.status === 'watched' ? 1 : 0); }
  function allSessions() { return state.movies.reduce((total,movie) => total + countSessions(movie), 0); }
  function meanRating(movies = state.movies) {
    const rated = movies.map(movieRating).filter(rating => rating > 0);
    return rated.length ? (rated.reduce((sum,rating) => sum + rating, 0) / rated.length).toFixed(1).replace('.', ',') : '—';
  }
  function stars(rating) {
    const value = Number(rating) || 0;
    return value ? `<span class="rating-stars" aria-label="Nota ${value} de 5">${'★'.repeat(value)}<span class="rating-empty">${'☆'.repeat(5-value)}</span></span>` : '<span class="rating-stars rating-empty" aria-label="Sem nota">☆☆☆☆☆</span>';
  }
  function posterMarkup(movie, extraClass = '') {
    const art = Math.max(1,Math.min(10,Number(movie.art) || 1));
    const title = escapeHTML(movie.title || 'Novo filme');
    const splitTitle = title.length > 23 ? title.replace(/\s+(?=[^ ]+$)/, '<br>') : title;
    const posterUrl = safePosterUrl(movie.posterUrl);
    const image = posterUrl ? `<img class="poster-image" src="${escapeHTML(posterUrl)}" alt="Cartaz de ${title}" loading="lazy" onerror="this.remove()">` : '';
    return `<div class="poster-visual art-${art} ${extraClass}" role="img" aria-label="Capa ilustrativa de ${title}"><span class="poster-art-kicker">MOVIEMAG · ${escapeHTML(movie.genre || 'FILME')}</span><span class="poster-year">${escapeHTML(movie.year || 'MM')}</span><strong class="poster-art-title">${splitTitle}</strong>${image}</div>`;
  }
  function statusChip(status) { return `<span class="status-chip ${escapeHTML(status)}">${escapeHTML(statusLabels[status] || 'Na estante')}</span>`; }

  function renderNavigation() {
    $$('.nav-item').forEach(button => button.classList.toggle('active', button.dataset.page === state.page));
    $('#nav-total').textContent = state.movies.length;
    $('#nav-watchlist').textContent = state.movies.filter(movie => movie.status === 'watchlist').length;
    $('#genre-nav').innerHTML = state.genres.map(genre => `<button class="genre-link ${state.page === 'catalog' && state.genreFilter === genre ? 'active' : ''}" data-genre="${escapeHTML(genre)}"><i class="genre-dot"></i>${escapeHTML(genre)}</button>`).join('');
    const pageNames = {home:'Visão geral',catalog:'Meu catálogo',watchlist:'Quero assistir',settings:'Organizar'};
    $('#breadcrumb-current').textContent = pageNames[state.page] || 'Visão geral';
    $('#sidebar').classList.remove('open');
  }

  function pageGo(page) {
    if (!['home','catalog','watchlist','settings'].includes(page)) return;
    state.page = page;
    $$('.page-view').forEach(view => view.classList.toggle('shown', view.id === `page-${page}`));
    renderNavigation();
    if (page === 'home') renderHome();
    if (page === 'catalog') renderCatalog();
    if (page === 'watchlist') renderWatchlist();
    if (page === 'settings') renderSettings();
  }

  function renderHome() {
    const now = new Date();
    $('#today-label').textContent = `SUA FILMOTECA · ${now.toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'}).toLocaleUpperCase('pt-BR')}`;
    const watching = state.movies.filter(movie => movie.status === 'watching');
    const unwatched = state.movies.filter(movie => ['watchlist','watching'].includes(movie.status));
    const featured = movieById(state.featuredPick) || watching[0] || unwatched[0] || [...state.movies].sort((a,b) => movieRating(b) - movieRating(a))[0];
    renderFeatured(featured);

    $('#stat-total').textContent = state.movies.length;
    $('#stat-total-note').textContent = `${state.genres.length} gêneros organizados`;
    $('#stat-watchlist').textContent = state.movies.filter(movie => movie.status === 'watchlist').length;
    $('#stat-watched').textContent = state.movies.filter(movie => movie.status === 'watched').length;
    $('#stat-sessions').textContent = `${allSessions()} sessões registradas`;
    $('#stat-rating').textContent = meanRating();
    renderGenreSummary();
    renderRecent();
    renderWatchNext();
  }

  function renderFeatured(movie) {
    const node = $('#featured-film');
    if (!movie) {
      node.innerHTML = `<div class="hero-poster">${posterMarkup({title:'Sua próxima história',genre:'MOVIEMAG',art:1})}</div><div class="featured-copy"><div class="eyebrow">COMECE SUA FILMOTECA</div><h2>Um filme abre a primeira sessão.</h2><p>Adicione um título, guarde as informações importantes e deixe o MovieMag cuidar da estante.</p><button class="button button-primary" data-action="add-movie">＋ Adicionar primeiro filme</button></div>`;
      return;
    }
    const label = movie.status === 'watching' ? 'NO MEIO DA HISTÓRIA' : movie.status === 'watched' ? 'UMA SESSÃO PARA LEMBRAR' : 'SUGESTÃO DA SUA LISTA';
    const mainAction = movie.status === 'watchlist' ? `<button class="button button-primary" data-action="start-watching" data-id="${escapeHTML(movie.id)}">▶ Começar a assistir</button>` : movie.status === 'watching' ? `<button class="button button-primary" data-action="record-viewing" data-id="${escapeHTML(movie.id)}">＋ Registrar sessão</button>` : `<button class="button button-primary" data-action="detail" data-id="${escapeHTML(movie.id)}">Ver detalhes →</button>`;
    node.innerHTML = `<div class="hero-poster">${posterMarkup(movie)}</div><div class="featured-copy"><div class="eyebrow">${label}</div><h2>${escapeHTML(movie.title)}</h2><div class="featured-meta">${escapeHTML(movie.year || 'Ano não informado')} · ${escapeHTML(movie.director || 'Direção não informada')} · ${runtimeText(movie.runtime)}</div><p>${escapeHTML(movie.notes || 'Um filme guardado na sua coleção. Abra a ficha para anotar o que ficou com você.')}</p><div class="featured-actions">${mainAction}<button class="button button-outline" data-action="detail" data-id="${escapeHTML(movie.id)}">Ficha do filme</button></div></div><div class="featured-side"><small>${movie.status === 'watching' ? 'SUA NOTA' : 'NA SUA ESTANTE'}</small><strong>${movieRating(movie) ? `${movieRating(movie)}.0 / 5` : escapeHTML(statusLabels[movie.status] || 'Na estante')}</strong><span>${movie.viewings?.length ? `${movie.viewings.length} sessão(ões) registrada(s)` : `${escapeHTML(movie.genre || 'Gênero não informado')} · ${escapeHTML(movie.country || 'Sua coleção')}`}</span></div>`;
  }

  function renderGenreSummary() {
    const counts = state.genres.map(name => ({name,total:state.movies.filter(movie => movie.genre === name).length})).filter(item => item.total).sort((a,b) => b.total - a.total).slice(0,5);
    const max = Math.max(1,...counts.map(item => item.total));
    $('#genre-summary').innerHTML = counts.length ? counts.map(item => `<div class="genre-line"><span>${escapeHTML(item.name)}</span><span class="genre-track"><i style="width:${Math.round(item.total/max*100)}%"></i></span><strong>${item.total}</strong></div>`).join('') : '<div class="empty-small">Adicione filmes para ver sua coleção ganhar forma.</div>';
  }

  function renderRecent() {
    const recent = [...state.movies].sort((a,b) => (b.addedAt || 0) - (a.addedAt || 0)).slice(0,4);
    $('#recent-movies').innerHTML = recent.length ? recent.map(movie => `<div class="recent-row"><button class="recent-thumb movie-cover-button" data-action="detail" data-id="${escapeHTML(movie.id)}">${posterMarkup(movie)}</button><div class="recent-copy"><strong>${escapeHTML(movie.title)}</strong><small>${escapeHTML(movie.year || 'Ano desconhecido')} · ${escapeHTML(movie.genre || 'Sem gênero')}</small></div><span class="recent-date">${new Date(movie.addedAt || Date.now()).toLocaleDateString('pt-BR',{day:'2-digit',month:'short'})}</span></div>`).join('') : '<div class="empty-small">Sua coleção ainda está vazia.</div>';
  }

  function renderWatchNext() {
    const list = state.movies.filter(movie => movie.status === 'watchlist').sort((a,b) => Number(b.favorite) - Number(a.favorite) || (b.addedAt || 0) - (a.addedAt || 0)).slice(0,8);
    $('#watch-next').innerHTML = list.length ? list.map(movie => `<article class="shelf-card"><button class="movie-cover-button" data-action="detail" data-id="${escapeHTML(movie.id)}">${posterMarkup(movie)}</button><div class="shelf-card-title">${escapeHTML(movie.title)}</div><div class="shelf-card-meta">${escapeHTML(movie.year || '—')} · ${escapeHTML(movie.genre || 'Filme')}</div></article>`).join('') : '<div class="empty-small">Sua lista para assistir está em dia.</div>';
  }

  function filteredMovies(statusOverride = null) {
    let list = [...state.movies];
    const query = (state.page === 'catalog' ? $('#catalog-search')?.value : state.query || '').trim().toLocaleLowerCase('pt-BR');
    const status = statusOverride ?? state.statusFilter;
    if (query) list = list.filter(movie => [movie.title,movie.originalTitle,movie.director,movie.cast,movie.genre,movie.notes,movie.platform].some(value => String(value || '').toLocaleLowerCase('pt-BR').includes(query)));
    if (state.genreFilter) list = list.filter(movie => movie.genre === state.genreFilter);
    if (Number(state.ratingFilter)) list = list.filter(movie => movieRating(movie) >= Number(state.ratingFilter));
    if (status !== 'all') list = list.filter(movie => movie.status === status);
    if (state.sort === 'title') list.sort((a,b) => a.title.localeCompare(b.title,'pt-BR'));
    else if (state.sort === 'year') list.sort((a,b) => Number(b.year || 0) - Number(a.year || 0));
    else if (state.sort === 'rating') list.sort((a,b) => movieRating(b) - movieRating(a) || a.title.localeCompare(b.title,'pt-BR'));
    else list.sort((a,b) => (b.addedAt || 0) - (a.addedAt || 0));
    return list;
  }

  function movieCard(movie) {
    const rating = movieRating(movie);
    return `<article class="movie-card"><button class="movie-cover-button" data-action="detail" data-id="${escapeHTML(movie.id)}" aria-label="Abrir ${escapeHTML(movie.title)}"><div class="movie-cover">${posterMarkup(movie)}</div></button><div class="movie-card-copy"><div class="movie-title-line"><h3 class="movie-title">${escapeHTML(movie.title)}</h3><button class="favorite-button ${movie.favorite ? 'active' : ''}" data-action="favorite" data-id="${escapeHTML(movie.id)}" aria-label="${movie.favorite ? 'Remover favorito' : 'Adicionar favorito'}">${movie.favorite ? '♥' : '♡'}</button></div><div class="movie-subline">${escapeHTML(movie.year || 'Ano não informado')} · ${escapeHTML(movie.director || 'Direção não informada')}</div><div class="movie-card-bottom">${statusChip(movie.status)}${rating ? stars(rating) : ''}</div><div class="movie-card-actions"><button class="mini-action" data-action="detail" data-id="${escapeHTML(movie.id)}">Ver ficha</button><button class="mini-action" data-action="edit" data-id="${escapeHTML(movie.id)}">Editar</button></div></div></article>`;
  }

  function renderCatalog() {
    const genre = $('#filter-genre');
    const currentGenre = state.genreFilter;
    genre.innerHTML = '<option value="">Todos os gêneros</option>' + state.genres.map(name => `<option value="${escapeHTML(name)}">${escapeHTML(name)}</option>`).join('');
    genre.value = currentGenre;
    $('#filter-rating').value = String(state.ratingFilter || 0);
    $('#sort-movies').value = state.sort;
    $('#catalog-search').value = state.query;
    $('#clear-search').hidden = !state.query;
    const total = state.movies.length;
    $('#catalog-count').textContent = `${total} ${total === 1 ? 'filme' : 'filmes'}`;
    $('#catalog-subcount').textContent = ' na sua estante';
    $('#tab-all').textContent = total;
    $('#tab-watchlist').textContent = state.movies.filter(movie => movie.status === 'watchlist').length;
    $('#tab-watching').textContent = state.movies.filter(movie => movie.status === 'watching').length;
    $('#tab-watched').textContent = state.movies.filter(movie => movie.status === 'watched').length;
    $$('.status-tab').forEach(button => button.classList.toggle('active',button.dataset.status === state.statusFilter));
    $('#movie-grid').classList.toggle('list-view',state.listView);
    const movies = filteredMovies();
    $('#movie-grid').innerHTML = movies.map(movieCard).join('');
    $('#empty-state').hidden = Boolean(movies.length);
    $('#movie-grid').hidden = !movies.length;
  }

  function renderWatchlist() {
    const movies = state.movies.filter(movie => movie.status === 'watchlist').sort((a,b) => Number(b.favorite) - Number(a.favorite) || (b.addedAt || 0) - (a.addedAt || 0));
    $('#watchlist-grid').innerHTML = movies.map(movieCard).join('');
    $('#watchlist-empty').hidden = Boolean(movies.length);
    $('#watchlist-grid').hidden = !movies.length;
  }

  function renderSettings() {
    $('#settings-genres').innerHTML = state.genres.map((genre,index) => {
      const used = state.movies.filter(movie => movie.genre === genre).length;
      return `<div class="settings-genre-row"><i class="genre-dot" style="background:${['#c3a578','#8aa18b','#bd8c76','#798c9a','#b595a4','#8d9c78'][index%6]}"></i>${escapeHTML(genre)}<small>${used} ${used === 1 ? 'filme' : 'filmes'}</small><button data-action="remove-genre" data-genre="${escapeHTML(genre)}" aria-label="Remover gênero ${escapeHTML(genre)}" ${used ? 'disabled title="Este gênero está em uso"' : ''}>×</button></div>`;
    }).join('');
  }

  function renderAll() {
    renderNavigation();
    renderHome();
    renderCatalog();
    renderWatchlist();
    renderSettings();
    document.body.classList.toggle('dark', state.theme === 'dark');
    $('#theme-toggle').textContent = state.theme === 'dark' ? '☼' : '◐';
    $('#global-search').value = state.query;
  }

  function setPage(page) {
    pageGo(page);
  }

  function openModal(id) {
    const modal = document.getElementById(id);
    if (!modal) return;
    modal.hidden = false;
    document.body.classList.add('modal-open');
    const focusable = $('input:not([type="hidden"]),select,textarea,button',modal);
    if (focusable) setTimeout(() => focusable.focus(),30);
  }

  function closeModal(modal) {
    if (!modal) return;
    modal.hidden = true;
    if (!$('.modal-backdrop:not([hidden])')) document.body.classList.remove('modal-open');
  }

  function updateGenreOptions(selected = '') {
    const select = $('#field-genre');
    select.innerHTML = '<option value="">Escolha um gênero</option>' + state.genres.map(genre => `<option value="${escapeHTML(genre)}">${escapeHTML(genre)}</option>`).join('');
    select.value = selected;
  }

  function openMovieForm(movie = null) {
    const form = $('#movie-form');
    form.reset();
    $('#movie-error').textContent = '';
    $('#movie-modal-title').textContent = movie ? 'Editar filme' : 'Adicionar filme';
    $('#field-id').value = movie?.id || '';
    $('#field-title').value = movie?.title || '';
    $('#field-year').value = movie?.year || '';
    $('#field-runtime').value = movie?.runtime || '';
    $('#field-director').value = movie?.director || '';
    $('#field-cast').value = movie?.cast || '';
    updateGenreOptions(movie?.genre || '');
    $('#field-status').value = movie?.status || 'watchlist';
    $('#field-rating').value = movie?.rating ? String(movie.rating) : '';
    $('#field-platform').value = movie?.platform || '';
    $('#field-poster').value = movie?.posterUrl || '';
    $('#field-notes').value = movie?.notes || '';
    openModal('movie-modal');
  }

  function movieFromForm() {
    const id = $('#field-id').value;
    const old = id ? movieById(id) : null;
    const title = $('#field-title').value.trim();
    const artIndex = old?.art || (state.movies.length % 10) + 1;
    return {
      ...(old || {}), id:id || uid(), title, year:Number($('#field-year').value) || '', runtime:Number($('#field-runtime').value) || '',
      director:$('#field-director').value.trim(), cast:$('#field-cast').value.trim(), genre:$('#field-genre').value,
      status:$('#field-status').value, rating:Number($('#field-rating').value) || 0, platform:$('#field-platform').value.trim(),
      posterUrl:$('#field-poster').value.trim(), notes:$('#field-notes').value.trim(), favorite:old?.favorite || false,
      art:artIndex, addedAt:old?.addedAt || Date.now(), watchedAt:old?.watchedAt || '', viewings:old?.viewings || []
    };
  }

  function saveMovie(event) {
    event.preventDefault();
    const movie = movieFromForm();
    if (!movie.title) { $('#movie-error').textContent = 'Digite o título do filme.'; return; }
    if (movie.year && (movie.year < 1888 || movie.year > 2100)) { $('#movie-error').textContent = 'Confira o ano de lançamento.'; return; }
    const index = state.movies.findIndex(item => item.id === movie.id);
    if (index >= 0) state.movies[index] = movie;
    else state.movies.unshift(movie);
    if (movie.genre && !state.genres.includes(movie.genre)) state.genres.push(movie.genre);
    closeModal($('#movie-modal'));
    persist(index >= 0 ? 'Filme atualizado na sua estante.' : 'Filme adicionado à sua estante.');
  }

  function detailMovie(movie) {
    if (!movie) return;
    const viewings = [...(movie.viewings || [])].sort((a,b) => b.date.localeCompare(a.date));
    const sessionsHtml = viewings.length ? viewings.map(viewing => `<div class="session-row"><span>${formatDate(viewing.date)}</span>${viewing.rating ? `<small>${'★'.repeat(viewing.rating)}${'☆'.repeat(5-viewing.rating)}</small>` : '<small>Sem nota</small>'}<span>${escapeHTML(viewing.note || 'Uma sessão registrada.')}</span></div>`).join('') : '<p>Nenhuma sessão registrada ainda.</p>';
    $('#detail-content').innerHTML = `<div class="detail-layout"><div class="detail-poster">${posterMarkup(movie)}</div><div class="detail-info"><div class="eyebrow">FICHA DA SUA FILMOTECA</div><h2 id="detail-title">${escapeHTML(movie.title)}</h2>${movie.originalTitle ? `<div class="detail-original">${escapeHTML(movie.originalTitle)}</div>` : ''}<div class="detail-meta">${escapeHTML(movie.year || 'Ano não informado')} · ${runtimeText(movie.runtime)} · ${escapeHTML(movie.genre || 'Sem gênero')}<br>Direção: ${escapeHTML(movie.director || 'Não informada')}<br>Elenco: ${escapeHTML(movie.cast || 'Não informado')}</div><div>${statusChip(movie.status)}</div><div class="detail-rating">${movieRating(movie) ? `${'★'.repeat(movieRating(movie))}${'☆'.repeat(5-movieRating(movie))}` : '<span class="rating-empty">Sem nota pessoal</span>'}</div>${movie.platform ? `<div class="detail-side-note">Disponível em: <strong>${escapeHTML(movie.platform)}</strong></div>` : ''}<section class="detail-section"><h3>Sinopse e anotações</h3><p>${escapeHTML(movie.notes || 'Sem anotações por enquanto.')}</p></section><section class="detail-section"><h3>Sessões registradas · ${viewings.length}</h3>${sessionsHtml}</section><div class="detail-actions"><button class="button button-primary" data-action="record-viewing" data-id="${escapeHTML(movie.id)}">＋ Registrar sessão</button><button class="button button-outline" data-action="edit" data-id="${escapeHTML(movie.id)}">Editar ficha</button><button class="button button-outline" data-action="favorite" data-id="${escapeHTML(movie.id)}">${movie.favorite ? '♥ Nos favoritos' : '♡ Favoritar'}</button><button class="button button-danger-outline" data-action="delete" data-id="${escapeHTML(movie.id)}">Remover</button></div></div></div>`;
    openModal('detail-modal');
  }

  function openViewingForm(movie) {
    if (!movie) return;
    $('#viewing-form').reset();
    $('#viewing-movie-id').value = movie.id;
    $('#viewing-date').value = today();
    $('#viewing-title').textContent = `Registrar sessão · ${movie.title}`;
    openModal('viewing-modal');
  }

  function saveViewing(event) {
    event.preventDefault();
    const movie = movieById($('#viewing-movie-id').value);
    if (!movie) return;
    movie.viewings ||= [];
    const rating = Number($('#viewing-rating').value) || 0;
    movie.viewings.push({id:uid(),date:$('#viewing-date').value || today(),rating,note:$('#viewing-note').value.trim()});
    movie.status = 'watched';
    movie.watchedAt = $('#viewing-date').value || today();
    if (rating) movie.rating = rating;
    closeModal($('#viewing-modal'));
    closeModal($('#detail-modal'));
    persist('Sessão guardada na sua filmoteca.');
    detailMovie(movie);
  }

  function exportLibrary() {
    const payload = {app:'MovieMag',version:1,exportedAt:new Date().toISOString(),genres:state.genres,movies:state.movies,theme:state.theme};
    const blob = new Blob([JSON.stringify(payload,null,2)],{type:'application/json'});
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `moviemag-backup-${today()}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1200);
    toast('Backup pronto para guardar.');
  }

  async function importLibrary(file) {
    try {
      if (file.size > 8 * 1024 * 1024) throw new Error('O arquivo passa do limite de 8 MB.');
      const backup = JSON.parse(await file.text());
      if (!backup || !Array.isArray(backup.movies)) throw new Error('Esse arquivo não parece ser um backup do MovieMag.');
      const movies = backup.movies.filter(movie => movie && typeof movie.title === 'string').map(normalizeMovie);
      if (movies.length !== backup.movies.length) throw new Error('O backup tem itens sem título e não foi importado.');
      state.movies = movies;
      state.genres = [...new Set([...(Array.isArray(backup.genres) ? backup.genres.filter(genre => typeof genre === 'string') : GENRE_DEFAULTS),...movies.map(movie => movie.genre).filter(Boolean)])];
      state.theme = backup.theme === 'dark' ? 'dark' : 'light';
      state.query = '';
      state.genreFilter = '';
      closeAllModals();
      persist('Backup importado. Esta filmoteca foi substituída.');
    } catch (error) {
      toast(error.message || 'Não consegui importar esse arquivo.');
    } finally {
      $('#import-file').value = '';
    }
  }

  function closeAllModals() {
    $$('.modal-backdrop').forEach(modal => modal.hidden = true);
    document.body.classList.remove('modal-open');
  }

  function removeMovie(movie) {
    if (!movie || !window.confirm(`Remover “${movie.title}” da sua filmoteca?`)) return;
    state.movies = state.movies.filter(item => item.id !== movie.id);
    closeAllModals();
    persist('Filme removido da sua estante.');
  }

  function toggleFavorite(movie) {
    if (!movie) return;
    movie.favorite = !movie.favorite;
    const detailOpen = !$('#detail-modal').hidden;
    persist(movie.favorite ? 'Filme guardado nos favoritos.' : 'Filme removido dos favoritos.');
    if (detailOpen) detailMovie(movie);
  }

  function pickMovie(source = 'all') {
    const candidates = state.movies.filter(movie => source === 'watchlist' ? movie.status === 'watchlist' : ['watchlist','watching'].includes(movie.status));
    if (!candidates.length) {
      toast(source === 'watchlist' ? 'Sua lista para assistir está vazia.' : 'Adicione um filme à lista Quero assistir.');
      return;
    }
    state.featuredPick = candidates[Math.floor(Math.random() * candidates.length)].id;
    pageGo('home');
    $('#featured-film').scrollIntoView({behavior:'smooth',block:'center'});
    toast('A próxima sessão pode ser essa.');
  }

  function handleAction(action, id, button) {
    const movie = movieById(id);
    if (action === 'add-movie') { openMovieForm(); return; }
    if (action === 'detail') { detailMovie(movie); return; }
    if (action === 'edit') { closeModal($('#detail-modal')); openMovieForm(movie); return; }
    if (action === 'favorite') { toggleFavorite(movie); return; }
    if (action === 'record-viewing') { closeModal($('#detail-modal')); openViewingForm(movie); return; }
    if (action === 'start-watching' && movie) { movie.status = 'watching'; persist('Filme marcado como assistindo.'); detailMovie(movie); return; }
    if (action === 'delete') { removeMovie(movie); return; }
    if (action === 'remove-genre' && button) { removeGenre(button.dataset.genre); }
  }

  function removeGenre(genre) {
    const used = state.movies.some(movie => movie.genre === genre);
    if (used) { toast('Esse gênero está associado a um filme.'); return; }
    if (!window.confirm(`Remover o gênero “${genre}”?`)) return;
    state.genres = state.genres.filter(item => item !== genre);
    persist('Gênero removido.');
  }

  function addGenre(event) {
    event.preventDefault();
    const input = $('#new-genre');
    const genre = input.value.trim();
    if (!genre) return;
    if (state.genres.some(item => item.toLocaleLowerCase('pt-BR') === genre.toLocaleLowerCase('pt-BR'))) { toast('Esse gênero já está na lista.'); return; }
    state.genres.push(genre);
    input.value = '';
    persist('Gênero adicionado.');
  }

  function bindEvents() {
    document.addEventListener('click', event => {
      const pageButton = event.target.closest('[data-page]');
      if (pageButton) { state.page = pageButton.dataset.page; pageGo(state.page); return; }
      const genreButton = event.target.closest('.genre-link[data-genre]');
      if (genreButton) { state.genreFilter = genreButton.dataset.genre; state.statusFilter = 'all'; state.page = 'catalog'; pageGo('catalog'); return; }
      const statusButton = event.target.closest('[data-status]');
      if (statusButton) { state.statusFilter = statusButton.dataset.status; renderCatalog(); return; }
      const actionButton = event.target.closest('[data-action]');
      if (actionButton) { handleAction(actionButton.dataset.action,actionButton.dataset.id,actionButton); return; }
      if (event.target.closest('[data-close]')) { closeModal(event.target.closest('.modal-backdrop')); return; }
      if (event.target.classList.contains('modal-backdrop')) closeModal(event.target);
    });

    $('#movie-form').addEventListener('submit',saveMovie);
    $('#viewing-form').addEventListener('submit',saveViewing);
    $('#genre-form').addEventListener('submit',addGenre);
    $('#global-search').addEventListener('input',event => { state.query = event.target.value; });
    $('#search-form').addEventListener('submit',event => { event.preventDefault(); state.query = $('#global-search').value.trim(); state.statusFilter = 'all'; pageGo('catalog'); $('#catalog-search').focus(); });
    $('#catalog-search').addEventListener('input',event => { state.query = event.target.value; $('#clear-search').hidden = !state.query; renderCatalog(); });
    $('#clear-search').addEventListener('click',() => { state.query=''; $('#catalog-search').value=''; $('#global-search').value=''; renderCatalog(); $('#catalog-search').focus(); });
    $('#filter-genre').addEventListener('change',event => { state.genreFilter=event.target.value; renderCatalog(); });
    $('#filter-rating').addEventListener('change',event => { state.ratingFilter=Number(event.target.value); renderCatalog(); });
    $('#sort-movies').addEventListener('change',event => { state.sort=event.target.value; renderCatalog(); });
    $('#view-toggle').addEventListener('click',() => { state.listView=!state.listView; $('#movie-grid').classList.toggle('list-view',state.listView); $('#view-toggle').textContent=state.listView?'▦':'☷'; });
    $('#theme-toggle').addEventListener('click',() => { state.theme=state.theme==='dark'?'light':'dark'; persist('Aparência atualizada.'); });
    $('#random-pick').addEventListener('click',() => pickMovie('all'));
    $('#random-watchlist').addEventListener('click',() => pickMovie('watchlist'));
    $('#sidebar-settings').addEventListener('click',() => pageGo('settings'));
    $('#add-genre-open').addEventListener('click',() => { pageGo('settings'); $('#new-genre').focus(); });
    $('#mobile-menu').addEventListener('click',() => $('#sidebar').classList.toggle('open'));
    $('#export-data').addEventListener('click',exportLibrary);
    $('#settings-export').addEventListener('click',exportLibrary);
    $('#import-open').addEventListener('click',() => $('#import-file').click());
    $('#settings-import').addEventListener('click',() => $('#import-file').click());
    $('#import-file').addEventListener('change',event => { if (event.target.files?.[0]) importLibrary(event.target.files[0]); });
    $('#reset-catalog-filters').addEventListener('click',() => { state.query='';state.genreFilter='';state.ratingFilter=0;state.statusFilter='all';renderCatalog(); });
    $('#restore-demo').addEventListener('click',() => {
      if (!window.confirm('Restaurar os filmes de exemplo? Isso substitui sua filmoteca atual. Exporte um backup antes se quiser guardá-la.')) return;
      state.movies=demoMovies.map(movie => ({...movie,viewings:[...movie.viewings]}));state.genres=[...GENRE_DEFAULTS];state.query='';state.genreFilter='';state.ratingFilter=0;state.statusFilter='all';persist('Filmes de exemplo restaurados.');
    });

    document.addEventListener('keydown',event => {
      if (event.key === 'Escape') { closeAllModals(); $('#sidebar').classList.remove('open'); }
      if (event.key === '/' && !['INPUT','TEXTAREA','SELECT'].includes(document.activeElement.tagName)) { event.preventDefault(); $('#global-search').focus(); }
      if (event.key.toLowerCase() === 'n' && !event.ctrlKey && !event.metaKey && !['INPUT','TEXTAREA','SELECT'].includes(document.activeElement.tagName)) openMovieForm();
    });
  }

  bindEvents();
  renderAll();
})();

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}
