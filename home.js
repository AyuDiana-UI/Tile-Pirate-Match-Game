// Memastikan kode dieksekusi setelah seluruh struktur halaman (DOM) selesai dimuat.
window.addEventListener('DOMContentLoaded', function () {
    // --- Pengecekan Status Login ---

    // Mengambil data pengguna yang sedang login (session) dari localStorage
    const currentUser = localStorage.getItem('currentUser');

    if (!currentUser) {
        // Jika data 'currentUser' tidak ditemukan (berarti belum login atau sesi telah berakhir),

        // Redirect ke halaman login.html
        window.location.href = 'login.html';
        return; // Menghentikan eksekusi fungsi selanjutnya
    }

    // Mengubah string JSON dari currentUser menjadi objek JavaScript
    const user = JSON.parse(currentUser);
});

// --- Fungsi Logout ---
// Menambahkan event listener pada tombol dengan ID 'logoutBtn'.
document.getElementById('logoutBtn').addEventListener('click', function (e) {
    // Mencegah aksi default tombol/link (misalnya, navigasi)
    e.preventDefault();

    // Menampilkan kotak konfirmasi kepada pengguna
    if (confirm('Apakah Anda yakin ingin keluar?')) {
        // Jika pengguna menekan 'Ya' atau 'OK':

        // Hapus data sesi pengguna ('currentUser') dari localStorage. 
        // Ini secara efektif mengakhiri sesi login.
        localStorage.removeItem('currentUser');

        // Redirect pengguna kembali ke halaman login.html
        window.location.href = 'login.html';
    }
});