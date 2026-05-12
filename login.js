// --- Fungsi Utilitas localStorage ---
// Fungsi untuk mengambil semua data pengguna dari localStorage.
function getUsers() {
    // Mencoba mengambil data dari key 'gameUsers'
    const users = localStorage.getItem('gameUsers');
    // Mengembalikan array yang sudah di-parse jika ada data, atau array kosong jika tidak ada.
    return users ? JSON.parse(users) : [];
}

// Fungsi untuk menyimpan array data pengguna ke localStorage.
function saveUsers(users) {
    // Menyimpan array 'users' setelah diubah menjadi string JSON ke key 'gameUsers'.
    localStorage.setItem('gameUsers', JSON.stringify(users));
}

// --- Pengecekan Status Login (Redirect jika sudah login) ---
// Mengecek apakah ada data currentUser di localStorage.
// Jika ada → berarti user sudah login sebelumnya.
// Maka pengguna langsung diarahkan ke home.html tanpa harus login ulang.
function checkLoginStatus() {
    // Mengambil data sesi pengguna saat ini dari key 'currentUser'.
    const currentUser = localStorage.getItem('currentUser');
    if (currentUser) {
        // Jika sudah ada data currentUser, artinya pengguna sudah login.
        // Langsung arahkan ke halaman utama (home.html).
        window.location.href = 'home.html';
    }
}

// --- Fungsi Toggle Form ---
// Fungsi untuk mengatur pergantian tampilan antara formulir Login dan Sign Up.
function setupFormToggle() {
    // Mendapatkan elemen form dan pesan-pesan error/sukses
    // Menghubungkan elemen HTML dengan js agar js bisa mengontrol elem dengan id dgn tanda petik
    const loginForm = document.getElementById('loginForm');
    const signupForm = document.getElementById('signupForm');
    const loginError = document.getElementById('loginError');
    const signupError = document.getElementById('signupError');
    const signupSuccess = document.getElementById('signupSuccess');

    // Listener untuk tombol "Tampilkan Sign Up"
    document.getElementById('showSignup').addEventListener('click', function () {
        // Sembunyikan form login
        loginForm.style.display = 'none';
        // Tampilkan form sign up
        signupForm.style.display = 'flex';
        // Pastikan pesan error login dan sukses sign up disembunyikan
        loginError.style.display = 'none';
        signupSuccess.style.display = 'none'; // Sembunyikan pesan sukses jika beralih kembali
    });

    // Listener untuk tombol "Tampilkan Login"
    document.getElementById('showLogin').addEventListener('click', function () {
        // Sembunyikan form sign up
        signupForm.style.display = 'none';
        // Tampilkan form login
        loginForm.style.display = 'flex';
        // Pastikan pesan error sign up dan sukses sign up disembunyikan
        signupError.style.display = 'none';
        signupSuccess.style.display = 'none';
    });
}

