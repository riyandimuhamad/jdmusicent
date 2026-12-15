#!/usr/bin/env bash
# Uji asap keamanan terhadap server dev yang sedang jalan, dengan database memori
# (tanpa .env.local). Jalankan pada server yang BARU dinyalakan: rate limit
# disimpan di memori, jadi percobaan sebelumnya ikut terhitung.
#
#   npm run dev            # terminal 1
#   bash scripts/security-smoke.sh [http://localhost:3000]   # terminal 2
#
# Setiap baris menampilkan hasil yang diharapkan dan hasil sebenarnya.
set -u
B="${1:-http://localhost:3000}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
TMP="$(mktemp -d)"; trap 'rm -rf "$TMP"' EXIT
ADMIN_USER="${DEV_ADMIN_USERNAME:-admin}"; ADMIN_PASS="${DEV_ADMIN_PASSWORD:-admin-lokal-123}"
O=(-H "Origin: $B"); J=(-H "Content-Type: application/json")
FAIL=0
check() { # label expected actual
  if [[ "$3" == $2 ]]; then printf "  ok    %-48s %s\n" "$1" "$3"; else printf "  GAGAL %-48s harap %s, dapat %s\n" "$1" "$2" "$3"; FAIL=1; fi
}
code() { curl -s -o /dev/null -w "%{http_code}" "$@"; }
jsonget() { node -e 'let d="";process.stdin.on("data",c=>d+=c).on("end",()=>{const v=JSON.parse(d);console.log(eval("v"+process.argv[1]))})' "$1"; }
THEME=$(node -p "require('$ROOT/src/data/themes.json')[0].id")
PKG=$(node -p "require('$ROOT/src/data/live-music-packages.json')[0].id")

echo "Admin"
check "endpoint lama login-cookie" 404 "$(code -X POST "${O[@]}" "${J[@]}" -d '{}' $B/api/auth/login-cookie)"
check "/admin tanpa cookie dialihkan" 307 "$(code $B/admin/users)"
check "API admin tanpa cookie" 401 "$(code $B/api/admin/clients)"
check "cookie palsu" 401 "$(code -b 'jd_admin=eyJhbGciOiJIUzI1NiJ9.eyJ0eXAiOiJhZG1pbiIsInN1YiI6ImFkbWluIn0.x' $B/api/admin/clients)"
check "password salah" 401 "$(code -X POST "${O[@]}" "${J[@]}" -d "{\"username\":\"$ADMIN_USER\",\"password\":\"salah\"}" $B/api/auth/login)"
check "login dari domain lain" 403 "$(code -X POST -H 'Origin: https://evil.example' "${J[@]}" -d "{\"username\":\"$ADMIN_USER\",\"password\":\"$ADMIN_PASS\"}" $B/api/auth/login)"
check "login superadmin" 200 "$(code -c $TMP/sa -X POST "${O[@]}" "${J[@]}" -d "{\"username\":\"$ADMIN_USER\",\"password\":\"$ADMIN_PASS\"}" $B/api/auth/login)"
check "cookie admin httpOnly" 1 "$(grep -c '^#HttpOnly_.*jd_admin' $TMP/sa)"
check "tambah admin biasa" 201 "$(code -b $TMP/sa -X POST "${O[@]}" "${J[@]}" -d '{"username":"uji-staf","name":"Staf","password":"staf-lokal-123","role":"admin"}' $B/api/admin/users)"
check "password < 8 ditolak" 400 "$(code -b $TMP/sa -X POST "${O[@]}" "${J[@]}" -d '{"username":"uji-staf2","name":"S","password":"123","role":"admin"}' $B/api/admin/users)"
check "daftar admin tanpa password" 0 "$(curl -s -b $TMP/sa $B/api/admin/users | grep -c password)"
code -c $TMP/ad -X POST "${O[@]}" "${J[@]}" -d '{"username":"uji-staf","password":"staf-lokal-123"}' $B/api/auth/login >/dev/null
check "admin biasa -> manajemen admin" 403 "$(code -b $TMP/ad $B/api/admin/users)"
check "admin biasa -> ubah harga" 403 "$(code -b $TMP/ad -X PUT "${O[@]}" "${J[@]}" -d '{}' $B/api/admin/settings)"
check "admin biasa -> klien" 200 "$(code -b $TMP/ad $B/api/admin/clients)"
check "hapus akun sendiri" 400 "$(code -b $TMP/sa -X DELETE "${O[@]}" $B/api/admin/users/$ADMIN_USER)"

