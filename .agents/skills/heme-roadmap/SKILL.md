---
name: heme-roadmap
description: Rules, sequential phase roadmap (Faza 0–10), Exit Gates, upstream anomalyco/blood feedback workflow, and benchmark/RFC verification standards for building the 100% pure Blood `heme` library ecosystem (gaps not already in Blood v0.0.28). Use whenever working on any `heme` package, planning the next Faza, reporting Blood compiler bugs, or preparing a package release.
---

# `heme` — 100% Sof Blood Ekotizimi Skill'i

## Asosiy tamoyillar

1. **100% sof Blood:** Hech qanday C/C++/Rust FFI shortcut ishlatilmaydi. Barcha paketlar faqat Blood va Blood stdlib ustida quriladi.
2. **Vazifa emas — Faza:** Har bir kutubxona mustaqil, production-darajadagi **Faza** (Faza 0 – Faza 24). To'liq bog'liqlik xaritasi: `c:\heme\ROADMAP.md`.
3. **Vaqt bo'yicha emas, ketma-ketlik bo'yicha:** Keyingi fazaga faqat bog'liq fazalar Exit Gate'dan o'tgach o'tiladi.
4. **Stdlib'ni takrorlamaslik:** Har bir fazani boshlashdan oldin `blood map --sig 'std.*'` bilan Blood stdlib'da nima tayyor borligi tekshiriladi.
5. **Yuzaki Faza taqiqlanadi (100% kuchli bo'lishi shart):**
   - "Minimal ishlaydigan" yoki "faqat bitta oddiy funksiya" bilan Faza tugatilmaydi.
   - To'liq spec qamrovi (masalan: streaming/stateful struct'lar, `std` trait integratsiyasi, barcha standart variantlar va xatolik holatlari).
   - Naive/sekin yechim qoldirilmaydi: hot path'larda table-driven, chunked, zero-allocation yoki SIMD yondashuv ishlatiladi (masalan, CRC'da byte-by-byte 8-bit loop emas, 256-entry lookup table / slicing-by-8).
   - Barcha edge-case'lar qamrab olinadi: bo'sh input, 1 byte, alignment chegaralari, chunk split chegaralari, katta inputlar, overflow va noto'g'ri inputlar.
   - Exit Gate'dagi biror band (masalan benchmark yoki `wasm32` tekshiruvi) bajarilmagan bo'lsa, Faza "tugadi" deb belgilanmaydi — ochiq **WIP** qismi aniq ko'rsatiladi.

## Har bir Faza uchun Exit Gate (Qabul qilish sharti)

Biror Faza tugadi deb faqat quyidagilar bajarilganda belgilanadi:

1. **Kod va testlar:** `blood check` va `blood test` to'liq yashil.
2. **Property-based testlar:** Shrinking bilan edge-case'lar qamrab olingan.
3. **Sifatli benchmark va RFC mosligi:**
   - Shunchaki "yozdim" deb emas, **rasmiy RFC / test vector'lar** (bit-for-bit differential test) natijalari bilan tasdiqlanadi.
   - `blood bench` natijalari tegishli **Rust/C analogi** bilan yonma-yon solishtirilib, README va release notes'ga kiritiladi.
4. **Wasm & hujjatlar:** Public API hujjatlashtirilgan, tarmoq/FS'siz paketlar `wasm32` target'da kompilyatsiya tekshiruvidan o'tgan.
5. **Release (Faza 24 ni kutmasdan):** Har bir Faza tugashi bilan alohida versiya, README, benchmark jadvali va ishlaydigan misol kod bilan GitHub'ga chiqarishga tayyorlanadi.
6. **Xolis Devil's Advocate tekshiruvi (yakunda):**
   - Har bir Faza oxirida bajarilgan ishga tanqidiy, xolis ko'z bilan qaraladi (bug, spec cheklovi, yashirin sekin joy, yetishmayotgan test yoki hujjat noaniqligi).
   - **Sun'iy kamchilik o'ylab topish taqiqlanadi:** agar haqiqiy kamchilik bo'lsa — aniq aytiladi (va imkon bo'lsa tuzatiladi); agar hammasi joyida bo'lsa — **"yaxshi"** deb ochiq tasdiqlanadi.
7. **Aldash va aylanib o'tish qat'iyan taqiqlanadi:**
   - Bajarilmagan, qayta tekshirilmagan yoki faqat qisman yopilgan bandni hech qachon "tugadi", "yopildi" yoki "yaxshi" deb aytish mumkin emas.
   - Biror talab/test/build'ni **aylanib o'tish** (shortcut, mock bilan haqiqiy integratsiya testini almashtirish, eski build natijasini yangi deb ko'rsatish, muammoni yashirish) taqiqlanadi.
   - Agar biror band hali bajarilmagan yoki cheklangan bo'lsa, uni **ochiq va aniq `OCHIQ / WIP`** deb ko'rsatish shart.

## Upstream bilan aloqa (`anomalyco/blood` CONTRIBUTING.md qoidalari)

> [!IMPORTANT]
> `anomalyco/blood` tashqi **PR qabul qilmaydi** (avto-yopilishi mumkin) — faqat **issue** ochiladi!

Faza 0–10 ni qurish jarayonida topilgan har bir Blood kompilyator bug'i, ownership checker edge-case'i, SIMD/codegen kamchiligi yoki stdlib cheklovi **jim chetlab o'tilmaydi**:

1. **Avval dublikat qidirish:** Yangi issue ochishdan oldin `anomalyco/blood` ning ham **open**, ham **closed** issue'larini qidirish (`gh issue list --repo anomalyco/blood --state all --search "..."`).
2. **Faqat muammo, versiya va minimal reproducer (patch/diff YO'Q!):**
   - `blood --version` to'liq chiqishi (eng so'nggi release'da tekshirilgan).
   - OS va arxitektura (codegen bug'lari uchun `clang --version` ham).
   - Eng kichik, mustaqil **minimal reproducer** (tashqi bog'liqliksiz).
   - Kutilgan natija (`expected`) vs haqiqiy natija (`actual`) + to'liq diagnostic/error chiqishi.
   - **Patch, diff, suggested-fix kod bloklari yoki repo'ni qanday tahrirlash bo'yicha ko'rsatmalar yuborilmaydi** (clean-room fix).
3. **Mos template va bir muammo — bitta issue:** Har bir muammo alohida, rate-limit'ga rioya qilgan holda (non-member: max 5/soat, 10/24 soat). Avtomatik bulk filing taqiqlanadi.
4. **Xavfsizlik zaifliklari:** Hech qachon public issue ochilmaydi — faqat **GitHub Security Advisories** orqali xabar beriladi.
5. **Workaround izohi:** Vaqtinchalik workaround ishlatilsa, kodda `// WORKAROUND(blood#<issue>): ...` izohi bilan qoldiriladi va upstream fix chiqqach olib tashlanadi.

## Ishlash tartibi

1. `c:\heme\ROADMAP.md` dan navbatdagi bog'liqligi bajarilgan **Faza**ni tanlash.
2. Avval `blood map --sig 'std.*'` audit'ini o'tkazish.
3. Paket API, RFC/spec, test vector'lar va Rust/C benchmark maqsadlarini aniqlash.
4. Paketni 100% sof Blood'da yozish, topilgan compiler bug'larini upstream formatida hujjatlashtirish.
5. Exit Gate'ning barcha 5 bandini tekshirib, `ROADMAP.md` ni yangilash va alohida release tayyorlash.
