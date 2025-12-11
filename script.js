// ============================================
// GLOBAL VARIABLES AND INITIALIZATION
// ============================================

// Message Form Elements
const messageForm = document.getElementById('messageForm');
const messagesList = document.getElementById('messagesList');
const colorOptions = document.querySelectorAll('.color-option');
const selectedColorInput = document.getElementById('selectedColor');

// Audio Player Elements
const audioPlayer = document.getElementById('audioPlayer');
const audioToggle = document.getElementById('audioToggle');
const closePlayer = document.getElementById('closePlayer');
const playPauseBtn = document.getElementById('playPauseBtn');
const playIcon = document.getElementById('playIcon');
const pauseIcon = document.getElementById('pauseIcon');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const volumeBtn = document.getElementById('volumeBtn');
const volumeIcon = document.getElementById('volumeIcon');
const volumeSlider = document.getElementById('volumeSlider');
const volumeSliderContainer = document.querySelector('.volume-slider-container');
const progressBar = document.getElementById('progressBar');
const currentTimeEl = document.getElementById('currentTime');
const totalTimeEl = document.getElementById('totalTime');
const songTitle = document.querySelector('.song-title');

// YouTube Modal Elements
const youtubeModal = document.getElementById('youtubeModal');
const closeModal = document.getElementById('closeModal');
const videoToggle = document.getElementById('videoToggle');
const heroVideoBtn = document.getElementById('heroVideoBtn');
const videoBtn = document.getElementById('videoBtn');

// Other Elements
const backToTop = document.getElementById('backToTop');
const notificationContainer = document.getElementById('notificationContainer') || createNotificationContainer();
const preloader = document.querySelector('.preloader');

// Audio Elements
const songs = [
    { id: 'birthdaySong1', title: 'Happy Birthday 🎂', audio: document.getElementById('birthdaySong1') },
    { id: 'birthdaySong2', title: 'Sweet Birthday 🎵', audio: document.getElementById('birthdaySong2') },
    { id: 'romanticSong', title: 'Romantic Strings 💖', audio: document.getElementById('romanticSong') }
];

// State Variables
let currentSongIndex = 0;
let isPlaying = false;
let isVolumeOpen = false;
let wasPlayingBeforeModal = false;

// ============================================
// NOTIFICATION SYSTEM
// ============================================

function createNotificationContainer() {
    const container = document.createElement('div');
    container.className = 'notification-container';
    container.id = 'notificationContainer';
    document.body.appendChild(container);
    return container;
}

