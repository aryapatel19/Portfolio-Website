/* app.js
   Enhanced interactivity:
   - Robust cycling of hero videos (keyboard + buttons)
   - Play/pause toggle (persists user preference)
   - Trailer modal open/close
   - Cards injected from a JSON-like array (so it's easy to maintain)
   - Favorites stored in localStorage
   - Basic analytics counts in sessionStorage
*/

const videoEl = document.getElementById('heroVideo');
const playPauseBtn = document.getElementById('playPause');
const nextBtn = document.getElementById('nextBtn');
const prevVidBtn = document.getElementById('prevVid');
const nextVidBtn = document.getElementById('nextVid');
const watchTrailerBtn = document.getElementById('watchTrailer');
const trailerModal = document.getElementById('trailerModal');
const closeModal = document.getElementById('closeModal');
const trailerVideo = document.getElementById('trailerVideo');
const themeToggle = document.getElementById('themeToggle');

const movieList = [
  {src: 'assets/hero-1.mp4', title: 'REDEFINE'},
  {src: 'assets/hero-2.mp4', title: 'UNLEASH'},
  {src: 'assets/hero-3.mp4', title: 'COLLECT'},
  {src: 'assets/hero-4.mp4', title: 'PLAY ECONOMY'}
];

let idx = 0;
const state = {
  autoplay: true,
  favorites: JSON.parse(localStorage.getItem('zentry.favs')||'[]'),
};

// initialize hero video
function setHero(index){
  idx = (index + movieList.length) % movieList.length;
  videoEl.src = movieList[idx].src;
  document.getElementById('heroTitle').textContent = movieList[idx].title;
  videoEl.load();
  if (state.autoplay) videoEl.play().catch(()=>{/* muted autoplay may be blocked */});
}
setHero(0);

// next/prev handlers
function nextVideo(){ setHero(idx+1); incrementStat('next'); }
function prevVideo(){ setHero(idx-1); incrementStat('prev'); }

nextBtn.addEventListener('click', nextVideo);
nextVidBtn.addEventListener('click', nextVideo);
prevVidBtn.addEventListener('click', prevVideo);

// keyboard shortcuts: space toggles play/pause, left/right nav
window.addEventListener('keydown', (e)=>{
  if (e.code === 'Space'){ e.preventDefault(); togglePlay(); }
  if (e.code === 'ArrowRight') nextVideo();
  if (e.code === 'ArrowLeft') prevVideo();
});

// play/pause
function togglePlay(){
  if (videoEl.paused){ videoEl.play(); playPauseBtn.textContent = 'Pause'; playPauseBtn.setAttribute('aria-pressed','false'); state.autoplay=true; }
  else { videoEl.pause(); playPauseBtn.textContent = 'Play'; playPauseBtn.setAttribute('aria-pressed','true'); state.autoplay=false; }
  localStorage.setItem('zentry.autoplay', JSON.stringify(state.autoplay));
}
playPauseBtn.addEventListener('click', togglePlay);

// trailer modal
watchTrailerBtn.addEventListener('click', ()=>{
  trailerModal.setAttribute('aria-hidden','false');
  trailerVideo.currentTime = 0;
  trailerVideo.play();
});
closeModal.addEventListener('click', closeTrailer);
trailerModal.addEventListener('click', (e)=>{ if (e.target === trailerModal) closeTrailer(); });
function closeTrailer(){
  trailerVideo.pause();
  trailerModal.setAttribute('aria-hidden','true');
}

// theme toggle (persist)
themeToggle.addEventListener('click', ()=>{
  document.body.classList.toggle('theme-dark');
  const dark = document.body.classList.contains('theme-dark');
  themeToggle.setAttribute('aria-pressed', String(dark));
  localStorage.setItem('zentry.themeDark', JSON.stringify(dark));
});
const savedTheme = JSON.parse(localStorage.getItem('zentry.themeDark')||'true');
if (!savedTheme) document.body.classList.remove('theme-dark');

// FEATURES - inject cards dynamically
const features = [
  {id:'radiant', title:'RADIANT', desc:'Anime & gaming-inspired NFT collection.', video:'assets/feature-1.mp4'},
  {id:'zigma', title:'ZIGMA', desc:'Cross-platform metagame app.', video:'assets/feature-2.mp4'},
  {id:'nexus', title:'NEXUS', desc:'Gamified social hub for communities.', video:'assets/feature-3.mp4'},
  {id:'azul', title:'AZUL', desc:'Cross-world AI Agent.', video:'assets/feature-4.mp4'},
  {id:'more', title:'MORE', desc:'More coming soon...', video:'assets/feature-5.mp4'}
];

const cardsContainer = document.getElementById('infoCards');
function renderCards(list){
  cardsContainer.innerHTML = '';
  list.forEach(item=>{
    const c = document.createElement('div');
    c.className = 'card';
    c.innerHTML = `
      <video src="${item.video}" muted loop playsinline preload="metadata"></video>
      <div class="card-body">
        <h4>${item.title}</h4>
        <p>${item.desc}</p>
      </div>
      <button class="fav" data-id="${item.id}" aria-label="Toggle favorite">${state.favorites.includes(item.id)?'★':'☆'}</button>
    `;
    cardsContainer.appendChild(c);

    // start playing the small video on hover
    const v = c.querySelector('video');
    c.addEventListener('mouseenter', ()=> v.play().catch(()=>{}));
    c.addEventListener('mouseleave', ()=> v.pause());

    // favorite toggle
    const favBtn = c.querySelector('.fav');
    favBtn.addEventListener('click', ()=>{
      const id = favBtn.dataset.id;
      const i = state.favorites.indexOf(id);
      if (i === -1){ state.favorites.push(id); favBtn.textContent='★'; }
      else { state.favorites.splice(i,1); favBtn.textContent='☆'; }
      localStorage.setItem('zentry.favs', JSON.stringify(state.favorites));
    });
  });
}
renderCards(features);

// search & favorites view
document.getElementById('searchCards').addEventListener('input', (e)=>{
  const q = e.target.value.toLowerCase();
  renderCards(features.filter(f=> f.title.toLowerCase().includes(q) || f.desc.toLowerCase().includes(q)));
});
document.getElementById('showFavorites').addEventListener('click', ()=>{
  const favs = features.filter(f=> state.favorites.includes(f.id));
  renderCards(favs.length?favs:[]);
});

// keep simple analytics in session
function incrementStat(key){
  const current = Number(sessionStorage.getItem('zentry.stat.'+key) || 0);
  sessionStorage.setItem('zentry.stat.'+key, current+1);
}

// restore autoplay
const savedAutoplay = JSON.parse(localStorage.getItem('zentry.autoplay') || 'true');
state.autoplay = savedAutoplay;
if (!state.autoplay) { videoEl.pause(); playPauseBtn.textContent='Play'; playPauseBtn.setAttribute('aria-pressed','true'); }

// accessibility: trap focus in modal when open
document.addEventListener('keydown', (e)=>{
  if (trailerModal.getAttribute('aria-hidden') === 'false' && e.key === 'Escape') closeTrailer();
});
