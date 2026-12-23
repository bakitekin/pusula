# Mobil Uygulama Tasarım Kuralları
## iOS ve Telegram referanslı ürün tasarım standardı — v1.0

Hazırlanma: 8 Aralık 2026. Amaç: Tasarımcı, geliştirici ve kod üreten yapay zekânın aynı kalite ölçütleriyle çalışmasını sağlayan, projeler arasında kullanılabilir bir tasarım standardı oluşturmak.

Bu belge bir ekranın güzel görünmesini değil; keşif, ilk kullanım, günlük kullanım, hata, düzenleme ve işlemi tamamlama aşamalarının birlikte iyi çalışmasını hedefler. Ürünün kişiliği sakin, hassas, hızlı ve gerektiği yerde yaratıcıdır.

## 1. Kapsam, kanıt ve kuralların anlamı

Masaüstündeki `referasn görseller` klasörünün 75 dosyası görsel olarak tarandı. 74 dosya mobil tasarım örnekleri veya bunların ardışık durumlarını içeriyor; `00.53.12` adlı ilk ekran görüntüsü arayüz tasarımıyla ilgisiz bir teknik kayıt görünümünde olduğu için tasarım referansına alınmadı. Bir dosya birden fazla telefon ekranı içerebildiğinden dosya sayısı ekran sayısı değildir.

Telegram, kullanıcının istediği ek ürün referansıdır. Klasörde tanımlanabilen ayrı bir Telegram ekran seti bulunmadığı için Telegram’a ait görseller incelenmiş gibi değerlendirme yapılmadı. Telegram’ın resmî tasarım duyurusu kontrol edildi; bu belgede Telegram için önerilen bilgi yoğunluğu, bağlamsal işlemler ve hız yaklaşımı bir ürün tasarımı yorumudur, mevcut uygulamanın ölçülmüş kullanılabilirlik sonucu değildir.

Statik görseller; düzen, görsel hiyerarşi ve durumlar arasındaki değişim hakkında kanıt sağlar. Animasyon süresi, fizik hissi, dokunma alanları, ekran okuyucu davranışı ve gerçek performans bunlardan doğrulanamaz.

- **Zorunlu:** Ürün kabul kriteridir. Karşılanmıyorsa tasarım hazır sayılmaz.
- **Varsayılan:** Yeni tasarımın başlangıç tercihidir. Kullanım senaryosu ve test sonucu ile değiştirilebilir.
- **Deneysel:** Prototip ve kullanıcı testi gerektirir; yalnızca görsel beğeniyle üretime alınmaz.

Belgedeki boşluk, yarıçap ve hareket değerleri bu proje ailesi için önerilen başlangıç değerleridir. Apple veya Telegram’ın birebir ölçüleri değildir. Ekran görüntülerinden piksel ölçümü yapılmamıştır. Platformun yerel bileşeni kullanılıyorsa ilgili sistem davranışı önceliklidir.

## 2. Referanslardan çıkarılan tasarım dili

| Görsel grubu | Gözlenen yaklaşım | Alınacak kural | Koşul / dikkat |
|---|---|---|---|
| 21.44–21.47, abonelik kartları | Asılı kartlar, seçim sepeti, onay ve sonuç durumları | Kullanıcı seçiminin sonucu işlemden önce görünür olmalı | İp kesme gibi jestlerin erişilebilir düğme alternatifi olmalı |
| 21.49–21.50, anı arşivi | Siyah zemin, fotoğraf odağı, perspektifli koleksiyonlar | Görsel içerik güçlü olduğunda arayüz geri çekilmeli | 3B gösterim arama ve liste erişimini zorlaştırmamalı |
| 21.53–21.54, koyu onboarding | Bir soruya odaklanma, seçilebilir cevaplar, tek devam eylemi | İlk kullanımda her adımın tek bir amacı olmalı | Uzun, zorunlu tanıtım akışına dönüşmemeli |
| 21.55–21.59, sağlık ve aktivite | Açık yüzeyler, güçlü rakamlar, sınırlı turuncu vurgu | Önemli ölçüm ilk bakışta ayrışmalı | Soluk etiketler ve küçük grafik yazıları aynen alınmamalı |
| 22.01, saat ve araç ekranları | Büyük ana değer, odaklanmış seçim araçları | Birincil veri ile ayar kontrollerinin ağırlığı ayrılmalı | Özel kadranın sayısal giriş alternatifi bulunmalı |
| 22.02–22.05, açık takvim | Gün/hafta/ay/yıl, alt kontroller, form sheet’i | Aynı veri farklı yoğunluklarda gezilebilmeli | Geçişte seçilen tarih ve kullanıcı bağlamı korunmalı |
| 22.06 ve IMG_1285–1303, koyu takvim | Zaman çizgisi, bağlamsal menü, renkli etkinlik, boyutlandırma | Doğrudan düzenleme ve ayrıntı formu birlikte sunulmalı | Küçük hedefler, düşük kontrast ve yalnızca renkle durum aktarımı düzeltilmeli |
| Telegram, ek referans | Resmî iOS duyurusunda Liquid Glass ve efektleri azaltabilme | Günlük kullanımda işlev, okunabilirlik ve efekt bütçesi birlikte ele alınmalı | Mesajlaşmaya özgü kalıplar her ürüne taşınmamalı |

**Ana tasarım cümlesi:** İçeriğin kolay tarandığı, kontrollerin kolay bulunduğu, her dokunuşun anlaşılır sonuç verdiği, yaratıcılığın ürüne anlam kattığı mobil arayüzler üret.

