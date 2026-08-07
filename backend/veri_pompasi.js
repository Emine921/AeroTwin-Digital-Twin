const fs = require('fs');
const axios = require('axios');
const path = require('path');

const dosyaYolu = path.join(__dirname, 'test_FD004.txt'); 

async function motoruCalistir() {
    console.log("🚀 Filo Simülatörü ODAKLANMIŞ AKIŞ Modunda Başlatılıyor!");
    
    try {
        const veri = fs.readFileSync(dosyaYolu, 'utf-8');
        const satirlar = veri.split('\n').filter(satir => satir.trim() !== '');
        
        const filoVerisi = {};
        satirlar.forEach(satir => {
            const degerler = satir.trim().split(/\s+/);
            
            // 1. GÜVENLİK: NASA formatı kontrolü (26 sütun)
            if (degerler.length < 26) return; 
            
            const motor_id = Number(degerler[0]);
            
            // 2. GÜVENLİK: Motor ID NaN kontrolü
            if (isNaN(motor_id)) return;

            if (!filoVerisi[motor_id]) filoVerisi[motor_id] = [];
            filoVerisi[motor_id].push(degerler);
        });

        const motorListesi = Object.keys(filoVerisi);
        let aktifMotorIndex = 0;
        let adim = 0;

        // 3. ODAKLANMIŞ HIZ: Aynı anda tüm motorları azar azar göndermek yerine,
        // Bir motorun tüm ömrünü hızlıca (50ms aralıklarla) akıtıyoruz.
        // Motor ömrünü tamamlayınca sıradaki motora geçiliyor.
        // Bu sayede arayüzdeki 3 canlı grafik kesintisiz ve pürüzsüz ilerler!
        setInterval(async () => {
            if (aktifMotorIndex >= motorListesi.length) {
                console.log("🌍 Tüm filonun verisi bitti, simülasyon başa sarılıyor...");
                aktifMotorIndex = 0;
                adim = 0;
                return;
            }

            const motor_id = motorListesi[aktifMotorIndex];
            const motorunTumVerileri = filoVerisi[motor_id];

            // Eğer o anki motorun verileri bittiyse, bir sonrakine geç
            if (adim >= motorunTumVerileri.length) {
                console.log(`🏁 Motor #${motor_id} uçuş ömrünü tamamladı. Sıradaki motora geçiliyor...`);
                aktifMotorIndex++;
                adim = 0; 
                return; // Bir sonraki interval döngüsünde yeni motordan başlar
            }

            const degerler = motorunTumVerileri[adim];
            const cycle = Number(degerler[1]);

            // CMAPSS FD004 Sensör İndeksleri:
            // degerler[7] -> Sensör 3 (Sıcaklık)
            // degerler[15] -> Sensör 11 (Statik Basınç)
            // degerler[25] -> Sensör 21 (Bypass Oranı)
            const gonderilecekVeri = {
                motor_id: Number(motor_id),
                ucus_dongusu: cycle,
                sensor_verileri: {
                    sicaklik: Number(degerler[7]), 
                    basinc: Number(degerler[15]),  
                    bypass: Number(degerler[25])   
                }
            };

            try {
                await axios.post('http://127.0.0.1:5000/api/motor-data', gonderilecekVeri);
                console.log(`✈️ Motor #${motor_id} | Döngü: ${cycle}/${motorunTumVerileri.length} | Veri Gönderildi!`);
            } catch (err) {
                console.error(`⚠️ Python/Node.js Hatası:`, err.response ? err.response.data : err.message);
            }

            adim++; // Aynı motorun bir sonraki döngüsüne geç
            
        }, 400); // 50ms = Saniyede 20 döngü (Grafiklerin akıcı görünmesi için ideal)
        
    } catch (err) {
        console.error("❌ Dosya okuma hatası:", err.message);
    }
}

motoruCalistir();