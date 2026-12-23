# Pusula

Kripto paraları, emtiaları ve döviz paritelerini tek yerde izleyip demo işlem yapabileceğin bir iOS piyasa uygulaması. React Native ve Expo ile yazıldı. Arayüz Türkçe, tasarım iOS 26'nın yerel bileşenleri üzerine kurulu.

> **Bu bir demo.** Fiyatlar simüle edilir, gerçek piyasa verisi değildir. İşlemlerde gerçek para kullanılmaz, emirler hiçbir yere iletilmez. Uygulama içindeki her fiyat ekranı da bunu söyler. Yatırım tavsiyesi değildir.

## Tanıtım videosu

[![Pusula tanıtım videosu: kayan fiyat ve grafikte gezinme](docs/media/pusula-onizleme.gif)](docs/media/pusula-tanitim.mp4)

**[▶ Videoyu izle (1080p, 60 fps, 1 dk 43 sn)](docs/media/pusula-tanitim.mp4)** · [Hafif sürüm (720p)](docs/media/pusula-tanitim-720p.mp4)

Video, simülatörde çalışan Release derlemesinden gerçek dokunuşlarla kaydedildi. Dokunuş halkaları, yakınlaştırmalar ve açıklama yazıları kurguda eklendi.

| Zaman | Bölüm | Gösterilenler |
| --- | --- | --- |
| 0:03 | Piyasalar | Canlı fiyat akışı, öne çıkanlar, SwiftUI segment filtresi, Yükselen / Düşen, küçülen Liquid Glass sekme çubuğu |
| 0:19 | Varlık sayfası | Rakam rakam kayan fiyat, parmakla grafikte gezinme, Canlı'dan 5 yıla aralıklar, izleme yıldızı |
| 0:35 | Alış | Form sheet, özel tuş takımı, yetersiz bakiye uyarısı, USD ⇄ BTC, onay ve makbuz |
| 0:54 | Portföy | Toplam değer, dağılım halkası, varlıklar, son işlemler |
| 1:02 | Satış | "Tümü" kısayolu, satış onayı, kapanan pozisyon |
| 1:11 | İzleme listesi | Sıralama, çıkarma ve "Geri al" |
| 1:21 | Arama | Sınıf filtresi, anlık sonuçlar, basılı tut önizlemesi ve menü, elde olmayan varlığı satma uyarısı |

## Neler var

**12 varlık, üç sınıf:**

| Sınıf | Varlıklar |
| --- | --- |
| Kripto | Bitcoin, Ethereum, Solana, XRP |
| Emtia | Altın (ons), Gram Altın (₺), Gümüş (ons), Brent Petrol |
| Döviz | EUR/USD, USD/TRY, GBP/USD, USD/JPY |

Her varlık kendi birimi ve hassasiyetiyle gösterilir. BTC miktarı 6 ondalıkla girilir. Altın ons ya da gram ile alınır, Gram Altın ₺ ile fiyatlanır. Pariteler para işareti olmadan, 3–5 ondalıklı kurla gösterilir (EUR/USD 1.08425, USD/JPY 151.482).

**Dört sekme (iOS 26 Liquid Glass sekme çubuğu):**

- **Piyasalar.** Öne çıkan varlıklar, Tümü / Kripto / Emtia / Döviz filtresi, günün yükselen ve düşenleri, sınıflara ayrılmış liste. Satırlar canlı fiyatla güncellenir, değişen fiyat kısa süre yanıp söner.
- **İzleme listesi.** Özet kartı, düzenleme modunda sıralama (yukarı ve aşağı taşı) ve listeden çıkarma. Yanlışlıkla çıkarılan varlık "Geri al" ile geri gelir.
- **Portföy.** Toplam değer ve günlük değişim, sınıf dağılımını gösteren halka grafik, varlıklar (maliyet ve kâr/zarar ile) ve son işlemler.
- **Ara.** Yerel arama çubuğu, sınıf filtresi, son aramalar, popüler varlıklar ve kategoriler.

**Varlık sayfası.** Fiyat rakam rakam kayarak güncellenir. Skia ile çizilmiş grafikte parmakla gezinilir. Canlı, 1G, 1H, 1A, 3A, 1Y ve 5Y aralıkları, pozisyon kartı, varlık bilgisi ve istatistikleri vardır. Başlıkta izleme listesi yıldızı ve paylaşma düğmesi bulunur.