## 3. Karar öncelikleri

1. Kullanıcının görevini doğru ve güvenli tamamlaması.
2. Okunabilirlik ve erişilebilirlik.
3. Platformla uyumlu, tahmin edilebilir davranış.
4. Bilgi hiyerarşisi ve tutarlılık.
5. Hız ve kesintisiz kullanım.
6. Ürünün görsel kimliği, hareket ve yaratıcı ayrıntılar.

Çelişki olduğunda bu sıra uygulanır. Örneğin cam yüzey üzerinde saat okunamıyorsa metin büyütülür veya yüzey opaklaştırılır. Etkileyici bir 3B geçiş tarihi bulmayı yavaşlatıyorsa gündelik akıştan çıkarılır.

## 4. Tasarıma başlamadan önce

Her özellik için aşağıdaki kısa brif yazılmalıdır:

- Kullanıcı kim, hangi bağlamda ve neyi tamamlamak istiyor?
- Ekranın yanıtlayacağı en önemli soru ne?
- Birincil eylem, ikincil eylem ve başarı sonucu ne?
- Kullanıcı hangi veriyi görmeye veya değiştirmeye yetkili?
- İşlem geri alınabilir mi? Ağ bağlantısı veya başka bir onay gerekiyor mu?
- Hangi durumlar olası: boş, yükleniyor, dolu, kısmi, hata, çevrimdışı, yetkisiz?
- Başarı nasıl değerlendirilecek: görevi tamamlama, yanlış dokunma, geri dönme, hata veya destek ihtiyacı?

Mevcut üründe yeni bir özellik tasarlanıyorsa önce mevcut bileşenler ve kullanıcı alışkanlıkları incelenir. Yeni desen oluşturmanın gerekçesi yazılır.

## 5. Bilgi mimarisi ve gezinme

**NAV-01 — Zorunlu:** Kullanıcı nerede olduğunu, buradan ne yapabileceğini ve nasıl geri döneceğini anlayabilmelidir.

**NAV-02 — Varsayılan:** Ana bölümler için 3–5 sekme kullan. Bu sayı ürün kararıdır; yapay biçimde doldurulmaz. Oluşturma eylemi bir hedef sayfa değilse sekme olarak sunulmaz.

**NAV-03 — Zorunlu:** Sekme değişince her sekmenin uygun gezinme ve kaydırma durumu korunur. Geri dönmek kullanıcıyı listenin başına atmamalıdır.

**NAV-04 — Varsayılan:** Ana bölüm → liste/özet → detay → düzenleme sırası kullan. Basit bir iş için gereksiz ara sayfa açma.

**NAV-05 — Zorunlu:** Geri gitme ile kapatma ayrıdır. Detayda geri; geçici görevde kapat kullanılır. Kaydedilmemiş değişikliklerin sonucu açık olmalıdır.

**NAV-06 — Varsayılan:** Birbiriyle eş düzey görünüm seçenekleri segmented control; kalıcı uygulama bölümleri tab bar; nesne işlemleri bağlamsal menü kullanır.

**NAV-07 — Zorunlu:** Arama, filtre ve sıralama farklı kavramlardır. Filtre uygulanmışsa görünür özet ve temizleme eylemi gösterilir. Arama temizlemek filtreleri sessizce silmez.

**NAV-08 — Zorunlu:** Bildirim veya bağlantıdan detay açıldığında anlamlı bir geri dönüş yolu bulunur. Hedef silinmiş ya da erişilemezse açıklama ve devam yolu gösterilir.

## 6. Yerleşim, boşluk ve tek elle kullanım

**LAY-01 — Zorunlu:** Safe area, ekran kesikleri, home indicator ve klavye hesaba katılır. Sabit alt kontrol son içeriği örtmez; kaydırılabilir alana yeterli alt boşluk eklenir.

**LAY-02 — Varsayılan:** Boşluk ölçeği 4, 8, 12, 16, 24, 32, 48 mantıksal birimdir. Yakın ilişkili öğeler yakın, farklı bölümler daha uzak yerleştirilir.

**LAY-03 — Varsayılan:** Telefon ekranında yatay içerik kenarı 16–20 pt; kart içi 16 pt; bölüm arası 24–32 pt başlangıç değeri kullanılır. Yerel bileşen kenarlarıyla çatışan ikinci bir boşluk katmanı eklenmez.

**LAY-04 — Zorunlu:** Piksel ile mantıksal ölçü karıştırılmaz. iOS’ta pt, Android’de dp; Android metninde sp kullanılır. Fiziksel ekran görüntüsünün piksel genişliği tasarım genişliği değildir.

**LAY-05 — Varsayılan:** Her ekranda bir ana odak ve bir baskın eylem bulunur. Çok adımlı veya editör türü araçlarda birden fazla önemli eylem varsa gruplanır ve adlandırılır.

**LAY-06 — Varsayılan:** Sık kullanılan eylemler alt erişim alanına yaklaştırılır. Üst gezinme korunur; tek elle kullanım için gerekli işlemler sadece üst köşeye hapsedilmez.

**LAY-07 — Zorunlu:** Boşluk, bilgiye ulaşmayı gereksiz kaydırmaya zorlamaz. Özellikle liste, takvim ve yönetim ekranlarında yoğunluk göreve göre belirlenir.

