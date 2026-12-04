(() => {
    const launchButton = document.getElementById('wrappedLaunch');
    const launchCaption = document.getElementById('wrappedLaunchCaption');
    const preview = document.getElementById('wrappedPreview');
    const previewCloseButton = document.getElementById('wrappedPreviewClose');
    const previewMoodAnswer = document.getElementById('wrappedPreviewMoodAnswer');
    const previewRevealButton = document.getElementById('wrappedPreviewReveal');
    const experience = document.getElementById('wrappedExperience');
    const yearIntro = document.getElementById('wrappedYearIntro');
    const voiceReveal = document.getElementById('wrappedVoiceReveal');
    const voiceIntro = document.getElementById('wrappedVoiceIntro');
    const voicePlayerStage = document.getElementById('wrappedVoicePlayerStage');
    const voiceIntroSkip = document.getElementById('wrappedVoiceIntroSkip');
    const voiceCloseButton = document.getElementById('wrappedVoiceClose');
    const closeButton = document.getElementById('wrappedClose');
    const musicButton = document.getElementById('wrappedMusicToggle');
    const audio = document.getElementById('wrappedAudio');
    const audioStatus = document.getElementById('wrappedAudioStatus');
    const voiceAudio = document.getElementById('wrappedVoiceAudio');
    const voiceToggle = document.getElementById('wrappedVoiceToggle');
    const voiceProgress = document.getElementById('wrappedVoiceProgress');
    const voiceCurrentTime = document.getElementById('wrappedVoiceCurrentTime');
    const voiceDuration = document.getElementById('wrappedVoiceDuration');
    const voiceStatus = document.getElementById('wrappedVoiceStatus');
    const voiceContinue = document.getElementById('wrappedVoiceContinue');
    const downloadButton = document.getElementById('wrappedDownload');
    const downloadFallback = document.getElementById('wrappedDownloadFallback');
    const downloadStatus = document.getElementById('wrappedDownloadStatus');
    const poster = document.getElementById('wrappedPoster');
    const finalReveal = document.getElementById('wrappedFinalReveal');
    const finalCloseButton = document.getElementById('wrappedFinalClose');
    const finalSummaryContent = document.getElementById('wrappedSummaryContent');
    const moodButtons = Array.from(experience.querySelectorAll('.wrapped-mood-choice'));
    const moodResult = document.getElementById('wrappedMoodResult');
    const bingoBoard = document.getElementById('wrappedBingoBoard');
    const bingoStatus = document.getElementById('wrappedBingoStatus');
    const bingoReset = document.getElementById('wrappedBingoReset');
    const dateRollButton = document.getElementById('wrappedDateRoll');
    const dateDice = document.getElementById('wrappedDateDice');
    const dateResult = document.getElementById('wrappedDateResult');
    const dateEmoji = document.getElementById('wrappedDateEmoji');
    const datePlanTitle = document.getElementById('wrappedDatePlan');
    const datePlanDescription = document.getElementById('wrappedDateDescription');
    const slides = Array.from(experience.querySelectorAll('.wrapped-slide'));
    const progressSegments = Array.from(experience.querySelectorAll('.wrapped-progress-segment > span'));
    const voiceSlideIndex = slides.findIndex(slide => slide.classList.contains('wrapped-voice-slide'));
    const chapterAudio = document.getElementById('chapterSelectionAudio');
    const relationshipStartDate = new Date(2026, 7, 21);
    const wrappedUnlockDate = new Date(2026, 11, 31);
    const localHosts = new Set(['localhost', '127.0.0.1', '::1']);
    const wrappedTrackFiles = [
        'WhatsApp Audio 2026-12-04 at 7.30.35 AM (1).mpeg',
        'WhatsApp Audio 2026-12-04 at 7.30.35 AM.mpeg',
        'WhatsApp Audio 2026-12-04 at 7.30.45 AM (1).mpeg',
        'WhatsApp Audio 2026-12-04 at 7.30.45 AM.mpeg',
        'WhatsApp Audio 2026-12-04 at 7.30.57 AM (1).mpeg',
        'WhatsApp Audio 2026-12-04 at 7.30.57 AM.mpeg',
        'WhatsApp Audio 2026-12-04 at 7.30.58 AM (1).mpeg',
        'WhatsApp Audio 2026-12-04 at 7.30.58 AM (2).mpeg',
        'WhatsApp Audio 2026-12-04 at 7.30.58 AM (3).mpeg',
        'WhatsApp Audio 2026-12-04 at 7.30.58 AM.mpeg',
        'WhatsApp Audio 2026-12-04 at 7.31.02 AM.mpeg',
        'WhatsApp Audio 2026-12-04 at 7.31.08 AM.mpeg'
    ].map(fileName => ({
        fileName,
        src: `musica%20wrapped/${encodeURIComponent(fileName)}`
    }));
    const trackStartRegions = [
        { name: 'inicio', start: 0.02, end: 0.2 },
        { name: 'medio', start: 0.34, end: 0.64 },
        { name: 'final', start: 0.74, end: 0.9 }
    ];
    const trackStartHistoryKey = 'wrapped-track-start-regions-v1';
    const isLocalPreview = new URLSearchParams(window.location.search).get('preview') === '1'
        && localHosts.has(window.location.hostname);
    const slideDuration = 8000;
    const counterDuration = 1400;
    const longPressThreshold = 500;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const introPhaseDurations = {
        year: 5000,
        message: 7000,
        wrapped: 4500
    };
    const introPhaseTransitionDuration = reducedMotion ? 150 : 450;
    const yearIntroExitDuration = reducedMotion ? 250 : 650;
    const voiceIntroDuration = reducedMotion ? 1800 : 3600;
    const finalRevealPhases = ['year', 'farewell', 'save'];
    const finalRevealPhaseDurations = { year: 6000, farewell: 8000, save: 6500 };
    const finalRevealTransitionDuration = reducedMotion ? 150 : 450;
    const finalRevealExitDuration = reducedMotion ? 250 : 600;
    let activeSlide = 0;
    let elapsed = 0;
    let animationFrame = 0;
    let yearIntroTimer = 0;
    let yearIntroExitTimer = 0;
    let voiceIntroTimer = 0;
    let soundtrackMetadataHandler = null;
    let soundtrackPendingSlideIndex = -1;
    let soundtrackDeck = [];
    let activeTrackIndex = -1;
    let lastSelectedTrackIndex = -1;
    let soundtrackEnabled = true;
    const slideTrackAssignments = new Map();
    let trackStartHistory = loadTrackStartHistory();
    let finalRevealTimer = 0;
    let finalRevealTransitionTimer = 0;
    let summaryObjectUrl = '';
    let lastFrameTime = 0;
    let pointerDownAt = 0;
    let pointerStartX = 0;
    let pointerEndX = 0;
    let pointerIsDown = false;
    let pointerStartedOnContinue = false;
    let ignoreContinueClick = false;
    let wasChapterAudioPlaying = false;
    const continueButton = document.getElementById('wrappedContinuePrompt');

    function normalizeLocalDate(date) {
        return new Date(date.getFullYear(), date.getMonth(), date.getDate());
    }

    function isWrappedUnlocked(now = new Date()) {
        return isLocalPreview || normalizeLocalDate(now) >= wrappedUnlockDate;
    }

    function updateLaunchAvailability() {
        const isUnlocked = isWrappedUnlocked();
        launchCaption.textContent = isUnlocked
            ? '4 meses juntos · 18 historias'
            : 'Adelanto disponible · estreno 31 dic';
        launchButton.setAttribute('aria-controls', isUnlocked ? 'wrappedExperience' : 'wrappedPreview');
        launchButton.setAttribute('aria-label', isUnlocked
            ? 'Abrir Nuestro Wrapped 2026 completo'
            : 'Abrir adelanto de Nuestro Wrapped 2026');
    }

    function updateRelationshipStats(now = new Date()) {
        const elapsedDays = Math.max(0, Math.floor(
            (normalizeLocalDate(now).getTime() - relationshipStartDate.getTime()) / 86400000
        ));
        const elapsedHours = elapsedDays * 24;
        slides[1].querySelectorAll('[data-count]').forEach((counter, index) => {
            counter.dataset.count = String(index === 0 ? elapsedDays : elapsedHours);
        });
        poster.querySelector('[data-summary-count="days"]').textContent = new Intl.NumberFormat('es').format(elapsedDays);
        poster.querySelector('[data-summary-count="hours"]').textContent = new Intl.NumberFormat('es').format(elapsedHours);
    }

    function openPreview() {
        updateLaunchAvailability();
        if (isWrappedUnlocked()) {
            openExperience();
            return;
        }
        wasChapterAudioPlaying = Boolean(chapterAudio && !chapterAudio.paused);
        if (wasChapterAudioPlaying) chapterAudio.pause();
        preview.hidden = false;
        preview.setAttribute('aria-hidden', 'false');
        preview.classList.remove('is-opening');
        document.body.classList.add('wrapped-open');
        void preview.offsetWidth;
        preview.classList.add('is-opening');
        previewCloseButton.focus();
    }

    function closePreview() {
        if (preview.hidden) return;
        preview.hidden = true;
        preview.setAttribute('aria-hidden', 'true');
        preview.classList.remove('is-opening');
        document.body.classList.remove('wrapped-open');
        updateLaunchAvailability();
        if (wasChapterAudioPlaying && chapterAudio) {
            chapterAudio.play().catch(error => {
                if (!error || (error.name !== 'NotAllowedError' && error.name !== 'AbortError')) {
                    console.error('No se pudo reanudar la música de la selección de capítulos.', error);
                }
            });
        }
        launchButton.focus();
    }

    function renderProgress() {
        progressSegments.forEach((segment, index) => {
            const progress = index < activeSlide
                ? 100
                : index === activeSlide
                    ? Math.min((elapsed / slideDuration) * 100, 100)
                    : 0;
            segment.style.width = `${progress}%`;
        });
    }

    function loadTrackStartHistory() {
        try {
            const storedHistory = window.localStorage.getItem(trackStartHistoryKey);
            if (!storedHistory) return {};
            const parsedHistory = JSON.parse(storedHistory);
            if (!parsedHistory || typeof parsedHistory !== 'object' || Array.isArray(parsedHistory)) {
                throw new TypeError('El historial de inicio de las canciones no tiene un formato válido.');
            }
            return parsedHistory;
        } catch (error) {
            console.error('No se pudo leer el historial de reproducción aleatoria.', error);
            return {};
        }
    }

    function updateMusicButton() {
        musicButton.setAttribute('aria-pressed', String(soundtrackEnabled));
        musicButton.setAttribute('aria-label', soundtrackEnabled
            ? 'Pausar música de Wrapped'
            : 'Reproducir música de Wrapped');
    }

    function saveTrackStartHistory() {
        try {
            window.localStorage.setItem(trackStartHistoryKey, JSON.stringify(trackStartHistory));
        } catch (error) {
            console.error('No se pudo guardar el historial de inicio de las canciones.', error);
        }
    }

    function chooseTrackStartTime(trackIndex, duration) {
        const previousRegion = trackStartHistory[String(trackIndex)];
        const availableRegions = trackStartRegions.filter(region => region.name !== previousRegion);
        const selectedRegion = availableRegions[Math.floor(Math.random() * availableRegions.length)];
        const position = selectedRegion.start + Math.random() * (selectedRegion.end - selectedRegion.start);
        trackStartHistory[String(trackIndex)] = selectedRegion.name;
        saveTrackStartHistory();
        return duration * position;
    }

    function refillSoundtrackDeck() {
        soundtrackDeck = wrappedTrackFiles.map((track, index) => index);
        for (let index = soundtrackDeck.length - 1; index > 0; index -= 1) {
            const swapIndex = Math.floor(Math.random() * (index + 1));
            [soundtrackDeck[index], soundtrackDeck[swapIndex]] = [soundtrackDeck[swapIndex], soundtrackDeck[index]];
        }
        if (soundtrackDeck.length > 1 && soundtrackDeck[0] === lastSelectedTrackIndex) {
            [soundtrackDeck[0], soundtrackDeck[1]] = [soundtrackDeck[1], soundtrackDeck[0]];
        }
    }

    function getTrackForSlide(slideIndex) {
        if (slideTrackAssignments.has(slideIndex)) {
            const existingTrackIndex = slideTrackAssignments.get(slideIndex);
            lastSelectedTrackIndex = existingTrackIndex;
            return existingTrackIndex;
        }
        if (!soundtrackDeck.length) refillSoundtrackDeck();
        const trackIndex = soundtrackDeck.shift();
        slideTrackAssignments.set(slideIndex, trackIndex);
        lastSelectedTrackIndex = trackIndex;
        return trackIndex;
    }

    function clearPendingSoundtrackStart() {
        if (soundtrackMetadataHandler) {
            audio.removeEventListener('loadedmetadata', soundtrackMetadataHandler);
            soundtrackMetadataHandler = null;
        }
        soundtrackPendingSlideIndex = -1;
    }

    function handleSoundtrackPlaybackError(error, track) {
        if (error && error.name === 'AbortError') return;
        if (error && error.name === 'NotAllowedError') {
            soundtrackEnabled = false;
            updateMusicButton();
            audioStatus.textContent = 'El navegador bloqueó la música automática. Toca Música para activarla.';
            return;
        }
        audioStatus.textContent = `No se pudo reproducir ${track.fileName}. Revisa la carpeta musica wrapped.`;
        console.error(`No se pudo reproducir la pista ${track.fileName}.`, error);
    }

    function startSoundtrackTrack(trackIndex, slideIndex) {
        if (!soundtrackEnabled || experience.hidden || activeSlide !== slideIndex || slideIndex === voiceSlideIndex) return;
        const track = wrappedTrackFiles[trackIndex];
        const sameTrack = activeTrackIndex === trackIndex && audio.getAttribute('src') === track.src;
        if (sameTrack) {
            if (soundtrackMetadataHandler) {
                soundtrackPendingSlideIndex = slideIndex;
                return;
            }
            if (audio.ended && Number.isFinite(audio.duration) && audio.duration > 0) {
                audio.currentTime = chooseTrackStartTime(trackIndex, audio.duration);
            }
            if (!audio.paused) return;
            audio.play().then(() => {
                audioStatus.textContent = `Reproduciendo canción ${trackIndex + 1} de ${wrappedTrackFiles.length}.`;
            }).catch(error => handleSoundtrackPlaybackError(error, track));
            return;
        }

        clearPendingSoundtrackStart();
        audio.pause();
        activeTrackIndex = trackIndex;
        audio.preload = 'metadata';
        audio.src = track.src;
        audio.load();
        const startAfterMetadata = () => {
            soundtrackMetadataHandler = null;
            const targetSlide = soundtrackPendingSlideIndex;
            soundtrackPendingSlideIndex = -1;
            if (!soundtrackEnabled || experience.hidden || activeSlide !== targetSlide || targetSlide === voiceSlideIndex) return;
            if (!Number.isFinite(audio.duration) || audio.duration <= 0) {
                audioStatus.textContent = `No se pudo leer la duración de ${track.fileName}.`;
                console.error(`La pista ${track.fileName} no tiene una duración válida.`, audio.error);
                return;
            }
            audio.currentTime = chooseTrackStartTime(trackIndex, audio.duration);
            audio.play().then(() => {
                audioStatus.textContent = `Reproduciendo canción ${trackIndex + 1} de ${wrappedTrackFiles.length}.`;
            }).catch(error => handleSoundtrackPlaybackError(error, track));
        };
        soundtrackPendingSlideIndex = slideIndex;
        soundtrackMetadataHandler = startAfterMetadata;
        audio.addEventListener('loadedmetadata', startAfterMetadata, { once: true });
    }

    function scheduleSoundtrackForSlide(slideIndex) {
        if (slideIndex === voiceSlideIndex) {
            clearPendingSoundtrackStart();
            audio.pause();
            audioStatus.textContent = 'Música en pausa mientras escuchas el mensaje.';
            return;
        }
        if (!soundtrackEnabled || experience.hidden) return;

        const trackIndex = getTrackForSlide(slideIndex);
        const track = wrappedTrackFiles[trackIndex];
        if (activeTrackIndex === trackIndex && audio.getAttribute('src') === track.src) {
            if (soundtrackMetadataHandler) {
                soundtrackPendingSlideIndex = slideIndex;
                return;
            }
            if (!audio.paused) return;
            startSoundtrackTrack(trackIndex, slideIndex);
            return;
        }

        startSoundtrackTrack(trackIndex, slideIndex);
    }

    function resetSoundtrackRun() {
        clearPendingSoundtrackStart();
        audio.pause();
        audio.removeAttribute('src');
        audio.load();
        soundtrackDeck = [];
        activeTrackIndex = -1;
        lastSelectedTrackIndex = -1;
        slideTrackAssignments.clear();
        soundtrackEnabled = true;
        updateMusicButton();
    }

    function formatAudioTime(time) {
        if (!Number.isFinite(time) || time < 0) return '0:00';
        const totalSeconds = Math.floor(time);
        return `${Math.floor(totalSeconds / 60)}:${String(totalSeconds % 60).padStart(2, '0')}`;
    }

    function updateVoiceProgress() {
        const duration = voiceAudio.duration;
        const hasDuration = Number.isFinite(duration) && duration > 0;
        const progress = hasDuration ? voiceAudio.currentTime / duration : 0;
        voiceCurrentTime.textContent = formatAudioTime(voiceAudio.currentTime);
        voiceDuration.textContent = formatAudioTime(duration);
        voiceProgress.value = String(Math.round(progress * 1000));
        voiceProgress.style.setProperty('--voice-progress', `${progress * 100}%`);
        voiceProgress.disabled = !hasDuration;
    }

    function updateVoicePlaybackState(isPlaying) {
        voiceToggle.setAttribute('aria-pressed', String(isPlaying));
        voiceToggle.setAttribute('aria-label', isPlaying ? 'Pausar mensaje de voz' : 'Reproducir mensaje de voz');
        voiceReveal.classList.toggle('is-playing', isPlaying);
    }

    function playVoiceMessage() {
        if (voiceAudio.ended) voiceAudio.currentTime = 0;
        if (!audio.paused) {
            audio.pause();
            audioStatus.textContent = 'Música pausada para escuchar el mensaje.';
        }
        voiceAudio.play().catch(error => {
            if (error && error.name === 'AbortError') return;
            voiceStatus.textContent = error && error.name === 'NotAllowedError'
                ? 'Tu navegador bloqueó la reproducción automática. Toca play para escuchar el mensaje.'
                : 'No se pudo reproducir otro audio.mp3. Revisa que el archivo esté en la carpeta audios.';
            if (!error || error.name !== 'NotAllowedError') {
                console.error('No se pudo reproducir el mensaje de voz de Wrapped.', error);
            }
        });
    }

    function revealVoicePlayer() {
        if (voiceIntroTimer) window.clearTimeout(voiceIntroTimer);
        voiceIntroTimer = 0;
        if (activeSlide !== voiceSlideIndex || experience.hidden) return;
        voiceIntro.hidden = true;
        voicePlayerStage.hidden = false;
        voiceToggle.focus();
        playVoiceMessage();
    }

    function startVoiceReveal() {
        if (voiceIntroTimer) window.clearTimeout(voiceIntroTimer);
        voiceIntroTimer = 0;
        voiceAudio.pause();
        voiceAudio.currentTime = 0;
        updateVoicePlaybackState(false);
        updateVoiceProgress();
        voiceIntro.hidden = false;
        voicePlayerStage.hidden = true;
        voiceReveal.hidden = false;
        voiceReveal.setAttribute('aria-hidden', 'false');
        voiceReveal.classList.remove('is-opening', 'is-playing');
        voiceStatus.textContent = 'Con todo mi amor, para ti. 💚';
        void voiceReveal.offsetWidth;
        voiceReveal.classList.add('is-opening');
        voiceIntroSkip.focus();
        voiceIntroTimer = window.setTimeout(revealVoicePlayer, voiceIntroDuration);
    }

    function hideVoiceReveal() {
        if (voiceIntroTimer) window.clearTimeout(voiceIntroTimer);
        voiceIntroTimer = 0;
        voiceAudio.pause();
        voiceAudio.currentTime = 0;
        updateVoicePlaybackState(false);
        updateVoiceProgress();
        voiceReveal.hidden = true;
        voiceReveal.setAttribute('aria-hidden', 'true');
        voiceReveal.classList.remove('is-opening', 'is-playing');
        voiceIntro.hidden = false;
        voicePlayerStage.hidden = true;
    }

    function renderCounter() {
        const progress = Math.min(elapsed / counterDuration, 1);
        const easedProgress = 1 - Math.pow(1 - progress, 3);
        slides[1].querySelectorAll('[data-count]').forEach(counter => {
            const target = Number(counter.dataset.count);
            counter.textContent = new Intl.NumberFormat('es').format(Math.floor(target * easedProgress));
        });
    }

    function resetFinalReveal() {
        if (finalRevealTimer) window.clearTimeout(finalRevealTimer);
        if (finalRevealTransitionTimer) window.clearTimeout(finalRevealTransitionTimer);
        finalRevealTimer = 0;
        finalRevealTransitionTimer = 0;
        finalReveal.hidden = true;
        finalReveal.setAttribute('aria-hidden', 'true');
        finalReveal.removeAttribute('data-phase');
        finalReveal.classList.remove('is-playing', 'is-phase-exiting', 'is-exiting');
        finalReveal.querySelectorAll('[data-final-phase]').forEach(stage => {
            stage.hidden = true;
            stage.setAttribute('aria-hidden', 'true');
        });
        finalSummaryContent.hidden = true;
        finalSummaryContent.classList.remove('is-revealed');
        experience.classList.remove('is-final-reveal');
    }

    function setFinalRevealPhase(phase) {
        finalReveal.dataset.phase = phase;
        finalReveal.querySelectorAll('[data-final-phase]').forEach(stage => {
            const isActive = stage.dataset.finalPhase === phase;
            stage.hidden = !isActive;
            stage.setAttribute('aria-hidden', String(!isActive));
        });
    }

    function scheduleFinalRevealPhase(phase) {
        finalRevealTimer = window.setTimeout(() => {
            finalRevealTimer = 0;
            const phaseIndex = finalRevealPhases.indexOf(phase);
            if (phaseIndex < finalRevealPhases.length - 1) {
                finalReveal.classList.add('is-phase-exiting');
                finalRevealTransitionTimer = window.setTimeout(() => {
                    finalRevealTransitionTimer = 0;
                    finalReveal.classList.remove('is-phase-exiting');
                    const nextPhase = finalRevealPhases[phaseIndex + 1];
                    setFinalRevealPhase(nextPhase);
                    scheduleFinalRevealPhase(nextPhase);
                }, finalRevealTransitionDuration);
                return;
            }

            finalReveal.classList.add('is-exiting');
            finalRevealTransitionTimer = window.setTimeout(() => {
                finalRevealTransitionTimer = 0;
                finalReveal.hidden = true;
                finalReveal.setAttribute('aria-hidden', 'true');
                finalReveal.classList.remove('is-playing', 'is-phase-exiting', 'is-exiting');
                finalReveal.removeAttribute('data-phase');
                finalReveal.querySelectorAll('[data-final-phase]').forEach(stage => {
                    stage.hidden = true;
                    stage.setAttribute('aria-hidden', 'true');
                });
                finalSummaryContent.hidden = false;
                void finalSummaryContent.offsetWidth;
                finalSummaryContent.classList.add('is-revealed');
                experience.classList.remove('is-final-reveal');
                startLoop();
            }, finalRevealExitDuration);
        }, finalRevealPhaseDurations[phase]);
    }

    function startFinalReveal() {
        resetFinalReveal();
        finalReveal.hidden = false;
        finalReveal.setAttribute('aria-hidden', 'false');
        experience.classList.add('is-final-reveal');
        setFinalRevealPhase(finalRevealPhases[0]);
        void finalReveal.offsetWidth;
        finalReveal.classList.add('is-playing');
        finalCloseButton.focus();
        scheduleFinalRevealPhase(finalRevealPhases[0]);
    }

    function stopLoop() {
        if (animationFrame) {
            window.cancelAnimationFrame(animationFrame);
            animationFrame = 0;
        }
    }

    function tick(timestamp) {
        if (experience.hidden || activeSlide === voiceSlideIndex || experience.classList.contains('is-paused') || experience.classList.contains('is-final-reveal')) return;
        elapsed = Math.min(elapsed + timestamp - lastFrameTime, slideDuration);
        lastFrameTime = timestamp;
        renderProgress();
        if (activeSlide === 1) renderCounter();

        if (elapsed >= slideDuration) {
            experience.classList.add('is-waiting');
            stopLoop();
            return;
        }
        animationFrame = window.requestAnimationFrame(tick);
    }

    function startLoop() {
        stopLoop();
        if (experience.hidden || activeSlide === voiceSlideIndex || experience.classList.contains('is-paused') || experience.classList.contains('is-waiting') || experience.classList.contains('is-final-reveal')) return;
        lastFrameTime = performance.now();
        animationFrame = window.requestAnimationFrame(tick);
    }

    function showSlide(index, shouldStartLoop = true) {
        const previousSlide = activeSlide;
        activeSlide = Math.max(0, Math.min(index, slides.length - 1));
        if (previousSlide === voiceSlideIndex && activeSlide !== voiceSlideIndex) hideVoiceReveal();
        resetFinalReveal();
        elapsed = 0;
        experience.classList.remove('is-paused', 'is-waiting');
        slides.forEach((slide, slideIndex) => {
            const isActive = slideIndex === activeSlide;
            slide.classList.toggle('is-active', isActive);
            slide.classList.remove('wrapped-transition-forward', 'wrapped-transition-backward');
            if (isActive && previousSlide !== activeSlide) {
                slide.classList.add(activeSlide > previousSlide ? 'wrapped-transition-forward' : 'wrapped-transition-backward');
            }
            slide.setAttribute('aria-hidden', String(!isActive));
            slide.toggleAttribute('inert', !isActive);
        });
        for (let theme = 1; theme <= slides.length; theme += 1) {
            experience.classList.toggle(`wrapped-theme-${theme}`, theme === activeSlide + 1);
        }
        if (activeSlide === 1) {
            slides[1].querySelectorAll('[data-count]').forEach(counter => { counter.textContent = '0'; });
        }
        renderProgress();
        void slides[activeSlide].offsetWidth;
        const isFinalSlide = activeSlide === slides.length - 1;
        scheduleSoundtrackForSlide(activeSlide);
        if (activeSlide === voiceSlideIndex) startVoiceReveal();
        experience.classList.toggle('is-last-slide', isFinalSlide);
        if (isFinalSlide) startFinalReveal();
        if (shouldStartLoop && !isFinalSlide) startLoop();
        else stopLoop();
    }

    function pauseStory() {
        if (experience.hidden || experience.classList.contains('is-paused')) return;
        experience.classList.add('is-paused');
        stopLoop();
    }

    function resumeStory() {
        if (experience.hidden || !experience.classList.contains('is-paused')) return;
        experience.classList.remove('is-paused');
        startLoop();
    }

    function clearOpenAnimation() {
        experience.classList.remove('is-opening');
        experience.style.removeProperty('--wrapped-origin-x');
        experience.style.removeProperty('--wrapped-origin-y');
    }

    function hideYearIntro() {
        if (yearIntroTimer) window.clearTimeout(yearIntroTimer);
        if (yearIntroExitTimer) window.clearTimeout(yearIntroExitTimer);
        yearIntroTimer = 0;
        yearIntroExitTimer = 0;
        yearIntro.hidden = true;
        yearIntro.setAttribute('aria-hidden', 'true');
        yearIntro.removeAttribute('data-phase');
        yearIntro.classList.remove('is-playing', 'is-phase-exiting', 'is-exiting');
        yearIntro.querySelectorAll('[data-intro-stage]').forEach(stage => stage.setAttribute('aria-hidden', 'true'));
    }

    function setYearIntroPhase(phase) {
        yearIntro.dataset.phase = phase;
        yearIntro.querySelectorAll('[data-intro-stage]').forEach(stage => {
            stage.setAttribute('aria-hidden', String(stage.dataset.introStage !== phase));
        });
    }

    function scheduleYearIntroPhase(phase) {
        yearIntroTimer = window.setTimeout(() => {
            yearIntroTimer = 0;
            if (phase === 'wrapped') {
                yearIntro.classList.add('is-exiting');
                yearIntroExitTimer = window.setTimeout(() => {
                    yearIntroExitTimer = 0;
                    hideYearIntro();
                    showSlide(0);
                }, yearIntroExitDuration);
                return;
            }

            yearIntro.classList.add('is-phase-exiting');
            yearIntroExitTimer = window.setTimeout(() => {
                yearIntroExitTimer = 0;
                yearIntro.classList.remove('is-phase-exiting');
                setYearIntroPhase(phase === 'year' ? 'message' : 'wrapped');
                scheduleYearIntroPhase(phase === 'year' ? 'message' : 'wrapped');
            }, introPhaseTransitionDuration);
        }, introPhaseDurations[phase]);
    }

    function playYearIntro() {
        yearIntro.hidden = false;
        yearIntro.setAttribute('aria-hidden', 'false');
        setYearIntroPhase('year');
        void yearIntro.offsetWidth;
        yearIntro.classList.add('is-playing');
        scheduleYearIntroPhase('year');
    }

    function closeExperience() {
        if (experience.hidden) return;
        stopLoop();
        hideYearIntro();
        resetFinalReveal();
        clearOpenAnimation();
        hideVoiceReveal();
        resetSoundtrackRun();
        experience.hidden = true;
        experience.setAttribute('aria-hidden', 'true');
        experience.classList.remove('is-paused');
        document.body.classList.remove('wrapped-open');
        if (wasChapterAudioPlaying && chapterAudio) {
            chapterAudio.play().catch(error => {
                if (!error || (error.name !== 'NotAllowedError' && error.name !== 'AbortError')) {
                    console.error('No se pudo reanudar la música de la selección de capítulos.', error);
                }
            });
        }
        launchButton.focus();
    }

    function openExperience() {
        updateRelationshipStats();
        const launchBounds = launchButton.getBoundingClientRect();
        hideYearIntro();
        experience.style.setProperty('--wrapped-origin-x', `${launchBounds.left + launchBounds.width / 2}px`);
        experience.style.setProperty('--wrapped-origin-y', `${launchBounds.top + launchBounds.height / 2}px`);
        experience.classList.remove('is-opening');
        wasChapterAudioPlaying = Boolean(chapterAudio && !chapterAudio.paused);
        if (wasChapterAudioPlaying) chapterAudio.pause();
        resetSoundtrackRun();
        experience.hidden = false;
        experience.setAttribute('aria-hidden', 'false');
        document.body.classList.add('wrapped-open');
        showSlide(0, false);
        void experience.offsetWidth;
        experience.classList.add('is-opening');
        playYearIntro();
        closeButton.focus();
    }

    function navigateByTouch(clientX) {
        if (clientX < window.innerWidth / 2) {
            if (activeSlide > 0) showSlide(activeSlide - 1);
            else resumeStory();
            return;
        }
        if (activeSlide < slides.length - 1) showSlide(activeSlide + 1);
        else {
            elapsed = slideDuration;
            renderProgress();
            resumeStory();
        }
    }

    launchButton.addEventListener('click', () => {
        updateLaunchAvailability();
        if (isWrappedUnlocked()) openExperience();
        else openPreview();
    });
    closeButton.addEventListener('click', closeExperience);
    finalCloseButton.addEventListener('click', closeExperience);
    voiceCloseButton.addEventListener('click', closeExperience);
    previewCloseButton.addEventListener('click', closePreview);
    const previewMoodMessages = {
        laugh: 'La vibra elegida: reírnos tanto que cualquier plan sencillo termine siendo una anécdota nuestra.',
        calm: 'La vibra elegida: ir sin prisa, cerquita, y dejar que el mundo espere un ratito.',
        adventure: 'La vibra elegida: tomar cualquier camino y convertirlo en una pequeña aventura juntos.'
    };
    preview.querySelectorAll('[data-preview-mood]').forEach(button => {
        button.addEventListener('click', event => {
            event.stopPropagation();
            preview.querySelectorAll('[data-preview-mood]').forEach(choice => {
                choice.setAttribute('aria-pressed', String(choice === button));
            });
            previewMoodAnswer.textContent = previewMoodMessages[button.dataset.previewMood];
        });
    });
    [previewRevealButton, ...preview.querySelectorAll('[data-preview-reveal]')].forEach(button => {
        button.addEventListener('click', event => {
            event.stopPropagation();
            const isExpanded = button.getAttribute('aria-expanded') === 'true';
            const clue = document.getElementById(button.getAttribute('aria-controls'));
            button.setAttribute('aria-expanded', String(!isExpanded));
            clue.hidden = isExpanded;
            button.querySelector('[data-preview-reveal-label]').textContent = isExpanded
                ? button.dataset.defaultLabel
                : 'Ocultar pista';
        });
    });
    updateLaunchAvailability();
    experience.addEventListener('animationend', event => {
        if (event.target === experience && event.animationName === 'wrapped-open-from-launch') {
            clearOpenAnimation();
        }
    });
    continueButton.addEventListener('click', () => {
        if (ignoreContinueClick) {
            ignoreContinueClick = false;
            return;
        }
        if (experience.classList.contains('is-waiting') && activeSlide < slides.length - 1) {
            showSlide(activeSlide + 1);
        }
    });
    voiceContinue.addEventListener('click', () => {
        if (activeSlide === voiceSlideIndex && activeSlide < slides.length - 1) showSlide(activeSlide + 1);
    });
    voiceIntroSkip.addEventListener('click', revealVoicePlayer);
    experience.querySelectorAll('.wrapped-memory-card').forEach(card => {
        card.addEventListener('click', event => {
            event.stopPropagation();
            const isRevealed = card.classList.toggle('is-revealed');
            card.setAttribute('aria-pressed', String(isRevealed));
        });
    });
    const moodMessages = {
        cine: 'Plan elegido: peli, palomitas y competencia amistosa por quién se queda con la manta.',
        paseo: 'Plan elegido: caminar sin apuro, tomar fotos y dejar que la ruta nos sorprenda.',
        charla: 'Plan elegido: empezar con “¿qué fue lo mejor de tu día?” y terminar contando mil cosas.'
    };
    moodButtons.forEach(button => {
        button.addEventListener('click', event => {
            event.stopPropagation();
            moodButtons.forEach(choice => choice.setAttribute('aria-pressed', String(choice === button)));
            moodResult.textContent = moodMessages[button.dataset.mood];
            moodResult.classList.remove('is-revealed');
            void moodResult.offsetWidth;
            moodResult.classList.add('is-revealed');
        });
    });

    const bingoCells = Array.from(bingoBoard.querySelectorAll('.wrapped-bingo-cell'));
    const bingoLines = [
        [0, 1, 2], [3, 4, 5], [6, 7, 8],
        [0, 3, 6], [1, 4, 7], [2, 5, 8],
        [0, 4, 8], [2, 4, 6]
    ];
    function updateBingoStatus() {
        const marked = bingoCells.map(cell => cell.getAttribute('aria-pressed') === 'true');
        const completedLines = bingoLines.filter(line => line.every(index => marked[index])).length;
        const markedCount = marked.filter(Boolean).length;
        bingoStatus.classList.toggle('is-bingo', completedLines > 0);
        bingoStatus.textContent = completedLines > 0
            ? `¡BINGO! ${completedLines > 1 ? `Completaste ${completedLines} líneas` : 'Una línea perfecta'} de nosotros. Premio: una cita y un abrazo.`
            : `${markedCount}/9 marcadas · completa una línea para cantar ¡BINGO!`;
    }
    bingoBoard.addEventListener('click', event => {
        const cell = event.target.closest('.wrapped-bingo-cell');
        if (!cell) return;
        event.stopPropagation();
        cell.setAttribute('aria-pressed', String(cell.getAttribute('aria-pressed') !== 'true'));
        updateBingoStatus();
    });
    bingoReset.addEventListener('click', event => {
        event.stopPropagation();
        bingoCells.forEach(cell => cell.setAttribute('aria-pressed', 'false'));
        bingoStatus.classList.remove('is-bingo');
        bingoStatus.textContent = 'Completa una línea para cantar ¡BINGO!';
    });

    const datePlans = [
        { emoji: '🎬', title: 'Cine en modo abrazo', description: 'Peli, manta y permiso oficial para comentar cada escena.' },
        { emoji: '🌙', title: 'Paseo sin itinerario', description: 'Elegimos el camino por el que haya más cosas bonitas que mirar.' },
        { emoji: '🍓', title: 'Misión: postre compartido', description: 'Probamos algo dulce y hacemos una reseña de dos expertos.' },
        { emoji: '🎵', title: 'Playlist de recuerdos', description: 'Una canción por cada momento que queremos guardar.' },
        { emoji: '📸', title: 'Safari de fotos tontas', description: 'Quien haga reír primero gana un abrazo.' },
        { emoji: '🎄', title: 'Cita navideña', description: 'Luces, algo calentito y caminar sin apuro.' }
    ];
    let lastDatePlanIndex = -1;
    dateRollButton.addEventListener('click', event => {
        event.stopPropagation();
        if (dateRollButton.disabled) return;
        const options = datePlans.map((plan, index) => ({ plan, index })).filter(item => item.index !== lastDatePlanIndex);
        const selection = options[Math.floor(Math.random() * options.length)];
        lastDatePlanIndex = selection.index;
        dateRollButton.disabled = true;
        dateResult.classList.remove('is-revealed');
        dateDice.classList.remove('is-spinning');
        void dateDice.offsetWidth;
        dateDice.classList.add('is-spinning');
        window.setTimeout(() => {
            dateDice.classList.remove('is-spinning');
            dateEmoji.textContent = selection.plan.emoji;
            datePlanTitle.textContent = selection.plan.title;
            datePlanDescription.textContent = selection.plan.description;
            dateResult.classList.add('is-revealed');
            dateRollButton.disabled = false;
        }, 850);
    });
    downloadButton.addEventListener('click', async event => {
        event.preventDefault();
        event.stopPropagation();
        if (typeof window.html2canvas !== 'function') {
            downloadStatus.textContent = 'No se pudo cargar la herramienta de descarga. Comprueba tu conexión e inténtalo de nuevo.';
            console.error('html2canvas no está disponible para generar el resumen de Wrapped.');
            return;
        }

        downloadButton.disabled = true;
        downloadStatus.textContent = 'Preparando tu resumen…';
        try {
            await document.fonts.ready;
            const posterPhotos = Array.from(poster.querySelectorAll('img'));
            await Promise.all(posterPhotos.map(async posterPhoto => {
                if (!posterPhoto.complete || !posterPhoto.naturalWidth) await posterPhoto.decode();
                if (!posterPhoto.naturalWidth) throw new Error('Una foto del resumen no se pudo cargar.');
            }));

            const canvas = await window.html2canvas(poster, {
                backgroundColor: '#191425',
                scale: Math.max(2, Math.min(window.devicePixelRatio || 1, 3)),
                useCORS: true,
                allowTaint: false,
                logging: false
            });
            const imageBlob = await new Promise((resolve, reject) => {
                canvas.toBlob(blob => {
                    if (blob) resolve(blob);
                    else reject(new Error('El navegador no pudo crear la imagen PNG.'));
                }, 'image/png');
            });
            const imageUrl = URL.createObjectURL(imageBlob);
            if (summaryObjectUrl) URL.revokeObjectURL(summaryObjectUrl);
            summaryObjectUrl = imageUrl;
            downloadFallback.href = imageUrl;
            downloadFallback.download = 'nuestro-wrapped-2026.png';
            downloadFallback.hidden = false;
            const downloadLink = document.createElement('a');
            downloadLink.href = imageUrl;
            downloadLink.download = 'nuestro-wrapped-2026.png';
            document.body.appendChild(downloadLink);
            downloadLink.click();
            downloadLink.remove();
            downloadStatus.textContent = '¡Tu resumen está listo! Si no comenzó automáticamente, toca el enlace de abajo.';
        } catch (error) {
            downloadStatus.textContent = 'No se pudo generar la imagen. Inténtalo de nuevo.';
            console.error('No se pudo descargar el resumen de Wrapped.', error);
        } finally {
            downloadButton.disabled = false;
        }
    });
    musicButton.addEventListener('click', () => {
        soundtrackEnabled = !soundtrackEnabled;
        updateMusicButton();
        if (!soundtrackEnabled) {
            clearPendingSoundtrackStart();
            audio.pause();
            audioStatus.textContent = 'Música pausada. Toca música para volver a activarla.';
            return;
        }
        if (activeSlide === voiceSlideIndex) {
            audioStatus.textContent = 'La música seguirá después de la nota de voz.';
            return;
        }
        scheduleSoundtrackForSlide(activeSlide);
    });
    voiceToggle.addEventListener('click', () => {
        if (!voiceAudio.paused) {
            voiceAudio.pause();
            voiceStatus.textContent = 'Mensaje pausado. Toca play para continuar.';
            return;
        }
        playVoiceMessage();
    });
    voiceProgress.addEventListener('input', () => {
        if (Number.isFinite(voiceAudio.duration) && voiceAudio.duration > 0) {
            voiceAudio.currentTime = Number(voiceProgress.value) / 1000 * voiceAudio.duration;
        }
    });
    ['loadedmetadata', 'durationchange', 'timeupdate', 'seeked'].forEach(eventName => {
        voiceAudio.addEventListener(eventName, updateVoiceProgress);
    });
    voiceAudio.addEventListener('playing', () => {
        updateVoicePlaybackState(true);
        voiceStatus.textContent = 'Reproduciendo tu mensaje…';
    });
    voiceAudio.addEventListener('pause', () => updateVoicePlaybackState(false));
    voiceAudio.addEventListener('ended', () => {
        updateVoicePlaybackState(false);
        voiceStatus.textContent = 'Mensaje terminado. Puedes volver a escucharlo o continuar. 💚';
        updateVoiceProgress();
    });
    voiceAudio.addEventListener('error', () => {
        voiceStatus.textContent = 'No se pudo cargar otro audio.mp3. Revisa que el archivo esté en la carpeta audios.';
        console.error('No se pudo cargar el mensaje de voz de Wrapped.', voiceAudio.error);
    });
    updateVoiceProgress();
    audio.addEventListener('error', () => {
        const track = wrappedTrackFiles[activeTrackIndex];
        if (!track) return;
        audioStatus.textContent = `No se pudo cargar ${track.fileName}. Revisa la carpeta musica wrapped.`;
        console.error(`No se pudo cargar la pista ${track.fileName}.`, audio.error);
    });
    audio.addEventListener('ended', () => {
        if (activeTrackIndex < 0 || !soundtrackEnabled || experience.hidden || activeSlide === voiceSlideIndex) return;
        startSoundtrackTrack(activeTrackIndex, activeSlide);
    });

    experience.addEventListener('pointerdown', event => {
        if (yearIntro.hidden === false || !finalReveal.hidden || !voiceReveal.hidden || event.target.closest('a, button:not(#wrappedContinuePrompt), audio, input, .wrapped-topbar')) return;
        pointerIsDown = true;
        pointerDownAt = performance.now();
        pointerStartX = event.clientX;
        pointerEndX = pointerStartX;
        pointerStartedOnContinue = Boolean(event.target.closest('#wrappedContinuePrompt'));
        experience.setPointerCapture(event.pointerId);
        pauseStory();
    });
    experience.addEventListener('pointermove', event => {
        if (pointerIsDown) pointerEndX = event.clientX;
    });
    experience.addEventListener('pointerup', event => {
        if (!pointerIsDown) return;
        pointerIsDown = false;
        const pressDuration = performance.now() - pointerDownAt;
        if (pressDuration < longPressThreshold) {
            resumeStory();
            const swipeDistance = pointerEndX - pointerStartX;
            if (pointerStartedOnContinue && experience.classList.contains('is-waiting')) {
                if (activeSlide < slides.length - 1) showSlide(activeSlide + 1);
            } else if (Math.abs(swipeDistance) >= 42) {
                if (swipeDistance < 0 && activeSlide < slides.length - 1) showSlide(activeSlide + 1);
                else if (swipeDistance > 0 && activeSlide > 0) showSlide(activeSlide - 1);
            } else {
                navigateByTouch(pointerStartX);
            }
        } else {
            if (pointerStartedOnContinue) {
                ignoreContinueClick = true;
                window.setTimeout(() => { ignoreContinueClick = false; }, 250);
            }
            resumeStory();
        }
        if (experience.hasPointerCapture(event.pointerId)) experience.releasePointerCapture(event.pointerId);
    });
    experience.addEventListener('pointercancel', () => {
        pointerIsDown = false;
        resumeStory();
    });

    document.addEventListener('keydown', event => {
        if (!preview.hidden) {
            if (event.key === 'Escape') {
                event.preventDefault();
                closePreview();
            } else if (event.key === 'Tab') {
                const focusable = Array.from(preview.querySelectorAll('button:not([disabled])'));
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
            return;
        }
        if (experience.hidden) return;
        if (!voiceReveal.hidden) {
            if (event.key === 'Escape') {
                event.preventDefault();
                closeExperience();
            } else if (event.key === 'Tab') {
                const focusable = Array.from(voiceReveal.querySelectorAll('button:not([disabled]), input:not([disabled])'))
                    .filter(element => !element.closest('[hidden]'));
                const currentIndex = focusable.indexOf(document.activeElement);
                const nextIndex = event.shiftKey
                    ? currentIndex <= 0 ? focusable.length - 1 : currentIndex - 1
                    : currentIndex < 0 || currentIndex === focusable.length - 1 ? 0 : currentIndex + 1;
                event.preventDefault();
                if (focusable.length) focusable[nextIndex].focus();
            } else if ((event.key === 'ArrowLeft' || event.key === 'ArrowRight' || event.key === 'Home' || event.key === 'End')
                && event.target !== voiceProgress) {
                event.preventDefault();
            } else if (event.key === ' ' && !event.target.closest('button, input')) {
                event.preventDefault();
            }
            return;
        }
        if (event.target === voiceProgress && (event.key === 'ArrowLeft' || event.key === 'ArrowRight' || event.key === 'Home' || event.key === 'End')) return;
        if (event.key === 'Escape') {
            event.preventDefault();
            closeExperience();
        } else if (!finalReveal.hidden) {
            if (event.key === 'ArrowRight' || event.key === 'ArrowLeft' || event.key === ' ') event.preventDefault();
            else if (event.key === 'Tab') {
                event.preventDefault();
                finalCloseButton.focus();
            }
            return;
        } else if (!yearIntro.hidden) {
            if (event.key === 'ArrowRight' || event.key === 'ArrowLeft' || event.key === ' ') event.preventDefault();
            return;
        } else if (event.key === 'ArrowRight') {
            event.preventDefault();
            if (activeSlide < slides.length - 1) showSlide(activeSlide + 1);
        } else if (event.key === 'ArrowLeft') {
            event.preventDefault();
            if (activeSlide > 0) showSlide(activeSlide - 1);
        } else if (event.key === ' ' && !event.target.closest('button, a')) {
            event.preventDefault();
            if (experience.classList.contains('is-paused')) resumeStory();
            else pauseStory();
        } else if (event.key === 'Tab') {
            const focusable = Array.from(experience.querySelectorAll('button:not([disabled]), a[href]'))
                .filter(element => !element.closest('[inert]'));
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
})();
