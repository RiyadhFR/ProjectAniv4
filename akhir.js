/* =========================================================
   LOGIKA LOGIN, TIMER, SURAT, KARTU 4 TAHUN & ANIMASI
   ========================================================= */
(function () {
  'use strict';

  /* ---------- 1. Konfigurasi Utama & Data Bawaan ---------- */
  var EXPECTED_NICKNAME = 'bae';
  var EXPECTED_DATE = '2022-12-25';
  var WIB_OFFSET_MS = 7 * 60 * 60 * 1000;
  var START_TIMESTAMP_UTC = Date.UTC(2022, 11, 25, -7, 0, 0); // 25 Des 2022 00:00 WIB

  var STORAGE_KEYS = {
    letter: 'anniv4_koyatt_letter_v2',
    timeline: 'anniv4_koyatt_timeline_v2',
    hugs: 'anniv4_koyatt_hugs_v2',
  };

  var DEFAULT_LETTER =
    'Halo Bae,\n\n' +
    'Selamat Anniversary yang ke-4 ya, sayang. Nggak terasa sejak 25 Desember 2022, sudah empat tahun kita berjalan berdampingan, saling belajar memahami, tertawa bareng hal-hal receh, dan saling menguatkan saat hari terasa berat.\n\n' +
    'Terima kasih sudah sabar menghadapi segala kekurangan KOYATT. Terima kasih sudah tetap tinggal, selalu mendengar cerita panjang maupun diamnya KOYATT, dan terus membawa hangat yang nggak tergantikan di setiap hariku.\n\n' +
    'Empat tahun ini adalah bab favorit yang pernah KOYATT jalani. Semoga di tahun-tahun berikutnya kita tetap bisa saling menggenggam, merayakan banyak pencapaian kecil dan besar, serta tetap jatuh cinta pada orang yang sama setiap pagi.\n\n' +
    'I love you more than words can fit in this letter, Bae.';

  var DEFAULT_TIMELINE = [
    {
      id: 'yr_1',
      badge: 'Tahun Ke-1',
      period: 'Des 2022 — Des 2023',
      title: 'Awal Cerita yang Manis',
      front: 'Momen pertama kita saling memilih sejak 25 Desember 2022 dan mulai membangun kebiasaan kecil bersama.',
      back: 'Tahun pertama penuh rasa gugup yang berubah jadi nyaman. Dari obrolan sederhana sampai tawa yang lupa waktu, KOYATT sadar sejak awal kalau Bae itu rumah yang selama ini dicari.',
    },
    {
      id: 'yr_2',
      badge: 'Tahun Ke-2',
      period: 'Des 2023 — Des 2024',
      title: 'Belajar Mengenal Lebih Dalam',
      front: 'Mulai paham bahasa hati satu sama lain, termasuk cara menenangkan saat salah satu sedang lelah.',
      back: 'Di tahun kedua kita belajar bahwa cinta bukan cuma tentang hari-hari mudah, tapi tentang bagaimana tetap saling mendengarkan, menurunkan ego, dan kembali berpelukan setelah beda pendapat.',
    },
    {
      id: 'yr_3',
      badge: 'Tahun Ke-3',
      period: 'Des 2024 — Des 2025',
      title: 'Tumbuh & Bertahan Bersama',
      front: 'Mendukung mimpi masing-masing sambil merayakan setiap langkah kecil yang berhasil dilewati.',
      back: 'Terima kasih sudah jadi suporter paling setia buat KOYATT sepanjang tahun ketiga. Melihat Bae tumbuh makin hebat selalu jadi hal yang bikin KOYATT bangga banget.',
    },
    {
      id: 'yr_4',
      badge: 'Tahun Ke-4',
      period: 'Des 2025 — Des 2026',
      title: 'Selamanya Memilih Bae',
      front: 'Empat tahun sudah lewat, dan rasa sayang KOYATT justru terasa semakin tenang dan utuh.',
      back: 'Selamat 4 tahun, Bae! Semoga kita masih diberi banyak waktu untuk terus berjalan bersama, bercanda tanpa jaim, dan menuliskan lebih banyak bab indah lagi di masa depan.',
    },
  ];

  var HUG_MESSAGES = [
    'Pelukan hangat dari KOYATT sudah mendarat! Tarik napas pelan ya, Bae.',
    'Apa pun yang lagi Bae lewati hari ini, kamu nggak sendirian.',
    'Pengingat kecil: Bae itu cantik, hebat, dan sangat disayang KOYATT.',
    'Kalau lagi capek, istirahat sebentar ya—KOYATT selalu bangga sama kamu.',
    'Satu pelukan ekstra erat spesial edisi 4 tahun kita! ♥',
    'Terima kasih sudah lahir dan hadir di hidup KOYATT, Bae.',
    'Kapan pun dunia terasa berisik, pelukan KOYATT selalu jadi tempat tenang buatmu.',
  ];

  /* ---------- 2. Helper Penyimpanan Aman (localStorage) ---------- */
  function safeGetText(key, fallback) {
    try {
      var val = localStorage.getItem(key);
      return val !== null && val !== '' ? val : fallback;
    } catch (err) {
      return fallback;
    }
  }

  function safeSetText(key, value) {
    try {
      localStorage.setItem(key, value);
      return true;
    } catch (err) {
      return false;
    }
  }

  function safeGetJson(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return fallback.slice();
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : fallback.slice();
    } catch (err) {
      return fallback.slice();
    }
  }

  function safeSetJson(key, data) {
    try {
      localStorage.setItem(key, JSON.stringify(data));
      return true;
    } catch (err) {
      return false;
    }
  }

  /* ---------- 3. State Aplikasi ---------- */
  var letterText = safeGetText(STORAGE_KEYS.letter, DEFAULT_LETTER);
  var timelineData = safeGetJson(STORAGE_KEYS.timeline, DEFAULT_TIMELINE);
  var hugCount = parseInt(safeGetText(STORAGE_KEYS.hugs, '0'), 10);
  if (isNaN(hugCount) || hugCount < 0) hugCount = 0;

  var heartsEnabled = true;
  var envelopeOpen = false;
  var editingTimelineId = null;
  var pendingConfirmCallback = null;
  var counterTimerId = null;

  /* ---------- 4. Referensi Elemen DOM ---------- */
  var confettiCanvas = document.getElementById('confetti-canvas');
  var confettiCtx = confettiCanvas.getContext('2d');
  var floatingLayer = document.getElementById('floating-layer');
  var toastContainer = document.getElementById('toast-container');

  var loginScreen = document.getElementById('login-screen');
  var loginForm = document.getElementById('login-form');
  var nicknameInput = document.getElementById('nickname-input');
  var dateInput = document.getElementById('date-input');
  var loginError = document.getElementById('login-error');
  var hintToggleBtn = document.getElementById('hint-toggle-btn');
  var hintBox = document.getElementById('hint-box');

  var mainApp = document.getElementById('main-app');
  var toggleHeartsBtn = document.getElementById('toggle-hearts-btn');
  var toggleHeartsLabel = document.getElementById('toggle-hearts-label');
  var lockBtn = document.getElementById('lock-btn');
  var mobileMenuBtn = document.getElementById('mobile-menu-btn');
  var mobileNav = document.getElementById('mobile-nav');

  var cntYears = document.getElementById('cnt-years');
  var cntMonths = document.getElementById('cnt-months');
  var cntDays = document.getElementById('cnt-days');
  var cntHours = document.getElementById('cnt-hours');
  var cntMinutes = document.getElementById('cnt-minutes');
  var cntSeconds = document.getElementById('cnt-seconds');
  var annivDayBanner = document.getElementById('anniv-day-banner');

  var envelopeBox = document.getElementById('envelope-box');
  var envelopeHint = document.getElementById('envelope-hint');
  var letterCard = document.getElementById('letter-card');
  var letterContent = document.getElementById('letter-content');
  var editLetterBtn = document.getElementById('edit-letter-btn');
  var copyLetterBtn = document.getElementById('copy-letter-btn');
  var closeLetterBtn = document.getElementById('close-letter-btn');

  var timelineGrid = document.getElementById('timeline-grid');

  var hugBtn = document.getElementById('hug-btn');
  var hugCountEl = document.getElementById('hug-count');
  var hugRandomMsg = document.getElementById('hug-random-msg');
  var resetHugBtn = document.getElementById('reset-hug-btn');

  var letterModal = document.getElementById('letter-modal');
  var letterForm = document.getElementById('letter-form');
  var letterTextarea = document.getElementById('letter-textarea');
  var letterModalClose = document.getElementById('letter-modal-close');
  var letterCancelBtn = document.getElementById('letter-cancel-btn');
  var letterResetBtn = document.getElementById('letter-reset-btn');

  var timelineModal = document.getElementById('timeline-modal');
  var timelineForm = document.getElementById('timeline-form');
  var tlPeriodInput = document.getElementById('tl-period-input');
  var tlTitleInput = document.getElementById('tl-title-input');
  var tlFrontInput = document.getElementById('tl-front-input');
  var tlBackInput = document.getElementById('tl-back-input');
  var timelineModalClose = document.getElementById('timeline-modal-close');
  var timelineCancelBtn = document.getElementById('timeline-cancel-btn');

  var confirmModal = document.getElementById('confirm-modal');
  var confirmTitle = document.getElementById('confirm-title');
  var confirmMessage = document.getElementById('confirm-message');
  var confirmOkBtn = document.getElementById('confirm-ok-btn');
  var confirmCancelBtn = document.getElementById('confirm-cancel-btn');

  /* ---------- 5. Notifikasi Toast & Helper Modal ---------- */
  function showToast(message, icon) {
    var toast = document.createElement('div');
    toast.className =
      'pointer-events-auto flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-burgundyDark text-blush text-xs sm:text-sm font-medium shadow-xl border border-goldWarm/30 reveal-up';

    var iconSpan = document.createElement('span');
    iconSpan.setAttribute('aria-hidden', 'true');
    iconSpan.textContent = icon || '💗';

    var textSpan = document.createElement('span');
    textSpan.textContent = message;

    toast.appendChild(iconSpan);
    toast.appendChild(textSpan);
    toastContainer.appendChild(toast);

    setTimeout(function () {
      toast.style.transition = 'opacity 0.35s ease, transform 0.35s ease';
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(8px)';
      setTimeout(function () {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
      }, 360);
    }, 3200);
  }

  function openModal(modalEl) {
    modalEl.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeModal(modalEl) {
    modalEl.classList.add('hidden');
    document.body.style.overflow = '';
  }

  function openConfirm(title, message, onApprove) {
    confirmTitle.textContent = title;
    confirmMessage.textContent = message;
    pendingConfirmCallback = onApprove;
    openModal(confirmModal);
  }

  /* ---------- 6. Efek Hati Melayang Latar Belakang ---------- */
  function renderFloatingHearts() {
    floatingLayer.innerHTML = '';
    if (!heartsEnabled) return;

    var heartColors = ['#c9838e', '#dfb0b7', '#c29b5b', '#a85a68'];
    var totalHearts = window.innerWidth < 640 ? 10 : 18;

    for (var i = 0; i < totalHearts; i++) {
      var wrapper = document.createElement('div');
      wrapper.className = 'floating-heart';
      var size = 14 + Math.random() * 18;
      wrapper.style.left = (Math.random() * 96) + 'vw';
      wrapper.style.animationDuration = (13 + Math.random() * 14) + 's';
      wrapper.style.animationDelay = (-Math.random() * 20) + 's';
      wrapper.style.color = heartColors[i % heartColors.length];

      var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('width', String(size));
      svg.setAttribute('height', String(size));
      svg.setAttribute('viewBox', '0 0 24 24');
      svg.setAttribute('fill', 'currentColor');

      var path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute(
        'd',
        'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z'
      );
      svg.appendChild(path);
      wrapper.appendChild(svg);
      floatingLayer.appendChild(wrapper);
    }
  }

  /* ---------- 7. Canvas Konfeti Hati Responsif ---------- */
  var particles = [];
  var viewportWidth = 0;
  var viewportHeight = 0;

  function resizeConfettiCanvas() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    viewportWidth = window.innerWidth;
    viewportHeight = window.innerHeight;
    confettiCanvas.width = Math.floor(viewportWidth * dpr);
    confettiCanvas.height = Math.floor(viewportHeight * dpr);
    confettiCanvas.style.width = viewportWidth + 'px';
    confettiCanvas.style.height = viewportHeight + 'px';
    confettiCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function spawnHeartBurst(originX, originY, count) {
    var palette = ['#6d2c38', '#b96f7b', '#e6b2ba', '#c29b5b', '#f2d9dc'];
    for (var i = 0; i < count; i++) {
      var angle = Math.random() * Math.PI * 2;
      var speed = 2.6 + Math.random() * 6.2;
      particles.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (2.8 + Math.random() * 2.5),
        gravity: 0.14,
        size: 6 + Math.random() * 9,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.18,
        life: 1,
        decay: 0.009 + Math.random() * 0.011,
        color: palette[Math.floor(Math.random() * palette.length)],
      });
    }
  }

  function drawHeartShape(ctx, size) {
    ctx.beginPath();
    var topCurveHeight = size * 0.3;
    ctx.moveTo(0, topCurveHeight);
    ctx.bezierCurveTo(0, 0, -size / 2, 0, -size / 2, topCurveHeight);
    ctx.bezierCurveTo(-size / 2, (size + topCurveHeight) / 2, 0, (size + topCurveHeight) / 1.4, 0, size);
    ctx.bezierCurveTo(0, (size + topCurveHeight) / 1.4, size / 2, (size + topCurveHeight) / 2, size / 2, topCurveHeight);
    ctx.bezierCurveTo(size / 2, 0, 0, 0, 0, topCurveHeight);
    ctx.closePath();
    ctx.fill();
  }

  function animateConfetti() {
    confettiCtx.clearRect(0, 0, viewportWidth, viewportHeight);

    for (var i = particles.length - 1; i >= 0; i--) {
      var p = particles[i];
      p.vy += p.gravity;
      p.x += p.vx;
      p.y += p.vy;
      p.rotation += p.vRot;
      p.life -= p.decay;

      if (p.life <= 0 || p.y > viewportHeight + 40) {
        particles.splice(i, 1);
        continue;
      }

      confettiCtx.save();
      confettiCtx.translate(p.x, p.y);
      confettiCtx.rotate(p.rotation);
      confettiCtx.globalAlpha = Math.max(0, p.life);
      confettiCtx.fillStyle = p.color;
      drawHeartShape(confettiCtx, p.size);
      confettiCtx.restore();
    }

    window.requestAnimationFrame(animateConfetti);
  }

  /* ---------- 8. Logika Login Awal ---------- */
  hintToggleBtn.addEventListener('click', function () {
    hintBox.classList.toggle('hidden');
  });

  loginForm.addEventListener('submit', function (event) {
    event.preventDefault();
    var rawNick = (nicknameInput.value || '').trim().toLowerCase();
    var rawDate = (dateInput.value || '').trim();

    var isNickValid = rawNick === EXPECTED_NICKNAME;
    var isDateValid = rawDate === EXPECTED_DATE;

    if (!isNickValid || !isDateValid) {
      var msg = 'Hmm, ada yang belum pas nih. ';
      if (!isNickValid && !isDateValid) {
        msg += 'Coba ingat lagi panggilan sayang dari KOYATT dan tanggal jadian kita.';
      } else if (!isNickValid) {
        msg += 'Panggilan sayangnya belum tepat.';
      } else {
        msg += 'Tanggal jadiannya belum tepat.';
      }

      loginError.textContent = msg;
      loginError.classList.remove('hidden');
      loginForm.classList.remove('shake-error');
      void loginForm.offsetWidth; // trigger ulang animasi shake
      loginForm.classList.add('shake-error');
      return;
    }

    loginError.classList.add('hidden');
    loginScreen.classList.add('hidden');
    mainApp.classList.remove('hidden');
    mainApp.classList.add('reveal-up');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    spawnHeartBurst(viewportWidth / 2, viewportHeight * 0.35, 42);
    showToast('Selamat datang, Bae! Happy 4th Anniversary dari KOYATT.', '💌');
    startCounter();
  });

  lockBtn.addEventListener('click', function () {
    mainApp.classList.add('hidden');
    loginScreen.classList.remove('hidden');
    mobileNav.classList.add('hidden');
    mobileMenuBtn.setAttribute('aria-expanded', 'false');
    window.scrollTo({ top: 0, behavior: 'auto' });
  });

  /* ---------- 9. Toggle Hati & Menu Mobile ---------- */
  toggleHeartsBtn.addEventListener('click', function () {
    heartsEnabled = !heartsEnabled;
    toggleHeartsBtn.setAttribute('aria-pressed', heartsEnabled ? 'true' : 'false');
    toggleHeartsLabel.textContent = heartsEnabled ? 'Hati: On' : 'Hati: Off';
    renderFloatingHearts();
  });

  mobileMenuBtn.addEventListener('click', function () {
    var isHidden = mobileNav.classList.toggle('hidden');
    mobileMenuBtn.setAttribute('aria-expanded', isHidden ? 'false' : 'true');
  });

  var mobileLinks = document.querySelectorAll('.mobile-nav-link');
  for (var mIdx = 0; mIdx < mobileLinks.length; mIdx++) {
    mobileLinks[mIdx].addEventListener('click', function () {
      mobileNav.classList.add('hidden');
      mobileMenuBtn.setAttribute('aria-expanded', 'false');
    });
  }

  /* ---------- 10. Penghitung Waktu Live (Zona Waktu WIB) ---------- */
  function pad2(num) {
    return num < 10 ? '0' + num : String(num);
  }

  function computeElapsedWib(nowDate) {
    var nowMs = nowDate.getTime();
    if (nowMs < START_TIMESTAMP_UTC) {
      return { years: 0, months: 0, days: 0, hours: 0, minutes: 0, seconds: 0, isAnnivDay: false };
    }

    // Geser timestamp ke WIB agar kalkulasi akurat di zona waktu perangkat mana pun
    var nowWib = new Date(nowMs + WIB_OFFSET_MS);
    var startWib = new Date(START_TIMESTAMP_UTC + WIB_OFFSET_MS);

    var years = nowWib.getUTCFullYear() - startWib.getUTCFullYear();
    var months = nowWib.getUTCMonth() - startWib.getUTCMonth();
    var days = nowWib.getUTCDate() - startWib.getUTCDate();
    var hours = nowWib.getUTCHours() - startWib.getUTCHours();
    var minutes = nowWib.getUTCMinutes() - startWib.getUTCMinutes();
    var seconds = nowWib.getUTCSeconds() - startWib.getUTCSeconds();

    if (seconds < 0) {
      seconds += 60;
      minutes -= 1;
    }
    if (minutes < 0) {
      minutes += 60;
      hours -= 1;
    }
    if (hours < 0) {
      hours += 24;
      days -= 1;
    }
    if (days < 0) {
      var daysInPrevMonth = new Date(
        Date.UTC(nowWib.getUTCFullYear(), nowWib.getUTCMonth(), 0)
      ).getUTCDate();
      days += daysInPrevMonth;
      months -= 1;
    }
    if (months < 0) {
      months += 12;
      years -= 1;
    }

    var isAnnivDay = nowWib.getUTCMonth() === 11 && nowWib.getUTCDate() === 25;
    return {
      years: years,
      months: months,
      days: days,
      hours: hours,
      minutes: minutes,
      seconds: seconds,
      isAnnivDay: isAnnivDay,
    };
  }

  function updateCounterDisplay() {
    var elapsed = computeElapsedWib(new Date());
    cntYears.textContent = String(elapsed.years);
    cntMonths.textContent = String(elapsed.months);
    cntDays.textContent = String(elapsed.days);
    cntHours.textContent = pad2(elapsed.hours);
    cntMinutes.textContent = pad2(elapsed.minutes);
    cntSeconds.textContent = pad2(elapsed.seconds);

    if (elapsed.isAnnivDay) {
      annivDayBanner.classList.remove('hidden');
    } else {
      annivDayBanner.classList.add('hidden');
    }
  }

  function startCounter() {
    updateCounterDisplay();
    if (counterTimerId !== null) clearInterval(counterTimerId);
    counterTimerId = window.setInterval(updateCounterDisplay, 1000);
  }

  /* ---------- 11. Amplop & Surat Cinta Interaktif ---------- */
  function renderLetter() {
    letterContent.textContent = letterText;
  }

  function setEnvelopeState(open) {
    envelopeOpen = open;
    envelopeBox.setAttribute('aria-expanded', open ? 'true' : 'false');

    if (open) {
      envelopeBox.classList.add('is-open');
      envelopeHint.textContent = 'Surat terbuka — selamat membaca, Bae ♥';
      letterCard.classList.remove('hidden');
      var rect = envelopeBox.getBoundingClientRect();
      spawnHeartBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 24);
    } else {
      envelopeBox.classList.remove('is-open');
      envelopeHint.textContent = 'Ketuk segel lilin untuk membuka surat ✨';
      letterCard.classList.add('hidden');
    }
  }

  envelopeBox.addEventListener('click', function () {
    setEnvelopeState(!envelopeOpen);
  });

  envelopeBox.addEventListener('keydown', function (event) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      setEnvelopeState(!envelopeOpen);
    }
  });

  closeLetterBtn.addEventListener('click', function () {
    setEnvelopeState(false);
    envelopeBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  editLetterBtn.addEventListener('click', function () {
    letterTextarea.value = letterText;
    openModal(letterModal);
    setTimeout(function () {
      letterTextarea.focus();
    }, 120);
  });

  function closeLetterModal() {
    closeModal(letterModal);
  }

  letterModalClose.addEventListener('click', closeLetterModal);
  letterCancelBtn.addEventListener('click', closeLetterModal);

  letterResetBtn.addEventListener('click', function () {
    letterTextarea.value = DEFAULT_LETTER;
    showToast('Draf dikembalikan ke surat asli. Tekan Simpan Surat untuk menerapkan.', '📝');
  });

  letterForm.addEventListener('submit', function (event) {
    event.preventDefault();
    var nextText = letterTextarea.value.trim();
    if (!nextText) {
      showToast('Isi surat tidak boleh kosong ya.', '⚠️');
      return;
    }
    letterText = nextText;
    safeSetText(STORAGE_KEYS.letter, letterText);
    renderLetter();
    closeLetterModal();
    showToast('Surat untuk Bae berhasil disimpan!', '💌');
  });

  /* Salin surat menggunakan document.execCommand('copy') */
  copyLetterBtn.addEventListener('click', function () {
    var textToCopy = letterText + '\n\n— KOYATT untuk Bae (Anniversary ke-4)';
    try {
      var tempArea = document.createElement('textarea');
      tempArea.value = textToCopy;
      tempArea.setAttribute('readonly', '');
      tempArea.style.position = 'fixed';
      tempArea.style.left = '-9999px';
      document.body.appendChild(tempArea);
      tempArea.select();
      var success = document.execCommand('copy');
      document.body.removeChild(tempArea);

      if (success) {
        showToast('Surat berhasil disalin ke clipboard!', '📋');
      } else {
        showToast('Tidak dapat menyalin otomatis. Silakan salin manual.', '⚠️');
      }
    } catch (err) {
      showToast('Gagal menyalin surat di perangkat ini.', '⚠️');
    }
  });

  /* ---------- 12. Kartu Flip Perjalanan 4 Tahun ---------- */
  function renderTimeline() {
    timelineGrid.innerHTML = '';

    timelineData.forEach(function (item) {
      var card = document.createElement('div');
      card.className = 'flip-card';
      card.setAttribute('role', 'button');
      card.setAttribute('tabindex', '0');
      card.setAttribute('aria-pressed', 'false');
      card.setAttribute('aria-label', item.badge + ': ' + item.title + '. Ketuk untuk membalik kartu.');

      var inner = document.createElement('div');
      inner.className = 'flip-card-inner';

      /* Sisi Depan */
      var front = document.createElement('div');
      front.className = 'flip-face flip-front';

      var frontTop = document.createElement('div');
      var badgeRow = document.createElement('div');
      badgeRow.className = 'flex items-center justify-between gap-2';

      var badgePill = document.createElement('span');
      badgePill.className =
        'px-3 py-1 rounded-full bg-burgundy/10 text-burgundy text-[11px] font-bold uppercase tracking-wider';
      badgePill.textContent = item.badge;

      var periodEl = document.createElement('span');
      periodEl.className = 'text-[11px] font-medium text-dustyRose';
      periodEl.textContent = item.period;

      badgeRow.appendChild(badgePill);
      badgeRow.appendChild(periodEl);

      var titleEl = document.createElement('h3');
      titleEl.className = 'font-serif text-2xl sm:text-[26px] font-semibold text-burgundy mt-4 leading-snug';
      titleEl.textContent = item.title;

      var frontDesc = document.createElement('p');
      frontDesc.className = 'text-sm text-ink/70 mt-2.5 leading-relaxed';
      frontDesc.textContent = item.front;

      frontTop.appendChild(badgeRow);
      frontTop.appendChild(titleEl);
      frontTop.appendChild(frontDesc);

      var frontBottom = document.createElement('div');
      frontBottom.className = 'pt-3 border-t border-dustyRose/20 flex items-center justify-between text-xs font-semibold text-dustyRose';

      var flipPrompt = document.createElement('span');
      flipPrompt.textContent = 'Ketuk untuk membalik ↻';

      var editBtnFront = document.createElement('button');
      editBtnFront.type = 'button';
      editBtnFront.className = 'px-3 py-1 rounded-full bg-white hover:bg-roseSoft/70 border border-dustyRose/30 text-burgundy transition';
      editBtnFront.textContent = 'Edit';
      editBtnFront.addEventListener('click', function (ev) {
        ev.stopPropagation();
        openTimelineEditor(item.id);
      });

      frontBottom.appendChild(flipPrompt);
      frontBottom.appendChild(editBtnFront);

      front.appendChild(frontTop);
      front.appendChild(frontBottom);

      /* Sisi Belakang */
      var back = document.createElement('div');
      back.className = 'flip-face flip-back';

      var backTop = document.createElement('div');
      backTop.className = 'soft-scroll overflow-y-auto pr-1';

      var backLabel = document.createElement('p');
      backLabel.className = 'text-[11px] uppercase tracking-widest text-goldSoft font-semibold';
      backLabel.textContent = item.badge + ' • Pesan dari KOYATT';

      var backText = document.createElement('p');
      backText.className = 'font-serif text-lg sm:text-xl italic leading-relaxed mt-3 text-blush';
      backText.textContent = '"' + item.back + '"';

      backTop.appendChild(backLabel);
      backTop.appendChild(backText);

      var backBottom = document.createElement('div');
      backBottom.className = 'pt-3 mt-3 border-t border-goldSoft/25 flex items-center justify-between text-xs';

      var backHint = document.createElement('span');
      backHint.className = 'text-goldSoft/90';
      backHint.textContent = 'Ketuk untuk kembali ↺';

      var backEditBtn = document.createElement('button');
      backEditBtn.type = 'button';
      backEditBtn.className = 'px-3 py-1 rounded-full bg-white/15 hover:bg-white/25 text-blush font-semibold transition';
      backEditBtn.textContent = 'Edit';
      backEditBtn.addEventListener('click', function (ev) {
        ev.stopPropagation();
        openTimelineEditor(item.id);
      });

      backBottom.appendChild(backHint);
      backBottom.appendChild(backEditBtn);

      back.appendChild(backTop);
      back.appendChild(backBottom);

      inner.appendChild(front);
      inner.appendChild(back);
      card.appendChild(inner);

      function toggleFlip() {
        var flipped = card.classList.toggle('is-flipped');
        card.setAttribute('aria-pressed', flipped ? 'true' : 'false');
      }

      card.addEventListener('click', toggleFlip);
      card.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          toggleFlip();
        }
      });

      timelineGrid.appendChild(card);
    });
  }

  function openTimelineEditor(itemId) {
    var found = null;
    for (var i = 0; i < timelineData.length; i++) {
      if (timelineData[i].id === itemId) {
        found = timelineData[i];
        break;
      }
    }
    if (!found) return;

    editingTimelineId = itemId;
    tlPeriodInput.value = found.period || '';
    tlTitleInput.value = found.title || '';
    tlFrontInput.value = found.front || '';
    tlBackInput.value = found.back || '';
    openModal(timelineModal);
  }

  function closeTimelineModal() {
    editingTimelineId = null;
    closeModal(timelineModal);
  }

  timelineModalClose.addEventListener('click', closeTimelineModal);
  timelineCancelBtn.addEventListener('click', closeTimelineModal);

  timelineForm.addEventListener('submit', function (event) {
    event.preventDefault();
    if (!editingTimelineId) return;

    for (var i = 0; i < timelineData.length; i++) {
      if (timelineData[i].id === editingTimelineId) {
        timelineData[i].period = tlPeriodInput.value.trim() || timelineData[i].period;
        timelineData[i].title = tlTitleInput.value.trim() || timelineData[i].title;
        timelineData[i].front = tlFrontInput.value.trim() || timelineData[i].front;
        timelineData[i].back = tlBackInput.value.trim() || timelineData[i].back;
        break;
      }
    }

    safeSetJson(STORAGE_KEYS.timeline, timelineData);
    renderTimeline();
    closeTimelineModal();
    showToast('Kartu perjalanan berhasil diperbarui!', '✨');
  });

  /* ---------- 13. Peluk Virtual & Konfirmasi Reset ---------- */
  function renderHugCount() {
    hugCountEl.textContent = String(hugCount);
  }

  hugBtn.addEventListener('click', function () {
    hugCount += 1;
    safeSetText(STORAGE_KEYS.hugs, String(hugCount));
    renderHugCount();

    var randomMsg = HUG_MESSAGES[Math.floor(Math.random() * HUG_MESSAGES.length)];
    hugRandomMsg.style.opacity = '0';
    setTimeout(function () {
      hugRandomMsg.textContent = randomMsg;
      hugRandomMsg.style.opacity = '1';
    }, 120);

    var rect = hugBtn.getBoundingClientRect();
    spawnHeartBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 22);
  });

  resetHugBtn.addEventListener('click', function () {
    openConfirm(
      'Reset Penghitung Pelukan?',
      'Jumlah pelukan virtual yang tersimpan akan dikembalikan ke 0.',
      function () {
        hugCount = 0;
        safeSetText(STORAGE_KEYS.hugs, '0');
        renderHugCount();
        hugRandomMsg.textContent = '';
        showToast('Penghitung pelukan sudah direset.', '🔄');
      }
    );
  });

  confirmCancelBtn.addEventListener('click', function () {
    pendingConfirmCallback = null;
    closeModal(confirmModal);
  });

  confirmOkBtn.addEventListener('click', function () {
    var action = pendingConfirmCallback;
    pendingConfirmCallback = null;
    closeModal(confirmModal);
    if (typeof action === 'function') action();
  });

  /* Tutup modal dengan tombol Escape atau klik area luar */
  window.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') {
      if (!letterModal.classList.contains('hidden')) closeLetterModal();
      if (!timelineModal.classList.contains('hidden')) closeTimelineModal();
      if (!confirmModal.classList.contains('hidden')) {
        pendingConfirmCallback = null;
        closeModal(confirmModal);
      }
    }
  });

  [letterModal, timelineModal, confirmModal].forEach(function (modal) {
    modal.addEventListener('click', function (event) {
      if (event.target === modal) {
        if (modal === letterModal) closeLetterModal();
        if (modal === timelineModal) closeTimelineModal();
        if (modal === confirmModal) {
          pendingConfirmCallback = null;
          closeModal(confirmModal);
        }
      }
    });
  });

  /* ---------- 14. Inisialisasi Aplikasi ---------- */
  function init() {
    resizeConfettiCanvas();
    renderFloatingHearts();
    renderLetter();
    renderTimeline();
    renderHugCount();
    updateCounterDisplay();
    animateConfetti();
  }

  window.addEventListener('resize', resizeConfettiCanvas);

  if (document.readyState === 'complete') {
    init();
  } else {
    window.addEventListener('load', init);
  }
})();
