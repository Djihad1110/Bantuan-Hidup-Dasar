// ==========================================
// VARIABEL GLOBAL
// ==========================================

// Audio untuk efek suara
let typingSound = null;
let buttonSound = null;
let isTyping = false;

// Timer
let timerInterval = null;
let timerSeconds = 0;

// Progress tracking
let completedChapters = [];

// Mode tracking: true jika masuk via Lanjutkan Belajar
let isLanjutkanBelajar = false;

// ==========================================
// INISIALISASI AUDIO
// ==========================================

function initAudio() {
    // Ganti 'keyboard-sound.mp3' dengan nama file audio Anda
    typingSound = new Audio('keyboard-sound.mp3');
    typingSound.volume = 0.8; // Atur volume (0.0 - 1.0) - Diperbesar agar lebih terdengar
    typingSound.loop = true; // Loop audio agar terus berbunyi saat typing
    typingSound.preload = 'auto'; // Preload audio

    // Ganti 'button-click.mp3' dengan nama file audio Anda
    buttonSound = new Audio('button-click.mp3');
    buttonSound.volume = 0.5;
    buttonSound.preload = 'auto'; // Preload audio

    // Coba load audio untuk memastikan siap dimainkan
    typingSound.load();
    buttonSound.load();
}

// ==========================================
// FUNGSI UNTUK MEMUTAR SUARA
// ==========================================

function playTypingSound() {
    if (typingSound && !isTyping) {
        typingSound.currentTime = 0;
        // Play dengan promise untuk handle error
        const playPromise = typingSound.play();
        if (playPromise !== undefined) {
            playPromise
                .then(() => {
                    isTyping = true;
                    console.log('Typing sound playing...');
                })
                .catch(err => {
                    console.log('Audio play failed:', err);
                    // Coba lagi setelah delay kecil
                    setTimeout(() => {
                        typingSound.play().then(() => {
                            isTyping = true;
                        }).catch(e => console.log('Retry failed:', e));
                    }, 100);
                });
        }
    }
}

function stopTypingSound() {
    if (typingSound) {
        typingSound.pause();
        typingSound.currentTime = 0;
        isTyping = false;
        console.log('Typing sound stopped');
    }
}

function playButtonSound() {
    if (buttonSound) {
        buttonSound.currentTime = 0;
        buttonSound.play().catch(err => console.log('Audio play failed:', err));
    }
}

// ==========================================
// TIMER FUNCTIONS
// ==========================================

function startTimer() {
    timerSeconds = 0;
    updateTimerDisplay();

    timerInterval = setInterval(() => {
        timerSeconds++;
        updateTimerDisplay();
    }, 1000);
}

function stopTimer() {
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
}

function updateTimerDisplay() {
    const minutes = Math.floor(timerSeconds / 60);
    const seconds = timerSeconds % 60;
    const display = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

    const timerElement = document.getElementById('timer');
    if (timerElement) {
        timerElement.textContent = display;
    }
}

// ==========================================
// FUNGSI TYPING ANIMATION DENGAN BORDER
// ==========================================

function typeWriter(element, text, speed = 50) {
    let i = 0;
    element.innerHTML = ''; // Kosongkan dulu

    // Ambil elemen border dan tombol NEXT
    const speechBubble = element.closest('.speech-bubble');
    const borderElement = speechBubble ? speechBubble.querySelector('.speech-border') : null;
    const nextButton = element.closest('.content-container').querySelector('.btn-next');

    // Sembunyikan tombol NEXT saat typing
    if (nextButton) {
        nextButton.style.opacity = '0';
        nextButton.style.pointerEvents = 'none';
    }

    // Reset border
    if (borderElement) {
        borderElement.style.clipPath = 'inset(0 100% 0 0)';
    }

    // Mulai suara keyboard
    playTypingSound();

    function type() {
        if (i < text.length) {
            element.innerHTML += text.charAt(i);

            // Update border animasi berdasarkan progress
            if (borderElement) {
                const progress = ((i + 1) / text.length) * 100;
                const clipValue = 100 - progress;
                borderElement.style.clipPath = `inset(0 ${clipValue}% 0 0)`;
            }

            i++;
            setTimeout(type, speed);
        } else {
            // Setelah selesai typing
            stopTypingSound();

            // Pastikan border penuh
            if (borderElement) {
                borderElement.style.clipPath = 'inset(0 0% 0 0)';
            }

            // Tampilkan tombol NEXT
            if (nextButton) {
                setTimeout(() => {
                    nextButton.style.transition = 'opacity 0.5s ease';
                    nextButton.style.opacity = '1';
                    nextButton.style.pointerEvents = 'auto';
                }, 300);
            }
        }
    }

    // Mulai typing setelah delay kecil
    setTimeout(type, 500);
}

// ==========================================
// CHAPTER MANAGEMENT FUNCTIONS
// ==========================================

function unlockChapter(chapterNumber) {
    const chapterBtn = document.querySelector(`.sidebar-btn[data-chapter="${chapterNumber}"]`);
    if (chapterBtn) {
        chapterBtn.classList.remove('locked');
        const lockIcon = chapterBtn.querySelector('.lock-icon');
        if (lockIcon) {
            lockIcon.remove();
        }

        // Add celebration effect
        chapterBtn.style.animation = 'pulse 0.5s ease';
        setTimeout(() => {
            chapterBtn.style.animation = '';
        }, 500);
    }
}

