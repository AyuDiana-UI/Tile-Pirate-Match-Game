// --- Pengecekan Status Login dan Data Sesi ---

// Mengambil data sesi pengguna saat ini dari localStorage
const currentUserData = localStorage.getItem('currentUser');
if (!currentUserData) {
    // Jika tidak ada data sesi, pengguna belum login, arahkan ke login.html
    window.location.href = 'login.html';
}
// Mengubah data sesi dari string JSON menjadi objek JavaScript yang dapat digunakan
const currentUser = JSON.parse(currentUserData);

// --- Referensi Elemen HTML (DOM) ---

// Mengambil elemen game board tempat tile/ubin berada
const board = document.getElementById('gameBoard');
// Elemen untuk menampilkan skor saat ini
const scoreElement = document.getElementById('score');
// Elemen untuk menampilkan sisa waktu
const timerElement = document.getElementById('timer');
// Elemen untuk menampilkan High Score pengguna
const highScoreElement = document.getElementById('highScore');
// Tombol untuk memulai/mengatur ulang permainan
const newGameBtn = document.getElementById('newGameBtn');
// Pilihan (select box) untuk mode waktu
const timeModeSelect = document.getElementById('timeMode');
// Popup yang muncul saat permainan berakhir (Game Over)
const gameOverPopup = document.getElementById('gameOverPopup');
// Elemen di dalam popup yang menampilkan skor akhir
const popupScore = document.getElementById('popupScore');
// Tombol untuk mengulang permainan
const replayBtn = document.getElementById('replayBtn');
// Tombol untuk kembali ke menu utama
const menuBtn = document.getElementById('menuBtn');

// --- Konfigurasi Game ---

// Ukuran grid permainan (8x8)
const GRID_SIZE = 8;
// Array path gambar untuk tile/ubin (aset permainan)
const fruits = [
    'assets/bom.png',
    'assets/man.png',
    'assets/kapal.png',
    'assets/jangkar.png',
    'assets/emas.png',
    'assets/pedang.png',
    'assets/monster.png'
];

// --- SISTEM AUDIO ---
// Inisialisasi objek Audio untuk berbagai efek suara
const soundCorrect = new Audio("assets/sound/correct.wav");
const soundWrong = new Audio("assets/sound/wrong.mp3");
const soundWin = new Audio("assets/sound/win.wav");
const bgm = new Audio("assets/sound/bgm.mp3");
const soundPick = new Audio("assets/sound/pick.wav");

// Mengatur BGM agar berulang (loop) dan volume
bgm.loop = true;
bgm.volume = 0.4;
// Mengatur volume untuk suara pemilihan tile
soundPick.volume = 0.6;


// --- Variabel State Game ---
// Variabel-variabel ini diinisialisasi sekali saat skrip main.js dimuat, dan kemudian diperbarui berulang kali selama permainan berlangsung.
// Array 2D yang merepresentasikan logika internal papan permainan (8x8)
let grid = [];
// Skor pemain saat ini
let score = 0;
// Sisa waktu permainan, diinisialisasi dari nilai default select box
let timeLeft = parseInt(timeModeSelect.value);
// High Score yang diambil dari data sesi pengguna saat ini
let highScore = currentUser.highScore || 0;
// Array untuk menyimpan referensi 3 tile yang sedang dipilih
let selectedFruits = [];
// Sebuah flag yang mencegah pemain mengklik tile,
// Biasanya diaktifkan (true) setelah 3 tile telah diklik.
// Ia digunakan untuk mencegah penumpukan seleksi tile selama animasi kecocokannya berjalan.
// Setelah animasi kecocokannya selesai, ia akan dinonaktifkan (false).
// Ia juga diaktifkan setelah gamenya berakhir.
let isProcessing = false;
// Variabel untuk menampung interval timer permainan
let gameTimer = null;
// Flag yang menunjukkan apakah permainan sedang aktif
let gameActive = false;

// Memperbarui tampilan High Score di UI saat halaman dimuat
highScoreElement.textContent = highScore;