function showNotification(type, title, message, duration = 5000) {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    
    const icon = type === 'success' ? 'check-circle' : 
                 type === 'info' ? 'info-circle' : 
                 type === 'warning' ? 'exclamation-circle' : 'bell';
    
    notification.innerHTML = `
        <i class="fas fa-${icon} notification-icon"></i>
        <div class="notification-content">
            <div class="notification-title">${title}</div>
            <div class="notification-message">${message}</div>
        </div>
        <button class="notification-close">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    notificationContainer.appendChild(notification);
    
    // Auto remove after duration
    setTimeout(() => {
        if (notification.parentNode) {
            notification.remove();
        }
    }, duration);
    
    // Close button
    const closeBtn = notification.querySelector('.notification-close');
    closeBtn.addEventListener('click', () => {
        notification.remove();
    });
    
    // Auto remove after animation
    notification.addEventListener('animationend', (e) => {
        if (e.animationName === 'fadeOut') {
            notification.remove();
        }
    });
}

// ============================================
// MESSAGE FORM FUNCTIONALITY
// ============================================

// Set active color option
if (colorOptions.length > 0 && selectedColorInput) {
    colorOptions.forEach(option => {
        option.addEventListener('click', () => {
            colorOptions.forEach(opt => opt.classList.remove('active'));
            option.classList.add('active');
            selectedColorInput.value = option.getAttribute('data-color');
            
            showNotification('info', 'Warna Dipilih', `Warna pesan: ${option.getAttribute('data-color')}`, 2000);
        });
    });

    colorOptions[0].classList.add('active');
}

// Handle form submission
if (messageForm) {
    messageForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const name = document.getElementById('name').value.trim();
        const relationship = document.getElementById('relationship').value;
        const message = document.getElementById('message').value.trim();
        const color = selectedColorInput ? selectedColorInput.value : '#ff7eb9';
        
        // Validate inputs
        if (!name) {
            showNotification('warning', 'Perhatian', 'Harap masukkan nama Anda!', 3000);
            document.getElementById('name').focus();
            return;
        }
        
        if (!relationship) {
            showNotification('warning', 'Perhatian', 'Harap pilih hubungan dengan Naura!', 3000);
            document.getElementById('relationship').focus();
            return;
        }
        
        if (!message) {
            showNotification('warning', 'Perhatian', 'Harap tulis pesan untuk Naura!', 3000);
            document.getElementById('message').focus();
            return;
        }
        
        // Show loading notification
        const loadingNotification = document.createElement('div');
        loadingNotification.className = 'notification info';
        loadingNotification.innerHTML = `
            <i class="fas fa-spinner fa-spin notification-icon"></i>
            <div class="notification-content">
                <div class="notification-title">Mengirim Pesan...</div>
                <div class="notification-message">Sedang mengirim pesan Anda</div>
            </div>
        `;
        notificationContainer.appendChild(loadingNotification);
        
        // Simulate sending (could be replaced with AJAX)
        setTimeout(() => {
            if (loadingNotification.parentNode) {
                loadingNotification.remove();
            }
            
            const messageItem = createMessageElement(name, relationship, message, color);
            
            if (messagesList) {
                messagesList.prepend(messageItem);
                messageItem.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                messageItem.style.animation = 'highlightMessage 2s ease';
            }
            
            let relationshipText = '';
            switch(relationship) {
                case 'family': relationshipText = 'Keluarga'; break;
                case 'friend': relationshipText = 'Teman'; break;
                case 'colleague': relationshipText = 'Rekan Kerja'; break;
                default: relationshipText = relationship;
            }
            
            showNotification('success', 
                'Pesan Terkirim! ✓', 
                `Terima kasih ${name} (${relationshipText}), pesan Anda telah dikirim untuk Naura.`, 
                5000);
            
            resetForm();
            
        }, 1000);
    });
}

function createMessageElement(name, relationship, message, color) {
    const messageItem = document.createElement('div');
    messageItem.className = 'message-item';
    messageItem.style.borderLeftColor = color;
    
    const today = new Date();
    const timeStr = today.toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit'
    });
    const dateStr = today.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
    });
    
    let relationshipText = '';
    switch(relationship) {
        case 'family': relationshipText = 'Keluarga'; break;
        case 'friend': relationshipText = 'Teman'; break;
        case 'colleague': relationshipText = 'Rekan Kerja'; break;
        default: relationshipText = relationship;
    }
    
    let emoji = '💌';
    if (relationship === 'family') emoji = '👨‍👩‍👧‍👦';
    if (relationship === 'friend') emoji = '👭';
    if (relationship === 'colleague') emoji = '💼';
    
    messageItem.innerHTML = `
        <div class="message-header">
            <div class="message-sender">${emoji} ${name} (${relationshipText})</div>
            <div class="message-date">${dateStr} • ${timeStr}</div>
        </div>
        <div class="message-content">${message}</div>
        <div class="message-footer">
            <small>Pesan dikirim untuk Naura Fitri Awwaliyah</small>
        </div>
    `;
    
    return messageItem;
}

function resetForm() {
    if (messageForm) {
        messageForm.reset();
    }
    
    if (colorOptions.length > 0) {
        colorOptions.forEach(opt => opt.classList.remove('active'));
        colorOptions[0].classList.add('active');
        if (selectedColorInput) {
            selectedColorInput.value = colorOptions[0].getAttribute('data-color');
        }
    }
    
    const relationshipSelect = document.getElementById('relationship');
    if (relationshipSelect) {
        relationshipSelect.selectedIndex = 0;
    }
}

// ============================================
// AUDIO PLAYER FUNCTIONALITY
// ============================================

function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

function updateProgress() {
    const audio = songs[currentSongIndex].audio;
    if (audio.duration) {
        const progressPercent = (audio.currentTime / audio.duration) * 100;
        progressBar.style.width = `${progressPercent}%`;
        currentTimeEl.textContent = formatTime(audio.currentTime);
    }
}

function updateTotalTime() {
    const audio = songs[currentSongIndex].audio;
    if (audio.duration && !isNaN(audio.duration)) {
        totalTimeEl.textContent = formatTime(audio.duration);
    }
}

function togglePlayPause() {
    const audio = songs[currentSongIndex].audio;
    
    if (isPlaying) {
        audio.pause();
        playIcon.style.display = 'block';
        pauseIcon.style.display = 'none';
        playPauseBtn.title = 'Play';
    } else {
        audio.play().then(() => {
            playIcon.style.display = 'none';
            pauseIcon.style.display = 'block';
            playPauseBtn.title = 'Pause';
            isPlaying = true;
            
            songTitle.textContent = songs[currentSongIndex].title;
            updateTotalTime();
        }).catch(error => {
            console.log('Autoplay prevented:', error);
            showNotification('info', 'Perhatian', 'Klik tombol play untuk memulai musik');
        });
    }
    isPlaying = !isPlaying;
}

function changeSong(direction) {
    const currentAudio = songs[currentSongIndex].audio;
    currentAudio.pause();
    isPlaying = false;
    playIcon.style.display = 'block';
    pauseIcon.style.display = 'none';
    
    currentSongIndex += direction;
    if (currentSongIndex < 0) currentSongIndex = songs.length - 1;
    if (currentSongIndex >= songs.length) currentSongIndex = 0;
    
    songTitle.textContent = songs[currentSongIndex].title;
    progressBar.style.width = '0%';
    currentTimeEl.textContent = '0:00';
    
    setTimeout(() => {
        togglePlayPause();
    }, 300);
}

function updateVolume() {
    const volume = volumeSlider.value / 100;
    songs.forEach(song => {
        song.audio.volume = volume;
    });
    
    if (volume === 0) {
        volumeIcon.className = 'fas fa-volume-mute';
    } else if (volume < 0.5) {
        volumeIcon.className = 'fas fa-volume-down';
    } else {
        volumeIcon.className = 'fas fa-volume-up';
    }
}

function toggleVolumeSlider() {
    isVolumeOpen = !isVolumeOpen;
    if (isVolumeOpen) {
        volumeSliderContainer.classList.add('show');
        volumeBtn.title = 'Tutup volume';
    } else {
        volumeSliderContainer.classList.remove('show');
        volumeBtn.title = 'Volume';
    }
}

function seekAudio(e) {
    const progressContainer = document.querySelector('.audio-progress');
    const audio = songs[currentSongIndex].audio;
    const width = progressContainer.clientWidth;
    const clickX = e.offsetX;
    const duration = audio.duration;
    
    audio.currentTime = (clickX / width) * duration;
}

function initAudioAutoPlay() {
    setTimeout(() => {
        document.addEventListener('click', function firstInteraction() {
            const audio = songs[0].audio;
            audio.volume = volumeSlider.value / 100;
            
            audio.play().then(() => {
                isPlaying = true;
                playIcon.style.display = 'none';
                pauseIcon.style.display = 'block';
                playPauseBtn.title = 'Pause';
                songTitle.textContent = songs[0].title;
                
                updateTotalTime();
                showNotification('success', 'Musik Dimulai!', '🎵 Musik telah dimulai! Selamat menikmati');
            }).catch(error => {
                console.log('Autoplay prevented:', error);
                showNotification('info', 'Perhatian', 'Klik tombol play untuk memulai musik');
            });
            
            document.removeEventListener('click', firstInteraction);
        }, { once: true });
    }, 1000);
}

// ============================================
// YOUTUBE MODAL FUNCTIONALITY
// ============================================

function openYouTubeModal() {
    youtubeModal.classList.add('active');
    document.body.style.overflow = 'hidden';
    
    wasPlayingBeforeModal = isPlaying;
    if (isPlaying) {
        songs[currentSongIndex].audio.pause();
        playIcon.style.display = 'block';
        pauseIcon.style.display = 'none';
        isPlaying = false;
    }
    
    showNotification('info', 'Video Spesial', '🎬 Video spesial untuk Naura telah dibuka');
}

function closeYouTubeModal() {
    youtubeModal.classList.remove('active');
    document.body.style.overflow = 'auto';
    
    if (wasPlayingBeforeModal) {
        setTimeout(() => {
            togglePlayPause();
        }, 500);
    }
}

function initYouTubeModal() {
    console.log('YouTube Modal initialized');
    
    const videoIframe = document.querySelector('.video-container iframe');
    if (videoIframe) {
        // Ganti VIDEO_ID dengan video YouTube pilihan Anda
        const customVideoId = 'dQw4w9WgXcQ'; // Ganti dengan ID video Anda
        
        videoIframe.src = `https://www.youtube.com/embed/${customVideoId}?rel=0&modestbranding=1&autoplay=1`;
        
        const youtubeLink = document.querySelector('.youtube-link-btn');
        if (youtubeLink) {
            youtubeLink.href = `https://youtu.be/${customVideoId}`;
        }
    }
}