function switchToChapter(chapterNumber) {
    console.log('Switching to chapter:', chapterNumber);

    // Hide all chapter contents
    const allContents = document.querySelectorAll('.content-chapter');
    allContents.forEach(content => {
        content.classList.remove('active-chapter');
        content.style.display = 'none';
    });

    // Show selected chapter content
    const targetContent = document.getElementById(`chapter-${chapterNumber}-content`);
    if (targetContent) {
        targetContent.classList.add('active-chapter');
        targetContent.style.display = 'block';
        console.log('Chapter displayed:', chapterNumber);
    } else {
        console.error('Chapter not found:', chapterNumber);
    }

    // Update sidebar active state
    const allBtns = document.querySelectorAll('.sidebar-btn:not(.exit-btn)');
    allBtns.forEach(btn => btn.classList.remove('active'));

    const activeBtn = document.querySelector(`.sidebar-btn[data-chapter="${chapterNumber}"]`);
    if (activeBtn) {
        activeBtn.classList.add('active');
    }

    // Scroll to top
    const chapterContent = document.querySelector('.chapter-content');
    if (chapterContent) {
        chapterContent.scrollTop = 0;
    }
}

// ==========================================
// DOM LOADED EVENT
// ==========================================

document.addEventListener('DOMContentLoaded', () => {
    // Inisialisasi audio
    initAudio();

    // ==========================================
    // UNLOCK AUDIO - Penting untuk browser modern
    // ==========================================

    // Browser modern memblokir autoplay audio sampai ada user interaction
    // Event listener ini akan mengaktifkan audio setelah user klik pertama kali
    let audioUnlocked = false;

    const unlockAudio = () => {
        if (!audioUnlocked) {
            // Coba play dan pause untuk unlock audio context
            if (typingSound) {
                typingSound.play().then(() => {
                    typingSound.pause();
                    typingSound.currentTime = 0;
                    console.log('Audio unlocked!');
                }).catch(e => console.log('Audio unlock failed:', e));
            }
            if (buttonSound) {
                buttonSound.play().then(() => {
                    buttonSound.pause();
                    buttonSound.currentTime = 0;
                }).catch(e => console.log('Button sound unlock failed:', e));
            }
            audioUnlocked = true;
            // Remove listener setelah unlock
            document.removeEventListener('click', unlockAudio);
            document.removeEventListener('touchstart', unlockAudio);
        }
    };

    // Tambahkan listener untuk unlock audio
    document.addEventListener('click', unlockAudio);
    document.addEventListener('touchstart', unlockAudio);

    // ==========================================
    // KODE ASLI - Untuk halaman utama
    // ==========================================

    // Add sound effect to all buttons
    const buttons = document.querySelectorAll('.btn');

    buttons.forEach(btn => {
        btn.addEventListener('click', () => {
            // Skip sound for Mulai Materi button
            if (btn.id !== 'mulai-materi-btn') {
                playButtonSound();
            }
        });
    });

    // Animate mascot on load
    const mascot = document.querySelector('.visual-mascot');
    if (mascot) {
        mascot.style.opacity = '0';
        mascot.style.transform = 'scale(0.8)';
        mascot.style.transition = 'all 0.8s ease-out';

        setTimeout(() => {
            mascot.style.opacity = '1';
            mascot.style.transform = 'scale(1)';
        }, 300);
    }

    // ==========================================
    // TOMBOL MULAI BELAJAR
    // ==========================================

    const mulaiBelajarBtn = document.getElementById('mulai-belajar-btn');
    if (mulaiBelajarBtn) {
        mulaiBelajarBtn.addEventListener('click', () => {
            playButtonSound();
            // Pastikan mode bukan Lanjutkan Belajar
            isLanjutkanBelajar = false;
            // Sembunyikan halaman utama secara eksplisit
            const mainPage = document.getElementById('main-page');
            if (mainPage) mainPage.style.display = 'none';
            document.body.classList.add('step-mode');

            // Tampilkan step pertama
            goToStep('welcome');
        });
    }

    // ==========================================
    // TOMBOL LANJUTKAN BELAJAR
    // ==========================================

    const lanjutkanBelajarBtn = document.getElementById('lanjutkan-belajar-btn');
    if (lanjutkanBelajarBtn) {
        lanjutkanBelajarBtn.addEventListener('click', () => {
            playButtonSound();

            // Set flag: masuk via Lanjutkan Belajar (tanpa dialog animasi)
            isLanjutkanBelajar = true;

            // Unlock semua chapter
            unlockAllChapters();

            // Langsung ke halaman chapter tanpa animasi
            goToChapterPageDirect();
        });
    }

    // ==========================================
    // TOMBOL MULAI MATERI
    // ==========================================

    const mulaiMateriBtn = document.getElementById('mulai-materi-btn');
    if (mulaiMateriBtn) {
        mulaiMateriBtn.addEventListener('click', () => {
            goToChapterPage();
        });
    }

    // ==========================================
    // TOMBOL EXIT
    // ==========================================

    const exitBtn = document.getElementById('exit-btn');
    if (exitBtn) {
        exitBtn.addEventListener('click', () => {
            playButtonSound();
            // Reset mode flag saat keluar
            isLanjutkanBelajar = false;
            exitChapterPage();
        });
    }

    // ==========================================
    // SIDEBAR CHAPTER BUTTONS - Event Delegation
    // ==========================================

    const sidebar = document.querySelector('.chapter-sidebar');
    if (sidebar) {
        sidebar.addEventListener('click', (e) => {
            const btn = e.target.closest('.sidebar-btn');

            // Ignore if not a chapter button or if it's exit button
            if (!btn || btn.classList.contains('exit-btn')) return;

            // Check if button is locked
            if (btn.classList.contains('locked')) {
                // Show locked message
                showLockedMessage('Selesaikan chapter sebelumnya terlebih dahulu!');
                return;
            }

            // Play sound and switch chapter
            playButtonSound();
            const chapter = btn.getAttribute('data-chapter');
            switchToChapter(chapter);
        });
    }

    // ==========================================
    // TOMBOL SELESAI CHAPTER 1
    // ==========================================

    const finishChapter1Btn = document.getElementById('chapter-1-next');
    if (finishChapter1Btn) {
        finishChapter1Btn.addEventListener('click', () => {
            playButtonSound();

            if (isLanjutkanBelajar) {
                // Mode Lanjutkan Belajar: langsung pindah tanpa dialog
                if (!completedChapters.includes(1)) completedChapters.push(1);
                unlockChapter(2);
                setTimeout(() => { switchToChapter(2); }, 300);
            } else {
                // Mode Mulai Belajar: tampilkan dialog animasi
                showChapterDialog();
            }
        });
    }

    // ==========================================
    // TOMBOL SELESAI CHAPTER 2
    // ==========================================

    const finishChapter2Btn = document.getElementById('chapter-2-next');
    if (finishChapter2Btn) {
        finishChapter2Btn.addEventListener('click', () => {
            playButtonSound();

            if (isLanjutkanBelajar) {
                // Mode Lanjutkan Belajar: langsung pindah tanpa dialog
                if (!completedChapters.includes(2)) completedChapters.push(2);
                unlockChapter(3);
                setTimeout(() => { switchToChapter(3); }, 300);
            } else {
                // Mode Mulai Belajar: tampilkan dialog animasi
                showChapter2Dialog();
            }
        });
    }

    // Animasi mascot untuk step
    const mascotsLarge = document.querySelectorAll('.mascot-large');
    mascotsLarge.forEach(mascotLarge => {
        mascotLarge.style.opacity = '0';
        mascotLarge.style.transform = 'scale(0.8)';

        setTimeout(() => {
            mascotLarge.style.transition = 'all 0.8s ease-out';
            mascotLarge.style.opacity = '1';
            mascotLarge.style.transform = 'scale(1)';
        }, 300);
    });
});