// --- Fungsi Utilitas Database (localStorage) ---

// Mengambil semua data pengguna dari localStorage key 'gameUsers'
function getUsers() {
    const users = localStorage.getItem('gameUsers');
    // Mengembalikan array objek pengguna atau array kosong
    return users ? JSON.parse(users) : [];
}

/**
 * Memperbarui data pengguna saat ini (currentUser) di array 'gameUsers' yang disimpan di localStorage dan di sesi aktif.
 * menyimpan perubahan data pemain ke localStorage
 * @param {object} updates - Objek berisi properti yang akan diperbarui (mis. highScore, gamesPlayed).
 */
function updateCurrentUser(updates) { //dipanggil saat endgame
    const users = getUsers(); // Ini mengambil daftar semua akun yang pernah dibuat
    // Ini mencari data user yang username-nya sama dengan user yang sedang aktif (currentUser).
    const userIndex = users.findIndex(u => u.username === currentUser.username);

    if (userIndex !== -1) {
        // Gabungkan data pengguna lama dengan data 'updates' yang baru
        users[userIndex] = { ...users[userIndex], ...updates };
        // Simpan array pengguna yang sudah diperbarui kembali ke 'gameUsers'
        localStorage.setItem('gameUsers', JSON.stringify(users));

        // Update sesi aktif ('currentUser') di localStorage
        const updatedUser = users[userIndex];
        localStorage.setItem('currentUser', JSON.stringify(updatedUser));
        // Update objek currentUser global di memori (RAM)
        Object.assign(currentUser, updatedUser);

        // Pastikan highScore yang ditampilkan di UI global diperbarui
        highScore = updatedUser.highScore;
        highScoreElement.textContent = highScore;
    }
}

// --- Logika Utama Board Permainan ---

// Fungsi untuk membuat grid/papan permainan awal
function createGrid() {
    grid = []; // Reset array logika grid
    board.innerHTML = ''; // Kosongkan tampilan HTML board

    // loop baris
    for (let row = 0; row < GRID_SIZE; row++) {
        grid[row] = [];
        for (let col = 0; col < GRID_SIZE; col++) { // loop kolom
            const fruit = fruits[Math.floor(Math.random() * fruits.length)]; // Pilih buah secara acak dari array fruits.
            grid[row][col] = fruit; // Simpan ke array logika

            // Buat elemen HTML untuk tile
            const fruitElement = document.createElement('div');
            fruitElement.className = 'fruit';
            fruitElement.innerHTML = `<img src="${fruit}" class="fruit-img">`;
            //             <div class="fruit">
            //    <img src="apple.png" class="fruit-img">
            // </div>



            // Simpan posisi koordinat di data-* atribut
            fruitElement.dataset.row = row;
            fruitElement.dataset.col = col;
            fruitElement.addEventListener('click', handleFruitClick); // Saat pemain klik buah → fungsi handleFruitClick() akan berjalan.
            board.appendChild(fruitElement); // Memasukkan tile ke board. Setiap buah tampil di papan game.
        }
    }
}

