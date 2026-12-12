# Sənaye elektrik avadanlıqları platforması

Transformatorlar və sənaye elektrik avadanlıqları satan şirkət üçün üçdilli (AZ / RU / EN) korporativ e-commerce saytı və admin panel.

> **Demo məzmun.** Şirkət adı ("Demo Enerji"), brendlər ("Demo Brand Alpha/Beta/Gamma"), məhsullar və layihələr nümunədir və saytda “Demo” kimi işarələnir. Real məlumatlar admin paneldən daxil edilir. Telefon `+994 12 000 00 00` və `info@example.com` yer tutuculardır.

## Nə hazırdır

**Sayt**
- Ana səhifə: hero (admin paneldən banner), şirkət haqqında, üstünlüklər, 10 kateqoriya, seçilmiş məhsullar, xidmətlər, layihələr, qiymət sorğusu CTA.
- Haqqımızda, Xidmətlər (quraşdırma və texniki xidmət yalnız admin paneldə aktivləşdirildikdə görünür), Layihələr + layihə səhifəsi, Əlaqə (form, xəritə, WhatsApp, iş saatları, sosial şəbəkələr).
- Kataloq: axtarış, kateqoriya, brend, güc, gərginlik sinfi, soyutma, faza filtrləri, sıralama, səhifələmə (JavaScript olmadan da işləyir).
- Məhsul səhifəsi: qalereya, texniki göstəricilər cədvəli, təsvir, istifadə sahələri, PDF texniki pasport (yüklənmiş PDF və ya kataloq məlumatlarından avtomatik yaradılan vərəqə), oxşar məhsullar, qiymət sorğusu formu.
- Qiymət sorğusu: validasiya, spam qoruması (honeypot + limit), verilənlər bazasına yazılır, sorğu nömrəsi göstərilir.
- Üç dil: `/az`, `/ru`, `/en`; seçim cookie ilə yadda saxlanılır, ilk girişdə brauzer dilinə görə yönləndirmə.
- SEO: hər səhifə üçün title/description, canonical, hreflang (+ x-default), Open Graph, `sitemap.xml`, `robots.txt`, schema.org (Organization, Product, BreadcrumbList, Service), şəkillər AVIF/WebP və lazy loading ilə.

**Admin panel** (`/admin`)
- Təhlükəsiz giriş (bcrypt, imzalı httpOnly cookie, cəhd limiti, şifrə dəyişəndə digər sessiyalar bağlanır).
- Qiymət sorğuları: siyahı, axtarış, status (Yeni → İcrada → Təklif göndərilib → Sifarişə çevrildi → Bağlanıb), daxili qeyd, CSV ixrac.
- Əlaqə mesajları.
- Məhsullar: əlavə et / redaktə et / sil, AZ-RU-EN mətnlər, texniki göstəricilər redaktoru, şəkil və PDF yükləmə, filtr parametrləri, qiymət (göstərmək istəyə bağlıdır), aktiv/seçilmiş/demo.
- Kateqoriyalar, brendlər, layihələr, ana səhifə bannerləri.
- İnterfeys tərcümələri: menyu, düymə, form və bölmə mətnlərini üç dildə dəyişmək.
- Şirkət və əlaqə məlumatları, xəritə koordinatları, sosial şəbəkələr, xidmət açarları, demo rejimi.

## Texnologiyalar

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · PostgreSQL (Supabase) + Drizzle ORM · Zod · Lucide · pdf-lib · IBM Plex şriftləri.

## Lokal işə salma

```bash
npm install
npm run dev
```

`DATABASE_URL` verilmədikdə sayt daxili PostgreSQL (PGlite) ilə `./.data` qovluğunda işləyir: cədvəllər və demo məzmun avtomatik yaradılır. İlk admin şifrəsi `./.data/ADMIN_CREDENTIALS.txt` faylına yazılır (və ya `.env.local`-da `ADMIN_EMAIL` / `ADMIN_PASSWORD` verin).

Sayt: http://localhost:3000 · Admin: http://localhost:3000/admin

## İstehsal mühiti (Supabase + Vercel)