// ==========================================
// FUNGSI UNTUK NAVIGASI STEP
// ==========================================

function goToStep(stepName) {
    // Sembunyikan semua section
    const allSections = document.querySelectorAll('.step-section');
    allSections.forEach(section => {
        section.classList.remove('active');
    });

    // Tampilkan section yang dipilih
    const targetSection = document.getElementById('step-' + stepName);
    if (targetSection) {
        setTimeout(() => {
            targetSection.classList.add('active');

            // Jalankan typing animation untuk text dengan border
            const speechText = targetSection.querySelector('.speech-bubble p');
            if (speechText) {
                // Gunakan data-text untuk menyimpan teks asli agar tidak rusak saat diulang
                if (!speechText.dataset.originalText) {
                    speechText.dataset.originalText = speechText.textContent;
                }
                const originalText = speechText.dataset.originalText;
                typeWriter(speechText, originalText, 50); // 50ms per karakter
            }

        }, 100);
    }

    // Jika step adalah video, setup event listener
    if (stepName === 'video') {
        setupVideoListener();
    }
}

// ==========================================
// FUNGSI UNTUK VIDEO PLAYER
// ==========================================

function setupVideoListener() {
    const video = document.getElementById('openingVideo');
    const nextBtn = document.getElementById('videoNextBtn');

    if (!video || !nextBtn) return;

    // Sembunyikan tombol next di awal
    nextBtn.style.display = 'none';

    // Event listener ketika video selesai
    video.addEventListener('ended', function () {
        playButtonSound();
        nextBtn.style.display = 'inline-block';
        nextBtn.style.animation = 'fadeIn 0.5s forwards';
    });

    // Event listener ketika video di-play
    video.addEventListener('play', function () {
        nextBtn.style.display = 'none';
    });

    // Optional: Tampilkan tombol jika user sudah menonton 90% video
    video.addEventListener('timeupdate', function () {
        if (video.currentTime / video.duration > 0.9) {
            nextBtn.style.display = 'inline-block';
            nextBtn.style.animation = 'fadeIn 0.5s forwards';
        }
    });
}

