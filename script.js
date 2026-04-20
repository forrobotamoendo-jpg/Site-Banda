// Playlist Data - using demo audio from SoundHelix
    const playlist = [
        { id: 1, title: "Xote da Saudade", artist: "Forró Bota Moendo", coverId: "cover-1", audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3", duration: "3:24" },
        { id: 2, title: "Forró na Varanda", artist: "Forró Bota Moendo", coverId: "cover-2", audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3", duration: "2:58" },
        { id: 3, title: "Sanfona Chorona", artist: "Forró Bota Moendo", coverId: "cover-3", audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3", duration: "3:45" },
        { id: 4, title: "Arraiá do Bota", artist: "Forró Bota Moendo", coverId: "cover-4", audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3", duration: "3:12" }
    ];

    let currentTrack = 0;
    let isPlaying = false;
    const audio = new Audio();
    audio.preload = "metadata";

    // DOM Elements
    const playBtn = document.getElementById('playBtn');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const progressBar = document.getElementById('progressBar');
    const progress = document.getElementById('progress');
    const currentTimeEl = document.getElementById('currentTime');
    const durationEl = document.getElementById('duration');
    const currentCover = document.getElementById('currentCover');
    const currentTitle = document.getElementById('currentTitle');
    const currentArtist = document.getElementById('currentArtist');
    const heroBg = document.getElementById('heroBg');
    const playlistEl = document.getElementById('playlist');
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const mobileMenu = document.getElementById('mobileMenu');

    // Initialize
    function init() {
        loadTrack(currentTrack);
        renderPlaylist();
        setupEventListeners();
        updateHeroBg();
    }

    function loadTrack(index) {
        const track = playlist[index];
        const coverImg = document.getElementById(track.coverId);
        audio.src = track.audio;
        currentCover.src = coverImg.src;
        currentTitle.textContent = track.title;
        currentArtist.textContent = track.artist;
        updateHeroBg();
        updatePlaylistActive();
    }

    function updateHeroBg() {
        const coverImg = document.getElementById(playlist[currentTrack].coverId);
        heroBg.style.opacity = '0';
        setTimeout(() => {
            heroBg.style.backgroundImage = `url(${coverImg.src})`;
            heroBg.style.opacity = '0.2';
        }, 300);
    }

    function renderPlaylist() {
        playlistEl.innerHTML = playlist.map((track, index) => {
            const coverImg = document.getElementById(track.coverId);
            return `
                <div class="track-item glass rounded-xl p-4 flex items-center gap-4 cursor-pointer hover:bg-white/5 transition-all ${index === currentTrack ? 'active' : ''}" onclick="playTrack(${index})">
                    <img src="${coverImg.src}" alt="${track.title}" class="w-16 h-16 rounded-lg object-cover">
                    <div class="flex-1">
                        <h4 class="font-semibold">${track.title}</h4>
                        <p class="text-gray-400 text-sm">${track.artist}</p>
                    </div>
                    <span class="text-gray-400 text-sm">${track.duration}</span>
                    <button onclick="event.stopPropagation(); openPixModal(${index})" class="gradient-gold text-black px-4 py-2 rounded-lg text-sm font-bold btn-hover flex items-center gap-2">
                        <i class="fas fa-download"></i> R$ 1,00
                    </button>
                </div>
            `;
        }).join('');
    }

    function updatePlaylistActive() {
        document.querySelectorAll('.track-item').forEach((item, index) => {
            item.classList.toggle('active', index === currentTrack);
        });
    }

    function playTrack(index) {
        if (currentTrack === index && isPlaying) {
            pauseTrack();
        } else {
            currentTrack = index;
            loadTrack(currentTrack);
            playTrackAudio();
        }
    }

    function playTrackAudio() {
        audio.play();
        isPlaying = true;
        playBtn.innerHTML = '<i class="fas fa-pause"></i>';
        updatePlaylistActive();
    }

    function pauseTrack() {
        audio.pause();
        isPlaying = false;
        playBtn.innerHTML = '<i class="fas fa-play ml-1"></i>';
    }

    function nextTrack() {
        currentTrack = (currentTrack + 1) % playlist.length;
        loadTrack(currentTrack);
        if (isPlaying) playTrackAudio();
    }

    function prevTrack() {
        currentTrack = (currentTrack - 1 + playlist.length) % playlist.length;
        loadTrack(currentTrack);
        if (isPlaying) playTrackAudio();
    }

    function updateProgress() {
        if (audio.duration) {
            const percent = (audio.currentTime / audio.duration) * 100;
            progress.style.width = percent + '%';
            currentTimeEl.textContent = formatTime(audio.currentTime);
            durationEl.textContent = formatTime(audio.duration);
        }
    }

    function formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }

    function setProgress(e) {
        const width = progressBar.clientWidth;
        const clickX = e.offsetX;
        audio.currentTime = (clickX / width) * audio.duration;
    }

    function setupEventListeners() {
        playBtn.addEventListener('click', () => isPlaying ? pauseTrack() : playTrackAudio());
        nextBtn.addEventListener('click', nextTrack);
        prevBtn.addEventListener('click', prevTrack);
        audio.addEventListener('timeupdate', updateProgress);
        audio.addEventListener('ended', nextTrack);
        audio.addEventListener('loadedmetadata', updateProgress);
        progressBar.addEventListener('click', setProgress);
        mobileMenuBtn.addEventListener('click', () => mobileMenu.classList.toggle('hidden'));
        
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function(e) {
                e.preventDefault();
                const target = document.querySelector(this.getAttribute('href'));
                if (target) {
                    mobileMenu.classList.add('hidden');
                    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            });
        });

        document.getElementById('contactForm').addEventListener('submit', (e) => {
            e.preventDefault();
            alert('Mensagem enviada com sucesso! Entraremos em contato em breve.');
            e.target.reset();
        });
    }

    // Pix Modal Functions
    let currentDownloadTrack = null;
    
    function openPixModal(trackIndex) {
        currentDownloadTrack = trackIndex;
        document.getElementById('pixSongTitle').textContent = playlist[trackIndex].title;
        document.getElementById('pixModal').classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    }

    function closeModal(modalId) {
        document.getElementById(modalId).classList.add('hidden');
        document.body.style.overflow = 'auto';
    }

    function openModal(type) {
        const modalId = type === 'privacy' ? 'privacyModal' : 'termsModal';
        document.getElementById(modalId).classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    }

    function copyPix() {
        navigator.clipboard.writeText('pix@forrobotamoendo.com.br');
        const btn = event.target.closest('button');
        const original = btn.innerHTML;
        btn.innerHTML = '<i class="fas fa-check"></i> Copiado!';
        setTimeout(() => btn.innerHTML = original, 2000);
    }

    function confirmDownload() {
        // In production, this would verify payment first
        alert(`Download de "${playlist[currentDownloadTrack].title}" iniciado!\n\nVerifique sua pasta de downloads.\n\nObrigado por apoiar o Forró Bota Moendo!`);
        closeModal('pixModal');
    }

    // Initialize on load
    init();
    
    //Secao Ageda e Shows
const showCards = document.querySelectorAll('.show-card');

showCards.forEach(card => {
    card.addEventListener('click', function() {
        // 1. Remove 'active' de todos os outros
        showCards.forEach(c => c.classList.remove('active'));
        
        // 2. Adiciona 'active' no clicado
        this.classList.add('active');
        
        // 3. Opcional: abre o link do show em nova aba
        const link = this.dataset.link;
        if (link) {
            // Descomenta a linha abaixo se quiser abrir na hora do clique
            // window.open(link, '_blank');
            
            // Ou só mostra um toast/modal com "Mais info em breve"
            console.log('Show clicado:', this.dataset.show);
        }
    });
});

// MENU QUE SOME AO ROLAR
let lastScroll = 0;
const header = document.querySelector('header');

window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset;
    
    // Não esconde se tiver no topo da página
    if (currentScroll <= 0) {
        header.classList.remove('hide');
        return;
    }
    
    // Rolando pra baixo = esconde
    if (currentScroll > lastScroll && !header.classList.contains('hide')) {
        header.classList.add('hide');
    }
    
    // Rolando pra cima = mostra
    if (currentScroll < lastScroll && header.classList.contains('hide')) {
        header.classList.remove('hide');
    }
    
    lastScroll = currentScroll;
});