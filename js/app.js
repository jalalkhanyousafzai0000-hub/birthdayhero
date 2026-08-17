/**
 * BIRTHDAY SURPRISE APP - UNIVERSAL INTERACTIVE & AUTOMATED CINEMATIC ENGINE
 */

document.addEventListener('DOMContentLoaded', () => {
    // -------------------------------------------------------------------------
    // 1. STATE INITIALIZATION & URL SURPRISE DECODER
    // -------------------------------------------------------------------------
    let defaultConfig = window.birthdayConfig || {
        name: "Alex",
        sender: "Your Bestie",
        subTitle: "A special surprise crafted with love & warmth just for you!",
        birthdayDate: new Date().toISOString().split('T')[0],
        letter: {
            title: "A Special Secret Letter 💌",
            body: "Happy Birthday! Today is all about celebrating you—your amazing smile, your beautiful heart, and all the wonderful joy you bring into the world.\n\nMay this upcoming year be filled with success, wonderful adventures, good health, and all the dreams your heart desires!\n\nKeep shining bright always! 🌟",
            closing: "With lots of love ❤️"
        },
        videoUrl: "",
        musicSrc: "",
        photos: {}
    };

    let state = {
        config: JSON.parse(JSON.stringify(defaultConfig)),
        userPhotos: {},
        customVideoSrc: null,
        customAudioUrl: null,
        isAudioPlaying: false,
        isSharedView: false,
        currentSlideIndex: 1,
        slideshowTimer: null,
        journeyStarted: false
    };

    // Parse URL query parameters (?n=Zryab&from=Jalal... or ?wish=...)
    const wishFromUrl = parseWishFromUrl();
    if (wishFromUrl) {
        state.isSharedView = true;
        state.config.name = wishFromUrl.name || state.config.name;
        state.config.sender = wishFromUrl.sender || state.config.sender;
        state.config.subTitle = wishFromUrl.subTitle || wishFromUrl.subtitle || state.config.subTitle;
        state.config.birthdayDate = wishFromUrl.birthdayDate || wishFromUrl.date || state.config.birthdayDate;
        state.config.videoUrl = wishFromUrl.videoUrl || wishFromUrl.vid || state.config.videoUrl;
        state.config.musicSrc = wishFromUrl.musicSrc || wishFromUrl.mus || state.config.musicSrc;

        if (wishFromUrl.letter) {
            state.config.letter = wishFromUrl.letter;
        } else if (wishFromUrl.letterBody) {
            state.config.letter = {
                title: "A Special Secret Letter 💌",
                body: wishFromUrl.letterBody,
                closing: `With love from ${wishFromUrl.sender || 'your friend'} ❤️`
            };
        }

        if (wishFromUrl.photos) {
            state.userPhotos = wishFromUrl.photos;
        }
    } else {
        try {
            const savedConfig = localStorage.getItem('birthday_custom_config_v4');
            if (savedConfig) {
                const parsed = JSON.parse(savedConfig);
                state.config = { ...state.config, ...parsed };
            }
            const savedPhotos = localStorage.getItem('birthday_custom_photos_v4');
            if (savedPhotos) {
                state.userPhotos = JSON.parse(savedPhotos);
            }
        } catch (e) {
            console.warn('LocalStorage load warning:', e);
        }
    }

    // -------------------------------------------------------------------------
    // 2. DOM ELEMENT REFERENCES
    // -------------------------------------------------------------------------
    const displayName = document.getElementById('displayName');
    const senderBanner = document.getElementById('senderNoticeBanner');
    const senderBannerText = document.getElementById('senderNoticeText');
    const displaySubtitle = document.getElementById('displaySubtitle');
    const startPromptBtn = document.getElementById('startSurprisePrompt');
    
    const displayLetterTitle = document.getElementById('displayLetterTitle');
    const displayLetterBody = document.getElementById('displayLetterBody');
    const displayLetterClosing = document.getElementById('displayLetterClosing');

    const videoContainer = document.getElementById('videoContainer');
    const photoGrid = document.getElementById('photoGrid');
    const slideshowImg = document.getElementById('slideshowImg');
    const slideshowCaption = document.getElementById('slideshowCaption');
    const dotIndicators = document.getElementById('dotIndicators');
    
    const bgAudio = document.getElementById('bgAudio');
    const musicBtn = document.getElementById('musicBtn');
    const musicIcon = document.getElementById('musicIcon');
    const musicText = document.getElementById('musicText');

    const blowCandlesBtn = document.getElementById('blowCandlesBtn');
    const giftBoxWrapper = document.getElementById('giftBoxWrapper');
    const giftBox = document.getElementById('giftBox');
    const letterCard = document.getElementById('letterCard');

    // Modal Elements
    const editModal = document.getElementById('editModal');
    const openEditBtn = document.getElementById('openEditBtn');
    const openEditBtnHero = document.getElementById('openEditBtnHero');
    const closeEditBtn = document.getElementById('closeEditBtn');
    
    const inputName = document.getElementById('inputName');
    const inputSender = document.getElementById('inputSender');
    const inputSubtitle = document.getElementById('inputSubtitle');
    const inputDate = document.getElementById('inputDate');
    const inputSecret = document.getElementById('inputSecret');
    const inputVideo = document.getElementById('inputVideo');
    const inputAudio = document.getElementById('inputAudio');
    const globalPhotoInput = document.getElementById('globalPhotoInput');

    let currentPhotoSlot = null;

    // -------------------------------------------------------------------------
    // 3. UI RENDER ENGINE
    // -------------------------------------------------------------------------
    function renderApp() {
        const nameVal = state.config.name || 'Alex';
        const senderVal = state.config.sender || '';

        if (displayName) displayName.textContent = nameVal;
        document.title = `Happy Birthday, ${nameVal}! 🎉`;

        if (displaySubtitle) {
            displaySubtitle.textContent = state.config.subTitle || 'A special surprise created just for you!';
        }

        // Shared View Banner Notice
        if (senderBanner && senderBannerText) {
            if (state.isSharedView && senderVal) {
                senderBanner.classList.add('active');
                senderBannerText.innerHTML = `✨ <strong>${senderVal}</strong> has created this Birthday Surprise for <strong>${nameVal}</strong>! 💖`;
            } else {
                senderBanner.classList.remove('active');
            }
        }

        // Secret Letter
        if (state.config.letter) {
            if (displayLetterTitle) displayLetterTitle.textContent = state.config.letter.title || 'A Special Secret Letter 💌';
            if (displayLetterBody) displayLetterBody.textContent = state.config.letter.body || '';
            if (displayLetterClosing) {
                displayLetterClosing.textContent = state.config.letter.closing || (senderVal ? `With love from ${senderVal} ❤️` : 'With lots of love ❤️');
            }
        }

        // Render Video Player
        renderVideoPlayer();

        // Render Photo Gallery Grid & Slideshow
        renderPhotoGallery();
        renderPhotoSlideshow(1);

        // Start / Update Countdown Timer
        updateCountdown();
    }

    // -------------------------------------------------------------------------
    // 4. AUTOMATED CINEMATIC SURPRISE JOURNEY (AUTOMATIC RUN)
    // -------------------------------------------------------------------------
    window.startAutomatedSurpriseJourney = function() {
        if (state.journeyStarted) return;
        state.journeyStarted = true;

        if (startPromptBtn) startPromptBtn.style.display = 'none';

        showToast(`✨ Opening Birthday Surprise for ${state.config.name}! 🎉`);

        // STEP 1 (0.0s): Confetti explosion
        launchConfetti(4500);

        // STEP 2 (1.8s): Smooth scroll to Cake section & auto-blow candles!
        setTimeout(() => {
            const cakeSection = document.getElementById('cake-section');
            if (cakeSection) {
                cakeSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }

            setTimeout(() => {
                blowAllCandles();
            }, 800);
        }, 1800);

        // STEP 3 (4.5s): Start Sound & Smooth scroll to Photo Slideshow!
        setTimeout(() => {
            playMusicTrack(true);

            const gallerySection = document.getElementById('gallery-section');
            if (gallerySection) {
                gallerySection.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }

            // Start Slow Photo Slideshow
            startSlideshowAutoPlay();
        }, 4500);

        // STEP 4 (18.5s): Smooth scroll to Video Greeting & play Video!
        setTimeout(() => {
            const videoSection = document.getElementById('video-section');
            if (videoSection) {
                videoSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }

            setTimeout(() => {
                playVideoGreeting();
            }, 1000);
        }, 18500);

        // STEP 5 (26.0s): Smooth scroll to Secret Letter Gift Box & unbox!
        setTimeout(() => {
            const giftSection = document.querySelector('.gift-section');
            if (giftSection) {
                giftSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
            setTimeout(() => {
                if (giftBox) giftBox.classList.add('opened');
                if (letterCard) letterCard.style.display = 'block';
                launchConfetti(3000);
            }, 800);
        }, 26000);
    };

    // -------------------------------------------------------------------------
    // 5. CINEMATIC PHOTO SLIDESHOW CAROUSEL LOGIC
    // -------------------------------------------------------------------------
    function renderPhotoSlideshow(index) {
        if (!slideshowImg || !slideshowCaption) return;

        state.currentSlideIndex = index;
        const defaultCaptions = ["Precious Moment 📸", "Sweet Memories ✨", "Golden Smiles 🌟", "Best Times Together 💕"];
        const imgSrc = state.userPhotos[index] || `assets/images/photo${index}.jpg`;

        slideshowImg.style.opacity = '0.2';
        slideshowImg.style.transform = 'scale(0.96)';

        setTimeout(() => {
            slideshowImg.src = imgSrc;
            slideshowImg.onerror = () => {
                slideshowImg.src = 'https://images.unsplash.com/photo-1513151233558-d860c5398176?w=600&q=80';
            };

            slideshowCaption.innerText = defaultCaptions[index - 1];
            slideshowImg.style.opacity = '1';
            slideshowImg.style.transform = 'scale(1)';

            // Update dot indicators
            if (dotIndicators) {
                const dots = dotIndicators.querySelectorAll('.dot');
                dots.forEach((dot, idx) => {
                    if (idx + 1 === index) dot.classList.add('active');
                    else dot.classList.remove('active');
                });
            }
        }, 300);
    }

    window.nextSlide = function() {
        let nextIdx = state.currentSlideIndex + 1;
        if (nextIdx > 4) nextIdx = 1;
        renderPhotoSlideshow(nextIdx);
    };

    window.prevSlide = function() {
        let prevIdx = state.currentSlideIndex - 1;
        if (prevIdx < 1) prevIdx = 4;
        renderPhotoSlideshow(prevIdx);
    };

    window.goToSlide = function(index) {
        renderPhotoSlideshow(index);
    };

    function startSlideshowAutoPlay() {
        if (state.slideshowTimer) clearInterval(state.slideshowTimer);

        let slideCount = 1;
        state.slideshowTimer = setInterval(() => {
            slideCount++;
            let nextIdx = state.currentSlideIndex + 1;
            if (nextIdx > 4) nextIdx = 1;
            renderPhotoSlideshow(nextIdx);

            // Stop slideshow loop after cycling through all photos 4 times
            if (slideCount >= 12) {
                clearInterval(state.slideshowTimer);
            }
        }, 3500); // 3.5 seconds per photo slide
    }

    // -------------------------------------------------------------------------
    // 6. VIDEO RENDER & AUTO-PLAY LOGIC
    // -------------------------------------------------------------------------
    function renderVideoPlayer() {
        if (!videoContainer) return;
        videoContainer.innerHTML = '';

        const vidUrl = state.customVideoSrc || state.config.videoUrl;

        if (vidUrl) {
            const youtubeEmbed = getYouTubeEmbedUrl(vidUrl);
            if (youtubeEmbed) {
                videoContainer.innerHTML = `<iframe id="videoIframe" src="${youtubeEmbed}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
                return;
            } else {
                videoContainer.innerHTML = `<video id="videoElement" src="${vidUrl}" controls class="w-full h-full object-cover"></video>`;
                return;
            }
        }

        // Fallback placeholder video
        videoContainer.innerHTML = `
            <div class="video-placeholder-box">
                <div class="video-play-btn" onclick="openEditModal()">▶</div>
                <h3 style="font-size: 1.2rem; font-weight: 600;">Add Special Birthday Video Greeting 🎥</h3>
                <p style="font-size: 0.85rem; opacity: 0.85; max-width: 420px;">
                    Aap YouTube Video Link, Video File ya URL Add kar sakte hain!
                </p>
                <button onclick="openEditModal()" class="upload-overlay-btn" style="margin-top: 10px;">
                    🎬 Add / Change Video
                </button>
            </div>
        `;
    }

    function playVideoGreeting() {
        const videoElement = document.getElementById('videoElement');
        if (videoElement) {
            videoElement.play().catch(err => console.log('Video autoplay blocked:', err));
        }
    }

    function getYouTubeEmbedUrl(url) {
        if (!url) return null;
        const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|shorts\/|watch\?v=|\&v=)([^#\&\?]*).*/;
        const match = url.match(regExp);
        if (match && match[2].length === 11) {
            return `https://www.youtube.com/embed/${match[2]}?autoplay=1&rel=0`;
        }
        return null;
    }

    window.handleVideoSelect = function(event) {
        const file = event.target.files[0];
        if (file) {
            state.customVideoSrc = URL.createObjectURL(file);
            renderVideoPlayer();
            showToast('Video File loaded successfully! 🎥');
        }
    };

    // -------------------------------------------------------------------------
    // 7. PHOTO GALLERY GRID
    // -------------------------------------------------------------------------
    function renderPhotoGallery() {
        if (!photoGrid) return;
        photoGrid.innerHTML = '';

        const defaultSlotNames = ["Memory #1 📸", "Memory #2 ✨", "Memory #3 🌟", "Memory #4 💕"];

        for (let i = 1; i <= 4; i++) {
            const card = document.createElement('div');
            card.className = 'polaroid-card';
            
            const userImg = state.userPhotos[i];
            
            let photoMarkup = '';
            if (userImg) {
                photoMarkup = `<img src="${userImg}" class="photo-img" alt="Memory ${i}">`;
            } else {
                photoMarkup = `
                    <div class="photo-placeholder">
                        <span class="photo-placeholder-icon">📸</span>
                        <div class="photo-placeholder-text">
                            <strong>Photo Frame #${i}</strong><br>
                            Click to upload
                        </div>
                    </div>
                `;
            }

            card.innerHTML = `
                <div class="photo-wrapper" onclick="triggerPhotoUpload(${i})">
                    ${photoMarkup}
                </div>
                <div class="polaroid-caption">${defaultSlotNames[i-1]}</div>
                <button class="upload-overlay-btn" onclick="triggerPhotoUpload(${i})">
                    📷 ${userImg ? 'Change Photo' : 'Upload Photo'}
                </button>
            `;

            photoGrid.appendChild(card);
        }
    }

    window.triggerPhotoUpload = function(slotIndex) {
        currentPhotoSlot = slotIndex;
        if (globalPhotoInput) globalPhotoInput.click();
    };

    if (globalPhotoInput) {
        globalPhotoInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file || !currentPhotoSlot) return;

            const reader = new FileReader();
            reader.onload = (event) => {
                const rawData = event.target.result;
                compressImage(rawData, 240, 0.75, (compressedData) => {
                    state.userPhotos[currentPhotoSlot] = compressedData;
                    
                    try {
                        localStorage.setItem('birthday_custom_photos_v4', JSON.stringify(state.userPhotos));
                    } catch (err) {
                        console.warn('Storage quota limit:', err);
                    }

                    renderPhotoGallery();
                    renderPhotoSlideshow(currentPhotoSlot);
                    showToast(`Photo #${currentPhotoSlot} added! 📸`);
                });
            };
            reader.readAsDataURL(file);
        });
    }

    function compressImage(dataUrl, maxDim, quality, callback) {
        const img = new Image();
        img.crossOrigin = "Anonymous";
        img.onload = () => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            let w = img.width;
            let h = img.height;

            if (w > maxDim || h > maxDim) {
                if (w > h) {
                    h = Math.round((h * maxDim) / w);
                    w = maxDim;
                } else {
                    w = Math.round((w * maxDim) / h);
                    h = maxDim;
                }
            }

            canvas.width = w;
            canvas.height = h;
            ctx.drawImage(img, 0, 0, w, h);
            callback(canvas.toDataURL('image/jpeg', quality));
        };
        img.onerror = () => callback(dataUrl);
        img.src = dataUrl;
    }

    // -------------------------------------------------------------------------
    // 8. COUNTDOWN TIMER ENGINE
    // -------------------------------------------------------------------------
    function updateCountdown() {
        const hoursEl = document.getElementById('hours');
        const minsEl = document.getElementById('mins');
        const secsEl = document.getElementById('secs');

        if (!hoursEl || !minsEl || !secsEl) return;

        let targetDate;
        if (state.config.birthdayDate) {
            targetDate = new Date(state.config.birthdayDate + 'T00:00:00');
        } else {
            const now = new Date();
            targetDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
        }

        const now = new Date();
        let diff = targetDate - now;

        if (diff <= 0) {
            hoursEl.innerText = '00';
            minsEl.innerText = '00';
            secsEl.innerText = '00';
            return;
        }

        const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
        const m = Math.floor((diff / (1000 * 60)) % 60);
        const s = Math.floor((diff / 1000) % 60);

        hoursEl.innerText = String(h).padStart(2, '0');
        minsEl.innerText = String(m).padStart(2, '0');
        secsEl.innerText = String(s).padStart(2, '0');
    }

    setInterval(updateCountdown, 1000);

    // -------------------------------------------------------------------------
    // 9. CANDLE BLOWING & GIFT UNBOXING
    // -------------------------------------------------------------------------
    window.extinguishCandle = function(element) {
        element.classList.add('extinguished');
        launchConfetti(2500);
        playAudioChime();
        showToast('Wish requested! 🌟');
    };

    window.blowAllCandles = function() {
        const candles = document.querySelectorAll('.candle');
        candles.forEach(c => c.classList.add('extinguished'));
        launchConfetti(4000);
        playAudioChime();
        showToast('All candles blown out! Happy Birthday! 🎂✨');
    };

    if (blowCandlesBtn) {
        blowCandlesBtn.addEventListener('click', blowAllCandles);
    }

    if (giftBoxWrapper) {
        giftBoxWrapper.addEventListener('click', () => {
            if (giftBox) giftBox.classList.toggle('opened');
            
            setTimeout(() => {
                if (letterCard) {
                    letterCard.style.display = 'block';
                    letterCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
                launchConfetti(3500);
                playAudioChime();
            }, 350);
        });
    }

    // -------------------------------------------------------------------------
    // 10. AUDIO SOUND PLAYER ENGINE
    // -------------------------------------------------------------------------
    window.handleAudioSelect = function(event) {
        const file = event.target.files[0];
        if (file) {
            state.customAudioUrl = URL.createObjectURL(file);
            if (bgAudio) bgAudio.src = state.customAudioUrl;
            showToast('Custom Audio loaded! Press 🎵 Play Music to listen.');
        }
    };

    function playMusicTrack(forcePlay = false) {
        if (!bgAudio) return;

        if (forcePlay || !state.isAudioPlaying) {
            const srcToPlay = state.customAudioUrl || state.config.musicSrc;
            if (srcToPlay) {
                bgAudio.src = srcToPlay;
                bgAudio.play().then(() => {
                    state.isAudioPlaying = true;
                    if (musicIcon) musicIcon.innerText = "🔊";
                    if (musicText) musicText.innerText = "Pause Music";
                }).catch(() => {
                    playSynthMelody();
                });
            } else {
                playSynthMelody();
            }
        } else {
            bgAudio.pause();
            state.isAudioPlaying = false;
            if (musicIcon) musicIcon.innerText = "🎵";
            if (musicText) musicText.innerText = "Play Music";
        }
    }

    window.toggleMusic = function(forcePlay = false) {
        playMusicTrack(forcePlay);
    };

    function playAudioChime() {
        try {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (!AudioCtx) return;
            const ctx = new AudioCtx();
            const notes = [523.25, 659.25, 783.99, 1046.50];
            
            notes.forEach((freq, idx) => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.frequency.value = freq;
                osc.type = 'sine';
                
                gain.gain.setValueAtTime(0.12, ctx.currentTime + idx * 0.1);
                gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.1 + 0.4);
                
                osc.connect(gain);
                gain.connect(ctx.destination);
                
                osc.start(ctx.currentTime + idx * 0.1);
                osc.stop(ctx.currentTime + idx * 0.1 + 0.45);
            });
        } catch(e) {}
    }

    function playSynthMelody() {
        try {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (!AudioCtx) return;
            const ctx = new AudioCtx();
            
            const melody = [
                { f: 261.63, d: 0.35 }, { f: 261.63, d: 0.35 }, { f: 293.66, d: 0.6 },
                { f: 261.63, d: 0.6 }, { f: 349.23, d: 0.6 }, { f: 329.63, d: 1.0 }
            ];

            let time = ctx.currentTime;
            melody.forEach(note => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = 'triangle';
                osc.frequency.value = note.f;

                gain.gain.setValueAtTime(0.18, time);
                gain.gain.exponentialRampToValueAtTime(0.001, time + note.d);

                osc.connect(gain);
                gain.connect(ctx.destination);

                osc.start(time);
                osc.stop(time + note.d);
                time += note.d + 0.05;
            });

            state.isAudioPlaying = true;
            if (musicIcon) musicIcon.innerText = "🎶";
            if (musicText) musicText.innerText = "Playing Melody";

            setTimeout(() => {
                state.isAudioPlaying = false;
                if (musicIcon) musicIcon.innerText = "🎵";
                if (musicText) musicText.innerText = "Play Music";
            }, (time - ctx.currentTime) * 1000);

            showToast('Playing Birthday Melody 🎶');
        } catch (e) {
            showToast('Please select an MP3 audio file to play music!');
        }
    }

    // -------------------------------------------------------------------------
    // 11. CLEAN SHORT URL ENCODER & DECODER SYSTEM FOR WHATSAPP LINK
    // -------------------------------------------------------------------------
    function generateCleanWishUrl(overrideData) {
        const data = overrideData || getFormDataFromModal();
        const params = new URLSearchParams();

        if (data.name) params.set('n', data.name);
        if (data.sender) params.set('from', data.sender);
        if (data.subtitle) params.set('sub', data.subtitle);
        if (data.date) params.set('date', data.date);
        if (data.secret) params.set('msg', data.secret);
        if (data.videoUrl) params.set('vid', data.videoUrl);

        const baseUrl = window.location.href.split('?')[0].split('#')[0];
        return `${baseUrl}?${params.toString()}`;
    }

    function parseWishFromUrl() {
        try {
            const urlParams = new URLSearchParams(window.location.search);
            const hash = window.location.hash.substring(1);
            const hashParams = new URLSearchParams(hash);

            const getParam = (k) => urlParams.get(k) || hashParams.get(k);

            const name = getParam('n') || getParam('name');
            const sender = getParam('from') || getParam('sender');
            const subtitle = getParam('sub') || getParam('subtitle');
            const date = getParam('date');
            const msg = getParam('msg') || getParam('letter');
            const vid = getParam('vid') || getParam('video');
            const mus = getParam('mus') || getParam('music');

            if (name || sender || msg) {
                const photos = {};
                for (let i = 1; i <= 4; i++) {
                    const p = getParam(`p${i}`);
                    if (p) photos[i] = p;
                }

                return {
                    name: name || 'Friend',
                    sender: sender || '',
                    subTitle: subtitle || `A special birthday surprise created by ${sender || 'a friend'}!`,
                    birthdayDate: date || '',
                    letter: {
                        title: "A Special Secret Letter 💌",
                        body: msg || 'Happy Birthday! Today is all about celebrating you and all the amazing moments we share.',
                        closing: sender ? `With love from ${sender} ❤️` : 'With lots of love ❤️'
                    },
                    videoUrl: vid || '',
                    musicSrc: mus || '',
                    photos: photos
                };
            }
        } catch(e) {
            console.error('URL parse error:', e);
        }
        return null;
    }

    // -------------------------------------------------------------------------
    // 12. WHATSAPP SHARE & COPY LINK ACTIONS
    // -------------------------------------------------------------------------
    window.shareOnWhatsApp = function() {
        const currentData = getFormDataFromModal();
        const shareUrl = generateCleanWishUrl(currentData);
        
        const birthdayName = currentData.name || state.config.name || 'Friend';
        const senderName = currentData.sender || state.config.sender || '';
        
        let msgText = `Hey ${birthdayName}! 🥳 `;
        if (senderName) {
            msgText += `${senderName} has created a special Birthday Surprise website just for you! 💖\n\nClick to open your surprise:\n${shareUrl}`;
        } else {
            msgText += `I created a special Birthday Surprise website just for you! 💖\n\nClick to open your surprise:\n${shareUrl}`;
        }

        const encodedMsg = encodeURIComponent(msgText);
        window.open(`https://api.whatsapp.com/send?text=${encodedMsg}`, '_blank');
    };

    window.copyWishLink = function() {
        const currentData = getFormDataFromModal();
        const shareUrl = generateCleanWishUrl(currentData);

        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(shareUrl).then(() => {
                showToast('Short Shareable Link copied to clipboard! 🚀');
            }).catch(() => {
                fallbackCopy(shareUrl);
            });
        } else {
            fallbackCopy(shareUrl);
        }
    };

    function fallbackCopy(text) {
        const tempInput = document.createElement('input');
        tempInput.value = text;
        document.body.appendChild(tempInput);
        tempInput.select();
        document.execCommand('copy');
        document.body.removeChild(tempInput);
        showToast('Short Shareable Link copied to clipboard! 🚀');
    }

    function getFormDataFromModal() {
        const name = inputName ? inputName.value.trim() : state.config.name;
        const sender = inputSender ? inputSender.value.trim() : state.config.sender;
        const subtitle = inputSubtitle ? inputSubtitle.value.trim() : state.config.subTitle;
        const date = inputDate ? inputDate.value : state.config.birthdayDate;
        const secret = inputSecret ? inputSecret.value.trim() : (state.config.letter ? state.config.letter.body : '');
        const vid = inputVideo ? inputVideo.value.trim() : state.config.videoUrl;

        return {
            name: name || 'Alex',
            sender: sender || '',
            subtitle: subtitle || 'Today is all about celebrating YOU!',
            date: date || new Date().toISOString().split('T')[0],
            secret: secret || '',
            letter: {
                title: "A Special Secret Letter 💌",
                body: secret || '',
                closing: sender ? `With love from ${sender} ❤️` : 'With lots of love ❤️'
            },
            videoUrl: vid || '',
            photos: state.userPhotos
        };
    }

    // -------------------------------------------------------------------------
    // 13. EDIT MODAL WINDOW CONTROLS
    // -------------------------------------------------------------------------
    window.openEditModal = function() {
        if (inputName) inputName.value = state.config.name || '';
        if (inputSender) inputSender.value = state.config.sender || '';
        if (inputSubtitle) inputSubtitle.value = state.config.subTitle || '';
        if (inputDate) inputDate.value = state.config.birthdayDate || '';
        if (inputSecret) inputSecret.value = state.config.letter ? state.config.letter.body : '';
        if (inputVideo) inputVideo.value = state.config.videoUrl || '';

        if (editModal) editModal.classList.add('active');
    };

    window.closeEditModal = function() {
        if (editModal) editModal.classList.remove('active');
    };

    if (openEditBtn) openEditBtn.addEventListener('click', openEditModal);
    if (openEditBtnHero) openEditBtnHero.addEventListener('click', openEditModal);
    if (closeEditBtn) closeEditBtn.addEventListener('click', closeEditModal);

    if (editModal) {
        editModal.addEventListener('click', (e) => {
            if (e.target === editModal) closeEditModal();
        });
    }

    window.applyCustomization = function() {
        const formData = getFormDataFromModal();

        state.config.name = formData.name;
        state.config.sender = formData.sender;
        state.config.subTitle = formData.subtitle;
        state.config.birthdayDate = formData.date;
        state.config.letter = formData.letter;
        state.config.videoUrl = formData.videoUrl;

        try {
            localStorage.setItem('birthday_custom_config_v4', JSON.stringify(state.config));
        } catch(e) {}

        renderApp();
        closeEditModal();
        launchConfetti(3000);
        showToast('Wish updated & preview ready! ✨');
    };

    window.resetCustomization = function() {
        if (confirm("Reset to default settings?")) {
            localStorage.removeItem('birthday_custom_config_v4');
            localStorage.removeItem('birthday_custom_photos_v4');
            window.location.href = window.location.pathname;
        }
    };

    // -------------------------------------------------------------------------
    // 14. CONFETTI & BALLOONS ANIMATION ENGINE
    // -------------------------------------------------------------------------
    window.launchConfetti = function(durationMs = 3500) {
        if (typeof confetti === 'function') {
            confetti({
                particleCount: 130,
                spread: 90,
                origin: { y: 0.6 }
            });
            return;
        }

        const canvas = document.getElementById('confetti-canvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');

        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;

        const confettiColors = ['#D88394', '#D4AF37', '#FF85A1', '#FFB6C1', '#F5EAE0', '#A3485E'];
        const particles = [];

        for (let i = 0; i < 110; i++) {
            particles.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height - canvas.height,
                size: Math.random() * 8 + 4,
                color: confettiColors[Math.floor(Math.random() * confettiColors.length)],
                speedY: Math.random() * 3 + 2,
                speedX: Math.random() * 2 - 1,
                rotation: Math.random() * 360,
                rotationSpeed: Math.random() * 6 - 3
            });
        }

        let startTime = Date.now();
        function animate() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            let hasActive = false;

            particles.forEach(p => {
                p.y += p.speedY;
                p.x += p.speedX;
                p.rotation += p.rotationSpeed;

                ctx.save();
                ctx.translate(p.x, p.y);
                ctx.rotate((p.rotation * Math.PI) / 180);
                ctx.fillStyle = p.color;
                ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
                ctx.restore();

                if (p.y < canvas.height) hasActive = true;
            });

            if (Date.now() - startTime < durationMs || hasActive) {
                requestAnimationFrame(animate);
            } else {
                ctx.clearRect(0, 0, canvas.width, canvas.height);
            }
        }
        animate();
    };

    function createBalloons() {
        const container = document.getElementById('balloonContainer');
        if (!container) return;

        const colors = ['#FFB6C1', '#FFE4E1', '#E6E6FA', '#FFF0F5', '#F0E68C', '#D88394'];
        
        for (let i = 0; i < 14; i++) {
            const balloon = document.createElement('div');
            balloon.className = 'balloon';
            balloon.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
            balloon.style.left = `${Math.random() * 95}%`;
            balloon.style.animationDuration = `${12 + Math.random() * 10}s`;
            balloon.style.animationDelay = `${Math.random() * 8}s`;
            container.appendChild(balloon);
        }
    }
    createBalloons();

    // -------------------------------------------------------------------------
    // 15. TOAST UTILITY
    // -------------------------------------------------------------------------
    window.showToast = function(message) {
        const container = document.getElementById('toastContainer');
        if (!container) return;

        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.innerHTML = `<span>✨</span> <span>${message}</span>`;

        container.appendChild(toast);
        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateX(100%)';
            toast.style.transition = 'all 0.4s ease';
            setTimeout(() => toast.remove(), 400);
        }, 3200);
    };

    // -------------------------------------------------------------------------
    // 16. INITIAL LAUNCH & AUTOPLAY SURPRISE
    // -------------------------------------------------------------------------
    renderApp();

    if (state.isSharedView) {
        // Automatically start the cinematic automated journey on link open!
        setTimeout(() => {
            startAutomatedSurpriseJourney();
        }, 600);
    }
});