**LAY-08 — Zorunlu:** Küçük telefon, büyük telefon, yatay görünüm ve büyük yazıda düzen uyarlanır. Büyük ekran yalnızca telefon ekranını büyütmez; gerekirse liste ve detay birlikte gösterilir.

## 7. Tipografi ve içerik hiyerarşisi

Apple’ın sistem metin stilleri ve Dynamic Type yaklaşımı temel alınır. Özel yazı tipi gerekiyorsa Türkçe karakter kapsamı ve büyüyen metin davranışı doğrulanır. Aşağıdaki sayılar ürünün başlangıç ölçeğidir; sabit yükseklik zorunluluğu yaratmaz.

| Rol | Başlangıç boyutu | Ağırlık | Kullanım |
|---|---:|---|---|
| Büyük sayfa başlığı | 32–34 pt | Bold | Ana bölüm açılışı |
| Ekran / bölüm başlığı | 20–24 pt | Semibold | Bölüm veya belirgin içerik grubu |
| Gövde / form girdisi | 17 pt | Regular | Uzun okuma ve veri girişi |
| İkincil bilgi | 15 pt | Regular | Açıklama, yardımcı satır |
| Kısa meta bilgi | 12–13 pt | Medium/Regular | Tarih veya kısa rozet |
| Ana ölçüm | 40–56 pt | Semibold | Saat, toplam veya ana gösterge |

**TYPE-01 — Zorunlu:** Kritik bilgi küçük meta metnine indirgenmez. Çalışan adı, nöbet saati ve hata açıklaması rahat okunmalıdır.

**TYPE-02 — Zorunlu:** Yazı büyüdüğünde satır ve kart yüksekliği büyür; alanlar gerekirse alt alta geçer. Yazıyı küçülterek taşma gizlenmez.

**TYPE-03 — Varsayılan:** Aynı ekranda en fazla üç belirgin hiyerarşi seviyesi hedefle. Her metni kalınlaştırma.

**TYPE-04 — Varsayılan:** Saat ve sürekli değişen sayılarda eş genişlikli rakam kullan. Birim, sayıdan ayrışır ama okunabilir kalır.

**TYPE-05 — Deneysel:** Abonelik örneğindeki serif başlık gibi karakterli yazı tipi, seçilmiş tanıtım veya özet ekranında kullanılabilir. Form, takvim ve yoğun listede okunabilir sistem yazısı tercih edilir.

## 8. Renk, tema, yüzey ve Liquid Glass

**COL-01 — Zorunlu:** Renkler rol üzerinden tanımlanır: `background`, `surface`, `surfaceElevated`, `textPrimary`, `textSecondary`, `separator`, `accent`, `success`, `warning`, `danger`, `selection`. Ekranlar kendi bağımsız gri ve mavi tonlarını üretmez.

**COL-02 — Varsayılan:** Nötr zemin ve tek ana vurgu rengi kullanılır. Veri kategorileri için ek renkler gerekiyorsa aynı doygunluk ailesinde, sabit anlamlarla tanımlanır.

**COL-03 — Zorunlu:** Açık ve koyu tema ayrı değerlendirilir. Koyu tema basit renk ters çevirmesi değildir. Kart ve arka plan ayrımı, metin ve seçim durumu iki temada da korunur.

**COL-04 — Zorunlu:** Onay, hata, taslak, seçim ve çakışma yalnızca renk ile aktarılmaz; metin, ikon, işaret veya desen eklenir.

**COL-05 — Zorunlu:** Normal metinde en az 4.5:1 kontrast ürün hedefidir. Büyük metin ve işlevsel görsel işaretlerde uygun durumda en az 3:1 hedeflenir. Yarı saydam yüzeyler tek bir sabit arka plan üzerinde değerlendirilmez.

**MAT-01 — Zorunlu:** Liquid Glass, içerik üzerindeki gezinme ve kontrol katmanında ölçülü kullanılır. Her kartı, metin bloğunu ve takvim etkinliğini cam yapmak bu standarda aykırıdır. Bu ayrım Apple’ın güncel malzeme rehberiyle uyumludur.

**MAT-02 — Varsayılan:** Desteklenen iOS sürümünde yerel sistem bileşenlerini tercih et. Web blur efekti veya el yapımı parlak gradyan, yerel Liquid Glass ile eşdeğer kabul edilmez.

**MAT-03 — Zorunlu:** Saydamlığı azaltma, kontrastı artırma ve hareketi azaltma tercihlerinde anlamlı alternatif görünüm bulunur. Desteklenmeyen sistemlerde sade, yeterince opak yüzey kullanılır.

**MAT-04 — Varsayılan:** Gölge esas olarak yükselen kontrol, menü veya sheet’in ayrışmasına hizmet eder. Kartlar önce boşluk, dolgu veya ince ayırıcıyla gruplanır.

**MAT-05 — Varsayılan:** Kart yarıçapı 16–24 pt başlangıç aralığıdır. Hap biçimi kompakt kontrollerde kullanılır. Sistem sheet’i ve yerel kontrollerin biçimi zorla değiştirilmez. İç içe yüzeylerin köşeleri ve dolguları geometrik olarak tutarlı olmalıdır.

## 9. Bileşen kuralları

