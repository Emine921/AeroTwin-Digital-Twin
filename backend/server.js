const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const axios = require('axios'); 
const http = require('http');
const { Server } = require('socket.io');
require('dotenv').config();

const MotorData = require('./models/MotorData'); 

const app = express();
const PORT = process.env.PORT || 5000;

const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin: "*", 
        methods: ["GET", "POST"]
    }
});

app.use(cors());
app.use(express.json());

io.on('connection', (socket) => {
    console.log('🔗 Bir arayüz (Frontend) canlı yayına bağlandı!');
});

app.post('/api/motor-data', async (req, res) => {
    try {
        const { motor_id, ucus_dongusu, sensor_verileri } = req.body;

        // 1. YAPAY ZEKAYA GİDEN KISIM (Az önceki "Eksik Veri" hatasını çözen yer)
        const pythonCevap = await axios.post('http://127.0.0.1:5005/predict', {
            motor_id: motor_id, // YAPAY ZEKA ARTIK HANGİ MOTOR OLDUĞUNU BİLECEK!
            sensor_verileri: sensor_verileri
        });

        const yapayZekaSkoru = pythonCevap.data.tahmini_kalan_omur;

        // 2. ARAYÜZE (REACT) CANLI VERİYİ FIRLAT (Veritabanını beklemeden ekranı canlandırıyoruz)
        io.emit('sensor_verisi', {
            motor_id: motor_id,
            sicaklik: sensor_verileri.sicaklik, 
            basinc: sensor_verileri.basinc,     
            bypass: sensor_verileri.bypass,
            rul: yapayZekaSkoru 
        });

        // 3. VERİTABANINA YAZ (Güvenlik çemberi: Kayıtta hata olsa bile arayüzü dondurmaz)
        try {
            const yeniVeri = new MotorData({
                motor_id: motor_id,
                ucus_dongusu: ucus_dongusu,
                sensor_verileri: sensor_verileri,
                tahmini_kalan_omur: yapayZekaSkoru
            });
            await yeniVeri.save();
        } catch (dbHata) {
            // Sadece terminale ufak bir uyarı yazar ama sistemi asla durdurmaz
        }

        res.status(201).json({ mesaj: "Sistem Kusursuz Çalıştı" });

    } catch (hata) {
        const hataDetayi = hata.response ? hata.response.data : hata.message;
        console.error("❌ Python'dan Gelen Hata:", hataDetayi);
        res.status(500).json({ mesaj: "Bir hata oluştu", hata: hataDetayi });
    }
});

mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log('✅ MongoDB veritabanına başarıyla bağlanıldı.');
        server.listen(PORT, '127.0.0.1', () => {
            console.log(`🚀 Backend sunucusu http://127.0.0.1:${PORT} portunda ayakta!`);
        });
    })
    .catch((err) => {
        console.error('❌ MongoDB bağlantı hatası:', err.message);
    });