**Alış ve satış.** İşlem ekranı yerel bir form sheet olarak açılır. Al/Sat seçimi, USD veya varlık biriminde tutar girişi, "Tümü" kısayolu ve özel tuş takımı vardır. Tutar, basılan her rakamla kayarak güncellenir. Yetersiz bakiye ya da elde olmayan varlığı satmak gibi durumlar ekranda gerekçesiyle gösterilir, girilen tutar korunur. Başarılı emir sonrası tek dokunuşla portföye geçilir.

Listelerdeki satırlara basılı tutunca önizleme ve bağlam menüsü açılır (izlemeye ekle, Al, Sat).

## Teknik öne çıkanlar

### Yerel navigasyon

- **Expo Router + `NativeTabs`.** Sekme çubuğu UIKit'in kendisi. Arama sekmesi `role="search"` ile iOS 26'nın ayrı arama düğmesi olur, kaydırınca çubuk küçülür.
- **Ortak yığın.** `app/(index,watchlist,portfolio,search)/` dizi grubu, dört sekmenin aynı varlık ve işlem ekranlarını kendi yığınlarında açmasını sağlar.
- **Link önizlemeleri.** `Link.Preview` ve `Link.Menu` ile iOS'un basılı tut önizlemesi ve bağlam menüsü.
- **SwiftUI bileşenleri.** Segment seçiciler `@expo/ui` üzerinden gerçek SwiftUI `Picker` olarak çizilir.

### Kayan rakamlar

[`AmountDisplay`](components/amount/AmountDisplay.tsx), hem varlık sayfasındaki canlı fiyatı hem de işlem ekranında yazılan tutarı çizen Skia bileşenidir. Bir `TextInput` değildir; imleç ve seçim olmadığı için her karakter ayrı ayrı canlandırılabilir.

- **Karakterler kimliğini korur.** [`layout.ts`](components/amount/layout.ts) değeri sabit anahtarlı karakterlere böler. Rakamlar soldan sırayla anahtarlanır, böylece yazdıkça mevcut rakamlar anahtarını korur. Binlik ayraçlar sağlarındaki rakam sayısıyla anahtarlanır, birim soneki de kendi başından sayılır. Yeni rakam eklendiğinde yalnızca o rakam doğar, diğerleri yerinden kayar.
- **Önce yerleşim, sonra yay.** Satır ortalanır ve sığmazsa küçültülür. Her karakterin konumu, taban çizgisi ve ölçeği aynı kritik sönümlü yayla (yaklaşık 220 ms) yeni yerine gider.
- **Silinmez, kayar.** Satır bir bant ile kırpılır. Yazarken yeni rakam alttan girer, eskisi üstten çıkar; silerken tersi olur.
- **Virgüller dalar.** Yazı girişinde binlik ayraç yeni yerine kaymak yerine bandın altına dalıp geri çıkar, böylece her tuş vuruşu bir ritim gibi okunur.
- **Havuzdan karakter.** Karakterler React ile değil, sabit bir havuzdan worklet içinde atanır. Grafikte parmak gezdirirken fiyat her karede değişir ve bu hiçbir zaman JS iş parçacığına uğramaz.
- Canlı fiyatta değişen rakamlar yöne göre kısa süre yeşil ya da kırmızı yanar. Canvas'a çizilen sayılar VoiceOver için ayrıca metin olarak etiketlenir.

### Grafik

[`PriceChart`](components/token/PriceChart.tsx) çizgiyi, altındaki renk geçişli parıltıyı ve canlı noktayı tek bir Skia canvas'ında çizer. Parmakla gezinme bir pan hareketidir; en yakın örneğe kilitlenir ve tüm değerler shared value olarak kalır. [`usePaced`](components/token/usePaced.ts), gezinme sırasında fiyatı 85 ms aralıkla yeniden örnekler, böylece kayan rakamlar birbirinin üstüne binmez.

### Veri

Ağ bağlantısı yok, her şey cihazda üretilir:

- [`lib/market/series.ts`](lib/market/series.ts): Tohumlu rastgele sayı üretecinden her aralık için gerçekçi ama her açılışta aynı fiyat serisi.
- [`lib/market/store.ts`](lib/market/store.ts): Varlıkların bir kısmını 0,7–1,6 saniyede bir oynatan simüle akış. Ekranlar `useSyncExternalStore` ile abone olur; liste satırı ile detay sayfası hep aynı fiyatı gösterir.
- [`lib/account.ts`](lib/account.ts): Demo hesap (nakit, pozisyonlar, izleme listesi, emirler). Yalnızca bellekte tutulur, uygulama kapanınca başa döner.

