// Script untuk menampilkan Top 5 Leaderboard di halaman menu

document.addEventListener('DOMContentLoaded', function () {
    const miniList = document.getElementById('miniLeaderboardList');

    function loadMiniLeaderboard() {
        // Ambil data users dari localStorage
        const users = localStorage.getItem('gameUsers');
        const leaderboardData = users ? JSON.parse(users) : [];

        // Ambil current user
        const currentUserData = localStorage.getItem('currentUser');
        const currentUser = currentUserData ? JSON.parse(currentUserData) : null;

        // Filter hanya yang punya skor > 0
        const playersWithScores = leaderboardData.filter(user => user.highScore > 0);

        // Urutkan dari tertinggi
        playersWithScores.sort((a, b) => b.highScore - a.highScore);

        // Kosongkan list
        miniList.innerHTML = '';

        // Cek apakah ada data
        if (playersWithScores.length === 0) {
            miniList.innerHTML = '<p style="text-align: center; color: #c9d1d9;">Belum ada skor tercatat.<br>Jadilah yang pertama!</p>';
            return;
        }

        // Tampilkan Top 5
        playersWithScores.slice(0, 5).forEach((user, index) => {
            // Buat elemen item
            const item = document.createElement('div');
            item.className = 'leaderboard-item';

            // Highlight jika user yang sedang login
            if (currentUser && user.username === currentUser.username) {
                item.classList.add('current-user');
            }

            // Buat rank display dengan medal
            let rankDisplay = index + 1;
            if (index === 0) rankDisplay = '🥇';
            else if (index === 1) rankDisplay = '🥈';
            else if (index === 2) rankDisplay = '🥉';

            // Isi konten
            item.innerHTML = `
                <span class="leaderboard-rank">${rankDisplay}</span>
                <span class="leaderboard-name">${user.username}</span>
                <span class="leaderboard-score">${user.highScore}</span>
            `;

            miniList.appendChild(item);
        });
    }

    // Load data saat halaman dimuat
    loadMiniLeaderboard();
});