// ============================================
// OTHER UTILITY FUNCTIONS
// ============================================

function initBackToTop() {
    if (backToTop) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 300) {
                backToTop.style.display = 'block';
            } else {
                backToTop.style.display = 'none';
            }
        });
        
        backToTop.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }
}

function initMobileMenu() {
    const menuToggle = document.querySelector('.menu-toggle');
    const navMenu = document.querySelector('.nav-menu');
    
    if (menuToggle && navMenu) {
        menuToggle.addEventListener('click', () => {
            navMenu.classList.toggle('active');
            menuToggle.innerHTML = navMenu.classList.contains('active') 
                ? '<i class="fas fa-times"></i>' 
                : '<i class="fas fa-bars"></i>';
        });
        
        document.querySelectorAll('.nav-menu a').forEach(link => {
            link.addEventListener('click', () => {
                navMenu.classList.remove('active');
                if (menuToggle) {
                    menuToggle.innerHTML = '<i class="fas fa-bars"></i>';
                }
            });
        });
    }
}

function initSmoothScrolling() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                window.scrollTo({
                    top: targetElement.offsetTop - 80,
                    behavior: 'smooth'
                });
            }
        });
    });
}

function createFloatingHearts() {
    const heartsContainer = document.querySelector('.floating-hearts');
    if (!heartsContainer) return;
    
    const heartCount = 20;
    
    for (let i = 0; i < heartCount; i++) {
        setTimeout(() => {
            const heart = document.createElement('div');
            heart.classList.add('heart');
            heart.innerHTML = '❤';
            
            const left = Math.random() * 100;
            heart.style.left = `${left}%`;
            
            const size = Math.random() * 20 + 10;
            heart.style.fontSize = `${size}px`;
            
            const colors = ['#ff7eb9', '#ff65a3', '#ff4d94', '#ff3366', '#ff1a47'];
            const color = colors[Math.floor(Math.random() * colors.length)];
            heart.style.color = color;
            
            const duration = Math.random() * 5 + 5;
            const delay = Math.random() * 5;
            heart.style.animation = `fall ${duration}s linear ${delay}s forwards`;
            
            heartsContainer.appendChild(heart);
            
            setTimeout(() => {
                if (heart.parentNode) {
                    heart.remove();
                }
            }, (duration + delay) * 1000);
        }, i * 500);
    }
}