1. Supabase-də layihə yaradın. **Project Settings → Database → Connection string** bölməsindən *Transaction pooler* ünvanını götürün.
2. `.env.example` faylını `.env.local` kimi kopyalayın və doldurun:
   - `DATABASE_URL` — Supabase connection string
   - `AUTH_SECRET` — ən azı 32 simvol təsadüfi sətir (`openssl rand -base64 48`)
   - `ADMIN_EMAIL`, `ADMIN_PASSWORD` — ilk admin hesabı (şifrə ən azı 10 simvol)
   - `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` — şəkil və PDF yükləmələri üçün (Supabase Storage; `media` adlı public bucket avtomatik yaradılır)
   - `NEXT_PUBLIC_SITE_URL` — saytın ünvanı (məs. `https://www.sirket.az`)
3. Cədvəlləri və ilk məlumatları yaradın:
   ```bash
   npm run db:migrate
   npm run db:seed
   ```
4. Vercel-də repozitoriyanı import edin, eyni mühit dəyişənlərini əlavə edin və deploy edin.

> `SUPABASE_SERVICE_ROLE_KEY` gizli açardır: yalnız serverdə istifadə olunur, heç vaxt `NEXT_PUBLIC_` prefiksi ilə və ya repozitoriyaya əlavə etməyin.

## Admin istifadəçiləri və rollar

Əsas admin **İstifadəçilər** bölməsində yeni giriş yarada bilər. Hər istifadəçinin öz e-mail və şifrəsi olur:

| Rol | Nəyə icazə var |
|---|---|
| Əsas admin | Hər şey: şirkət ayarları, tərcümələr, istifadəçilər |
| Redaktor | Məhsullar, kateqoriyalar, brendlər, layihələr, bannerlər, qiymət sorğuları, mesajlar |
| Satış | Yalnız qiymət sorğuları və mesajlar |
| Baxış | Hər şeyi görür (istifadəçilərdən başqa), heç nəyi dəyişə bilmir |

Rol, status və ya şifrə dəyişəndə həmin istifadəçinin açıq sessiyaları bağlanır. Ən azı bir aktiv əsas admin həmişə qalır. Mövcud bazaya bu funksiya üçün `npm run db:migrate` lazımdır.

## Demo məzmunu real məlumatla əvəz etmək

1. **Admin → Şirkət və əlaqə**: şirkət adı, loqo mətni, telefon, e-mail, ünvan, xəritə, sosial şəbəkələr. Hazır olduqda “Demo bildirişini göstər” seçimini söndürün.
2. **Brendlər**: demo brendləri real (rəsmi əməkdaşlıq olan) brendlərlə əvəz edin.
3. **Məhsullar**: demo məhsulları redaktə edin və ya silin, “Demo məhsul” işarəsini götürün.
4. **Layihələr**: yalnız real və dərc üçün icazəsi olan layihələri əlavə edin.
5. **Bannerlər**: ana səhifə fotosunu şirkətin öz fotosu ilə əvəz edin.

Fotolar [Unsplash](https://unsplash.com/license) lisenziyası ilə istifadə olunur.

## Testlər

```bash
npm run typecheck
npm run lint
npm test                 # vahid testlər (tərcümə açarları, slug, fayl tipi yoxlaması)
npm run test:e2e         # işləyən sayta qarşı brauzer testi (BASE_URL, ADMIN_EMAIL, ADMIN_PASSWORD)
```

E2E testi qiymət sorğusu, əlaqə mesajı və test məhsulu yaradır; onu istehsal bazasında deyil, lokal və ya test mühitində işlədin.

## Struktur

```
src/
  app/[locale]/        ictimai səhifələr (az, ru, en)
  app/admin/           admin panel (login + panel)
  app/api/admin/       fayl yükləmə, CSV ixrac
  components/          sayt, kataloq, form və admin komponentləri
  db/                  sxem, bağlantı, demo məzmun
  i18n/                dil konfiqurasiyası və lüğətlər
  lib/                 sorğular, server actions, auth, SEO, PDF, storage
drizzle/               SQL miqrasiyalar
```