// --- Logika Sign Up (Daftar Akun) ---
// Fungsi untuk menangani proses pendaftaran pengguna baru.
function handleSignup() {
    document.getElementById('signupForm').addEventListener('submit', function (e) {
        // Mencegah pengiriman formulir default (yang akan merefresh halaman)
        e.preventDefault();
        // Cegah halaman refresh saat submit

        // Mengambil nilai input dan menghapus spasi di awal/akhir
        const username = document.getElementById('signupUsername').value.trim();
        const password = document.getElementById('signupPassword').value.trim();
        const passwordConfirm = document.getElementById('signupPasswordConfirm').value.trim();
        const errorMsg = document.getElementById('signupError');
        const successMsg = document.getElementById('signupSuccess');
        const loginForm = document.getElementById('loginForm');

        // Reset tampilan pesan error/sukses
        errorMsg.style.display = 'none';
        successMsg.style.display = 'none';

        // --- Validasi Input ---
        // Tahap Pengecekan

        // Validasi panjang username
        if (username.length < 3) {
            errorMsg.textContent = 'Nama pemain minimal 3 karakter!';
            errorMsg.style.display = 'block';
            return; // Menghentikan fungsi jika validasi gagal
        }

        // Validasi panjang password
        if (password.length < 4) {
            errorMsg.textContent = 'Kata sandi minimal 4 karakter!';
            errorMsg.style.display = 'block';
            return;
        }

        // Validasi kecocokan password dan konfirmasi password
        // !== → "tidak sama dengan"
        if (password !== passwordConfirm) {
            errorMsg.textContent = 'Kata sandi tidak cocok!';
            errorMsg.style.display = 'block';
            return;
        }

        // Cek apakah username sudah ada
        const users = getUsers(); // Ambil semua data pengguna yang ada di localstorage
        // Cari pengguna dengan username yang sama (pencarian case-insensitive)
        const userExists = users.find(u => u.username.toLowerCase() === username.toLowerCase());

        if (userExists) {
            // Tampilkan error jika username sudah digunakan
            errorMsg.textContent = 'Nama pemain sudah digunakan!';
            errorMsg.style.display = 'block';
            return;
        }

        // --- Pembuatan dan Penyimpanan User Baru ---

        // Buat objek user baru dengan data inisial
        const newUser = {
            username: username,
            // Penting: Dalam aplikasi nyata, password HARUS di-hash sebelum disimpan
            password: password, // Menyimpan password dalam bentuk teks biasa (tidak aman, hanya untuk contoh)
            highScore: 0,
            // gamesPlayed: 0,
            createdAt: new Date().toISOString()
        };

        // Tambahkan user baru ke array pengguna
        users.push(newUser);
        // Simpan array pengguna yang sudah diperbarui ke localStorage
        saveUsers(users);

        // Tampilkan pesan sukses pendaftaran
        successMsg.style.display = 'block';

        // Reset form sign up
        document.getElementById('signupForm').reset();

        // Auto switch ke login setelah 2 detik
        setTimeout(function () {
            // Sembunyikan form sign up dan tampilkan form login
            document.getElementById('signupForm').style.display = 'none';
            loginForm.style.display = 'flex';
            successMsg.style.display = 'none';

            // Mengisi otomatis kolom username di form login
            document.getElementById('loginUsername').value = username;
        }, 2000);
    });
}

// --- Logika Login ---
// Fungsi untuk menangani proses login pengguna.
function handleLogin() {
    document.getElementById('loginForm').addEventListener('submit', function (e) {
        // Mencegah pengiriman formulir default
        e.preventDefault();

        // Mengambil nilai input login
        const username = document.getElementById('loginUsername').value.trim();
        const password = document.getElementById('loginPassword').value.trim();
        const errorMsg = document.getElementById('loginError');

        // Reset pesan error
        errorMsg.style.display = 'none';

        // Validasi input kosong
        if (username === '' || password === '') {
            errorMsg.textContent = 'Harap isi semua field!';
            errorMsg.style.display = 'block';
            return;
        }

        // Cek user di database (array pengguna)
        const users = getUsers();
        // Mencari user yang cocok (username case-insensitive DAN password harus sama)
        const user = users.find(u =>
            u.username.toLowerCase() === username.toLowerCase() &&
            u.password === password
        );

        if (user) {
            // Login berhasil: Simpan data user yang berhasil login sebagai sesi aktif
            localStorage.setItem('currentUser', JSON.stringify(user));
            // Redirect ke halaman utama
            window.location.href = 'home.html';
        } else {
            // Login gagal: Username atau password tidak cocok
            errorMsg.textContent = 'Username atau password salah!';
            errorMsg.style.display = 'block';
        }
    });
}

// --- Inisialisasi Aplikasi ---
// Memastikan semua fungsi di atas dijalankan setelah DOM (struktur halaman) selesai dimuat.
document.addEventListener('DOMContentLoaded', function () {
    checkLoginStatus(); // Panggil fungsi cek status login
    setupFormToggle();  // Panggil fungsi untuk mengatur toggle form
    handleSignup();     // Panggil fungsi untuk mengatur logika pendaftaran
    handleLogin();      // Panggil fungsi untuk mengatur logika login
});