echo "Publik"
BOOK_RES=$(curl -s -X POST "${O[@]}" "${J[@]}" -d "{\"name\":\"Budi\",\"whatsapp\":\"081234567890\",\"date\":\"2030-05-01\",\"venue\":\"Gedung\",\"packageId\":\"$PKG\",\"totalPrice\":1}" $B/api/public/bookings)
BOOK_ID=$(echo "$BOOK_RES" | jsonget .id)
PKG_PRICE=$(node -p "require('$ROOT/src/data/live-music-packages.json')[0].price")
check "booking live band (harga dihitung server)" "$PKG_PRICE" "$(echo "$BOOK_RES" | jsonget .totalPrice)"
check "kalender publik tanpa data pribadi" 0 "$(curl -s $B/api/public/bookings | grep -c '081234567890')"
check "konfirmasi booking oleh admin" 200 "$(code -b $TMP/ad -X PATCH "${O[@]}" "${J[@]}" -d '{"status":"Dikonfirmasi"}' $B/api/admin/bookings/$BOOK_ID)"
check "booking tanggal terkonfirmasi ditolak" 409 "$(code -H 'X-Forwarded-For: 10.0.0.77' -X POST "${O[@]}" "${J[@]}" -d "{\"name\":\"Andi\",\"whatsapp\":\"081234567899\",\"date\":\"2030-05-01\",\"venue\":\"Aula\",\"packageId\":\"$PKG\"}" $B/api/public/bookings)"
check "booking WA tidak valid" 400 "$(code -X POST "${O[@]}" "${J[@]}" -d "{\"name\":\"Budi\",\"whatsapp\":\"12\",\"date\":\"2030-05-02\",\"venue\":\"G\",\"packageId\":\"$PKG\"}" $B/api/public/bookings)"
SLUG=$(curl -s -X POST "${O[@]}" "${J[@]}" -d "{\"groom\":\"Uji Pratama\",\"bride\":\"Sari Dewi\",\"themeId\":\"$THEME\",\"eventDateISO\":\"2030-06-01\",\"status\":\"Aktif\",\"pin\":\"111111\"}" $B/api/public/invitation-orders | jsonget .id)
check "pesanan undangan belum tayang" 404 "$(code $B/api/public/invitations/$SLUG)"
CL=$(curl -s -b $TMP/sa $B/api/admin/clients)
check "status/PIN dari browser diabaikan" "Nonaktif false" "$(echo "$CL" | jsonget ".find(c=>c.id==='$SLUG').status+' '+(v.find(c=>c.id==='$SLUG').pin==='111111')")"
PIN=$(echo "$CL" | jsonget ".find(c=>c.id==='$SLUG').pin")
check "aktifkan undangan" 200 "$(code -b $TMP/ad -X PATCH "${O[@]}" "${J[@]}" -d '{"status":"Aktif"}' $B/api/admin/clients/$SLUG)"
check "undangan publik tanpa pin" 0 "$(curl -s $B/api/public/invitations/$SLUG | grep -c '"pin"')"
check "ucapan kata kasar ditolak" 400 "$(code -H 'X-Forwarded-For: 10.0.0.78' -X POST "${O[@]}" "${J[@]}" -d '{"name":"Tamu","status":"hadir","message":"Dasar goblok slot gacor"}' $B/api/public/invitations/$SLUG/wishes)"
check "ucapan tautan spam ditolak" 400 "$(code -H 'X-Forwarded-For: 10.0.0.78' -X POST "${O[@]}" "${J[@]}" -d '{"name":"Tamu","status":"hadir","message":"Kunjungi https://spam.example"}' $B/api/public/invitations/$SLUG/wishes)"
check "ucapan pertama" 201 "$(code -X POST "${O[@]}" "${J[@]}" -d '{"name":"Tamu","status":"hadir","message":"Selamat menempuh hidup baru"}' $B/api/public/invitations/$SLUG/wishes)"
for i in 2 3 4; do r=$(code -X POST "${O[@]}" "${J[@]}" -d "{\"name\":\"Tamu$i\",\"status\":\"hadir\",\"message\":\"x\"}" $B/api/public/invitations/$SLUG/wishes); done
check "ucapan ke-4 dalam 10 menit" 429 "$r"

