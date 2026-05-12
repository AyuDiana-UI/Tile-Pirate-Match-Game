// === PENGECEKAN STATUS LOGIN ===
// Mengambil data sesi user yang sedang login dari localStorage
const currentUserData = localStorage.getItem('currentUser');

// Jika tidak ada data currentUser (belum login), redirect ke halaman login
if (!currentUserData) {
    window.location.href = 'login.html';
}

// === INISIALISASI SETELAH HALAMAN SELESAI DIMUAT ===
document.addEventListener('DOMContentLoaded', function () {

    // Mengambil elemen tbody dari tabel leaderboard (tempat baris data akan dimasukkan)
    const tableBody = document.querySelector('#highScoreTable tbody');

    // Mengambil tombol reset leaderboard (belum digunakan dalam kode ini)
    const resetBtn = document.getElementById('resetLeaderboardBtn');

    // === FUNGSI UTAMA: MEMUAT DAN MENAMPILKAN LEADERBOARD ===
    function loadLeaderboard() {
        const users = localStorage.getItem('gameUsers'); // mengambil data dari localstorage dengan key gameusers

        // Parse STRING menjadi ARRAY JavaScript
        // Jika users null (belum ada data), gunakan array kosong []
        const leaderboardData = users ? JSON.parse(users) : [];


        // --- LANGKAH 2: FILTER HANYA USER YANG PUNYA SKOR ---
        // Menggunakan .filter() untuk menyaring user yang highScore-nya lebih dari 0
        // User yang belum pernah main (highScore = 0) tidak akan masuk leaderboard
        const playersWithScores = leaderboardData.filter(user => user.highScore > 0);


        // --- LANGKAH 3: URUTKAN BERDASARKAN SKOR TERTINGGI ---
        // Menggunakan .sort() dengan comparator function
        // (a, b) => b.highScore - a.highScore berarti:
        // - Jika b.highScore > a.highScore, b di depan (descending/tertinggi dulu)
        // - Hasil: Array terurut dari skor tertinggi ke terendah
        playersWithScores.sort((a, b) => b.highScore - a.highScore);


        // --- LANGKAH 4: KOSONGKAN TABEL LAMA ---
        // Menghapus semua baris di tbody agar tidak duplikat dengan data sebelumnya
        tableBody.innerHTML = '';


        // --- LANGKAH 5: CEK APAKAH ADA DATA ---
        // Jika tidak ada user dengan skor > 0, tampilkan pesan
        if (playersWithScores.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="3">Belum ada skor yang tercatat. Mulai bermain!</td></tr>';
            // colspan="3" artinya sel ini mengambil 3 kolom (Rank, Nama, Skor)
            return; // Berhenti di sini, tidak lanjut ke langkah berikutnya
        }


        // --- LANGKAH 6: TAMPILKAN TOP 10 PEMAIN ---
        // .slice(0, 10) mengambil maksimal 10 elemen pertama dari array (index 0-9)
        // .forEach() untuk loop setiap user dan buat baris tabel
        playersWithScores.slice(0, 10).forEach((user, index) => {

            // Membuat baris baru di tabel
            const row = tableBody.insertRow();


            // --- SUB-LANGKAH 6A: BUAT TAMPILAN RANKING ---
            // Default: rankDisplay = nomor urut (1, 2, 3, dst)
            let rankDisplay = index + 1;

            // Tambahkan emoji medal untuk 3 besar
            if (index === 0) rankDisplay = '🥇 1';       // Ranking 1: Gold medal
            else if (index === 1) rankDisplay = '🥈 2';  // Ranking 2: Silver medal
            else if (index === 2) rankDisplay = '🥉 3';  // Ranking 3: Bronze medal


            // --- SUB-LANGKAH 6B: ISI 3 KOLOM TABEL ---
            // insertCell() membuat sel baru di baris
            // .textContent mengisi teks di dalam sel

            row.insertCell().textContent = rankDisplay;      // Kolom 1: Rank (🥇 1, 2, 3, dst)
            row.insertCell().textContent = user.username;    // Kolom 2: Nama pemain
            row.insertCell().textContent = user.highScore;   // Kolom 3: Skor tertinggi


            // --- SUB-LANGKAH 6C: HIGHLIGHT BARIS USER YANG SEDANG LOGIN ---
            // Parse data currentUser dari STRING JSON jadi objek
            const currentUser = JSON.parse(currentUserData);

            // Cek apakah username di baris ini sama dengan user yang sedang login
            if (user.username === currentUser.username) {
                // Jika sama, beri background warna emas dan font tebal
                row.style.background = 'linear-gradient(135deg, #FFD700 0%, #FFA500 100%)';
                row.style.fontWeight = 'bold';
                // Tujuan: Agar user mudah melihat posisinya di leaderboard
            }
        });
    }


    // === PANGGIL FUNGSI SAAT HALAMAN PERTAMA KALI DIMUAT ===
    loadLeaderboard();
    // Fungsi ini akan mengisi tabel leaderboard dengan data dari localStorage
});