| Bileşen | Zorunlu davranış | Varsayılan görsel yaklaşım |
|---|---|---|
| Ana düğme | Fiil içeren etiket, basılma ve işlem durumu, tekrar gönderim koruması | 48–52 pt yükseklik; tek baskın dolgu |
| İkincil düğme | Ana eylemle karışmayan önem seviyesi | Tonlu veya yalın yüzey |
| İkon düğme | Erişilebilir ad; belirsiz işlevde görünür etiket | 20–24 pt ikon, en az 44×44 pt dokunma hedefi |
| Liste satırı | Tıklanabiliyorsa satır davranışı tutarlı; iç düğme ayrı tanımlı | Başlık, kısa ikincil bilgi, gerekiyorsa yön işareti |
| Kart | Tek baskın amaç; farklı hedefler varsa ayrışmış eylemler | Az sayıda bilgi seviyesi; gereksiz kart içinde kart yok |
| Seçim çipi | Seçim durumu ekran okuyucuya aktarılır | Dolgu ve işaretle seçili durum |
| Rozet | Anlamı net; sayaç gerçek ihtiyacı temsil eder | Küçük, kısa ve sınırlı renk |
| Switch | Açık/kapalı olan ayarı ifade eder; kaydetme davranışı net | Platformun yerel kontrolü |
| Segmented control | Aynı bağlamdaki görünüm değişir, seçili seçenek net | Kısa etiketler; çok seçenekli yatay kaydırma yerine uygun menü |
| Sheet | Başlık, kapatma, tamamlamanın sonucu ve kaydırma davranışı belirli | Kısa işlerde kısmi; uzun form ve klavyede genişleyen görünüm |
| Bağlamsal menü | Ana görevin tek erişim yolu değildir | Nesneyle ilgili, kısa ve gruplanmış eylemler |
| Toast / banner | Kritik sonuç yalnızca geçici mesajla aktarılmaz | Kısa bilgi; geri al gerekiyorsa yeterli süre veya kalıcı alternatif |

Bileşenlerin uygulanabilir durumları dokümante edilir: varsayılan, basılı, seçili, devre dışı, yükleniyor, hata ve gerekiyorsa klavye odağı. Her bileşene anlamsız biçimde tüm durumlar eklenmez.

## 10. Form, oluşturma ve düzenleme

**FORM-01 — Zorunlu:** Alanın etiketi yazı girildikten sonra da görünür kalır. Placeholder tek başına etiket değildir.

**FORM-02 — Varsayılan:** Önce zorunlu ve sık kullanılan alanlar; sonra isteğe bağlı ayrıntılar gelir. Tarih, saat ve tekrar seçenekleri anlamlı gruplara ayrılır.

**FORM-03 — Zorunlu:** Uygun klavye, otomatik doldurma ve ileri/tamam eylemleri tanımlanır. Klavye aktif alanı ve tamamlamayı engellemez.

**FORM-04 — Zorunlu:** Hata ilgili alanın yakınında nedeni ve çözümüyle gösterilir. Gönderme sırasında ilk hataya erişim sağlanır; kullanıcının girdiği diğer bilgiler korunur.

**FORM-05 — Zorunlu:** Sayfayı terk etme davranışı açık olur: otomatik kaydetme, taslak veya kaydet/vazgeç. Kaydedilmemiş önemli değişiklik sessizce kaybolmaz.

**FORM-06 — Zorunlu:** Tarih/saat, saat dilimi, gün aşımı ve tekrar mantığı tutarlı sunulur. Geceyi aşan bir nöbetin ertesi gün bittiği açıkça gösterilir.

**FORM-07 — Varsayılan:** İyi varsayılanlar giriş yükünü azaltır. Örneğin seçilen günden açılan form o tarihi kullanır; belirsiz bir bitiş saati sessizce tahmin edilmez.

**FORM-08 — Zorunlu:** Simgeyle onaylanan kritik formlarda eylemin sonucu anlaşılır olmalıdır. Gerektiğinde tik yerine veya yanında “Kaydet”, “Oluştur”, “Onaya gönder” yazılır.

**FORM-09 — Zorunlu:** Gerçekte talep oluşturulan işlem, tamamlanmış sonuç gibi gösterilmez. “Değişiklik talebin gönderildi” ile “Nöbet değiştirildi” farklı durumlardır.

## 11. Jestler, doğrudan düzenleme ve geri bildirim

**INT-01 — Zorunlu:** Swipe, uzun basma, sürükleme ve yeniden boyutlandırma hızlandırıcıdır. Aynı görev görünür menü, düğme veya form üzerinden de tamamlanabilir.

**INT-02 — Zorunlu:** Dikey kaydırma, yatay tarih değiştirme ve etkinlik sürükleme birbirini yanlışlıkla tetiklememelidir. Jest öncelikleri prototipte denenir.

**INT-03 — Zorunlu:** Sürüklemede nesne, hedef konum, yeni değer ve geçerli/geçersiz alan görünürdür. İptal mümkün olmalıdır.

**INT-04 — Varsayılan:** Kullanıcı eylemine anında görsel tepki ver. Ağ sonucu bekleniyorsa “gönderiliyor” göster; kesinleşmeden “tamamlandı” deme.

**INT-05 — Zorunlu:** İyimser güncellenen arayüzde başarısızlık için geri alma ve anlaşılır hata yolu bulunur. Başka insanları etkileyen plan yayımlama gibi işlemler kesin sonuçla doğrulanır.

**INT-06 — Varsayılan:** Haptik geri bildirim anlamlı eşiklerde kullanılır: seçim, yerine oturma, başarı veya hata. Her dokunuş titreşim üretmez; haptik tek bilgi kanalı değildir.

**INT-07 — Zorunlu:** Silme ve geri alınabilirlik tasarımı birlikte yapılır. Kolay geri alınan düşük riskli işlemde geri al; geri dönüşü olmayan veya çok kişiyi etkileyen işlemde kapsamı açık onay kullanılır.

