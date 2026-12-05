(() => {
    const unlockAt = new Date(2026, 11, 21, 0, 0, 0, 0).getTime();
    const localHosts = new Set(['localhost', '127.0.0.1', '::1']);
    const isLocalPreview = new URLSearchParams(window.location.search).get('preview') === '1'
        && localHosts.has(window.location.hostname);
    const cinematic = document.getElementById('chapterFourCinematic');
    const cinematicAudio = document.getElementById('chapterFourCinematicAudio');
    const christmasAudio = document.getElementById('chapterFourChristmasAudio');
    const wishAudio = document.getElementById('chapterFourWishAudio');
    const cinematicStatus = document.getElementById('chapterFourCinematicStatus');
    const cinematicAudioButton = document.getElementById('chapterFourCinematicAudioButton');
    const countdown = {
        days: document.getElementById('chapterUnlockDays'),
        hours: document.getElementById('chapterUnlockHours'),
        minutes: document.getElementById('chapterUnlockMinutes'),
        seconds: document.getElementById('chapterUnlockSeconds')
    };
    const treePreview = document.getElementById('treePreview');

    if (!isLocalPreview && Date.now() < unlockAt) {
        let unlockInterval = null;
        const cinematicTracks = [
            { audio: cinematicAudio, title: 'Alegremos Corazones', startAt: 0 },
            { audio: christmasAudio, title: 'Salvemos hoy la Navidad', startAt: 0 },
            { audio: wishAudio, title: 'Mi deseo eres tú', startAt: 49 }
        ];
        let currentCinematicTrack = null;

        function reportAudioError(track, title, error) {
            if (cinematic.hidden) return;
            cinematicStatus.textContent = error && error.name === 'NotAllowedError'
                ? 'El navegador necesita permiso para la música. Toca el botón para iniciarla.'
                : `No se pudo reproducir «${title}». Comprueba que el audio esté en la carpeta audios.`;
            cinematicStatus.hidden = false;
            cinematicAudioButton.hidden = false;
            console.error(`Error al reproducir «${title}».`, error || track.error);
        }

        function startCinematicTrack() {
            const { audio, title } = currentCinematicTrack;
            audio.loop = false;
            cinematicTracks.forEach(({ audio: otherAudio }) => {
                if (otherAudio !== audio) {
                    otherAudio.pause();
                    otherAudio.currentTime = 0;
                }
            });
            audio.play().then(() => {
                cinematicStatus.hidden = true;
                cinematicAudioButton.hidden = true;
            }).catch(error => reportAudioError(audio, title, error));
        }

        function startRandomCinematicTrack() {
            const candidates = cinematicTracks.filter(track => track !== currentCinematicTrack);
            currentCinematicTrack = candidates[Math.floor(Math.random() * candidates.length)];
            currentCinematicTrack.audio.currentTime = currentCinematicTrack.startAt;
            startCinematicTrack();
        }

        cinematicTracks.forEach(({ audio, title }) => {
            audio.addEventListener('ended', () => {
                if (currentCinematicTrack.audio === audio) startRandomCinematicTrack();
            });
            audio.addEventListener('error', () => {
                reportAudioError(audio, title, audio.error);
            });
        });
        cinematicAudioButton.addEventListener('click', startCinematicTrack);

        function updateUnlockCountdown() {
            const remainingMilliseconds = unlockAt - Date.now();
            if (remainingMilliseconds <= 0) {
                if (unlockInterval !== null) window.clearInterval(unlockInterval);
                window.location.reload();
                return;
            }

            const remainingSeconds = Math.ceil(remainingMilliseconds / 1000);
            const days = Math.floor(remainingSeconds / 86400);
            const hours = Math.floor((remainingSeconds / 3600) % 24);
            const minutes = Math.floor((remainingSeconds / 60) % 60);
            const seconds = remainingSeconds % 60;
            countdown.days.textContent = String(days);
            countdown.hours.textContent = String(hours).padStart(2, '0');
            countdown.minutes.textContent = String(minutes).padStart(2, '0');
            countdown.seconds.textContent = String(seconds).padStart(2, '0');
        }

        function syncUnlockCountdown() {
            if (document.hidden) {
                if (unlockInterval !== null) {
                    window.clearInterval(unlockInterval);
                    unlockInterval = null;
                }
                return;
            }

            updateUnlockCountdown();
            if (Date.now() < unlockAt && unlockInterval === null) {
                unlockInterval = window.setInterval(updateUnlockCountdown, 1000);
            }
        }

        document.addEventListener('visibilitychange', syncUnlockCountdown);
        window.addEventListener('pagehide', () => {
            if (unlockInterval !== null) window.clearInterval(unlockInterval);
            cinematicTracks.forEach(({ audio }) => audio.pause());
        }, { once: true });
        cinematic.hidden = false;
        treePreview.hidden = true;
        startRandomCinematicTrack();
        syncUnlockCountdown();
        return;
    }

    cinematic.hidden = true;
    treePreview.hidden = false;
    document.title = 'Capítulo 3 · Navidad para Aleja 🎄';

    const storyCreditsFilm = document.getElementById('storyCreditsFilm');
    const storyCreditsFilmRoll = document.getElementById('storyCreditsFilmRoll');
    const storyCreditsFilmViewport = storyCreditsFilm.querySelector('.story-credits-film-viewport');
    const storyCreditsFilmSidePhotos = storyCreditsFilm.querySelectorAll('.story-credits-film-side-photo');
    const storyCreditsFilmPause = document.getElementById('storyCreditsFilmPause');
    const storyCreditsFilmAudioStatus = document.getElementById('storyCreditsFilmAudioStatus');
    const storyCreditsTracks = [
        document.getElementById('storyCreditsTrackOne'),
        document.getElementById('storyCreditsTrackTwo')
    ];
    const storyCreditsFilmThanks = document.getElementById('storyCreditsFilmThanks');
    const storyCreditsFilmFade = storyCreditsFilm.querySelector('.story-credits-film-fade');
    const storyCreditsReduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const storyCreditsFallbackDuration = 299.816054;
    const storyCreditsBrandingHoldDuration = 5000;
    let storyCreditsPaused = false;
    let storyCreditsAudioIndex = -1;
    let storyCreditsAudioFinished = false;
    let storyCreditsRollFinished = false;
    let storyCreditsPremiereTimer = null;
    let storyCreditsBrandingHoldTimer = null;

    const finishStoryCreditsRoll = () => {
        if (!storyCreditsFilm.open || storyCreditsFilm.classList.contains('is-final-centered')) return;
        storyCreditsFilmRoll.hidden = true;
        storyCreditsFilmRoll.classList.remove('is-rolling');
        storyCreditsFilm.classList.remove('is-rolling');
        storyCreditsFilmPause.hidden = true;
        storyCreditsFilm.focus();
        storyCreditsFilm.append(storyCreditsFilmThanks);
        storyCreditsFilm.classList.add('is-final-centered');
        storyCreditsBrandingHoldTimer = window.setTimeout(() => {
            storyCreditsBrandingHoldTimer = null;
            if (storyCreditsFilm.open) storyCreditsFilm.classList.add('is-fading');
        }, storyCreditsBrandingHoldDuration);
    };
    const updateStoryCreditsCompletion = () => {
        if (!storyCreditsFilm.open) return;
        if (storyCreditsReduceMotion && !storyCreditsRollFinished) {
            const phraseBounds = storyCreditsFilmThanks.getBoundingClientRect();
            storyCreditsRollFinished = phraseBounds.top + phraseBounds.height / 2 <= window.innerHeight / 2;
        }
        if (storyCreditsAudioFinished && storyCreditsRollFinished) finishStoryCreditsRoll();
    };
    const showStoryCreditsAudioError = (message, error) => {
        storyCreditsFilmAudioStatus.textContent = message;
        storyCreditsFilmAudioStatus.hidden = false;
        console.error(message, error || new Error(message));
    };
    const getStoryCreditsTrackDuration = audio => {
        if (Number.isFinite(audio.duration) && audio.duration > 0) return Promise.resolve(audio.duration);
        return new Promise(resolve => {
            const handleMetadata = () => {
                audio.removeEventListener('error', handleError);
                resolve(audio.duration);
            };
            const handleError = () => {
                audio.removeEventListener('loadedmetadata', handleMetadata);
                resolve(Number.NaN);
            };
            audio.addEventListener('loadedmetadata', handleMetadata, { once: true });
            audio.addEventListener('error', handleError, { once: true });
            if (audio.networkState === HTMLMediaElement.NETWORK_EMPTY) audio.load();
        });
    };
    const startStoryCreditsRoll = async durationsPromise => {
        const durations = await durationsPromise;
        if (!storyCreditsFilm.open) return;
        const hasValidDurations = durations.every(duration => Number.isFinite(duration) && duration > 0);
        const totalDuration = hasValidDurations
            ? durations.reduce((sum, duration) => sum + duration, 0)
            : storyCreditsFallbackDuration;
        if (!hasValidDurations) {
            showStoryCreditsAudioError(
                'No se pudo leer la duración de las dos canciones. Los créditos usarán una duración aproximada de cinco minutos.'
            );
        }
        storyCreditsFilmRoll.style.setProperty('--story-credits-roll-duration', `${totalDuration.toFixed(3)}s`);
        const sidePhotoStarts = [0.06, 0.21, 0.36, 0.51, 0.66, 0.81];
        storyCreditsFilmSidePhotos.forEach((photo, index) => {
            photo.style.setProperty('--story-credits-photo-duration', `${(totalDuration / 7).toFixed(3)}s`);
            photo.style.setProperty('--story-credits-photo-delay', `${(totalDuration * sidePhotoStarts[index]).toFixed(3)}s`);
        });
        const finalPhraseCenter = storyCreditsFilmThanks.offsetTop + storyCreditsFilmThanks.offsetHeight / 2;
        const finalPhraseOffset = window.innerHeight / 2 - finalPhraseCenter;
        storyCreditsFilmRoll.style.setProperty('--story-credits-roll-end', `${finalPhraseOffset}px`);
        storyCreditsFilmRoll.style.animationPlayState = storyCreditsPaused ? 'paused' : 'running';
        void storyCreditsFilmRoll.offsetWidth;
        storyCreditsFilm.classList.add('is-rolling');
        storyCreditsFilmRoll.classList.add('is-rolling');
        void playStoryCreditsTrack(0);
    };
    const playStoryCreditsTrack = index => {
        const audio = storyCreditsTracks[index];
        storyCreditsAudioIndex = index;
        return audio.play().then(() => true).catch(error => {
            if (error && error.name === 'AbortError' && storyCreditsPaused) return false;
            storyCreditsAudioIndex = -1;
            storyCreditsAudioFinished = true;
            showStoryCreditsAudioError(
                'No se pudo reproducir la música de los créditos. La animación seguirá y podrás leerlos hasta el final.',
                error
            );
            updateStoryCreditsCompletion();
            return false;
        });
    };

    storyCreditsTracks.forEach((audio, index) => {
        audio.addEventListener('ended', () => {
            if (!storyCreditsFilm.open || storyCreditsAudioIndex !== index) return;
            if (index + 1 < storyCreditsTracks.length) {
                playStoryCreditsTrack(index + 1);
                return;
            }
            storyCreditsAudioIndex = -1;
            storyCreditsAudioFinished = true;
            updateStoryCreditsCompletion();
        });
        audio.addEventListener('error', () => {
            if (!storyCreditsFilm.open || storyCreditsAudioIndex !== index) return;
            storyCreditsAudioIndex = -1;
            storyCreditsAudioFinished = true;
            showStoryCreditsAudioError(
                `No se pudo cargar la canción ${index + 1} de los créditos. La animación seguirá y podrás leerlos hasta el final.`,
                audio.error
            );
            updateStoryCreditsCompletion();
        });
    });
    storyCreditsFilmRoll.addEventListener('animationend', event => {
        if (event.animationName !== 'story-credits-film-roll-up') return;
        storyCreditsRollFinished = true;
        updateStoryCreditsCompletion();
    });
    storyCreditsFilmViewport.addEventListener('scroll', updateStoryCreditsCompletion, { passive: true });

    const resetStoryCreditsAudio = () => {
        storyCreditsTracks.forEach(audio => {
            audio.pause();
            audio.currentTime = 0;
        });
        storyCreditsAudioIndex = -1;
        storyCreditsAudioFinished = false;
        storyCreditsFilmAudioStatus.hidden = true;
        storyCreditsFilmAudioStatus.textContent = '';
        storyCreditsFilm.classList.remove('is-rolling');
    };

    document.getElementById('storyCreditsPlay').addEventListener('click', () => {
        if (storyCreditsFilm.open) return;
        if (storyCreditsPremiereTimer !== null) {
            window.clearTimeout(storyCreditsPremiereTimer);
            storyCreditsPremiereTimer = null;
        }
        if (storyCreditsBrandingHoldTimer !== null) {
            window.clearTimeout(storyCreditsBrandingHoldTimer);
            storyCreditsBrandingHoldTimer = null;
        }
        resetStoryCreditsAudio();
        storyCreditsPaused = false;
        storyCreditsRollFinished = false;
        storyCreditsFilmPause.hidden = true;
        storyCreditsFilmPause.textContent = 'Pausar créditos ⏸';
        storyCreditsFilmPause.setAttribute('aria-pressed', 'false');
        storyCreditsFilmRoll.hidden = false;
        storyCreditsFilmRoll.append(storyCreditsFilmThanks);
        storyCreditsFilmRoll.style.animationPlayState = '';
        storyCreditsFilm.classList.remove('is-paused');
        storyCreditsFilm.classList.remove('is-fading');
        storyCreditsFilm.classList.remove('is-final-centered');
        storyCreditsFilmRoll.classList.remove('is-rolling');
        void storyCreditsFilm.offsetWidth;
        storyCreditsFilm.showModal();
        storyCreditsFilm.focus({ preventScroll: true });
        storyCreditsFilmViewport.scrollTop = 0;
        storyCreditsFilm.classList.add('is-premiering');
        document.documentElement.classList.add('story-credits-film-open');
        const trackDurationsPromise = Promise.all(storyCreditsTracks.map(getStoryCreditsTrackDuration));
        storyCreditsPremiereTimer = window.setTimeout(() => {
            storyCreditsPremiereTimer = null;
            if (!storyCreditsFilm.open) return;
            storyCreditsFilm.classList.remove('is-premiering');
            storyCreditsFilm.classList.add('is-premiere-transitioning');
            storyCreditsPremiereTimer = window.setTimeout(() => {
                storyCreditsPremiereTimer = null;
                if (!storyCreditsFilm.open) return;
                storyCreditsFilm.classList.remove('is-premiere-transitioning');
                storyCreditsFilmPause.hidden = false;
                void startStoryCreditsRoll(trackDurationsPromise);
            }, storyCreditsReduceMotion ? 100 : 1400);
        }, storyCreditsReduceMotion ? 100 : 5200);
    });
    storyCreditsFilmPause.addEventListener('click', () => {
        storyCreditsPaused = !storyCreditsPaused;
        storyCreditsFilmRoll.style.animationPlayState = storyCreditsPaused ? 'paused' : 'running';
        storyCreditsFilm.classList.toggle('is-paused', storyCreditsPaused);
        storyCreditsFilmPause.textContent = storyCreditsPaused ? 'Reanudar créditos ▶' : 'Pausar créditos ⏸';
        storyCreditsFilmPause.setAttribute('aria-pressed', String(storyCreditsPaused));
        const currentAudio = storyCreditsTracks[storyCreditsAudioIndex];
        if (storyCreditsPaused) {
            if (currentAudio) currentAudio.pause();
        } else if (currentAudio && !storyCreditsAudioFinished) {
            playStoryCreditsTrack(storyCreditsAudioIndex);
        }
    });
    storyCreditsFilmFade.addEventListener('animationend', event => {
        if (event.animationName !== 'story-credits-film-fade-dark' || !storyCreditsFilm.open) return;
        window.location.href = 'index.html?capitulos=1';
    });
    storyCreditsFilm.addEventListener('close', () => {
        if (storyCreditsPremiereTimer !== null) {
            window.clearTimeout(storyCreditsPremiereTimer);
            storyCreditsPremiereTimer = null;
        }
        if (storyCreditsBrandingHoldTimer !== null) {
            window.clearTimeout(storyCreditsBrandingHoldTimer);
            storyCreditsBrandingHoldTimer = null;
        }
        storyCreditsPaused = true;
        resetStoryCreditsAudio();
        storyCreditsPaused = false;
        storyCreditsFilm.classList.remove('is-premiering');
        storyCreditsFilmPause.hidden = false;
        storyCreditsFilmPause.textContent = 'Pausar créditos ⏸';
        storyCreditsFilmPause.setAttribute('aria-pressed', 'false');
        storyCreditsFilmRoll.style.animationPlayState = '';
        storyCreditsFilm.classList.remove('is-paused');
        document.documentElement.classList.remove('story-credits-film-open');
    });
    storyCreditsFilm.addEventListener('cancel', event => {
        event.preventDefault();
    });

    const storyStartDate = new Date('2026-08-21T00:00:00');
    const anniversaryCounter = [
        document.getElementById('days-four-month'),
        document.getElementById('hours-four-month'),
        document.getElementById('minutes-four-month'),
        document.getElementById('seconds-four-month')
    ];

    function updateAnniversaryCounter() {
        const elapsed = Date.now() - storyStartDate.getTime();
        const safeElapsed = Math.max(0, elapsed);
        const values = [
            Math.floor(safeElapsed / 86400000),
            Math.floor(safeElapsed / 3600000) % 24,
            Math.floor(safeElapsed / 60000) % 60,
            Math.floor(safeElapsed / 1000) % 60
        ];

        anniversaryCounter.forEach((unit, index) => {
            unit.textContent = String(values[index]).padStart(2, '0');
        });
    }

    let anniversaryInterval = null;
    function syncAnniversaryCounter() {
        updateAnniversaryCounter();
        if (!document.hidden && anniversaryInterval === null) {
            anniversaryInterval = window.setInterval(updateAnniversaryCounter, 1000);
        } else if (document.hidden && anniversaryInterval !== null) {
            window.clearInterval(anniversaryInterval);
            anniversaryInterval = null;
        }
    }

    document.addEventListener('visibilitychange', syncAnniversaryCounter);
    syncAnniversaryCounter();

    const yearRewindProgress = document.getElementById('yearRewindProgress');
    const yearRewindFinale = document.getElementById('yearRewindFinale');
    const completedYearRewindStops = new Set();

    function completeYearRewindStop(stop) {
        completedYearRewindStops.add(stop);
        yearRewindProgress.textContent = `${completedYearRewindStops.size} de 3 paradas completadas`;
        if (completedYearRewindStops.size === 3) yearRewindFinale.hidden = false;
    }

    const yearRewindStarButton = document.getElementById('yearRewindStarButton');
    const yearRewindStarResult = document.getElementById('yearRewindStarResult');
    const yearRewindMemories = [
        'Desde aquella primera constelación, cada risa tuya se volvió una luz que quiero seguir cuidando.',
        'De todas mis razones favoritas, me quedo con tu sonrisa, tu forma de escuchar y la paz de estar contigo.',
        'Cada foto de aquellos primeros meses guarda lo mismo: mi lugar favorito siempre acaba siendo a tu lado.',
        'Entre cartas, estrellas y risas, el primer capítulo ya estaba lleno de regalos: poder empezar esta historia contigo.'
    ];
    let remainingYearRewindMemories = [...yearRewindMemories.keys()];

    yearRewindStarButton.addEventListener('click', () => {
        if (remainingYearRewindMemories.length === 0) {
            remainingYearRewindMemories = [...yearRewindMemories.keys()];
        }
        const memoryPosition = Math.floor(Math.random() * remainingYearRewindMemories.length);
        const [memoryIndex] = remainingYearRewindMemories.splice(memoryPosition, 1);
        yearRewindStarResult.textContent = yearRewindMemories[memoryIndex];
        yearRewindStarButton.textContent = 'Revelar otra estrella ✦';
        completeYearRewindStop('star');
    });

    const yearRewindRiddleForm = document.getElementById('yearRewindRiddleForm');
    const yearRewindAnswer = document.getElementById('yearRewindAnswer');
    const yearRewindRiddleFeedback = document.getElementById('yearRewindRiddleFeedback');
    const yearRewindLetter = document.getElementById('yearRewindLetter');

    yearRewindAnswer.addEventListener('input', () => {
        yearRewindAnswer.removeAttribute('aria-invalid');
    });
    yearRewindRiddleForm.addEventListener('submit', event => {
        event.preventDefault();
        const answer = yearRewindAnswer.value.trim()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .toLocaleUpperCase('es');

        if (answer !== 'ALEJA') {
            yearRewindAnswer.setAttribute('aria-invalid', 'true');
            yearRewindRiddleFeedback.textContent = 'Casi: son cinco letras y es la protagonista de todos nuestros capítulos. 💕';
            return;
        }

        yearRewindAnswer.setAttribute('aria-invalid', 'false');
        yearRewindRiddleFeedback.textContent = '¡La llave sigue siendo tu nombre! La carta secreta vuelve a abrirse para ti. ✨';
        yearRewindLetter.hidden = false;
        completeYearRewindStop('riddle');
    });

    const yearRewindGiftOptions = [...document.querySelectorAll('.year-rewind-gift-option')];
    const yearRewindGiftReveal = document.getElementById('yearRewindGiftReveal');
    const yearRewindGiftTitle = document.getElementById('yearRewindGiftTitle');
    const yearRewindGiftMessage = document.getElementById('yearRewindGiftMessage');
    let selectedYearRewindGift = false;

    yearRewindGiftOptions.forEach(option => {
        option.addEventListener('click', () => {
            if (selectedYearRewindGift) return;

            selectedYearRewindGift = true;
            yearRewindGiftOptions.forEach(giftOption => {
                giftOption.setAttribute('aria-pressed', String(giftOption === option));
                if (giftOption !== option) giftOption.disabled = true;
            });
            yearRewindGiftTitle.textContent = option.querySelector('strong').textContent;
            yearRewindGiftMessage.textContent = option.querySelector('.year-rewind-gift-description').textContent;
            yearRewindGiftReveal.hidden = false;
            completeYearRewindStop('gift');
        });
    });

    const yearPhotoMemoryImages = [
        { src: 'Imagenes/Imagen3.jpeg', title: 'Una postal para reírnos' },
        { src: 'Imagenes3meses/WhatsApp Image 2026-11-10 at 7.30.01 PM (2).jpeg', title: 'Una pausa para disfrutar algo rico' },
        { src: 'Imagenes3meses/WhatsApp Image 2026-11-10 at 7.30.02 PM.jpeg', title: 'Una parada en nuestro día de juegos' },
        { src: 'Imagenes3meses/WhatsApp Image 2026-11-10 at 7.30.04 PM (3).jpeg', title: 'Una selfie para reírnos en el camino' },
        { src: 'Imagenes3meses/WhatsApp Image 2026-11-10 at 7.30.00 PM (1).jpeg', title: 'Una salida nocturna' },
        { src: 'Imagenes3meses/WhatsApp Image 2026-11-10 at 7.30.05 PM.jpeg', title: 'Una de nuestras caras graciosas' },
        { src: 'Imagenes3meses/WhatsApp Image 2026-11-10 at 7.30.06 PM (1).jpeg', title: 'Una selfie al aire libre' },
        { src: 'Imagenes3meses/WhatsApp Image 2026-11-10 at 7.30.08 PM (1).jpeg', title: 'Una sonrisa en casa' }
    ];
    const yearPhotoMemoryBoard = document.getElementById('yearPhotoMemoryBoard');
    const yearPhotoMemoryStatus = document.getElementById('yearPhotoMemoryStatus');
    const yearPhotoMemoryShuffle = document.getElementById('yearPhotoMemoryShuffle');
    let yearPhotoMemoryDeck = [];
    let revealedYearPhotoCards = [];
    let matchedYearPhotoPairs = 0;
    let yearPhotoMemoryMoves = 0;
    let isYearPhotoMemoryLocked = false;
    let yearPhotoMemoryTimeout = null;

    function shuffleYearPhotoMemory() {
        if (yearPhotoMemoryTimeout !== null) {
            window.clearTimeout(yearPhotoMemoryTimeout);
            yearPhotoMemoryTimeout = null;
        }
        yearPhotoMemoryDeck = yearPhotoMemoryImages.flatMap((photo, pairIndex) => [
            { ...photo, pair: String(pairIndex) },
            { ...photo, pair: String(pairIndex) }
        ]);
        for (let index = yearPhotoMemoryDeck.length - 1; index > 0; index -= 1) {
            const randomIndex = Math.floor(Math.random() * (index + 1));
            [yearPhotoMemoryDeck[index], yearPhotoMemoryDeck[randomIndex]] = [yearPhotoMemoryDeck[randomIndex], yearPhotoMemoryDeck[index]];
        }
        revealedYearPhotoCards = [];
        matchedYearPhotoPairs = 0;
        yearPhotoMemoryMoves = 0;
        isYearPhotoMemoryLocked = false;
        yearPhotoMemoryStatus.textContent = `Encuentra las ${yearPhotoMemoryImages.length} parejas. Cada intento cuenta.`;
        yearPhotoMemoryBoard.replaceChildren();

        yearPhotoMemoryDeck.forEach((photo, index) => {
            const card = document.createElement('button');
            card.type = 'button';
            card.className = 'year-photo-memory-card';
            card.dataset.pair = photo.pair;
            card.setAttribute('aria-label', 'Revelar una postal misteriosa');
            card.setAttribute('aria-pressed', 'false');

            const image = document.createElement('img');
            image.src = photo.src;
            image.alt = '';
            image.loading = 'lazy';
            image.decoding = 'async';

            const back = document.createElement('span');
            back.className = 'year-photo-memory-back';
            back.setAttribute('aria-hidden', 'true');
            back.textContent = '✦';

            card.append(image, back);
            card.addEventListener('click', () => {
                if (isYearPhotoMemoryLocked || card.disabled || card.classList.contains('is-revealed')) return;

                card.classList.add('is-revealed');
                card.setAttribute('aria-pressed', 'true');
                card.setAttribute('aria-label', photo.title);
                revealedYearPhotoCards.push(card);

                if (revealedYearPhotoCards.length < 2) return;

                yearPhotoMemoryMoves += 1;
                const [firstCard, secondCard] = revealedYearPhotoCards;
                if (firstCard.dataset.pair === secondCard.dataset.pair) {
                    [firstCard, secondCard].forEach(matchedCard => {
                        matchedCard.classList.add('is-matched');
                        matchedCard.disabled = true;
                        matchedCard.setAttribute('aria-label', `Pareja encontrada: ${photo.title}`);
                    });
                    matchedYearPhotoPairs += 1;
                    revealedYearPhotoCards = [];
                    yearPhotoMemoryStatus.textContent = matchedYearPhotoPairs === yearPhotoMemoryImages.length
                        ? `¡Álbum completo en ${yearPhotoMemoryMoves} intentos! Todas nuestras postales encontraron su pareja. 📸`
                        : `¡Pareja encontrada! Llevas ${matchedYearPhotoPairs} de ${yearPhotoMemoryImages.length}.`;
                    return;
                }

                isYearPhotoMemoryLocked = true;
                yearPhotoMemoryStatus.textContent = 'No coinciden; guarda esas imágenes y prueba otra combinación.';
                yearPhotoMemoryTimeout = window.setTimeout(() => {
                    revealedYearPhotoCards.forEach(unmatchedCard => {
                        unmatchedCard.classList.remove('is-revealed');
                        unmatchedCard.setAttribute('aria-pressed', 'false');
                        unmatchedCard.setAttribute('aria-label', 'Revelar una postal misteriosa');
                    });
                    revealedYearPhotoCards = [];
                    isYearPhotoMemoryLocked = false;
                    yearPhotoMemoryTimeout = null;
                    yearPhotoMemoryStatus.textContent = `Parejas encontradas: ${matchedYearPhotoPairs} de ${yearPhotoMemoryImages.length}. Intentos: ${yearPhotoMemoryMoves}.`;
                }, 850);
            });
            yearPhotoMemoryBoard.append(card);
        });
    }

    yearPhotoMemoryShuffle.addEventListener('click', shuffleYearPhotoMemory);
    shuffleYearPhotoMemory();

    const yearMoviePosterForm = document.getElementById('yearMoviePosterForm');
    const yearMoviePosterTitleInput = document.getElementById('yearMoviePosterTitleInput');
    const yearMoviePosterCastInput = document.getElementById('yearMoviePosterCastInput');
    const yearMoviePosterScene = document.getElementById('yearMoviePosterScene');
    const yearMoviePosterMood = document.getElementById('yearMoviePosterMood');
    const yearMoviePosterSymbol = document.getElementById('yearMoviePosterSymbol');
    const yearMoviePosterDedicationInput = document.getElementById('yearMoviePosterDedicationInput');
    const yearMoviePosterFooterInput = document.getElementById('yearMoviePosterFooterInput');
    const yearMoviePosterDownload = document.getElementById('yearMoviePosterDownload');
    const yearMoviePoster = document.getElementById('yearMoviePoster');
    const yearMoviePosterTitle = document.getElementById('yearMoviePosterTitle');
    const yearMoviePosterCredit = document.getElementById('yearMoviePosterCredit');
    const yearMoviePosterCaption = document.getElementById('yearMoviePosterCaption');
    const yearMoviePosterMoodLabel = document.getElementById('yearMoviePosterMoodLabel');
    const yearMoviePosterEmblem = document.getElementById('yearMoviePosterEmblem');
    const yearMoviePosterDedication = document.getElementById('yearMoviePosterDedication');
    const yearMoviePosterFooter = document.getElementById('yearMoviePosterFooter');
    const yearMoviePosterStatus = document.getElementById('yearMoviePosterStatus');
    const yearMoviePosterScenes = {
        forest: {
            className: 'is-forest',
            caption: 'Un paseo bajo la nieve, luces en el cielo y mi mano encontrando la tuya.',
            colors: ['#102b29', '#315c4d', '#122923']
        },
        city: {
            className: 'is-city',
            caption: 'La ciudad brilla, la música nos encuentra y cualquier calle se vuelve nuestra.',
            colors: ['#101831', '#38315b', '#1c2136']
        },
        cabin: {
            className: 'is-cabin',
            caption: 'Una cabaña calentita, risas sin prisa y todo el invierno afuera.',
            colors: ['#5b372a', '#352d3b', '#202e30']
        },
        market: {
            className: 'is-market',
            caption: 'Entre puestos iluminados, encontramos nuestro rincón favorito para compartir.',
            colors: ['#273c34', '#763f48', '#30253a']
        }
    };
    const yearMoviePosterMoods = {
        romantic: {
            className: 'mood-romantic',
            label: 'UNA HISTORIA ROMÁNTICA',
            accent: '#ffc2d2'
        },
        adventure: {
            className: 'mood-adventure',
            label: 'AVENTURA NAVIDEÑA',
            accent: '#ffe28a'
        },
        cozy: {
            className: 'mood-cozy',
            label: 'UNA HISTORIA ACOGEDORA',
            accent: '#bce7e5'
        }
    };
    const yearMoviePosterSymbols = {
        heart: '♥',
        star: '✦',
        snowflake: '❄',
        bell: '🔔'
    };

    yearMoviePosterForm.addEventListener('submit', event => {
        event.preventDefault();
        const title = yearMoviePosterTitleInput.value.trim();
        if (!title) {
            yearMoviePosterStatus.textContent = 'Escribe un título para nuestra película antes de crear el póster.';
            yearMoviePosterTitleInput.focus();
            return;
        }
        const cast = yearMoviePosterCastInput.value.trim();
        if (!cast) {
            yearMoviePosterStatus.textContent = 'Escribe quiénes protagonizan nuestra película.';
            yearMoviePosterCastInput.focus();
            return;
        }

        const scene = yearMoviePosterScenes[yearMoviePosterScene.value];
        const mood = yearMoviePosterMoods[yearMoviePosterMood.value];
        const emblem = yearMoviePosterSymbols[yearMoviePosterSymbol.value];
        yearMoviePoster.classList.remove('is-forest', 'is-city', 'is-cabin', 'is-market', 'mood-romantic', 'mood-adventure', 'mood-cozy');
        yearMoviePoster.classList.add(scene.className, mood.className);
        yearMoviePosterTitle.textContent = title;
        yearMoviePosterCredit.textContent = `PROTAGONISTAS: ${cast.toLocaleUpperCase('es')}`;
        yearMoviePosterCaption.textContent = scene.caption;
        yearMoviePosterMoodLabel.textContent = mood.label;
        yearMoviePosterEmblem.textContent = emblem;
        yearMoviePosterDedication.textContent = yearMoviePosterDedicationInput.value.trim();
        yearMoviePosterFooter.textContent = yearMoviePosterFooterInput.value.trim().toLocaleUpperCase('es');
        yearMoviePosterStatus.textContent = `¡Póster creado! «${title}» ya tiene su propio escenario y estilo.`;
    });

    function wrapMoviePosterText(context, text, maxWidth) {
        const words = text.trim().split(/\s+/).filter(Boolean);
        const lines = [];
        let line = '';

        words.forEach(word => {
            const candidate = line ? `${line} ${word}` : word;
            if (line && context.measureText(candidate).width > maxWidth) {
                lines.push(line);
                line = word;
            } else {
                line = candidate;
            }
        });
        if (line) lines.push(line);
        return lines;
    }

    function drawMoviePosterText(context, text, x, y, options) {
        if (!text.trim()) return;

        let fontSize = options.fontSize;
        let lines = [];
        while (fontSize >= options.minimumFontSize) {
            context.font = `${options.weight} ${fontSize}px ${options.fontFamily}`;
            lines = wrapMoviePosterText(context, text, options.maxWidth);
            const widestLine = Math.max(0, ...lines.map(line => context.measureText(line).width));
            if (lines.length <= options.maxLines && widestLine <= options.maxWidth) break;
            fontSize -= 2;
        }

        context.font = `${options.weight} ${Math.max(fontSize, options.minimumFontSize)}px ${options.fontFamily}`;
        const needsTruncation = lines.length > options.maxLines
            || Math.max(0, ...lines.map(line => context.measureText(line).width)) > options.maxWidth;
        if (lines.length > options.maxLines) lines = lines.slice(0, options.maxLines);
        const lastLineIndex = lines.length - 1;
        if (needsTruncation && lastLineIndex >= 0) {
            while (lines[lastLineIndex] && context.measureText(`${lines[lastLineIndex]}…`).width > options.maxWidth) {
                lines[lastLineIndex] = lines[lastLineIndex].slice(0, -1);
            }
            lines[lastLineIndex] = `${lines[lastLineIndex]}…`;
        }

        context.fillStyle = options.color;
        context.textAlign = 'center';
        context.textBaseline = 'middle';
        lines.forEach((line, index) => {
            context.fillText(line, x, y + index * options.lineHeight);
        });
    }

    yearMoviePosterDownload.addEventListener('click', () => {
        const currentScene = Object.values(yearMoviePosterScenes)
            .find(scene => yearMoviePoster.classList.contains(scene.className));
        const currentMood = Object.values(yearMoviePosterMoods)
            .find(mood => yearMoviePoster.classList.contains(mood.className));
        if (!currentScene || !currentMood) {
            yearMoviePosterStatus.textContent = 'Crea el póster primero para poder descargarlo.';
            return;
        }

        const posterCanvas = document.createElement('canvas');
        posterCanvas.width = 900;
        posterCanvas.height = 1200;
        const context = posterCanvas.getContext('2d');
        if (!context || typeof posterCanvas.toBlob !== 'function') {
            yearMoviePosterStatus.textContent = 'Este navegador no permite preparar la descarga del póster.';
            return;
        }

        const background = context.createLinearGradient(0, 0, posterCanvas.width, posterCanvas.height);
        background.addColorStop(0, currentScene.colors[0]);
        background.addColorStop(0.54, currentScene.colors[1]);
        background.addColorStop(1, currentScene.colors[2]);
        context.fillStyle = background;
        context.fillRect(0, 0, posterCanvas.width, posterCanvas.height);

        const glow = context.createRadialGradient(450, 790, 24, 450, 790, 540);
        glow.addColorStop(0, `${currentMood.accent}55`);
        glow.addColorStop(1, `${currentMood.accent}00`);
        context.fillStyle = glow;
        context.fillRect(0, 0, posterCanvas.width, posterCanvas.height);

        context.fillStyle = 'rgba(255, 255, 255, 0.68)';
        for (let flake = 0; flake < 110; flake += 1) {
            const x = (flake * 173 + 41) % posterCanvas.width;
            const y = (flake * 239 + 97) % posterCanvas.height;
            const radius = flake % 5 === 0 ? 2.4 : 1.3;
            context.globalAlpha = flake % 3 === 0 ? 0.85 : 0.48;
            context.beginPath();
            context.arc(x, y, radius, 0, Math.PI * 2);
            context.fill();
        }
        context.globalAlpha = 1;

        context.strokeStyle = currentMood.accent;
        context.lineWidth = 3;
        context.strokeRect(28, 28, 844, 1144);
        context.strokeStyle = 'rgba(255, 242, 207, 0.45)';
        context.lineWidth = 1;
        context.strokeRect(40, 40, 820, 1120);

        context.textAlign = 'center';
        context.textBaseline = 'middle';
        context.fillStyle = 'rgba(255, 242, 207, 0.9)';
        context.font = '700 22px Arial, sans-serif';
        context.fillText('UNA HISTORIA PARA RECORDAR', 450, 93);
        context.fillStyle = currentMood.accent;
        context.font = '800 24px Arial, sans-serif';
        context.fillText(yearMoviePosterMoodLabel.textContent, 450, 157);
        context.shadowColor = `${currentMood.accent}aa`;
        context.shadowBlur = 28;
        context.font = '140px Georgia, serif';
        context.fillText(yearMoviePosterEmblem.textContent, 450, 352);
        context.shadowBlur = 0;
        context.fillStyle = 'rgba(255, 242, 207, 0.86)';
        context.font = '700 20px Arial, sans-serif';
        context.fillText(yearMoviePosterCredit.textContent, 450, 492, 760);

        drawMoviePosterText(context, yearMoviePosterTitle.textContent, 450, 604, {
            maxWidth: 760,
            fontSize: 66,
            minimumFontSize: 46,
            lineHeight: 76,
            maxLines: 2,
            weight: 600,
            fontFamily: 'Georgia, serif',
            color: '#fff4d8'
        });
        drawMoviePosterText(context, yearMoviePosterCaption.textContent, 450, 795, {
            maxWidth: 700,
            fontSize: 30,
            minimumFontSize: 25,
            lineHeight: 43,
            maxLines: 3,
            weight: 400,
            fontFamily: 'Arial, sans-serif',
            color: 'rgba(255, 248, 231, 0.92)'
        });
        drawMoviePosterText(context, yearMoviePosterDedication.textContent, 450, 1000, {
            maxWidth: 700,
            fontSize: 38,
            minimumFontSize: 30,
            lineHeight: 48,
            maxLines: 2,
            weight: 600,
            fontFamily: 'Georgia, serif',
            color: currentMood.accent
        });
        context.fillStyle = 'rgba(255, 242, 207, 0.86)';
        context.font = '700 18px Arial, sans-serif';
        if (yearMoviePosterFooter.textContent) {
            context.fillText(yearMoviePosterFooter.textContent, 450, 1125, 760);
        }

        const filename = `${yearMoviePosterTitle.textContent
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, '') || 'nuestra-pelicula'}-poster-navideno.png`;

        yearMoviePosterStatus.textContent = 'Preparando el póster para descargar…';
        posterCanvas.toBlob(blob => {
            if (!blob) {
                yearMoviePosterStatus.textContent = 'No se pudo crear el archivo PNG. Inténtalo de nuevo.';
                console.error('No se pudo convertir el póster a PNG.');
                return;
            }

            const downloadUrl = URL.createObjectURL(blob);
            const downloadLink = document.createElement('a');
            downloadLink.href = downloadUrl;
            downloadLink.download = filename;
            document.body.append(downloadLink);
            downloadLink.click();
            downloadLink.remove();
            window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 60000);
            yearMoviePosterStatus.textContent = `Descarga iniciada: ${filename}`;
        }, 'image/png');
    });

    const tree = document.getElementById('christmasTree');
    const progress = document.getElementById('treeProgress');
    const letterButton = document.getElementById('openFourMonthLetter');
    const memoryModal = document.getElementById('memoryModal');
    const letterModal = document.getElementById('fourMonthLetter');
    const ornaments = [...document.querySelectorAll('.christmas-ornament')];
    let lastModalTrigger = null;

    function openModal(modal, trigger) {
        lastModalTrigger = trigger;
        modal.hidden = false;
        document.body.classList.add('christmas-modal-open');
        modal.querySelector('.christmas-modal-close').focus();
    }

    function closeModal(modal) {
        modal.hidden = true;
        if (memoryModal.hidden && letterModal.hidden) {
            document.body.classList.remove('christmas-modal-open');
        }
        if (lastModalTrigger && lastModalTrigger.isConnected) lastModalTrigger.focus();
    }

    ornaments.forEach(ornament => {
        ornament.addEventListener('click', () => {
            if (!ornament.classList.contains('is-lit')) {
                ornament.classList.add('is-lit');
                ornament.setAttribute('aria-pressed', 'true');
            }

            const litCount = ornaments.filter(item => item.classList.contains('is-lit')).length;
            progress.textContent = litCount === ornaments.length
                ? '6 de 6 recuerdos encendidos. ¡La estrella ya brilla!'
                : `${litCount} de 6 recuerdos encendidos`;

            if (litCount === ornaments.length) {
                tree.classList.add('is-complete');
                letterButton.disabled = false;
            }

            document.getElementById('memoryModalTitle').textContent = ornament.dataset.title;
            document.getElementById('memoryModalText').textContent = ornament.dataset.message;
            openModal(memoryModal, ornament);
        });
    });

    letterButton.addEventListener('click', () => {
        if (!letterButton.disabled) openModal(letterModal, letterButton);
    });

    document.querySelectorAll('[data-close-memory]').forEach(button => {
        button.addEventListener('click', () => closeModal(memoryModal));
    });
    document.querySelectorAll('[data-close-letter]').forEach(button => {
        button.addEventListener('click', () => closeModal(letterModal));
    });

    document.addEventListener('keydown', event => {
        const activeModal = memoryModal.hidden ? (letterModal.hidden ? null : letterModal) : memoryModal;
        if (!activeModal) return;

        if (event.key === 'Escape') {
            closeModal(activeModal);
            return;
        }

        if (event.key === 'Tab') {
            const focusable = [...activeModal.querySelectorAll('button:not(:disabled)')];
            const first = focusable[0];
            const last = focusable[focusable.length - 1];
            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
        }
    });

    const lightButtons = [...document.querySelectorAll('.christmas-game-light')];
    const lightGameStatus = document.getElementById('lightGameStatus');
    const startLightGame = document.getElementById('startLightGame');
    const lightGameReward = document.getElementById('lightGameReward');
    const roundProgress = document.getElementById('lightRoundProgress');
    const roundMarkers = [...roundProgress.querySelectorAll('[data-round]')];
    const totalLightRounds = 4;
    const lightSequence = [];
    let isShowingSequence = false;
    let isSequenceReady = false;
    let isLightGameComplete = false;
    let completedLightRounds = 0;
    let nextLightIndex = 0;

    function wait(milliseconds) {
        return new Promise(resolve => window.setTimeout(resolve, milliseconds));
    }

    function createRandomSequence(length) {
        const colors = lightButtons.map(button => button.dataset.light);
        const sequence = [];

        while (sequence.length < length) {
            const previousColor = sequence[sequence.length - 1];
            const availableColors = colors.filter(color => color !== previousColor);
            sequence.push(availableColors[Math.floor(Math.random() * availableColors.length)]);
        }

        return sequence;
    }

    function updateLightRoundProgress() {
        roundMarkers.forEach(marker => {
            marker.classList.toggle('is-complete', Number(marker.dataset.round) <= completedLightRounds);
        });
        roundProgress.setAttribute('aria-label', `Rondas completadas: ${completedLightRounds} de ${totalLightRounds}`);
    }

    async function showLightSequence() {
        if (isShowingSequence || isLightGameComplete) return;

        if (lightSequence.length === 0) {
            lightSequence.push(...createRandomSequence(3 + completedLightRounds));
        }

        isShowingSequence = true;
        isSequenceReady = false;
        startLightGame.disabled = true;
        lightButtons.forEach(button => { button.disabled = true; });
        lightButtons.forEach(button => { button.classList.remove('is-active'); });
        lightGameStatus.textContent = `Ronda ${completedLightRounds + 1} de ${totalLightRounds}: observa la secuencia…`;

        for (const light of lightSequence) {
            const button = lightButtons.find(item => item.dataset.light === light);
            button.classList.add('is-active');
            await wait(430);
            button.classList.remove('is-active');
            await wait(210);
        }

        nextLightIndex = 0;
        isShowingSequence = false;
        isSequenceReady = true;
        startLightGame.disabled = false;
        startLightGame.textContent = `Repetir ronda ${completedLightRounds + 1}`;
        lightButtons.forEach(button => { button.disabled = false; });
        lightGameStatus.textContent = `Ahora repite las ${lightSequence.length} luces en el mismo orden.`;
    }

    startLightGame.addEventListener('click', showLightSequence);

    lightButtons.forEach(button => {
        button.addEventListener('click', () => {
            if (!isSequenceReady || isShowingSequence || isLightGameComplete) return;

            if (button.dataset.light !== lightSequence[nextLightIndex]) {
                isSequenceReady = false;
                nextLightIndex = 0;
                lightButtons.forEach(light => { light.disabled = true; });
                startLightGame.disabled = false;
                startLightGame.textContent = 'Volver a ver la secuencia';
                lightGameStatus.textContent = '¡Casi! Mira otra vez la misma secuencia y vuelve a intentarlo.';
                return;
            }

            nextLightIndex += 1;

            if (nextLightIndex === lightSequence.length) {
                isSequenceReady = false;
                completedLightRounds += 1;
                updateLightRoundProgress();
                lightButtons.forEach(light => {
                    light.classList.add('is-active');
                    light.disabled = true;
                });

                if (completedLightRounds === totalLightRounds) {
                    isLightGameComplete = true;
                    startLightGame.disabled = true;
                    startLightGame.textContent = 'Reto superado ✨';
                    lightGameStatus.textContent = '¡Lo lograste! Ya conoces el código secreto de nuestras luces. 🎄';
                    lightGameReward.hidden = false;
                    return;
                }

                lightSequence.length = 0;
                startLightGame.disabled = false;
                startLightGame.textContent = `Comenzar ronda ${completedLightRounds + 1} de ${totalLightRounds}`;
                lightGameStatus.textContent = `¡Ronda ${completedLightRounds} superada! La próxima secuencia tendrá ${3 + completedLightRounds} luces.`;
                window.setTimeout(() => {
                    lightButtons.forEach(light => { light.classList.remove('is-active'); });
                }, 650);
                return;
            }

            button.classList.add('is-active');
            window.setTimeout(() => button.classList.remove('is-active'), 260);
            lightGameStatus.textContent = `¡Bien! Luz ${nextLightIndex} de ${lightSequence.length}. Sigue así.`;
        });
    });

    const wishForm = document.getElementById('christmasWishForm');
    const wishInput = document.getElementById('christmasWishInput');
    const snowglobe = document.getElementById('christmasSnowglobe');
    const snowglobeWish = document.getElementById('snowglobeWish');
    const wishStatus = document.getElementById('christmasWishStatus');

    wishForm.addEventListener('submit', event => {
        event.preventDefault();
        const wish = wishInput.value.trim();
        if (!wish) {
            wishStatus.textContent = 'Escribe un deseo antes de guardarlo en la nieve.';
            wishInput.focus();
            return;
        }

        snowglobeWish.textContent = wish;
        snowglobe.classList.remove('is-shaking');
        void snowglobe.offsetWidth;
        snowglobe.classList.add('is-shaking');
        wishStatus.textContent = 'Tu deseo ya está brillando dentro de nuestra bola de nieve. ✨';
        wishInput.value = '';
    });

    const reactionDisplay = document.getElementById('reactionDisplay');
    const reactionSignal = document.getElementById('reactionSignal');
    const reactionRound = document.getElementById('reactionRound');
    const reactionButton = document.getElementById('reactionButton');
    const reactionStatus = document.getElementById('reactionStatus');
    const totalReactionRounds = 3;
    let reactionPhase = 'idle';
    let reactionRoundNumber = 1;
    let reactionTimes = [];
    let reactionTimeout = null;
    let reactionAnimationFrame = null;
    let reactionStartedAt = 0;

    function updateReactionTimer() {
        if (reactionPhase !== 'ready') {
            reactionAnimationFrame = null;
            return;
        }

        const elapsedSeconds = (performance.now() - reactionStartedAt) / 1000;
        reactionSignal.textContent = `${elapsedSeconds.toFixed(2)} s`;
        reactionAnimationFrame = window.requestAnimationFrame(updateReactionTimer);
    }

    function startReactionRound() {
        reactionPhase = 'waiting';
        reactionDisplay.classList.remove('is-ready', 'is-result');
        reactionDisplay.classList.add('is-waiting');
        reactionSignal.textContent = '🎄';
        reactionButton.textContent = 'Espera la señal…';
        reactionRound.textContent = `Ronda ${reactionRoundNumber} de ${totalReactionRounds}`;
        reactionStatus.textContent = `Ronda ${reactionRoundNumber}: espera a que aparezca la señal verde.`;

        reactionTimeout = window.setTimeout(() => {
            reactionTimeout = null;
            reactionPhase = 'ready';
            reactionDisplay.classList.remove('is-waiting');
            reactionDisplay.classList.add('is-ready');
            reactionSignal.textContent = '¡YA!';
            reactionStartedAt = performance.now();
            reactionAnimationFrame = window.requestAnimationFrame(updateReactionTimer);
            reactionButton.textContent = '¡Pulsa ahora!';
            reactionStatus.textContent = '¡Verde! Pulsa el botón ahora.';
        }, 1500 + Math.random() * 3500);
    }

    reactionButton.addEventListener('click', () => {
        if (reactionPhase === 'waiting') {
            window.clearTimeout(reactionTimeout);
            reactionTimeout = null;
            reactionPhase = 'idle';
            reactionDisplay.classList.remove('is-waiting');
            reactionDisplay.classList.add('is-result');
            reactionSignal.textContent = '⏱️';
            reactionButton.textContent = `Reintentar ronda ${reactionRoundNumber}`;
            reactionStatus.textContent = '¡Te adelantaste! Espera a que aparezca ¡YA! y vuelve a probar.';
            return;
        }

        if (reactionPhase === 'ready') {
            if (reactionAnimationFrame !== null) {
                window.cancelAnimationFrame(reactionAnimationFrame);
                reactionAnimationFrame = null;
            }
            const reactionTime = Math.round(performance.now() - reactionStartedAt);
            reactionTimes.push(reactionTime);
            reactionDisplay.classList.remove('is-ready');
            reactionDisplay.classList.add('is-result');
            reactionSignal.textContent = `${reactionTime} ms`;
            reactionPhase = reactionTimes.length === totalReactionRounds ? 'complete' : 'result';
            reactionRound.textContent = `Ronda ${reactionTimes.length} de ${totalReactionRounds}`;

            if (reactionPhase === 'complete') {
                const averageTime = Math.round(reactionTimes.reduce((total, time) => total + time, 0) / totalReactionRounds);
                reactionButton.textContent = 'Jugar otra vez 🦌';
                reactionStatus.textContent = `¡Reto completado! Tu reflejo promedio fue de ${averageTime} ms. ¿Te animas a mejorar?`;
            } else {
                reactionButton.textContent = `Siguiente ronda (${reactionTimes.length + 1}/${totalReactionRounds})`;
                reactionStatus.textContent = `¡${reactionTime} ms! Pulsa para empezar la siguiente ronda.`;
            }
            return;
        }

        if (reactionPhase === 'complete') {
            reactionRoundNumber = 1;
            reactionTimes = [];
            reactionPhase = 'idle';
            reactionDisplay.classList.remove('is-result');
            reactionSignal.textContent = '🛷';
            reactionRound.textContent = `Ronda 1 de ${totalReactionRounds}`;
            reactionButton.textContent = 'Empezar reto 🦌';
            reactionStatus.textContent = 'Pulsa para empezar; no te adelantes a la señal verde.';
            return;
        }

        if (reactionPhase === 'result') reactionRoundNumber += 1;
        startReactionRound();
    });

    const starHuntArena = document.getElementById('starHuntArena');
    const starHuntTarget = document.getElementById('starHuntTarget');
    const starHuntStart = document.getElementById('startStarHunt');
    const starHuntScore = document.getElementById('starHuntScore');
    const starHuntTime = document.getElementById('starHuntTime');
    const starHuntStatus = document.getElementById('starHuntStatus');
    const starHuntDifficultyButtons = [...document.querySelectorAll('.star-hunt-difficulty')];
    const starHuntModes = {
        paseo: { duration: 20, goal: 5, moveInterval: 1350, minMoveInterval: 800, acceleration: 120, starSize: 48, starFontSize: '2.5rem', transition: 0.55 },
        nieve: { duration: 15, goal: 7, moveInterval: 1050, minMoveInterval: 520, acceleration: 90, starSize: 40, starFontSize: '2.1rem', transition: 0.4 },
        tormenta: { duration: 12, goal: 9, moveInterval: 760, minMoveInterval: 330, acceleration: 75, starSize: 34, starFontSize: '1.8rem', transition: 0.28 }
    };
    let selectedStarDifficulty = 'nieve';
    let activeStarHuntMode = starHuntModes[selectedStarDifficulty];
    let starsCaught = 0;
    let secondsRemaining = activeStarHuntMode.duration;
    let starHuntInterval = null;
    let starMovementInterval = null;
    let lastStarPosition = null;

    function moveStarTarget() {
        const margin = 12;
        const maxLeft = Math.max(margin, starHuntArena.clientWidth - starHuntTarget.offsetWidth - margin);
        const maxTop = Math.max(margin, starHuntArena.clientHeight - starHuntTarget.offsetHeight - margin);
        let left = margin + Math.random() * (maxLeft - margin);
        let top = margin + Math.random() * (maxTop - margin);

        if (lastStarPosition && Math.hypot(left - lastStarPosition.left, top - lastStarPosition.top) < 70) {
            left = lastStarPosition.left > starHuntArena.clientWidth / 2 ? margin : maxLeft;
            top = lastStarPosition.top > starHuntArena.clientHeight / 2 ? margin : maxTop;
        }

        lastStarPosition = { left, top };
        starHuntTarget.style.left = `${left}px`;
        starHuntTarget.style.top = `${top}px`;
        starHuntTarget.style.transform = 'none';
    }

    function scheduleStarMovement() {
        if (starMovementInterval !== null) window.clearInterval(starMovementInterval);
        const delay = Math.max(
            activeStarHuntMode.minMoveInterval,
            activeStarHuntMode.moveInterval - starsCaught * activeStarHuntMode.acceleration
        );
        starMovementInterval = window.setInterval(moveStarTarget, delay);
    }

    function finishStarHunt(won) {
        if (starHuntInterval !== null) {
            window.clearInterval(starHuntInterval);
            starHuntInterval = null;
        }
        if (starMovementInterval !== null) {
            window.clearInterval(starMovementInterval);
            starMovementInterval = null;
        }
        starHuntTarget.disabled = true;
        starHuntArena.classList.remove('is-running');
        starHuntStart.disabled = false;
        starHuntDifficultyButtons.forEach(button => { button.disabled = false; });
        starHuntStart.textContent = won ? 'Jugar otra vez ⭐' : 'Intentarlo otra vez ⭐';
        if (won) starHuntArena.classList.add('is-won');
        starHuntStatus.textContent = won
            ? '¡Lo conseguiste! Atrapaste todas las estrellas de nuestra noche. ✨'
            : '¡Se terminó el tiempo! Las estrellas esperan otra oportunidad.';
    }

    starHuntDifficultyButtons.forEach(button => {
        button.addEventListener('click', () => {
            if (starHuntInterval !== null) return;

            selectedStarDifficulty = button.dataset.starDifficulty;
            activeStarHuntMode = starHuntModes[selectedStarDifficulty];
            starHuntDifficultyButtons.forEach(choice => {
                const isSelected = choice === button;
                choice.classList.toggle('is-selected', isSelected);
                choice.setAttribute('aria-pressed', String(isSelected));
            });
            starHuntScore.textContent = `0 / ${activeStarHuntMode.goal}`;
            starHuntTime.textContent = `${activeStarHuntMode.duration} s`;
            starHuntStatus.textContent = `Dificultad seleccionada: ${button.textContent}.`;
        });
    });

    starHuntStart.addEventListener('click', () => {
        if (starHuntInterval !== null) return;

        starsCaught = 0;
        secondsRemaining = activeStarHuntMode.duration;
        starHuntScore.textContent = `0 / ${activeStarHuntMode.goal}`;
        starHuntTime.textContent = `${secondsRemaining} s`;
        starHuntStatus.textContent = '¡Atrápalas antes de que se acabe el tiempo!';
        starHuntArena.classList.remove('is-won');
        starHuntArena.classList.add('is-running');
        starHuntStart.disabled = true;
        starHuntDifficultyButtons.forEach(button => { button.disabled = true; });
        starHuntTarget.disabled = false;
        starHuntTarget.style.setProperty('--star-size', `${activeStarHuntMode.starSize}px`);
        starHuntTarget.style.setProperty('--star-font-size', activeStarHuntMode.starFontSize);
        starHuntTarget.style.setProperty('--star-transition', `${activeStarHuntMode.transition}s`);
        lastStarPosition = null;
        moveStarTarget();
        scheduleStarMovement();
        starHuntInterval = window.setInterval(() => {
            secondsRemaining -= 1;
            starHuntTime.textContent = `${secondsRemaining} s`;
            if (secondsRemaining <= 0) finishStarHunt(false);
        }, 1000);
    });

    starHuntTarget.addEventListener('click', () => {
        if (starHuntInterval === null) return;

        starsCaught += 1;
        starHuntScore.textContent = `${starsCaught} / ${activeStarHuntMode.goal}`;
        if (starsCaught >= activeStarHuntMode.goal) {
            finishStarHunt(true);
            return;
        }

        const nextSize = Math.max(24, activeStarHuntMode.starSize - starsCaught * 2);
        starHuntTarget.style.setProperty('--star-size', `${nextSize}px`);
        starHuntStatus.textContent = `¡Una más! Llevas ${starsCaught} estrellas.`;
        moveStarTarget();
        scheduleStarMovement();
    });

    const holidayWheel = document.getElementById('holidayWheel');
    const spinHolidayWheel = document.getElementById('spinHolidayWheel');
    const holidayPlanResult = document.getElementById('holidayPlanResult');
    const holidayPlans = [
        'Salir a tumbar puertas con alma y vida',
        'Mirar alumbrados en un momento romantico✨',
        'Terminar de ganarte a mi mamá',
        'Poder casarnos y tener un lindo futuro juntos. 💍',
        'Enseñarte a bailar lo que más te gusta y hacerte feliz. 💃',
        'Inventar una tradición navideña que sea solo nuestra. 🎄',
        'Pasar los ultimos momentos del año juntos y hacer un brindis por nuestro amor. 🥂',
        'S-E-B-A-S-T-I-A-N',
    ];
    let holidayWheelRotation = 0;
    let isHolidayWheelSpinning = false;
    let lastHolidayPlan = -1;

    spinHolidayWheel.addEventListener('click', () => {
        if (isHolidayWheelSpinning) return;

        isHolidayWheelSpinning = true;
        spinHolidayWheel.disabled = true;
        holidayPlanResult.textContent = 'La ruleta está buscando nuestro próximo plan…';
        const availablePlans = holidayPlans
            .map((plan, index) => index)
            .filter(index => index !== lastHolidayPlan);
        const selectedPlan = availablePlans[Math.floor(Math.random() * availablePlans.length)];
        lastHolidayPlan = selectedPlan;
        const sliceAngle = 360 / holidayPlans.length;
        const currentAngle = ((holidayWheelRotation % 360) + 360) % 360;
        const selectedAngle = 360 - (selectedPlan * sliceAngle + sliceAngle / 2);
        holidayWheelRotation += 360 * 4 + ((selectedAngle - currentAngle + 360) % 360);
        holidayWheel.style.transform = `rotate(${holidayWheelRotation}deg)`;

        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.setTimeout(() => {
            holidayPlanResult.textContent = holidayPlans[selectedPlan];
            spinHolidayWheel.disabled = false;
            isHolidayWheelSpinning = false;
        }, reducedMotion ? 50 : 3600);
    });
})();