function initFloatingHearts() {
    createFloatingHearts();
    setInterval(createFloatingHearts, 10000);
}

function initAgeCounter() {
    const ageElement = document.querySelector('.title');
    if (!ageElement) return;
    
    const finalAge = 25;
    let currentAge = 0;
    
    const interval = setInterval(() => {
        if (currentAge < finalAge) {
            currentAge++;
            ageElement.textContent = currentAge;
        } else {
            clearInterval(interval);
        }
    }, 80);
}

function initConfettiEffect() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                createConfetti();
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });

    const wishesSection = document.getElementById('wishes');
    if (wishesSection) {
        observer.observe(wishesSection);
    }
}

function createConfetti() {
    const confettiContainer = document.querySelector('.floating-hearts');
    if (!confettiContainer) return;
    
    const confettiCount = 50;
    
    for (let i = 0; i < confettiCount; i++) {
        setTimeout(() => {
            const confetti = document.createElement('div');
            confetti.classList.add('heart');
            
            const emojis = ['🎂', '🎉', '🎁', '🎀', '🌸', '✨', '💖', '🥳'];
            const emoji = emojis[Math.floor(Math.random() * emojis.length)];
            confetti.innerHTML = emoji;
            
            const left = Math.random() * 100;
            confetti.style.left = `${left}%`;
            
            const size = Math.random() * 25 + 15;
            confetti.style.fontSize = `${size}px`;
            
            const duration = Math.random() * 3 + 2;
            const delay = Math.random() * 1;
            confetti.style.animation = `fall ${duration}s linear ${delay}s forwards`;
            
            confettiContainer.appendChild(confetti);
            
            setTimeout(() => {
                if (confetti.parentNode) {
                    confetti.remove();
                }
            }, (duration + delay) * 1000);
        }, i * 50);
    }
}