**INT-08 — Zorunlu:** Aynı düğmeye hızlıca basmak birden fazla kayıt veya bildirim oluşturmaz. İşlem durumu düğmenin etiketinden ve görünümünden anlaşılır.

## 12. Hareket ve yaratıcı ayrıntılar

Hareket; nesnenin nereden geldiğini, neye dönüştüğünü ve kullanıcının işleminin sonucunu açıklamalıdır. Ardışık ekran görüntüleri hareket tasarımına ipucu verir; aşağıdaki süreler ölçüm değil başlangıç önerisidir.

| Hareket | Başlangıç önerisi | Kabul koşulu |
|---|---:|---|
| Basılma / seçim geri bildirimi | 100–180 ms | Parmağın hareketine gecikmiş hissettirmemeli |
| Küçük durum değişimi | 180–250 ms | Metin ve yerleşim zıplamamalı |
| Sheet / sayfa geçişi | 250–400 ms | Yerel sistem geçişi varsa o kullanılmalı |
| Özel tanıtım / başarı hareketi | 400–700 ms | Görevi bloke etmemeli, atlanabilir olmalı |

**MOT-01 — Zorunlu:** Yeni etkileşim başladığında eski animasyon tamamlanmayı bekletmez. Kesintiye uğrayabilir ve doğru son duruma ulaşabilir.

**MOT-02 — Varsayılan:** Yay hareketi küçük geçişlerde kontrollüdür; aşırı sekme ve uzun salınım kullanılmaz.

**MOT-03 — Zorunlu:** Hareketi azalt seçeneğinde 3B dönme, parallax ve büyük ölçek değişimleri sade geçişe dönüşür.

**MOT-04 — Deneysel:** Fotoğraf arşivindeki perspektif ve aboneliklerdeki fizik metaforu gibi imza etkileşimleri ancak içeriği veya görevi daha anlamlı kılıyorsa uygulanır. Erişilebilir liste ve normal işlem yolu korunur.

**MOT-05 — Varsayılan:** Her ekrana ayrı bir gösteri eklemek yerine üründe az sayıda tutarlı imza ayrıntısı seç. Örneğin seçilen kartın toparlanması veya tamamlanan görevin kısa dönüşümü.

**MOT-06 — Zorunlu:** Hareket, eksik performansı maskelemez. Yoğun ekranlarda efekt azaltıldığında tüm işlevler çalışır.

## 13. Boş, yükleniyor, hata ve çevrimdışı durumları

| Durum | Kullanıcının bilmesi gereken | Arayüz davranışı |
|---|---|---|
| İlk boş kullanım | Burada ne olacak, nasıl başlanır? | Kısa açıklama ve ilgili ilk eylem |
| Sonuç yok | Arama mı, filtre mi, veri yokluğu mu? | Nedenin ayrımı ve temizle/değiştir eylemi |
| İlk yükleme | İçerik hazırlanıyor | Yerleşimi koruyan sade iskelet veya uygun ilerleme |
| Arka plan yenileme | Mevcut veri hâlâ görülebilir | İçeriği kaldırmadan küçük durum işareti |
| Kısmi hata | Hangi bölüm yüklenemedi? | Çalışan bölümleri koru, yerel yeniden dene |
| Gönderme hatası | İşlem gerçekleşti mi, tekrar denenebilir mi? | Girdiyi koru; kesin olmayan sonucu kontrol et |
| Çevrimdışı | Veri ne kadar güncel, neler yapılabilir? | Son güncelleme, okunabilir kayıtlar, desteklenen kuyruk durumu |
| Oturum / erişim sorunu | Neden devam edilemiyor? | Giriş veya uygun geri dönüş; boş veri görünümüyle karıştırma |
| Eşzamanlı değişiklik | Başkası kaydı değiştirdi mi? | Güncel sürümü göster; sessizce üzerine yazma |

Kullanıcı bağlantı beklerken yazdığı metni, seçtiği tarihi veya filtreyi kaybetmez. Yeniden deneme sınırsız döngüye girmez. Uzun işlem ilerlemesi biliniyorsa gösterilir; bilinmiyorsa sahte yüzde üretilmez.

## 14. Telegram’dan alınacak ürün yaklaşımı

Bu bölüm Telegram’ın birebir kopyası veya ölçülmüş denetimi değildir; Telegram’ı örnek alan ürün kararlarıdır. Resmî 2026 duyurusu iOS’ta Liquid Glass desteğini ve efektlerin güç tasarrufu için kontrol edilebildiğini doğrular.

1. **Sık kullanılan işi kısa tut:** Ana görev doğrudan ulaşılabilir olmalı; ayrıntılar gerektiğinde açılmalı.
2. **Yoğunluğu düzenle:** Bir satırda başlık, kısa özet ve zaman gibi bilgiler ortak hizalarla taranabilir olmalı. Her şeyi ayrı kart yapma.
3. **Bağlamsal işlem sun:** Nesneye ait düzenle, paylaş ve sil gibi işlemler nesnenin yakınından erişilebilir olmalı.
4. **Durumu görünür tut:** Bekleyen, gönderilen, başarısız ve tamamlanan durumları ayırt et. Her güncelleme için modal açma.
5. **Kaldığın yeri koru:** Detaydan geri dönüşte liste, seçim ve arama bağlamı korunmalı.
6. **Hızlı ve kontrollü hissettir:** Yerel tepki hızlı, uzak işlem sonucu dürüst olmalı.
7. **Görünümü kişiselleştirmeyi sınırlı ve anlamlı yap:** Tema ve yazı boyutu yararlı olabilir; onlarca ayar ilk kullanımın önüne geçmemeli.

