# Meeting Challenge Mavi Koltuk 🪑

Anonim mesaj gönderme platformu. Ziyaretçiler anonim mesaj gönderir, yönetici `/admin` sayfasından mesajları görüntüler.

## Özellikler

- **Ana Sayfa** (`/`): Anonim mesaj gönderme formu
- **Admin Paneli** (`/admin`): Şifre korumalı yönetici paneli
- **Kalıcı Depolama**: Vercel KV ile mesajlar sonsuza dek saklanır
- **Okundu/Okunmadı**: Mesaj takip sistemi
- **Filtreleme**: Tüm, okunmamış, okunmuş mesajları filtreleme

## Vercel'e Deploy Etme (Adım Adım)

### 1. GitHub'a Yükle

```bash
# Projeyi bilgisayarına indir, klasöre gir
cd mavi-koltuk

# Git başlat
git init
git add .
git commit -m "ilk commit"

# GitHub'da yeni repo oluştur, sonra:
git remote add origin https://github.com/KULLANICI_ADIN/mavi-koltuk.git
git branch -M main
git push -u origin main
```

### 2. Vercel'de Proje Oluştur

1. [vercel.com](https://vercel.com) → "Add New Project"
2. GitHub reposunu seç → "Import"
3. Framework: **Next.js** (otomatik algılanır)
4. "Deploy" butonuna bas

### 3. Vercel KV (Veritabanı) Ekle

1. Vercel Dashboard → Projen → **Storage** sekmesi
2. **"Create Database"** → **KV** seç
3. İsim ver (örn: `mavi-koltuk-db`) → **Create**
4. **"Connect to Project"** butonuna bas → projeyi seç
5. Environment variables otomatik eklenir ✓

### 4. Admin Şifresini Ayarla

1. Vercel Dashboard → Projen → **Settings** → **Environment Variables**
2. Şu değişkeni ekle:
   - Key: `ADMIN_PASSWORD`
   - Value: `istediğin_güçlü_şifre`
   - Environment: Production, Preview, Development hepsini seç
3. **Save**

### 5. Yeniden Deploy Et

1. Vercel Dashboard → **Deployments** sekmesi
2. En son deployment'ın yanındaki **⋮** menü → **Redeploy**
3. "Use existing Build Cache" seçeneğini **kaldır** → **Redeploy**

### Hazır! 🎉

- Ana Sayfa: `https://proje-adin.vercel.app`
- Admin Panel: `https://proje-adin.vercel.app/admin`

## Yerel Geliştirme

```bash
npm install
cp .env.local.example .env.local
# .env.local dosyasını düzenle
npm run dev
```

## Teknolojiler

- Next.js 14 (App Router)
- Vercel KV (Redis)
- React 18

---

© BurakAmaReklamcıOlan & yersizyerli