// ==========================================
// FUNGSI UNTUK CHAPTER PAGE
// ==========================================

function goToChapterPage() {
    // Sembunyikan semua step sections
    const allSections = document.querySelectorAll('.step-section');
    allSections.forEach(section => {
        section.classList.remove('active');
    });

    // Sembunyikan halaman utama
    const mainPage = document.getElementById('main-page');
    if (mainPage) mainPage.style.display = 'none';

    // Tambahkan class chapter-mode ke body
    document.body.classList.remove('step-mode');
    document.body.classList.add('chapter-mode');

    // Tampilkan chapter page
    const chapterPage = document.getElementById('chapter-page');
    if (chapterPage) {
        chapterPage.classList.add('active');
    }

    // Show chapter 1 by default
    switchToChapter(1);

    // Mulai timer
    startTimer();
}

// ==========================================
// FUNGSI UNTUK LANJUTKAN BELAJAR
// ==========================================

function unlockAllChapters() {
    // Unlock semua chapter (1, 2, dan 3)
    for (let i = 1; i <= 3; i++) {
        const chapterBtn = document.querySelector(`.sidebar-btn[data-chapter="${i}"]`);
        if (chapterBtn) {
            chapterBtn.classList.remove('locked');
            const lockIcon = chapterBtn.querySelector('.lock-icon');
            if (lockIcon) {
                lockIcon.remove();
            }
        }
    }
}

function goToChapterPageDirect() {
    // Sembunyikan halaman utama langsung tanpa step
    const mainPage = document.getElementById('main-page');
    if (mainPage) {
        mainPage.style.display = 'none';
    }

    // Tambahkan class chapter-mode ke body
    document.body.classList.remove('step-mode');
    document.body.classList.add('chapter-mode');

    // Tampilkan chapter page
    const chapterPage = document.getElementById('chapter-page');
    if (chapterPage) {
        chapterPage.classList.add('active');
    }

    // Show chapter 1 by default
    switchToChapter(1);

    // Mulai timer
    startTimer();
}

function exitChapterPage() {
    // Stop timer
    stopTimer();

    // Sembunyikan chapter page
    const chapterPage = document.getElementById('chapter-page');
    if (chapterPage) {
        chapterPage.classList.remove('active');
    }

    // Kembali ke halaman utama
    document.body.classList.remove('chapter-mode');
    document.body.classList.remove('step-mode');

    // Tampilkan halaman utama
    const mainPage = document.getElementById('main-page');
    if (mainPage) {
        mainPage.style.display = 'flex';
    }

    // Reset semua step sections agar tidak overlap saat Mulai Belajar diklik lagi
    const allSections = document.querySelectorAll('.step-section');
    allSections.forEach(section => {
        section.classList.remove('active');
    });

    // Reset sidebar: kunci kembali chapter 2 dan 3
    const ch2Btn = document.querySelector('.sidebar-btn[data-chapter="2"]');
    const ch3Btn = document.querySelector('.sidebar-btn[data-chapter="3"]');
    if (ch2Btn && !ch2Btn.querySelector('.lock-icon')) {
        ch2Btn.classList.add('locked');
        const lock2 = document.createElement('span');
        lock2.className = 'lock-icon';
        lock2.textContent = '🔒';
        ch2Btn.insertBefore(lock2, ch2Btn.firstChild);
    }
    if (ch3Btn && !ch3Btn.querySelector('.lock-icon')) {
        ch3Btn.classList.add('locked');
        const lock3 = document.createElement('span');
        lock3.className = 'lock-icon';
        lock3.textContent = '🔒';
        ch3Btn.insertBefore(lock3, ch3Btn.firstChild);
    }

    // Reset completedChapters
    completedChapters = [];

    // Reset timer
    timerSeconds = 0;
    updateTimerDisplay();

    // Reset quiz state agar kuis bisa dimulai ulang dengan benar
    currentQuestionIndex = 0;
    score = 0;
    correctAnswers = 0;
    wrongAnswers = 0;

    // Reset tampilan quiz ke kondisi awal (intro)
    const quizIntro = document.querySelector('.quiz-intro-ch3');
    if (quizIntro) quizIntro.style.display = '';
    const quizContainer = document.getElementById('quiz-container');
    if (quizContainer) quizContainer.style.display = 'none';
    const quizResult = document.getElementById('quiz-result');
    if (quizResult) quizResult.style.display = 'none';
}


// ==========================================
// SUCCESS & LOCKED MESSAGE
// ==========================================

function showSuccessMessage(message) {
    // Create message element
    const messageDiv = document.createElement('div');
    messageDiv.style.position = 'fixed';
    messageDiv.style.top = '50%';
    messageDiv.style.left = '50%';
    messageDiv.style.transform = 'translate(-50%, -50%)';
    messageDiv.style.backgroundColor = '#2ecc71';
    messageDiv.style.color = 'white';
    messageDiv.style.padding = '2rem 3rem';
    messageDiv.style.borderRadius = '20px';
    messageDiv.style.fontSize = '1.5rem';
    messageDiv.style.fontWeight = '700';
    messageDiv.style.zIndex = '9999';
    messageDiv.style.boxShadow = '0 10px 40px rgba(46, 204, 113, 0.5)';
    messageDiv.style.animation = 'fadeIn 0.5s ease';
    messageDiv.textContent = message;

    document.body.appendChild(messageDiv);

    // Remove after 2 seconds
    setTimeout(() => {
        messageDiv.style.animation = 'fadeOut 0.5s ease';
        setTimeout(() => {
            document.body.removeChild(messageDiv);
        }, 500);
    }, 2000);
}