// Fungsi yang dipanggil saat tile/ubin diklik
function handleFruitClick(e) {
    // Abaikan klik jika sedang dalam proses (isProcessing) atau game tidak aktif
    if (isProcessing || !gameActive) return; // Kalau game sedang memproses dan belum mulai (misal sedang cek 3 buah cocok atau tidak), jangan terima klik.

    // Agar suara klik selalu terdengar setiap kali pemain menekan buah, tanpa delay atau suara putus.
    soundPick.currentTime = 0;
    soundPick.play().catch(() => { });

    // Tentukan elemen tile yang diklik (bisa elemen 'fruit' atau 'img' di dalamnya)
    const target = e.target.classList.contains('fruit') ? e.target : e.target.parentElement;
    // Ambil koordinat row dan col
    const row = parseInt(target.dataset.row);
    const col = parseInt(target.dataset.col);
    // Buat objek tile yang diklik
    const clickedFruit = { row, col, element: target };

    // Cek apakah tile sudah dipilih sebelumnya
    const alreadySelected = selectedFruits.findIndex(
        f => f.row === row && f.col === col
    );

    if (alreadySelected !== -1) {
        // Jika sudah dipilih, batalkan pemilihan (deselect)
        selectedFruits.splice(alreadySelected, 1);
        target.classList.remove('selected');
    } else {
        // Jika belum dipilih dan jumlah belum mencapai 3
        if (selectedFruits.length < 3) {
            selectedFruits.push(clickedFruit);
            target.classList.add('selected');

            // Jika sudah 3 tile dipilih, mulai proses pencocokan
            if (selectedFruits.length === 3) {
                isProcessing = true; // Kunci input (disable klik)
                // Beri jeda sebentar sebelum cek kecocokan
                setTimeout(() => {
                    checkSelectedFruits();
                }, 200);
            }
        }
    }
}

// FUNGSI INI DIPERBAIKI UNTUK MENGATASI GLITCH PADA BOARD
// Fungsi untuk memeriksa apakah 3 tile yang dipilih cocok
// Fungsi ini yang membuat saat tile yang sama di klik maka akan mendapat skor begitupun sebaliknya
function checkSelectedFruits() {
    // Ambil jenis (source gambar) dari 3 tile yang dipilih
    const fruitsContent = selectedFruits.map(f => grid[f.row][f.col]);

    // Cek kondisi pencocokan: Ketiga isinya harus sama
    if (fruitsContent[0] === fruitsContent[1] && fruitsContent[1] === fruitsContent[2]) {
        // --- Pencocokan Berhasil ---

        soundCorrect.currentTime = 0;
        soundCorrect.play(); // Putar suara benar

        const points = 30;
        score += points; // Tambahkan skor
        scoreElement.textContent = score;

        // Cek dan perbarui High Score lokal
        if (score > highScore) {
            highScore = score;
            highScoreElement.textContent = highScore;
        }

        showCombo('+' + points); // Tampilkan pop-up skor

        // 1. Animasi Pencocokan (tambahkan class 'matched') dan hapus dari array logika
        selectedFruits.forEach(f => {
            f.element.classList.remove('selected');
            f.element.classList.add('matched');
            // Tandai tile di array logika sebagai kosong (null) untuk dihapus/dijatuhkan
            grid[f.row][f.col] = null;
        });

        // Tunggu hingga animasi pop selesai (500ms dari CSS)
        setTimeout(() => {
            // 2. Jatuhkan Tile (mengisi null dengan tile di atasnya)
            dropFruits();
            // 3. Isi Tile yang masih null dengan tile baru secara acak
            fillEmpty();

            // 4. Perbarui Board secara visual di layar
            updateBoard();

            selectedFruits = []; // Reset pilihan tile
            isProcessing = false; // Buka kunci input
        }, 500);

    } else {
        // --- Pencocokan Gagal ---

        // Hapus kelas 'selected' dari tile yang dipilih
        selectedFruits.forEach(f => {
            f.element.classList.remove('selected');
        });
        selectedFruits = []; // Reset pilihan

        soundWrong.currentTime = 0;
        soundWrong.play(); // Putar suara salah

        showCombo('Tidak Cocok!');
        isProcessing = false; // Buka kunci input
    }
}

// Fungsi untuk menjatuhkan tile ke posisi paling bawah yang kosong (null)
function dropFruits() {
    for (let col = 0; col < GRID_SIZE; col++) {
        let emptyRow = GRID_SIZE - 1; // Baris kosong terbawah (mulai dari bawah)

        // Iterasi dari bawah ke atas
        for (let row = GRID_SIZE - 1; row >= 0; row--) {
            // Jika tile di posisi [row][col] tidak kosong
            if (grid[row][col] !== null) {
                // Jika posisi tile tidak sama dengan posisi kosong terbawah
                if (row !== emptyRow) {
                    // Pindahkan tile ke posisi kosong terbawah
                    grid[emptyRow][col] = grid[row][col];
                    // Kosongkan posisi lama
                    grid[row][col] = null;
                }
                // Pindahkan penunjuk 'emptyRow' satu baris ke atas
                emptyRow--;
            }
        }
    }
}

