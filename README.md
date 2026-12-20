# Pul Qal'a — jamg'arma shahri

Shaxsiy byudjet va jamg'arma daftari, o'yin uslubida. Har **50 000 so'm** jamg'arma — bitta **g'isht**. G'ishtlardan ketma-ket binolar quriladi:
uy → tandir → choyxona → mahalla guzari → bozor → madrasa → minora → Registon uslubidagi ansambl.

- Har bir xarajat toifasi (oziq-ovqat, transport, kommunal, uy, ko'ngilochar, boshqa) — shahardagi mahalla. Byudjet doirasida mahalla jonli, oshib ketsa — so'nadi.
- Joriy oyda biror toifa byudjetdan oshsa, **qurilish to'xtaydi**: shundan keyingi jamg'armalar omborga tushadi va keyingi oyda qurilishga qo'shiladi.
- Oylik rasmiy hisobot (daromad / xarajat / jamg'arma, toifalar diagrammasi), tranzaksiyalar tarixi, maqsadlar va prognoz, chop etish / PDF.
- Navro'z va Ramazon hayiti kunlarida shahar bayramona bezatiladi (sinab ko'rish uchun: `?bayram=navruz` yoki `?bayram=hayit`).
- Barcha ma'lumotlar faqat qurilmada (localStorage) saqlanadi. Sozlamalarda JSON zaxira nusxa olish va tiklash mumkin.

Veb-versiya: https://yakhyodevvvv-png.github.io/pul-qala/

## Ishga tushirish

Node.js 20+ kerak.

```powershell
npm install
npm run dev
```

Brauzerda `http://localhost:5173` ni oching. Production build: `npm run build` (natija `dist/` papkasida).

## Android APK (Android Studio orqali)

1. Avval veb qismini yig'ing va Android loyihasiga ko'chiring:
   ```powershell
   npm install
   npm run build
   npx cap sync android
   ```
2. Android Studio'da **File → Open** orqali `android/` papkasini oching.
3. **Gradle sync** tugashini kuting (birinchi marta bir necha daqiqa olishi mumkin).
4. Menyudan **Build → Build App Bundle(s) / APK(s) → Build APK(s)** ni tanlang.
5. Tayyor fayl: `android/app/build/outputs/apk/debug/app-debug.apk` — uni telefonga o'tkazib o'rnating.

Veb kodini o'zgartirgandan keyin har safar:

```powershell
npm run build
npx cap sync android
```

(Bash yoki PowerShell 7 da bitta qatorda: `npm run build && npx cap sync android`.)

Ikonkalarni qayta yaratish (veb va Android launcher): `npm run icons`.

Eslatma: Android ilovasida chop etish ishlamaydi — hisobotni PDF qilish uchun veb-versiyadan foydalaning.

## Tuzilma

```
index.html            — qobiq: sarlavha va pastki menyu
src/main.js           — oddiy hash-router
src/state.js          — localStorage, JSON eksport/import
src/game.js           — g'isht, binolar, pauza, maqsad prognozi, bayramlar
src/art.js            — izometrik SVG shahar (original rasm)
src/screens/*.js      — Shahar, Kiritish, Hisobot, Tarix, Maqsad, Sozlamalar
public/sw.js          — oflayn ishlash uchun service worker
android/              — Capacitor Android loyihasi
```
