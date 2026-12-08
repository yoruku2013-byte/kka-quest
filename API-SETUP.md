# KKA QUEST — API online

Versi API menggunakan Netlify Functions, bukan WebGPU. GitHub Pages sendiri tidak menjalankan fungsi server.

Hubungkan repo ini ke Netlify dan deploy. Isi environment variables server: API_KEY, QUIZ_ACCESS_CODE (kode akses acak yang terpisah dari API key), AI_MODEL (default gpt-4.1-mini), dan opsional AI_BASE_URL (default https://api.openai.com/v1). Jangan commit nilai rahasia. Pastikan penyedia/model mengizinkan penggunaan sesuai usia, privasi, dan biaya. API OpenAI berbayar. Tidak ada jaminan kuota gratis.

Buka api.html di URL Netlify. Masukkan kode akses kuis ketika diminta; API key tidak masuk browser. Untuk menggunakan api.html di GitHub Pages, atur URL backend Netlify pada API_ENDPOINT di file tersebut. Uji jawaban nomor 39: pola bertambah 8 jadinya 47 -> 3 poin; hasil 48 karena bertambah 9 -> 0 poin. Status konfigurasi bukan bukti inferensi berhasil. Jika gagal, jawaban tetap tertunda. Jangan jadikan website publik tanpa kontrol akses ke endpoint. Batasi kuota pengeluaran pada akun API.