// Fungsi untuk mengisi slot tile yang kosong (null) dengan tile baru secara acak
function fillEmpty() {
    for (let row = 0; row < GRID_SIZE; row++) {
        for (let col = 0; col < GRID_SIZE; col++) {
            if (grid[row][col] === null) {
                // Isi dengan tile baru secara acak
                grid[row][col] = fruits[Math.floor(Math.random() * fruits.length)];
            }
        }
    }
}

// FUNGSI INI DIPERBAIKI UNTUK MENGHILANGKAN EFEK REFRESH
// Fungsi untuk menyinkronkan array logika 'grid' dengan tampilan HTML 'board'
function updateBoard() {
    // Iterasi melalui setiap sel grid
    for (let row = 0; row < GRID_SIZE; row++) {
        for (let col = 0; col < GRID_SIZE; col++) {
            // Cari elemen HTML tile berdasarkan koordinat data-row dan data-col
            const fruitElement = board.querySelector(`.fruit[data-row="${row}"][data-col="${col}"]`);

            if (fruitElement) {
                // Hapus class 'matched' jika masih ada dari proses sebelumnya
                fruitElement.classList.remove('matched');

                // Dapatkan sumber gambar (src) tile di array logika
                const currentFruitSrc = grid[row][col];
                // Dapatkan elemen gambar dan sumber gambar yang saat ini ditampilkan di HTML
                const currentImgElement = fruitElement.querySelector('.fruit-img');
                const existingSrc = currentImgElement ? currentImgElement.getAttribute('src') : null;

                // Hanya perbarui elemen HTML jika isinya di array logika berubah
                if (currentFruitSrc !== existingSrc) {
                    // Update konten HTML dengan gambar yang baru
                    fruitElement.innerHTML = `<img src="${currentFruitSrc}" class="fruit-img">`;

                    // Tambahkan animasi falling (jatuh)
                    fruitElement.classList.add('falling');

                    // Hapus kelas 'falling' setelah animasi selesai
                    setTimeout(() => {
                        fruitElement.classList.remove('falling');
                    }, 400); // 400ms sesuai durasi animasi CSS
                }

                // Baris ini memastikan elemen benar-benar kosong jika di array logika masih null
                if (currentFruitSrc === null) {
                    fruitElement.innerHTML = '';
                }
            }
        }
    }
}


// Fungsi untuk menampilkan pop-up singkat (seperti +30 atau Tidak Cocok!)
function showCombo(text) {
    const combo = document.createElement('div');
    combo.className = 'combo';
    combo.textContent = text;
    document.body.appendChild(combo);
    // Hapus pop-up setelah 1 detik
    setTimeout(() => combo.remove(), 1000);
}

// --- Logika Timer ---

// Fungsi untuk memulai hitungan mundur waktu permainan
function startTimer() {
    // Bersihkan timer lama jika ada
    if (gameTimer) clearInterval(gameTimer);

    gameTimer = setInterval(() => {
        timeLeft--; // Kurangi sisa waktu
        timerElement.textContent = timeLeft; // Update tampilan waktu

        const timerBox = timerElement.parentElement;
        // Beri warna merah saat waktu kurang dari atau sama dengan 10 detik
        if (timeLeft <= 10) {
            timerBox.style.background = '#c3001dff';
        } else {
            timerBox.style.background = '#00112fff';
        }

        // Jika waktu habis, panggil endGame
        if (timeLeft <= 0) {
            endGame();
        }
    }, 1000); // Interval setiap 1 detik
}

// --- Logika Akhir Permainan ---