echo "Portal klien"
check "portal tanpa sesi minta PIN" true "$(curl -s $B/api/portal/$SLUG | jsonget .needsPin)"
check "PIN salah" 401 "$(code -X POST "${O[@]}" "${J[@]}" -d '{"pin":"000000"}' $B/api/portal/$SLUG/login)"
check "PIN benar" 200 "$(code -c $TMP/pt -X POST "${O[@]}" "${J[@]}" -d "{\"pin\":\"$PIN\"}" $B/api/portal/$SLUG/login)"
check "data portal tanpa pin" 0 "$(curl -s -b $TMP/pt $B/api/portal/$SLUG | grep -c '"pin"')"
check "sesi portal di slug lain" 404 "$(code -b $TMP/pt $B/api/portal/slug-lain)"
check "sesi portal di API admin" 401 "$(code -b $TMP/pt $B/api/admin/clients)"
check "portal simpan: tautan javascript: dibuang" '""' "$(curl -s -b $TMP/pt -X PATCH "${O[@]}" "${J[@]}" -d '{"resepsi":{"mapUrl":"javascript:alert(1)"}}' $B/api/portal/$SLUG | node -e 'let d="";process.stdin.on("data",c=>d+=c).on("end",()=>console.log(JSON.stringify(JSON.parse(d).client.resepsi.mapUrl||"")))')"
printf '<script>alert(1)</script>' > $TMP/fake.jpg
node -e "require('fs').writeFileSync('$TMP/ok.png', Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==','base64'))"
check "portal tidak bisa menaikkan paket" premium "$(curl -s -b $TMP/pt -X PATCH "${O[@]}" "${J[@]}" -d '{"tier":"luxury"}' $B/api/portal/$SLUG | jsonget .client.tier)"
check "foto dipangkas sesuai paket (premium 4)" 4 "$(curl -s -b $TMP/pt -X PATCH "${O[@]}" "${J[@]}" -d '{"assets":{"gallery":["https://example.com/a1.jpg","https://example.com/a2.jpg","https://example.com/a3.jpg","https://example.com/a4.jpg","https://example.com/a5.jpg","https://example.com/a6.jpg"]}}' $B/api/portal/$SLUG | jsonget .client.assets.gallery.length)"
check "paket tidak dikenal ditolak admin" 400 "$(code -b $TMP/ad -X PATCH "${O[@]}" "${J[@]}" -d '{"tier":"emas"}' $B/api/admin/clients/$SLUG)"
check "unggah HTML berkedok .jpg" 415 "$(code -b $TMP/pt "${O[@]}" -F file=@$TMP/fake.jpg $B/api/portal/$SLUG/upload)"
check "unggah PNG asli" 201 "$(code -b $TMP/pt "${O[@]}" -F file=@$TMP/ok.png $B/api/portal/$SLUG/upload)"
check "unggah tanpa sesi" 401 "$(code "${O[@]}" -F file=@$TMP/ok.png $B/api/portal/$SLUG/upload)"
printf '<script>alert(1)</script>' > $TMP/fake.mp3
check "audio palsu (HTML berkedok .mp3)" 415 "$(code -b $TMP/ad "${O[@]}" -F file=@$TMP/fake.mp3 $B/api/admin/music)"
check "unggah audio tanpa login admin" 401 "$(code "${O[@]}" -F file=@$ROOT/public/audio/demo-wedding.mp3 $B/api/admin/music)"
check "sesi portal tidak bisa unggah audio" 401 "$(code -b $TMP/pt "${O[@]}" -F file=@$ROOT/public/audio/demo-wedding.mp3 $B/api/admin/music)"
check "tes notifikasi tanpa login admin" 401 "$(code -X POST "${O[@]}" $B/api/admin/notify)"
check "tes notifikasi dari domain lain" 403 "$(code -b $TMP/ad -X POST -H 'Origin: https://evil.example' $B/api/admin/notify)"
check "status notifikasi dengan sesi portal" 401 "$(code -b $TMP/pt $B/api/admin/notify)"
MUSIC=$(curl -s -b $TMP/ad "${O[@]}" -F file=@$ROOT/public/audio/demo-wedding.mp3 $B/api/admin/music | jsonget .url)
check "unggah MP3 asli (admin)" "/api/dev-files/bgm/*" "$MUSIC"
code -b $TMP/ad -X PATCH "${O[@]}" "${J[@]}" -d "{\"assets\":{\"bgmUrl\":\"$MUSIC\",\"bgmTitle\":\"Uji\"}}" $B/api/admin/clients/$SLUG >/dev/null
check "lagu latar tampil di undangan" "$MUSIC" "$(curl -s $B/api/public/invitations/$SLUG | jsonget .assets.bgmUrl)"

echo "Batas percobaan"
for i in 1 2 3 4 5 6; do r=$(code -X POST "${O[@]}" "${J[@]}" -d '{"pin":"999999"}' $B/api/portal/$SLUG/login); done
check "PIN salah berulang" 429 "$r"
for i in $(seq 1 9); do r=$(code -X POST "${O[@]}" "${J[@]}" -d '{"username":"uji-staf","password":"x"}' $B/api/auth/login); done
check "password salah berulang" 429 "$r"
curl -s -b $TMP/sa -c $TMP/sa -X POST "${O[@]}" $B/api/auth/logout >/dev/null
check "setelah logout" 401 "$(code -b $TMP/sa $B/api/admin/clients)"

[[ $FAIL == 0 ]] && echo "SEMUA LULUS" || { echo "ADA YANG GAGAL"; exit 1; }