Telegram’ın mesaj balonları, teslim işaretleri veya sohbet odaklı gezinmesi, mesajlaşma olmayan bir uygulamada otomatik olarak benimsenmez. Aktarılan şey kullanım mantığıdır.

## 15. Takvim ve nöbet uygulamalarına özel kurallar

Bu bölüm genel standardın Nöbetim gibi planlama ürünlerine uygulanmasıdır; mevcut uygulamanın incelendiği anlamına gelmez.

**CAL-01 — Zorunlu:** Bugün, seçili tarih ve mevcut saat üç farklı durumdur. Her biri tutarlı işaretle gösterilir.

**CAL-02 — Zorunlu:** Gün/hafta/ay/yıl geçişlerinde odak tarih korunur. Görünüm değişimi kullanıcıyı bugüne sıfırlamaz. “Bugün” eylemi ayrıca bulunur.

**CAL-03 — Zorunlu:** Ay görünümünde tüm bilgiyi minik yazıya sıkıştırma. Sığmayan kayıtlar adetle özetlenir; gün seçilince erişilebilir liste açılır.

**CAL-04 — Zorunlu:** Çakışan kayıtlar üst üste kaybolmaz; sütun, gruplanmış özet veya listeyle ulaşılabilir kalır.

**CAL-05 — Zorunlu:** Etkinlikte göreve göre en önemli bilgiler gösterilir: kişi/görev adı, saat aralığı ve durum. Kritik ayrıntılar sadece renkte saklanmaz.

**CAL-06 — Zorunlu:** Zaman çizgisindeki görsel süre gerçek süreyle tutarlıdır. Çok kısa kayda daha büyük dokunma alanı eklenebilir; bu, kaydın uzunluğunu yanlış anlatmamalı veya komşu kayıtların hedefiyle çakışmamalıdır.

**CAL-07 — Zorunlu:** Taşıma veya boyutlandırmada tarih, başlangıç, bitiş ve süre görünürdür. Takılma aralığı açık ve tutarlı olur. Form üzerinden hassas saat girişi alternatifi sunulur.

**CAL-08 — Zorunlu:** Taşıma öncesi ve sonrası iş kuralı kontrolleri yapılır. Yetki veya çakışma nedeniyle reddedilen değişiklik kalıcı başarı gibi gösterilmez.

**CAL-09 — Zorunlu:** Taslak, yayımlanmış, değişiklik bekliyor ve onaylanmış plan ayrışır. Yayımlama öncesi hangi tarih aralığı ve kişilerin etkileneceği belirtilir.

**CAL-10 — Zorunlu:** Yetki arayüzü ve sunucu yetkisi ayrıdır. Düğme gizlemek güvenlik kontrolü sayılmaz; sunucu reddinde anlaşılır geri bildirim gösterilir.

**CAL-11 — Varsayılan:** Ana ekranda “Sıradaki nöbet”, ilgili zaman aralığı ve gerekiyorsa bekleyen işlem öne çıkar. Ana görev bu değilse kullanıcı araştırmasıyla farklı öncelik belirlenir.

**CAL-12 — Zorunlu:** Zaman dilimi ve yerelleştirme açık olur. Türkiye için Türkçe gün/ay, 24 saat ve hafta başlangıcı tutarlı uygulanır; farklı bölge desteği ayarlara göre uyarlanır.

**CAL-13 — Zorunlu:** Takvim çizgisel ekran okuyucu erişimi için gün bazlı liste alternatifi sunar. “8 Aralık Salı, 20.00–08.00, gece nöbeti, onaylandı” gibi anlamlı açıklamalar oluşturulur.

**Örnek akış:** Kullanıcı takvimde günü seçer → “Nöbet ekle” formu o tarihle açılır → kişi ve saat seçilir → çakışma/uygunluk bilgisi gösterilir → “Taslak kaydet” ile kayıt oluşturulur → sonuç takvimde işaretlenir. Planı yayımlama farklı ve kapsamı görünen bir eylemdir.

## 16. Erişilebilirlik, dil ve güven

- Dokunma hedefi ürün standardı olarak iOS’ta en az 44×44 pt, Android’de 48×48 dp tutulur. İkonun kendisi daha küçük olabilir; komşu hedefler çakışamaz. Bu bir ürün tercihidir, tüm platformların mutlak alt sınırı iddiası değildir.
- VoiceOver/TalkBack için ad, rol, değer, seçili durum ve okuma sırası tanımlanır. Dekoratif görseller gereksiz okunmaz.
- Yazı en az %200 büyütülerek kritik görevler denenir. Metin taşmasını yalnızca üç noktayla gizlemek çözüm sayılmaz.
- Renk körlüğü, yüksek kontrast, saydamlığı azaltma ve hareketi azaltma koşulları doğrulanır.
- Bildirim, kamera ve fotoğraf izinleri ilgili özellik kullanılırken gerekçesiyle istenir. Reddetme sonrası işleyen alternatif yol sunulur.
- Eylemler kısa ve somuttur: “Kaydet”, “Filtreleri temizle”, “Talebi geri çek”. “Tamam” yalnızca sonucu gerçekten açık olduğunda kullanılır.
- Hatalar kullanıcıyı suçlamaz: “Kaydedilemedi. Bağlantını kontrol edip tekrar dene.” Bilinen alan hatasında daha özel açıklama verilir.
- Gizli ücret, yanıltıcı geri sayım veya vazgeçmeyi saklama kullanılmaz. Abonelik ve ödeme varsa fiyat, dönem ve yenileme davranışı karar öncesi görünür olur.
- Gerçek isim ve veriler tanıtım görsellerine izinsiz taşınmaz. Demo ve prototipte örnek veri kullanılır.

