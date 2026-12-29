<p align="center">
  <a href="https://safaksahinn.github.io/logic-design-web/"><img src="docs/img/banner.png" alt="Logic Design Studio" width="900"></a>
</p>

<p align="center">
  <a href="https://github.com/SafakSahinn/logic-design-studio/releases"><img src="https://img.shields.io/badge/s%C3%BCr%C3%BCm-5.0.0-2563EB" alt="Sürüm 5.0.0"></a>
  <a href="#lisans"><img src="https://img.shields.io/badge/lisans-GPL--3.0--or--later-1E40AF" alt="Lisans: GPL-3.0-or-later"></a>
  <a href="#gereksinimler"><img src="https://img.shields.io/badge/platform-Windows%20x64%20%7C%20Web-60A5FA" alt="Platform: Windows x64 ve Web"></a>
  <a href="https://safaksahinn.github.io/logic-design-web/"><img src="https://img.shields.io/badge/web-yay%C4%B1nda-2563EB" alt="Web sürümü yayında"></a>
</p>

<p align="center">
  <a href="README.md">English</a> · <b>Türkçe</b>
</p>

---

# Logic Design Studio

* **İçindekiler**
  * [Özellikler](#özellikler)
    * [Kapılara kadar işlemci ve bir 2B GPU](#kapılara-kadar-işlemci-ve-bir-2b-gpu)
  * [Ekran görüntüleri](#ekran-görüntüleri)
  * [Gereksinimler](#gereksinimler)
  * **[İndirme](#i̇ndirme)**
    * [Web sürümü](#web-sürümü)
    * [Masaüstü (Windows)](#masaüstü-windows)
  * [Geliştiriciler için](#geliştiriciler-için)
    * [Kaynaktan derleme](#kaynaktan-derleme)
    * [Testler](#testler)
    * [Proje yapısı](#proje-yapısı)
  * [Lisans](#lisans)

---

## Özellikler

`Logic Design Studio`, tek bir kapıdan küçük bir yonga üstü sisteme (SoC) kadar sayısal mantık devreleri tasarlayıp
benzetimini yapmak ve aynı tasarımı gerçek bir FPGA kartına aktarmak için geliştirilmiş bir yazılımdır.
[Ücretsiz ve açık kaynaklıdır](#lisans); [Windows masaüstü uygulaması](#masaüstü-windows) olarak ya da
[tarayıcıda](#web-sürümü) çalışır.

Öne çıkanlar:

* **Şema düzenleyici:** dik açılı kablolama, kablonun herhangi bir noktasından dal çekme, tüneller, çok sayfalı
  çalışma, geri al/yinele, açık ve koyu tema, PNG ve SVG olarak dışa aktarma.
* **Üç zamanlama kipiyle benzetim:**
  * *Birim gecikme:* her parça tek adımda hesaplanır.
  * *Parça gecikmeleri:* her parçanın çıkışı kendi yayılım gecikmesinden sonra değişir; ani darbeler (glitch) ve
    yarışlar görünür hale gelir. İsteğe bağlı olarak gecikmelere rastgele gürültü eklenebilir.
  * *Hızlı:* kombinasyonel mantık anında oturur, en hızlı koşu budur.

  Salınım yapan devreler algılanır ve durdurulur.
* **Derlenmiş kapı adası (deneysel, 5.0'da yeni):** *Hızlı* kipte büyük bir kapı düzeyi devrenin kapıları ve D
  flip-flop'ları tek bir derlenmiş blok olarak çalışabilir. Tarayıcıda bu blok JavaScript arka ucunda çalışır;
  masaüstü uygulaması onu kurulumla gelen clang ile WebAssembly'ye de derler
  ([ayrıntılar aşağıda](#kapılara-kadar-işlemci-ve-bir-2b-gpu)). *Ayarlar → Tercihler → Performans* altından açılır.
* **Geniş parça kütüphanesi (193 parça):**
  * girişler: anahtarlar, butonlar, saat, DIP anahtar, tuş takımı, klavye, joystick, gerçek zamanlı saat;
  * kapılar, PLA, üç durumlu tamponlar, transistörler ve iletim kapıları;
  * aritmetik: toplayıcılar, çarpıcı, bölücü, karşılaştırıcı, kaydırıcı, ALU;
  * bellek: flip-flop'lar, yazmaçlar, sayıcılar, kaydırmalı yazmaçlar, RAM, çift kapılı RAM, ROM;
  * çıkışlar: LED'ler, 7 parçalı ve onaltılık göstergeler, LED çubuğu, nokta matris, RGB LED, buzzer, ton üreteci,
    RGB video ekranı, TTY terminali;
  * gerçek bacak dizilimleri ve yayılım gecikmeleriyle **85 TTL 74xx entegresi**.
* **Alt devreler:** bir devreyi kendi entegren olarak paketle, sembolünü görünüm düzenleyicide çiz.
* **Çözümleme araçları:**
  * doğruluk tablosu (CSV dışa aktarma), en sade SOP veren Karnaugh haritası çözücü, doğruluk tablosundan ya da Bool
    ifadesinden devre sentezi;
  * zamanlama diyagramı (kronogram) ve GTKWave için VCD dışa aktarma;
  * mantık çözümleyici ve osiloskop;
  * CMOS transistör sayısıyla birlikte devre istatistikleri;
  * otomatik test vektörleri ve testbench (test düzeneği) çalıştırıcı.
* **HDL:**
  * her devreden Verilog ya da VHDL kodu ve buna uygun testbench üretme;
  * parçaları VHDL, Verilog, BLIF ya da Tcl ile tanımlama.
* **Kapılardan kurulmuş bir işlemci:** yalnız mantık kapıları ve D flip-flop'larla kurulmuş, tarayıcıda C / C++ ile
  programlanan tek çevrimli bir RV32I işlemci; yanında bir oyun konsolu ve **kapılardan yapılmış bir 2B GPU**
  (5.0'da yeni) bulunur.
* **Yonga üstü sistem (SoC) parçaları:**
  * dahili çevirici (assembler) ve ELF yükleme desteğiyle RV32IM ve Nios II işlemciler;
  * veri yolu, bellek, DMA, PIO, VGA ve JTAG UART çevre birimleri.
* **FPGA akışı:**
  * tasarım kuralı denetimiyle birlikte **34 karta** bacak eşleme (Basys 3, Nexys A7, PYNQ-Z2, DE serisi ve
    diğerleri);
  * Vivado, Quartus ya da ISE ile veya açık kaynak akışlarla (Yosys; ECP5 ve Xilinx 7 serisi için nextpnr) derleme;
  * kartı openFPGALoader ile programlama;
  * web sürümünde Yosys ve nextpnr-ecp5 tarayıcının içinde çalışır (WebAssembly).
* **Araçlar:** sayı tabanı dönüştürücü, bellek hex düzenleyici, Telnet terminali.
* **Türkçe ve İngilizce arayüz.**

### Kapılara kadar işlemci ve bir 2B GPU

Kapı düzeyi hazır devreleri (*v3 (kapı düzeyi, önizleme)* kategorisi), RV32I şablonunun sekiz birim yongasını yalnız
1 bitlik kapılar, D flip-flop'lar ve ayırıcılarla yeniden kurar: *Kapı Düzeyinde RV32I İşlemci*, *Kapı Düzeyinde
RV32I Oyun Konsolu* ve CSR'li, kesmeli ayrıcalıklı sürümler. Herhangi bir birimi açıp kapılara kadar seviye seviye
inebilirsin. C / C++ program penceresi ve örnekleri bunlarla da şablondaki gibi çalışır.

**Hız.** 5.0 sürümü **derlenmiş kapı adasını** getirir (*Ayarlar → Tercihler → Performans → Derlenmiş kapı adası*,
deneysel, varsayılan olarak kapalı). *Hızlı* kipte devrenin düz kapılarını ve D flip-flop'larını tek bir derlenmiş
blok olarak çalıştırır; sonuçlar her saat tikinin sonunda aynıdır. Bu web sürümünde ada JavaScript arka ucunda
çalışır. Masaüstü uygulaması onu kurulumla gelen clang ile arka planda WebAssembly'ye derler; Yılan'ı çalıştıran
kapı düzeyi oyun konsolunda orada ölçülen değerler: başsız, düz çekirdekle (4.0.0) 9,3 kHz; başsız, WebAssembly'de
adayla 26,8 kHz; masaüstü uygulamasında 24,8 kHz. Konsolu kendi 2 kHz'inin üstünde çalıştırmak için saatini
*Genel* yap.

**Kapılardan yapılmış bir 2B GPU.** *Kapı Düzeyinde RV32I Oyun Konsolu + 2B GPU* hazır devresi (`rv32i_gate_gpu2d`),
konsolun [genişleme yolunun](docs/expansion-bus.tr.md) 1. yuvasına bir grafik yongası takar. `GPU2D` yongası 2.627 kapı
ve 489 D flip-flop'tur. 32 × 32 ekranda kendi başına dikdörtgen doldurur, Bresenham çizgisi çizer, 8 × 8 bir bitlik
sprite çizer ve üçgen doldurur. Her saat çevriminde bir piksel üretir, CPU da bu sırada çalışmayı sürdürür. Bir şekil
tek bir yazmayla gönderilir (üçgen iki yazma ister); bu yüzden ekranı silmek CPU'ya 1.024 yerine tek bir yazmaya mal
olur. `#include "gpu2d.h"` ile `gpu_rect`, `gpu_line`, `gpu_fill`, `gpu_sprite_load`, `gpu_sprite`, `gpu_triangle` ve
`gpu_wait` gelir; program penceresindeki *2B GPU* örneği bunları kullanır. Nasıl programlandığı ve blok blok nasıl
kurulduğu: [docs/gpu2d.tr.md](docs/gpu2d.tr.md).

**Kapılardan yapılmış bir 3B dönüşüm yongası.** `XFORM3D` aynı konsolun 2. yuvasında durur. CPU ona bir döndürme
matrisi gönderir; yonga noktaları sıralı bir kaydır-topla çarpıcı ve sıralı bir bölücüyle döndürüp izdüşürür, üçgenleri
de 2B GPU doldurur. Yonga 717 kapı ve 240 D flip-flop'tur. Bir köşe noktası 103 saat çevrimi sürer: paylaşılan tek bir
toplayıcıyla eye = M v + T, ardından 32 × 32 ekrana perspektif bölmesi; fazla yakın ya da ekran dışı noktalar için bir
OFF bayrağı vardır. `#include "xform3d.h"` ile `xform_rotate` (üç açıdan matris, C'de bir sinüs tablosu),
`xform_translate`, `xform_vertex` ve `xform_depth` gelir; program penceresindeki *Kapı Küpü* örneği iki yongayla bir
küp döndürür. Nasıl programlandığı ve blok blok nasıl kurulduğu: [docs/xform3d.tr.md](docs/xform3d.tr.md).

---

## Ekran görüntüleri

<p align="center">
  <img src="docs/img/screenshot-logo.png" alt="Piksel saati, 16 bitlik adres sayacı ve 64K x 12 ROM ile 320 x 80 RGB video ekranına Logic Design Studio logosunu çizen devre" width="900">
  <br><sub>Logoyu gerçek bir devre çiziyor: piksel saati 16 bitlik adres sayacını ilerletiyor, 64K × 12 ROM resmi tutuyor, 320 × 80 RGB video ekranı onu piksel piksel boyuyor.</sub>
</p>

<p align="center">
  <img src="docs/img/screenshot-soc.png" alt="SoC veriyolunda bellek ve hesapladığı Mandelbrot kümesini gösteren VGA ekranıyla RV32IM işlemci" width="900">
  <br><sub>RV32IM SoC: bir assembly programı Mandelbrot kümesini sabit noktalı aritmetikle hesaplayıp VGA çerçeve tamponuna yazıyor; solda yazmaç dosyası ve yürütme izi.</sub>
</p>

<p align="center">
  <img src="docs/img/screenshot-ttl-clock.png" alt="74192 sayıcılar, 7447 kod çözücüler, bir 7408 ve altı yedi parçalı göstergeden kurulmuş dijital saat" width="900">
  <br><sub>Gerçek 7400 serisi çiplerden 24 saatlik dijital saat: altı 74192 BCD sayıcı, altı 7447 kod çözücü ve 6 ile 24 sıfırlamaları için bir 7408.</sub>
</p>

<p align="center">
  <img src="docs/img/screenshot-fsm.png" alt="Üç fazlı trafik ışığı ve çözülmüş flip-flop denklemleriyle sonlu durum makinesi tasarımcısı" width="900">
  <br><sub>FSM tasarımcısı: durum tablosu olarak bir trafik ışığı; D flip-flop ve çıkış denklemleri çözülüyor, devre tuvale çiziliyor.</sub>
</p>

<p align="center">
  <img src="docs/img/screenshot-fpga.png" alt="TTL dijital saatin DE10-Lite kartının altı yedi parçalı göstergesine eşlendiği FPGA kart eşleme penceresi" width="900">
  <br><sub>FPGA akışı: TTL saat Verilog'a çevriliyor, altı göstergesi Terasic DE10-Lite kartının HEX0–HEX5 göstergelerine eşleniyor.</sub>
</p>

---

## Gereksinimler

| Sürüm | Gerekenler |
| --- | --- |
| Masaüstü | Windows 10 ya da 11, 64 bit. Kurulum dosyasıyla (`.exe`, NSIS) kurulur. |
| Web | Güncel bir Chrome, Edge ya da Firefox. Tarayıcı içi FPGA araçları ilk kullanımda indirilir (Yosys ≈ 80 MB, nextpnr-ecp5 ≈ 170 MB). |
| Üretici FPGA akışları (isteğe bağlı) | Aynı bilgisayarda kurulu Vivado, Quartus Prime / Quartus II 13.0 ya da ISE (yalnız masaüstü). |

---

## İndirme

### Web sürümü

**[safaksahinn.github.io/logic-design-web](https://safaksahinn.github.io/logic-design-web/)** adresini aç. Kurulum
gerekmez; bu depo o sitenin kaynağıdır.

### Masaüstü (Windows)

Masaüstü sürümünün kendi deposu var:
[logic-design-studio](https://github.com/SafakSahinn/logic-design-studio).
[Releases](https://github.com/SafakSahinn/logic-design-studio/releases) sayfasından
`Logic.Design.Studio-Kurulum-5.0.0.exe` dosyasını indirip kurulumu çalıştır. Kurulum dosyası C / C++ program penceresi ve derlenmiş kapı adasının WebAssembly derlemesi için kırpılmış bir LLVM araç zinciri de (clang + ld.lld, yaklaşık 192 MB) getirir; ayrıca derleyici kurmak gerekmez.

---

## Geliştiriciler için

### Kaynaktan derleme

Proje React 19, TypeScript ve Vite kullanır. [Node.js](https://nodejs.org/) 22 ya da daha yenisi gerekir.

```bash
git clone https://github.com/SafakSahinn/logic-design-web.git
cd logic-design-web
npm install

npm run dev             # tarayıcıda çalıştır (Vite geliştirme sunucusu)
npm run build           # dist/ klasörüne derle
npm run preview         # derlenmiş dist/ klasörünü yerelde sun
npm run deploy          # derle ve dist/ klasörünü GitHub Pages'e yayınla
```

### Testler

```bash
npm run test:engine     # benzetim motoru regresyon testleri
npm run test:fast-diff  # hızlı kipi referans motorla karşılaştırır
npm run test:v5-gpu2d   # kapı düzeyi 2B GPU'yu çevrim çevrim modeliyle karşılaştırır
npm run test:v5-xform3d # kapı düzeyi 3B dönüşümü çevrim çevrim modeliyle karşılaştırır
npm run test:preset-layout  # hazır devrelerde hiçbir parça ya da etiket üst üste binmez
npm run bench           # benzetim hızı ölçümü
npm run lint
```

### Proje yapısı

| Klasör | İçerik |
| --- | --- |
| `src/components` | Düzenleyici, tuval ve paneller |
| `src/parts` | Her parça için bir modül (çizim, benzetim, HDL) |
| `src/utils` | Benzetim motoru ve ortak yardımcılar |
| `src/netlist` | HDL ve BLIF parçaları için netlist motoru |
| `src/hdl` | Verilog / VHDL üretimi ve ayrıştırma |
| `src/soc` | İşlemciler, çeviriciler, ELF yükleyici ve çevre birimleri |
| `src/kernel` | Hızlı kipin derlenmiş benzetim çekirdeği; `src/kernel/island`: derlenmiş kapı adası |
| `src/presets/rv32i` | Kodla üretilen RV32I şablon, oyun konsolu, kapı düzeyi işlemci ve GPU devreleri |
| `toolchain/rv32i` | Şablon için `crt0`, bağlayıcı betiği, `lds.h`, `gpu2d.h`, `xform3d.h` ve çalışma zamanı |
| `src/fpga` | Kartlar, bacak eşleme, tasarım kuralı denetimi, derleme akışları |
| `src/tools` | Harici ve WebAssembly araç çalıştırıcıları |
| `src/i18n` | Çeviriler (Türkçe, İngilizce) |
| `electron` | Masaüstü kabuğu |
| `tests` | Regresyon testleri ve hız ölçümleri |

---

## Lisans

Logic Design Studio, [GNU Genel Kamu Lisansı v3.0 ya da sonrası](LICENSE) ile lisanslanmıştır.

`src/fpga/boards` klasöründeki FPGA kart tanımlarının çoğu
[Logisim-evolution](https://github.com/logisim-evolution/logisim-evolution) projesinden alınmıştır (GPL-3.0) ve onun
kart dosyası biçimini kullanır. Bu dosyaların kaynakları ve bu proje için yazılan kartlar
[`src/fpga/boards/NOTICE.md`](src/fpga/boards/NOTICE.md) dosyasında listelenmiştir.
