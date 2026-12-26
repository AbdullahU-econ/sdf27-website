# Sarajevo Diplomacy Forum '27 (SDF '27) — Official Website

**From Sarajevo to a More Peaceful World**  
📅 **3–6 May 2027** · 📍 **International University of Sarajevo (IUS), Sarajevo**  
🤝 Co-organised by **IUS Law Club** & **Genç Diplomasi Derneği (GDD)**

---

## 🌐 Canlı Web Sitesi / Live Website

👉 **[Sarajevo Diplomacy Forum '27 — Canlı Siteyi Aç](https://abdullahu-econ.github.io/sdf27-website/)**

- **Resmî GitHub Pages Adresi:** https://abdullahu-econ.github.io/sdf27-website/
- **Yedek Anında Önizleme:** https://raw.githack.com/AbdullahU-econ/sdf27-website/main/index.html

---

## 📁 Proje Dosyaları

| Dosya | Açıklama |
| --- | --- |
| `index.html` | Ana sayfa (360° BM meydanı, 12 resmî bayrak, delegasyon penceresi, EN/TR dil desteği ve forum bölümleri) |
| `program.html` | Dört günlük programın tamamı (metinler `js/i18n-data.js` içinde) |
| `organizers.html` | Kurumlar ve ekipler (kişiler `js/team-data.js` içinde) |
| `partnership.html` | Ortaklık seçenekleri |
| `js/home-motion.js` | Ana sayfadaki kaydırma hareketleri (birleşen masa, ülke isimlikleri, uzlaşılan metin, nehir ve köprüler) |
| `js/ribbons.js` | Kayan yazı şeritleri (ana sayfa, organizatörler, ortaklık) |
| `js/page-motion.js` | Program, organizatörler ve ortaklık sayfalarındaki hareketler (dönen masa, gün teknesi, yerine gelen kartlar) |
| `js/site-shell.js` | Bütün sayfaların ortak üst menüsü ve alt bilgisi |
| `apply.html` | Başvuru seçenekleri sayfası (delege / gözlemci) |
| `apply-form.html` | Başvuru formu sayfası (`?track=sim`, `gen` veya `partner`) |
| `mostar-courtyard-bg.jpg` | Sabit Mostar (Stari Most) arka plan görseli |
| `assets/sdf27-emblem.svg` | SDF '27 amblemi, vektör (üst menü, favicon ve merkez meydan madalyonu) |
| `sdf27-logo.jpg` | SDF '27 tam logosu (alt bilgi / footer) |
| `IUS-LAW-LOGO.jpg` | IUS Law Club logosu (ortaklık şeridi) |

---

## 🛠️ Yerelde Çalıştırma ve Düzenleme

1. Depoyu bilgisayarınıza indirin:
   ```bash
   git clone https://github.com/AbdullahU-econ/sdf27-website.git
   cd sdf27-website
   ```
2. `index.html` dosyasına çift tıklayarak tarayıcıda doğrudan açın *(Tailwind CSS ve yazı tipleri için internet bağlantısı gerekir)*.
3. Düzenleme yaptıktan sonra değişiklikleri paylaşmak için:
   ```bash
   git add .
   git commit -m "Açıklama"
   git push
   ```