## 17. Performans ve platform uyumu

**PERF-01 — Zorunlu:** Uzun listeler ve takvim verisi gerektikçe yüklenir; ekran dışı görseller sürekli işlenmez. Görsellerin boyutu kullanım alanına uygun olur.

**PERF-02 — Zorunlu:** Kaydırma, sürükleme ve yazı girişi en düşük desteklenen gerçek cihazda denenir. Hedef cihazın yenileme hızına göre kare süreleri izlenir; görsel akıcılık yalnızca simülatörden kabul edilmez.

**PERF-03 — Varsayılan:** Sürekli çalışan blur, gölge, parıltı ve 3B efektlerin sayısı sınırlanır. Pil ve ısınma maliyeti yüksek efekt sadeleştirilir.

**PLAT-01 — Zorunlu:** Ortak marka kimliği korunurken platform gezinmesi, geri davranışı, tarih seçimi, paylaşım ve izin akışları platforma uygun olur.

**PLAT-02 — Zorunlu:** Android’de iOS görünümünü birebir taklit etmek hedef değildir. iOS’tan alınan hiyerarşi ve sadelik Android’in yerel kullanım alışkanlıklarıyla uygulanır.

**PLAT-03 — Zorunlu:** Desteklenen en eski işletim sisteminde geçerli alternatif tasarım bulunur. Yeni bir malzeme özelliği çekirdek görevin çalışması için şart olamaz.

## 18. Token ve bileşen teslim standardı

Tasarım ile kod aynı adlandırmayı kullanmalıdır. Örnek başlangıç sözleşmesi:

```yaml
spacing: [4, 8, 12, 16, 24, 32, 48]
layout:
  phoneContentInset: 16
  sectionGap: 24
  cardPadding: 16
radius:
  card: 20
  compactSurface: 12
  capsule: adaptive
controls:
  primaryButtonHeight: 50
  minimumTouchTargetIOS: 44
  minimumTouchTargetAndroid: 48
motion:
  feedbackMs: 140
  stateChangeMs: 220
  customTransitionMs: 320
  reducedMotion: simplified
colors:
  background: semantic
  surface: semantic
  surfaceElevated: semantic
  textPrimary: semantic
  textSecondary: semantic
  accent: brandAdaptive
  selection: semantic
  success: semantic
  warning: semantic
  danger: semantic
```

Bu şema kavramsaldır, doğrudan bir framework yapılandırması değildir. Ölçüler platformun mantıksal birimlerine eşlenir. `adaptive`, `semantic` ve `brandAdaptive` her tema ve platform için gerçek değerlere bağlanmalıdır. Sistem bileşeninin boyutu ve hareketi bu önerilerden farklıysa sistem bileşeni korunur.

Her özel bileşen tesliminde anatomi, varyantlar, uygulanabilir durumlar, uzun metin davranışı, erişilebilirlik bilgisi ve kullanım örneği bulunur. Her ekranda yeni düğme veya kart türü icat edilmez.

## 19. Aşama aşama çalışma yöntemi

| Aşama | Yapılacak iş | Çıkış kriteri |
|---|---|---|
| 1. İhtiyaç | Kullanıcı, bağlam, görev, risk ve başarı ölçütü | Ekranın amacı tek cümleyle ifade ediliyor |
| 2. Referans | Görsel ilkeleri ve alınmayacak sorunları ayır | Her referansın hangi karara dayanak olduğu yazılı |
| 3. Akış | Başlangıç, başarı, geri dönüş, hata ve vazgeçme | Kullanıcı akışta çıkmaza girmiyor |
| 4. İskelet | Bilgi sırası, gezinme, eylem konumu | Renksiz düzende bile görev anlaşılabiliyor |
| 5. Görsel sistem | Tipografi, token, tema, bileşen | Aynı işlev aynı desenle sunuluyor |
| 6. Durumlar | Boş, yükleniyor, hata, izin ve çevrimdışı | Özelliğe uygulanabilir tüm durumlar tasarlanmış |
| 7. Etkileşim | Jest, klavye, animasyon ve geri bildirim | Normal yol ve erişilebilir alternatif çalışıyor |
| 8. Prototip | Gerçek görevlerle dene | Yanlış dokunma ve anlama sorunları kaydedilip düzeltilmiş |
| 9. Geliştirme | Bileşenleri ve gerçek veriyi uygula | Tema, uzun veri ve sunucu sonuçlarıyla çalışıyor |
| 10. Kabul | Gerçek cihaz, erişilebilirlik, performans | Kritik kusurlar kapalı, kalanlar açıkça kayıtlı |
| 11. Kullanım sonrası | Başarı, hata ve geri dönüşleri değerlendir | Yeni değişiklik gerçek soruna dayanıyor |

Prototip testlerinde yeni kullanıcı ve düzenli kullanıcı görevlerini ayır. Örneğin “yarınki nöbeti bul”, “saatini değiştir”, “isteğini geri çek” görevlerini söyle; hangi düğmeye basması gerektiğini tarif etme. Az sayıda kullanıcıyla yapılan ilk test keşif sağlar, tüm kullanıcılar için başarı kanıtı sayılmaz.