// Fungsi yang dipanggil saat waktu habis atau permainan selesai
function endGame() {
    clearInterval(gameTimer); // Hentikan timer
    gameActive = false; // Nonaktifkan permainan
    isProcessing = true; // Kunci input

    // Matikan BGM
    bgm.pause();

    // Mainkan suara menang
    soundWin.currentTime = 0;
    soundWin.play();


    popupScore.textContent = score; // Tampilkan skor di pop-up
    gameOverPopup.classList.add('show'); // Tampilkan pop-up Game Over

    // --- Update Statistik Pengguna di Database ---

    // Siapkan objek untuk update Games Played
    const updates = {
        gamesPlayed: (currentUser.gamesPlayed || 0) + 1 // Tambah 1 Games Played
    };

    // Cek apakah skor saat ini memecahkan High Score
    if (score > (currentUser.highScore || 0)) {
        updates.highScore = score; // Tambahkan High Score baru ke objek update
    }

    // Panggil fungsi untuk menyimpan statistik baru ke localStorage
    updateCurrentUser(updates);
}

// Mengatur Ulang Game ke Keadaan Siap (TIDAK LANGSUNG DIMULAI)
function resetGameToReadyState() {
    gameOverPopup.classList.remove('show'); // Sembunyikan pop-up

    // Reset variabel score dan timeLeft
    score = 0;
    timeLeft = parseInt(timeModeSelect.value);

    // Update tampilan score dan timer
    scoreElement.textContent = score;
    timerElement.textContent = timeLeft;

    // Reset warna background timer
    const timerBox = timerElement.parentElement;
    timerBox.style.background = 'black';

    // Reset variabel game state
    selectedFruits = [];
    isProcessing = false;
    gameActive = false;

    // Bersihkan timer jika masih berjalan
    if (gameTimer) clearInterval(gameTimer);

    createGrid(); // Buat grid baru
    newGameBtn.textContent = 'Mulai Game'; // Ubah teks tombol
}

// Memulai Game dari Keadaan Siap/Mengatur Ulang Game yang Sedang Berjalan
function newGame() {
    // Hentikan timer yang mungkin sedang berjalan
    if (gameTimer) clearInterval(gameTimer);

    // Reset variabel utama
    score = 0;
    timeLeft = parseInt(timeModeSelect.value);
    scoreElement.textContent = score;
    timerElement.textContent = timeLeft;

    // Reset warna background timer
    const timerBox = timerElement.parentElement;
    timerBox.style.background = '#00112fff';

    // Reset variabel game state
    selectedFruits = [];
    isProcessing = false;
    gameActive = true; // Set game ke status aktif

    // Putar BGM dari awal
    bgm.currentTime = 0;
    bgm.play().catch(() => { }); // mencegah error autoplay

    createGrid(); // Buat grid baru
    startTimer(); // Mulai hitungan mundur

    newGameBtn.textContent = 'Reset Game'; // Ubah teks tombol menjadi "Reset"
}


// --- Event Listener Global ---

// Listener untuk tombol "Mulai Game" / "Reset Game"
newGameBtn.addEventListener('click', newGame);

// Listener untuk tombol "Ulangi" di pop-up Game Over
replayBtn.addEventListener('click', () => {
    resetGameToReadyState(); // Atur ulang game, tidak langsung mulai
});

// Listener saat mode waktu diubah
timeModeSelect.addEventListener('change', () => {
    // Jika game tidak sedang aktif, perbarui tampilan waktu
    if (!gameActive) {
        timeLeft = parseInt(timeModeSelect.value);
        timerElement.textContent = timeLeft;
        newGameBtn.textContent = 'Mulai Game'; // Pastikan tombol kembali ke "Mulai Game"
    }
    // Jika game sedang aktif, perubahan akan berlaku pada game berikutnya
});


// Listener untuk tombol "Kembali ke Menu"
menuBtn.addEventListener('click', () => {
    window.location.href = 'home.html'; // Redirect ke halaman home
});

// Panggil fungsi resetGameToReadyState saat halaman dimuat
resetGameToReadyState();