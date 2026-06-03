from flask import Flask, request, jsonify
from flask_cors import CORS
import tensorflow as tf
import numpy as np

app = Flask(__name__)
CORS(app) # Node.js'ten gelen isteklere izin veriyoruz

print("⏳ Yapay Zeka Modeli Yükleniyor...")
# İleride Optuna bittiğinde buradaki dosya adını best_fd004_optuna_model.keras olarak değiştirebiliriz
model = tf.keras.models.load_model('best_fd004_model.keras')
print("✅ Model Başarıyla Yüklendi!")

@app.route('/predict', methods=['POST'])
def predict_rul():
    try:
        # Node.js'ten gelen sensör verilerini alıyoruz
        data = request.json
        sensor_verileri = data.get('sensor_verileri')
        
        if not sensor_verileri:
            return jsonify({'error': 'Sensör verileri eksik!'}), 400

        # Veriyi modelin istediği [1, 50, 21] (Batch, Sequence, Features) formatına çevirmemiz lazım.
        # Şimdilik sadece tek bir satır veri (21 sensör) geldiği için, onu 50 kez kopyalayarak 
        # sahte bir zaman penceresi (padding/sequence) yaratıyoruz ki model hata vermesin.
        # (Gerçek projede React'ten son 50 uçuşun verisi liste halinde gelecek)
        
        tek_satir = np.array(sensor_verileri)
        sekans = np.tile(tek_satir, (50, 1)) # 1 satırı 50 satır gibi kopyala
        model_girdisi = np.expand_dims(sekans, axis=0) # [1, 50, 21] boyutuna getir
        
        # Tahmin yap
        tahmin = model.predict(model_girdisi)
        rul_skoru = float(tahmin[0][0])
        
        return jsonify({
            'mesaj': 'Tahmin başarılı',
            'tahmini_kalan_omur': round(rul_skoru, 2)
        })

    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    # Python API'miz 5001 portunda çalışacak (Node.js 5000'de çalışıyordu)
    app.run(host='0.0.0.0', port=5001, debug=True)