## 20. Yayın öncesi kabul listesi

### Görev ve gezinme

- [ ] Ana bilgi ve sonraki eylem ilk bakışta anlaşılabiliyor.
- [ ] Geri, kapat, kaydet ve vazgeç anlamları tutarlı.
- [ ] Sekme, tarih, filtre ve kaydırma bağlamı korunuyor.
- [ ] Bağlantıdan açılış ve erişilemeyen kayıt yolu çalışıyor.

### Görsel kalite

- [ ] Tipografi ve boşluklar token sisteminden geliyor.
- [ ] Açık ve koyu temada kritik metinler yeterli kontrasta sahip.
- [ ] Yüzen kontroller son satırı veya etkinliği örtmüyor.
- [ ] En uzun Türkçe metin, büyük rakam ve çok sayıda kayıt denenmiş.
- [ ] Cam efekti gezinme ve kontrol katmanıyla sınırlı; okunabilirliği bozmuyor.

### Etkileşim ve veri

- [ ] Jestlerin düğme veya form alternatifi var.
- [ ] Dokunma hedefleri yeterli ve birbirinden ayrılmış.
- [ ] Hızlı çift dokunma mükerrer işlem oluşturmuyor.
- [ ] Ağ hatasında veri kaybolmuyor; kesinleşmemiş işlem başarılı görünmüyor.
- [ ] Geri alınabilir ve yıkıcı işlemlerin uygun geri alma/onay yolu var.
- [ ] Taslak, bekleyen ve yayımlanmış sonuçlar ayrışıyor.

### Erişilebilirlik ve cihaz

- [ ] Ekran okuyucuyla ana görev tamamlanabiliyor.
- [ ] Büyük yazıda ana görev tamamlanabiliyor.
- [ ] Hareket/saydamlık azaltıldığında tüm işlevler korunuyor.
- [ ] Küçük ekran ve klavye açıkken önemli alanlar erişilebilir.
- [ ] En düşük desteklenen gerçek cihazda kaydırma ve giriş akıcı.
- [ ] Çevrimdışı, oturum süresi bitmiş ve izin reddedilmiş durumlar denenmiş.

**Kabul kararı:** Veri kaybı, erişilemeyen ana görev, okunamayan kritik bilgi, yanlış başarı bildirimi veya çakışan dokunma hedefi varsa ekran hazır değildir. Dekoratif ayrıntılar bu kusurları telafi edemez.

## 21. Yapay zekâ ve geliştirme araçları için uygulanabilir talimat

Aşağıdaki metin bu belgeyle birlikte proje talimatına eklenebilir:

> Bu projede MOBILE_DESIGN_RULES.md tasarım standardını uygula. Önce kullanıcı görevini, ekranın ana bilgisini, birincil eylemi ve uygulanabilir durumları belirle. Mevcut tasarım token’larını ve bileşenlerini incele; sonra ekranı tasarla. iOS’un hiyerarşisini, yerel davranışlarını ve ölçülü malzeme kullanımını; Telegram referansından ise hızlı erişim, taranabilir yoğunluk ve bağlamsal işlem yaklaşımını kullan. Klasörde olmayan görselleri incelemiş gibi açıklama yapma. Özel efektleri görev değeriyle gerekçelendir. Büyük yazı, koyu tema, ekran okuyucu, klavye, küçük ekran, hata ve çevrimdışı durumlarını hesaba kat. Jestlere görünür alternatif sun. Gerçek sonuç doğrulanmadan başarı gösterme. Yalnızca görünüşü değil, geri dönüş ve tamamlanma davranışını da uygula. Teslimde alınan kararları, doğrulanan koşulları ve denenmeyen durumları açıkça belirt. Belgedeki zorunlu kurallardan ayrılman gerekiyorsa gerekçeyi ve kullanıcıya etkisini yaz.

## 22. Kaynaklar ve sınırlar

Görsel gözlemler: Kullanıcının masaüstündeki referans klasörü; dosya grupları bölüm 2’de belirtilmiştir. Kaynak görseller bu belgeye kopyalanmamıştır.

Resmî kaynaklar, kontrol tarihi 8 Aralık 2026:

- [Apple Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/): Platform tasarımına genel giriş.
- [Apple — Materials](https://developer.apple.com/design/human-interface-guidelines/materials): Liquid Glass ile içerik katmanını ayırma ve ölçülü kullanım dayanağı.
- [Apple — Typography](https://developer.apple.com/design/human-interface-guidelines/typography): Sistem metin stilleri ve Dynamic Type başvuru kaynağı.
- [Apple — Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility): Büyük yazı, çok kanallı durum aktarımı, kontrast ve erişilebilir kontrol tasarımı dayanağı.
- [Telegram — AI Summaries, New Design and More](https://telegram.org/blog/new-design-ai-summaries): iOS Liquid Glass desteği ve efektlerin güç tasarrufu ayarlarıyla kontrolü.

Bu belge Apple veya Telegram’ın resmî standardı değildir. Kaynaklardan gelen dar kapsamlı ilkelerle kullanıcının görsellerinden çıkarılan gözlemleri ve önerilen ürün kurallarını bir araya getirir. Yerleşim ölçüleri, animasyon süreleri, işlem akışları, test yöntemi ve Nöbetim uygulama örnekleri bu çalışma için hazırlanmış önerilerdir.
