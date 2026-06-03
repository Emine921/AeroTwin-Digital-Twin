const mongoose = require('mongoose');

// Motor verilerinin veritabanında nasıl duracağını tasarlıyoruz
const motorDataSchema = new mongoose.Schema({
    motor_id: { 
        type: Number, 
        required: true 
    },
    ucus_dongusu: { 
        type: Number, 
        required: true // O anki uçuş/cycle sayısı
    },
    sensor_verileri: {
        type: [Number], // 21 sensör değerini bir dizi (array) olarak tutacağız
        required: true
    },
    tahmini_kalan_omur: { 
        type: Number, 
        default: null // Yapay zeka henüz tahmin yapmadıysa boş kalabilir
    },
    kayit_zamani: { 
        type: Date, 
        default: Date.now // Verinin sisteme düştüğü anı otomatik kaydeder
    }
});

// Bu şablonu 'MotorData' adıyla dışarı aktarıyoruz ki server.js kullanabilsin
module.exports = mongoose.model('MotorData', motorDataSchema);