function showLockedMessage(message) {
    // Create message element
    const messageDiv = document.createElement('div');
    messageDiv.style.position = 'fixed';
    messageDiv.style.top = '50%';
    messageDiv.style.left = '50%';
    messageDiv.style.transform = 'translate(-50%, -50%)';
    messageDiv.style.backgroundColor = '#e74c3c';
    messageDiv.style.color = 'white';
    messageDiv.style.padding = '2rem 3rem';
    messageDiv.style.borderRadius = '20px';
    messageDiv.style.fontSize = '1.5rem';
    messageDiv.style.fontWeight = '700';
    messageDiv.style.zIndex = '9999';
    messageDiv.style.boxShadow = '0 10px 40px rgba(231, 76, 60, 0.5)';
    messageDiv.style.animation = 'fadeIn 0.5s ease';
    messageDiv.textContent = '🔒 ' + message;

    document.body.appendChild(messageDiv);

    // Remove after 2 seconds
    setTimeout(() => {
        messageDiv.style.animation = 'fadeOut 0.5s ease';
        setTimeout(() => {
            document.body.removeChild(messageDiv);
        }, 500);
    }, 2000);
}

// ==========================================
// QUIZ FUNCTIONALITY - CHAPTER 3
// Copy JavaScript ini dan paste ke bagian akhir file script.js Anda
// Paste sebelum closing tag script
// ==========================================

const quizQuestions = [
    {
        question: "Apa kepanjangan dari RJP?",
        options: [
            "Resusitasi Jantung Paru",
            "Rehabilitasi Jantung Paru",
            "Resusitasi Jantung Pernapasan",
            "Rehabilitasi Jantung Pernapasan"
        ],
        correct: 0,
        feedback: {
            correct: "Keren banget...!",
            wrong: "Aku sarankan kamu mengulangi Chapter 1 dan 2 pelan-pelan... Aku siap menemani kapan pun"
        }
    },
    {
        question: "Berapa kedalaman kompresi dada yang tepat pada orang dewasa?",
        options: [
            "3-4 cm",
            "5-6 cm",
            "7-8 cm",
            "2-3 cm"
        ],
        correct: 1,
        feedback: {
            correct: "Mantap! Kamu sudah paham kedalaman kompresi yang tepat!",
            wrong: "Ingat ya, kedalaman kompresi yang tepat adalah 5-6 cm untuk orang dewasa"
        }
    },
    {
        question: "Berapa kecepatan kompresi dada per menit yang direkomendasikan?",
        options: [
            "60-80 kali/menit",
            "80-100 kali/menit",
            "100-120 kali/menit",
            "120-140 kali/menit"
        ],
        correct: 2,
        feedback: {
            correct: "Sempurna! 100-120 kali per menit adalah kecepatan yang tepat!",
            wrong: "Kecepatan yang tepat adalah 100-120 kompresi per menit ya"
        }
    },
    {
        question: "Apa yang dimaksud dengan 3A dalam BHD?",
        options: [
            "Aman, Awas, Aktif",
            "Aman Diri, Aman Pasien, Aman Lingkungan",
            "Airway, Awas, Aman",
            "Aktif, Aman, Awas"
        ],
        correct: 1,
        feedback: {
            correct: "Benar sekali! 3A adalah Aman Diri, Aman Pasien, dan Aman Lingkungan!",
            wrong: "3A adalah Aman Diri, Aman Pasien, dan Aman Lingkungan ya"
        }
    },
    {
        question: "Berapa rasio kompresi dan ventilasi pada RJP?",
        options: [
            "15:2",
            "20:2",
            "30:2",
            "30:1"
        ],
        correct: 2,
        feedback: {
            correct: "Betul! 30 kompresi dan 2 ventilasi adalah rasio yang tepat!",
            wrong: "Rasio yang benar adalah 30 kompresi berbanding 2 ventilasi"
        }
    },
    {
        question: "Teknik apa yang digunakan untuk membuka jalan napas jika TIDAK ada cedera tulang belakang?",
        options: [
            "Jaw Thrust",
            "Head Tilt-Chin Lift",
            "Neck Extension",
            "Chin Push"
        ],
        correct: 1,
        feedback: {
            correct: "Tepat! Head Tilt-Chin Lift digunakan jika tidak ada cedera tulang belakang!",
            wrong: "Yang benar adalah Head Tilt-Chin Lift untuk kasus tanpa cedera tulang belakang"
        }
    },
    {
        question: "Dimana posisi tangan yang benar untuk melakukan kompresi dada?",
        options: [
            "Di tengah perut",
            "Di tengah dada pada setengah bagian bawah sternum",
            "Di atas perut",
            "Di sisi kiri dada"
        ],
        correct: 1,
        feedback: {
            correct: "Benar! Posisi di tengah dada pada setengah bagian bawah sternum!",
            wrong: "Posisi yang benar adalah di tengah dada pada setengah bagian bawah sternum"
        }
    },
    {
        question: "Berapa lama maksimal untuk mengecek nadi dan napas?",
        options: [
            "5 detik",
            "10 detik",
            "15 detik",
            "20 detik"
        ],
        correct: 1,
        feedback: {
            correct: "Tepat sekali! Maksimal 10 detik untuk mengecek nadi dan napas!",
            wrong: "Waktu maksimal untuk mengecek adalah 10 detik ya"
        }
    },
    {
        question: "Apa kepanjangan dari ROSC?",
        options: [
            "Return of Standard Circulation",
            "Return of Spontaneous Circulation",
            "Recovery of Standard Circulation",
            "Recovery of Spontaneous Circulation"
        ],
        correct: 1,
        feedback: {
            correct: "Mantap! ROSC adalah Return of Spontaneous Circulation!",
            wrong: "ROSC adalah Return of Spontaneous Circulation"
        }
    },
    {
        question: "Kapan kita harus menghentikan RJP?",
        options: [
            "Setelah 5 menit",
            "Setelah 10 menit",
            "Ketika korban menunjukkan tanda ROSC, tenaga medis datang, atau penolong kelelahan",
            "Ketika korban tidak bergerak"
        ],
        correct: 2,
        feedback: {
            correct: "Benar! RJP dihentikan saat ada ROSC, tenaga medis datang, atau penolong kelelahan!",
            wrong: "RJP dihentikan saat korban ROSC, tenaga medis datang, atau penolong kelelahan"
        }
    }
];

