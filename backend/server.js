const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const axios = require('axios'); // Python ile konuşmak için eklendi
require('dotenv').config();

const MotorData = require('./models/MotorData'); 

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
    res.send('🚀 Dijital İkiz Backend Sunucusu Tıkır Tıkır Çalışıyor!');
});

// YENİDEN DÜZENLENEN POST ROTASI (Tam Entegrasyon)
app.post('/api/motor-data', async (req, res) => {
    try {
        const { motor_id, ucus_dongusu, sensor_verileri } = req.body;

        // 1. Adım: Sensör verilerini Python'a (5001 portuna) gönderip tahmini soruyoruz
        const pythonCevap = await axios.post('http://localhost:5001/predict', {
            sensor_verileri: sensor_verileri
        });

        // Python'dan dönen Kalan Ömür skorunu alıyoruz
        const yapayZekaSkoru = pythonCevap.data.tahmini_kalan_omur;

        // 2. Adım: Gelen orjinal veriyi ve Python'un skorunu birleştirip veritabanına yazıyoruz
        const yeniVeri = new MotorData({
            motor_id: motor_id,
            ucus_dongusu: ucus_dongusu,
            sensor_verileri: sensor_verileri,
            tahmini_kalan_omur: yapayZekaSkoru
        });

        const kaydedilenVeri = await yeniVeri.save();
        
        // 3. Adım: İşlem başarılı!
        res.status(201).json({ 
            mesaj: "Sistem Kusursuz Çalıştı: AI tahmini yapıldı ve MongoDB'ye kaydedildi!", 
            veri: kaydedilenVeri 
        });

    } catch (hata) {
        console.error("Sistem hatası:", hata.message);
        res.status(500).json({ mesaj: "Bir hata oluştu", hata: hata.message });
    }
});

mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log('✅ MongoDB veritabanına başarıyla bağlanıldı.');
        app.listen(PORT, () => {
            console.log(`🚀 Backend sunucusu http://localhost:${PORT} portunda ayakta!`);
        });
    })
    .catch((err) => {
        console.error('❌ MongoDB bağlantı hatası:', err.message);
    });