## Teknolojiler

- [Expo](https://expo.dev) SDK 56: React Native 0.85, React 19, React Compiler açık
- [Expo Router](https://docs.expo.dev/router/introduction/) ve `NativeTabs`
- [`@expo/ui`](https://docs.expo.dev/versions/latest/sdk/ui/): SwiftUI bileşenleri
- [React Native Skia](https://shopify.github.io/react-native-skia/): grafik, kayan rakamlar, halka grafik
- [Reanimated](https://docs.swmansion.com/react-native-reanimated/) 4 ve [react-native-worklets](https://docs.swmansion.com/react-native-worklets/)
- [Gesture Handler](https://docs.swmansion.com/react-native-gesture-handler/), [expo-symbols](https://docs.expo.dev/versions/latest/sdk/symbols/), [expo-haptics](https://docs.expo.dev/versions/latest/sdk/haptics/)

## Proje yapısı

```
app/
  _layout.tsx                         NativeTabs: dört sekme
  (index,watchlist,portfolio,search)/
    _layout.tsx                       Sekmelerin ortak Stack'i, başlıklar, form sheet
    index.tsx, watchlist.tsx,
    portfolio.tsx, search.tsx         Sekme kökleri
    asset/[id].tsx                    Varlık sayfası
    trade/[id].tsx                    Alış / satış

components/
  markets/      Piyasalar: öne çıkanlar, filtre, yükselen/düşen, listeler
  watchlist/    İzleme listesi: özet, düzenleme, geri alma
  portfolio/    Portföy: değer, dağılım halkası, varlıklar, son işlemler
  search/       Arama: sonuçlar, öneriler, son aramalar, kategoriler
  asset/        Varlık sayfası: başlık, fiyat, grafik, aralıklar, pozisyon, bilgi
  trade/        İşlem ekranı: tutar, birim, tuş takımı, kontrol, sonuç
  ui/           Ortak parçalar: varlık satırı, simge, değişim rozeti, mini grafik
  amount/       Kayan rakamlar (AmountDisplay) ve yerleşim hesabı
  token/        Skia fiyat grafiği ve gezinme hızı ayarı
  AnimatedText.tsx, font.ts, theme.ts

lib/
  market/       Varlık tanımları, biçimlendirme, fiyat serileri, simüle akış
  account.ts    Demo hesap ve emir kuralları
  nav.ts        Sekmeye göre doğru yığına giden bağlantılar
  theme.ts      Renkler, boşluklar, yazı ölçekleri

docs/MOBILE_DESIGN_RULES.md           Tasarım kuralları (kodda kural kodlarıyla anılır)
docs/media/                           Tanıtım videosu, GIF önizleme ve kapak görseli
patches/                              Xcode 27 uyumluluk yamaları (aşağıda)
```

## Çalıştırma

```sh
npm install
npx expo run:ios
```

Skia, Reanimated ve `@expo/ui` yerel modüller olduğu için Expo Go yerine geliştirme derlemesi (dev build) gerekir. Uygulama iOS 26 simülatöründe geliştirildi ve test edildi. Android derlemesi denenmedi.

Gerçek cihaza kurmak için Xcode'da kendi geliştirici ekibini seçmen gerekir; projede bir Apple Team ID tanımlı değil.

### Xcode 27 yamaları

`npm install` sonrasında `patch-package` iki yamayı otomatik uygular:

- [`@expo/cli`](patches/): Xcode 27'de Simulator.app yerine gelen DeviceHub.app'i tanır, aksi hâlde `expo run:ios` "Can't determine id of Simulator app" hatası verir.
- [`expo-modules-jsi`](patches/): Swift 6.4'ün reddettiği bir C fonksiyon işaretçisi ifadesini düzeltir (xcodebuild hata kodu 65).

Bu paketlerin sürümleri yükseltildiğinde yamaların hâlâ gerekli olup olmadığına bakılmalı.

## Yazar

Geliştiren: Baki Tekin. [bakitekin.com](https://bakitekin.com) · [@baki](https://x.com/Fx_SoldieRR)

## Lisans

MIT