let currentQuestionIndex = 0;
let score = 0;
let correctAnswers = 0;
let wrongAnswers = 0;

// Event Listeners untuk Quiz
document.addEventListener('DOMContentLoaded', () => {

    // Start Quiz Button
    const startQuizBtn = document.getElementById('start-quiz-btn');
    if (startQuizBtn) {
        startQuizBtn.addEventListener('click', () => {
            playButtonSound();
            // Sembunyikan hanya bagian intro (bukan header Chapter 3)
            const quizIntro = document.querySelector('.quiz-intro-ch3');
            if (quizIntro) quizIntro.style.display = 'none';
            document.getElementById('quiz-container').style.display = 'block';
            loadQuestion();
        });
    }

    // Next Question Button
    const nextQuestionBtn = document.getElementById('next-question-btn');
    if (nextQuestionBtn) {
        nextQuestionBtn.addEventListener('click', () => {
            playButtonSound();
            currentQuestionIndex++;
            if (currentQuestionIndex < quizQuestions.length) {
                loadQuestion();
            } else {
                showResults();
            }
        });
    }

    // Retry Quiz Button
    const retryQuizBtn = document.getElementById('retry-quiz-btn');
    if (retryQuizBtn) {
        retryQuizBtn.addEventListener('click', () => {
            playButtonSound();
            resetQuiz();
        });
    }

    // Finish Quiz Button
    const finishQuizBtn = document.getElementById('finish-quiz-btn');
    if (finishQuizBtn) {
        finishQuizBtn.addEventListener('click', () => {
            playButtonSound();
            exitChapterPage();
        });
    }
});

function loadQuestion() {
    const question = quizQuestions[currentQuestionIndex];

    // Update progress
    const progress = ((currentQuestionIndex + 1) / quizQuestions.length) * 100;
    document.getElementById('progress-fill').style.width = progress + '%';
    document.getElementById('current-question').textContent = currentQuestionIndex + 1;
    document.getElementById('total-questions').textContent = quizQuestions.length;

    // Load question
    document.getElementById('question-text').textContent = question.question;

    // Load options
    const optionsContainer = document.getElementById('options-container');
    optionsContainer.innerHTML = '';

    question.options.forEach((option, index) => {
        const button = document.createElement('button');
        button.className = 'option-btn';
        button.textContent = option;
        button.onclick = () => selectAnswer(index);
        optionsContainer.appendChild(button);
    });

    // Hide correct answer display and navigation button
    document.getElementById('correct-answer-display').style.display = 'none';
    document.getElementById('quiz-navigation').style.display = 'none';
    document.querySelector('.question-card').style.display = 'block';
}

function selectAnswer(selectedIndex) {
    playButtonSound();

    const question = quizQuestions[currentQuestionIndex];
    const options = document.querySelectorAll('.option-btn');

    // Disable all buttons
    options.forEach(btn => btn.disabled = true);

    // Check answer
    const isCorrect = selectedIndex === question.correct;

    if (isCorrect) {
        score += 10;
        correctAnswers++;
        options[selectedIndex].classList.add('correct');
    } else {
        wrongAnswers++;
        options[selectedIndex].classList.add('wrong');
        options[question.correct].classList.add('correct');

        // Show correct answer and explanation below the question
        const correctAnswerDisplay = document.getElementById('correct-answer-display');
        const correctAnswerText = document.getElementById('correct-answer-text');
        correctAnswerText.innerHTML = `<strong>Jawaban yang benar:</strong> ${question.options[question.correct]}<br><br><strong>Penjelasan:</strong> ${question.feedback.wrong}`;
        correctAnswerDisplay.style.display = 'block';
    }

    // Show next button after a short delay
    setTimeout(() => {
        const quizNavigation = document.getElementById('quiz-navigation');
        quizNavigation.style.display = 'block';
    }, 500);
}

