const mongoose = require('mongoose');

const motorDataSchema = new mongoose.Schema({
    motor_id: {
        type: Number,
        required: true
    },
    ucus_dongusu: {
        type: Number,
        required: true
    },
    // GÜVENLİK KURALI GÜNCELLENDİ: Artık Array değil, bizim objemizi bekliyor
    sensor_verileri: {
        sicaklik: Number,
        basinc: Number,
        bypass: Number
    },
    tahmini_kalan_omur: {
        type: Number
    },
    kayit_tarihi: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('MotorData', motorDataSchema);