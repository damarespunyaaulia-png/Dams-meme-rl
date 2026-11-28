DAMS MEME RL — WEBSITE + SERVER

ISI PAKET
- index.html: website DAMS MEME RL
- server.js: server realtime untuk harga bersama dan kirim saldo ke pemain online
- package.json: dependensi Node.js
- .env.example: contoh pengaturan password admin

CARA MENJALANKAN DI KOMPUTER
1. Install Node.js versi LTS.
2. Ekstrak ZIP ini ke satu folder.
3. Salin .env.example menjadi .env.
4. Buka .env dan isi ADMIN_PASSWORD dengan password BARU minimal 12 karakter. Jangan bagikan file .env.
5. Buka terminal di folder ini, jalankan: npm install
6. Jalankan: npm start
7. Buka http://localhost:3000

AGAR PEMAIN LAIN BISA MASUK
Deploy folder ini ke hosting yang menjalankan Node.js dan mendukung WebSocket. Gunakan HTTPS/WSS. Set ADMIN_PASSWORD sebagai environment variable di hosting. Jangan hanya upload index.html ke hosting statis.

BATASAN YANG DISEPAKATI
- Akun, password pemain, saldo, posisi, dan riwayat tetap tersimpan di Chrome masing-masing.
- Server hanya membagikan harga DAMS MEME dan mengirim instruksi tambah saldo saat pemain sedang online.
- Tidak ada database pemain dan tidak ada antrean untuk pemain offline.
- Karena saldo ada di browser pemain, pemain dapat memodifikasi saldo melalui developer tools/penyimpanan browser. Jangan gunakan untuk uang sungguhan atau hadiah bernilai nyata.
- Akun lama yang tersimpan di Chrome tetap lokal; pemain perlu membuka website di browser/perangkat yang sama untuk mengaksesnya.

KEAMANAN
Password admin versi server ditentukan di .env, tidak ditanam di HTML. Buat password baru dan unik; hash password lama di HTML tidak dapat dipakai server sebagai password asli.