function showResults() {
    document.getElementById('quiz-container').style.display = 'none';
    document.getElementById('quiz-result').style.display = 'block';

    // Calculate percentage
    const percentage = score;

    // Update score display
    document.getElementById('final-score').textContent = percentage;
    document.getElementById('correct-count').textContent = correctAnswers;
    document.getElementById('wrong-count').textContent = wrongAnswers;

    // Determine result status
    const statusElement = document.getElementById('result-status');

    if (percentage >= 80) {
        statusElement.textContent = '🎉 LULUS! Kamu Hebat!';
        statusElement.style.color = '#4caf50';
    } else {
        statusElement.textContent = '📚 Belajar Lagi Ya!';
        statusElement.style.color = '#f44336';
    }
}

function resetQuiz() {
    currentQuestionIndex = 0;
    score = 0;
    correctAnswers = 0;
    wrongAnswers = 0;

    document.getElementById('quiz-result').style.display = 'none';
    document.getElementById('quiz-container').style.display = 'block';
    // Pastikan intro tersembunyi saat retry
    const quizIntro = document.querySelector('.quiz-intro-ch3');
    if (quizIntro) quizIntro.style.display = 'none';

    loadQuestion();
}
// Add CSS animation for pulse effect
const style = document.createElement('style');
style.textContent = `
    @keyframes pulse {
        0%, 100% {
            transform: scale(1);
        }
        50% {
            transform: scale(1.1);
        }
    }
    
    @keyframes fadeOut {
        from {
            opacity: 1;
            transform: translate(-50%, -50%) scale(1);
        }
        to {
            opacity: 0;
            transform: translate(-50%, -50%) scale(0.8);
        }
    }
`;
document.head.appendChild(style);

// ==========================================
// CHAPTER DIALOG FUNCTIONS
// ==========================================

function showChapterDialog() {
    const dialogOverlay = document.getElementById('chapter-1-dialog');
    const dialogText = document.getElementById('dialog-text');
    const dialogNextBtn = document.getElementById('dialog-next-btn');

    // Array pesan yang akan ditampilkan berurutan
    const messages = [
        "Biasanya banyak orang ingin langsung menolong... tapi tidak semua tahu caranya...",
        "RJP bukan sekadar gerakan... Ada alasan ilmiah di setiap langkahnya.....",
        "Yuk, pahami langkah-langkahnya dulu sebelum bertindak...."
    ];

    let currentMessageIndex = 0;

    // Tampilkan dialog
    dialogOverlay.classList.add('active');

    // Fungsi untuk menampilkan pesan berikutnya
    function showNextMessage() {
        if (currentMessageIndex < messages.length) {
            // Jalankan typing animation untuk pesan saat ini
            typeWriterDialog(dialogText, messages[currentMessageIndex], 50);
            currentMessageIndex++;
        }
    }

    // Tampilkan pesan pertama
    setTimeout(() => {
        showNextMessage();
    }, 500);

    // Event listener untuk tombol NEXT di dialog
    dialogNextBtn.onclick = () => {
        playButtonSound();

        // Jika masih ada pesan yang belum ditampilkan
        if (currentMessageIndex < messages.length) {
            // Sembunyikan tombol NEXT
            dialogNextBtn.style.opacity = '0';
            dialogNextBtn.style.pointerEvents = 'none';
            dialogNextBtn.style.display = 'none';

            // Tampilkan pesan berikutnya setelah delay kecil
            setTimeout(() => {
                showNextMessage();
            }, 300);
        } else {
            // Semua pesan sudah ditampilkan, lanjut ke chapter 2
            // Sembunyikan dialog
            dialogOverlay.classList.remove('active');

            // Mark chapter 1 as completed
            if (!completedChapters.includes(1)) {
                completedChapters.push(1);
            }

            // Unlock chapter 2
            unlockChapter(2);

            // Switch to chapter 2
            setTimeout(() => {
                switchToChapter(2);
            }, 1500);
        }
    };
}