// ============================================
// EVENT LISTENERS SETUP
// ============================================

function setupEventListeners() {
    // Audio Player Events
    if (playPauseBtn) playPauseBtn.addEventListener('click', togglePlayPause);
    if (prevBtn) prevBtn.addEventListener('click', () => changeSong(-1));
    if (nextBtn) nextBtn.addEventListener('click', () => changeSong(1));
    if (volumeBtn) volumeBtn.addEventListener('click', toggleVolumeSlider);
    if (volumeSlider) volumeSlider.addEventListener('input', updateVolume);
    
    if (progressBar) {
        progressBar.addEventListener('click', seekAudio);
    }
    
    songs.forEach(song => {
        song.audio.addEventListener('timeupdate', updateProgress);
        song.audio.addEventListener('loadedmetadata', updateTotalTime);
        song.audio.addEventListener('ended', () => changeSong(1));
    });
    
    if (audioToggle) {
        audioToggle.addEventListener('click', () => {
            audioPlayer.classList.toggle('hidden');
        });
    }
    
    if (closePlayer) {
        closePlayer.addEventListener('click', () => {
            audioPlayer.classList.add('hidden');
        });
    }
    
    // YouTube Modal Events
    if (closeModal) closeModal.addEventListener('click', closeYouTubeModal);
    if (videoToggle) videoToggle.addEventListener('click', openYouTubeModal);
    if (heroVideoBtn) heroVideoBtn.addEventListener('click', openYouTubeModal);
    if (videoBtn) videoBtn.addEventListener('click', openYouTubeModal);
    
    // Close modal with ESC
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && youtubeModal && youtubeModal.classList.contains('active')) {
            closeYouTubeModal();
        }
    });
    
    // Close modal when clicking outside
    if (youtubeModal) {
        youtubeModal.addEventListener('click', function(e) {
            if (e.target === youtubeModal) {
                closeYouTubeModal();
            }
        });
    }
    
    // Navbar scroll effect
    const navbar = document.querySelector('.navbar');
    if (navbar) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 50) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
        });
    }
}

// ============================================
// INITIALIZATION
// ============================================

function initializeWebsite() {
    console.log('Website Naura25 initializing...');
    
    // Hide preloader
    setTimeout(() => {
        if (preloader) {
            preloader.classList.add('hidden');
        }
    }, 1500);
    
    // Setup all event listeners
    setupEventListeners();
    
    // Initialize components
    initMobileMenu();
    initSmoothScrolling();
    initBackToTop();
    initFloatingHearts();
    initAudioAutoPlay();
    initYouTubeModal();
    initAgeCounter();
    initConfettiEffect();
    
    // Set initial volume
    updateVolume();
    
    // Add sample messages
    if (messagesList) {
        const sampleMessages = [
            {
                name: "Kekasih Tercinta",
                relationship: "Kekasih",
                message: "Sayanggg Selamat Ultah yang ke 25 yaaa,aku membuat web ini sangat sederhana maaf ya kalao jelek hihihihihi",
                color: "#7afcff",
                date: "13 Desember 2025"
            }
        ];
        
        sampleMessages.forEach(msg => {
            const messageItem = createMessageElement(msg.name, msg.relationship, msg.message, msg.color);
            messagesList.appendChild(messageItem);
        });
        
        setTimeout(() => {
            showNotification('info', 
                'Selamat Datang!', 
                'Kirimkan pesan spesialmu untuk Naura di hari ulang tahunnya yang ke-25!', 
                4000);
        }, 1000);
    }
    
    // Add CSS for animations
    const highlightStyle = document.createElement('style');
    highlightStyle.textContent = `
        @keyframes highlightMessage {
            0% { background-color: rgba(255, 126, 185, 0.1); }
            100% { background-color: transparent; }
        }
        
        .message-footer {
            margin-top: 10px;
            padding-top: 10px;
            border-top: 1px dashed #eee;
            color: #888;
            font-size: 0.8rem;
            text-align: right;
        }
    `;
    document.head.appendChild(highlightStyle);
    
    console.log('Website Naura25 initialized successfully!');
}

// ============================================
// START EVERYTHING
// ============================================

document.addEventListener('DOMContentLoaded', initializeWebsite);