function typeWriterDialog(element, text, speed = 50) {
    let i = 0;
    element.innerHTML = ''; // Kosongkan dulu

    // Ambil elemen border dan tombol NEXT
    const speechBubble = element.closest('.dialog-speech-bubble');
    const borderElement = speechBubble ? speechBubble.querySelector('.dialog-speech-border') : null;
    const nextButton = document.getElementById('dialog-next-btn');

    // Sembunyikan tombol NEXT saat typing
    if (nextButton) {
        nextButton.style.opacity = '0';
        nextButton.style.pointerEvents = 'none';
        nextButton.style.display = 'none';
    }

    // Reset border
    if (borderElement) {
        borderElement.style.clipPath = 'inset(0 100% 0 0)';
    }

    // Mulai suara keyboard
    playTypingSound();

    function type() {
        if (i < text.length) {
            element.innerHTML += text.charAt(i);

            // Update border animasi berdasarkan progress
            if (borderElement) {
                const progress = ((i + 1) / text.length) * 100;
                const clipValue = 100 - progress;
                borderElement.style.clipPath = `inset(0 ${clipValue}% 0 0)`;
            }

            i++;
            setTimeout(type, speed);
        } else {
            // Setelah selesai typing
            stopTypingSound();

            // Pastikan border penuh
            if (borderElement) {
                borderElement.style.clipPath = 'inset(0 0% 0 0)';
            }

            // Tampilkan tombol NEXT
            if (nextButton) {
                setTimeout(() => {
                    nextButton.style.display = 'inline-block';
                    nextButton.style.transition = 'opacity 0.5s ease';
                    nextButton.style.opacity = '1';
                    nextButton.style.pointerEvents = 'auto';
                }, 300);
            }
        }
    }

    // Mulai typing setelah delay kecil
    setTimeout(type, 500);
}

// ==========================================
// CHAPTER 2 DIALOG FUNCTIONS
// ==========================================

function showChapter2Dialog() {
    const dialogOverlay = document.getElementById('chapter-2-dialog');
    const dialogText = document.getElementById('dialog-text-2');
    const dialogNextBtn = document.getElementById('dialog-next-btn-2');

    // Array pesan yang akan ditampilkan berurutan
    const messages = [
        "Sampai di sini, kamu sudah belajar dasarnya... dan juga langkah-langkah RJP",
        "Sekarang, aku mau ngajak kamu satu langkah lagi....",
        "Ini bukan ujian.... Ini cara buat kamu tahu sejauh mana kamu sudah memahami!...."
    ];

    let currentMessageIndex = 0;

    // Tampilkan dialog
    dialogOverlay.classList.add('active');

    // Fungsi untuk menampilkan pesan berikutnya
    function showNextMessage() {
        if (currentMessageIndex < messages.length) {
            // Jalankan typing animation untuk pesan saat ini
            typeWriterDialog2(dialogText, messages[currentMessageIndex], 50);
            currentMessageIndex++;
        }
    }

    // Tampilkan pesan pertama
    setTimeout(() => {
        showNextMessage();
    }, 500);

    // Event listener untuk tombol NEXT di dialog
    dialogNextBtn.onclick = () => {
        playButtonSound();

        // Jika masih ada pesan yang belum ditampilkan
        if (currentMessageIndex < messages.length) {
            // Sembunyikan tombol NEXT
            dialogNextBtn.style.opacity = '0';
            dialogNextBtn.style.pointerEvents = 'none';
            dialogNextBtn.style.display = 'none';

            // Tampilkan pesan berikutnya setelah delay kecil
            setTimeout(() => {
                showNextMessage();
            }, 300);
        } else {
            // Semua pesan sudah ditampilkan, lanjut ke chapter 3
            // Sembunyikan dialog
            dialogOverlay.classList.remove('active');

            // Mark chapter 2 as completed
            if (!completedChapters.includes(2)) {
                completedChapters.push(2);
            }

            // Unlock chapter 3
            unlockChapter(3);

            // Switch to chapter 3
            setTimeout(() => {
                switchToChapter(3);
            }, 1500);
        }
    };
}

function typeWriterDialog2(element, text, speed = 50) {
    let i = 0;
    element.innerHTML = ''; // Kosongkan dulu

    // Ambil elemen border dan tombol NEXT
    const speechBubble = element.closest('.dialog-speech-bubble');
    const borderElement = speechBubble ? speechBubble.querySelector('.dialog-speech-border') : null;
    const nextButton = document.getElementById('dialog-next-btn-2');

    // Sembunyikan tombol NEXT saat typing
    if (nextButton) {
        nextButton.style.opacity = '0';
        nextButton.style.pointerEvents = 'none';
        nextButton.style.display = 'none';
    }

    // Reset border
    if (borderElement) {
        borderElement.style.clipPath = 'inset(0 100% 0 0)';
    }

    // Mulai suara keyboard
    playTypingSound();

    function type() {
        if (i < text.length) {
            element.innerHTML += text.charAt(i);

            // Update border animasi berdasarkan progress
            if (borderElement) {
                const progress = ((i + 1) / text.length) * 100;
                const clipValue = 100 - progress;
                borderElement.style.clipPath = `inset(0 ${clipValue}% 0 0)`;
            }

            i++;
            setTimeout(type, speed);
        } else {
            // Setelah selesai typing
            stopTypingSound();

            // Pastikan border penuh
            if (borderElement) {
                borderElement.style.clipPath = 'inset(0 0% 0 0)';
            }

            // Tampilkan tombol NEXT
            if (nextButton) {
                setTimeout(() => {
                    nextButton.style.display = 'inline-block';
                    nextButton.style.transition = 'opacity 0.5s ease';
                    nextButton.style.opacity = '1';
                    nextButton.style.pointerEvents = 'auto';
                }, 300);
            }
        }
    }

    // Mulai typing setelah delay kecil
    setTimeout(type, 500);
}
