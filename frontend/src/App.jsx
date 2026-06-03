import React, { useState, useEffect } from 'react';
import { LineChart, Line, BarChart, Bar, ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

function App() {
  const [sidebarAcik, setSidebarAcik] = useState(true);
  const [aktifMenu, setAktifMenu] = useState('gosterge_paneli');
  const [seciliMotor, setSeciliMotor] = useState(3);
  const [tema, setTema] = useState('dark');
  const [sensorAkisi, setSensorAkisi] = useState([]);
  const [olayGunlugu, setOlayGunlugu] = useState([]);

  const filoVerisi = [
    { id: 1, rul: 142, durum: 'iyi', maxRul: 150, saat: '2,847', model: 'CFM56-7B' },
    { id: 2, rul: 85, durum: 'iyi', maxRul: 150, saat: '1,420', model: 'CFM56-7B' },
    { id: 3, rul: 12, durum: 'kritik', maxRul: 150, saat: '4,150', model: 'GE90-115B' },
    { id: 4, rul: 34, durum: 'uyari', maxRul: 150, saat: '3,100', model: 'Trent XWB' },
    { id: 5, rul: 110, durum: 'iyi', maxRul: 150, saat: '1,100', model: 'PW1000G' },
    { id: 6, rul: 8, durum: 'kritik', maxRul: 150, saat: '5,020', model: 'GE90-115B' },
    { id: 7, rul: 45, durum: 'uyari', maxRul: 150, saat: '2,980', model: 'Trent 7000' }
  ];

  const temalar = {
    dark: {
      arkaPlan: '#0A0A0A', sidebarBg: '#0F131D', panelBg: '#171717', acikPanel: '#262626',
      vurgu: '#A855F7', yazi: '#F9FAFB', yaziPasif: '#9CA3AF',
      kritik: '#E11D48', uyari: '#F59E0B', iyi: '#10B981', maviVurgu: '#3B82F6'
    },
    light: {
      arkaPlan: '#F3F4F6', sidebarBg: '#1E293B', panelBg: '#FFFFFF', acikPanel: '#E5E7EB',
      vurgu: '#7E22CE', yazi: '#111827', yaziPasif: '#4B5563',
      kritik: '#DC2626', uyari: '#D97706', iyi: '#059669', maviVurgu: '#2563EB'
    }
  };
  const renkler = temalar[tema];

  const durumRengiGetir = (durum) => {
    if (durum === 'kritik') return renkler.kritik;
    if (durum === 'uyari') return renkler.uyari;
    return renkler.iyi;
  };

  const aktifMotorDetayi = filoVerisi.find(m => m.id === seciliMotor);
  const saglikYuzdesi = Math.round((aktifMotorDetayi.rul / aktifMotorDetayi.maxRul) * 100);

  const menuYapisi = [
    { baslik: 'GENEL', elemanlar: [{ id: 'gosterge_paneli', isim: 'Gösterge Paneli', ikon: '🏠' }, { id: 'motorlar', isim: 'Motorlar', ikon: '⚙️' }, { id: 'alarmlar', isim: 'Alarmlar', ikon: '🚨' }, { id: 'raporlar', isim: 'Raporlar', ikon: '📋' }, { id: 'bakim_plani', isim: 'Bakım Planı', ikon: '📅' }] },
    { baslik: 'ANALİZLER', elemanlar: [{ id: 'zaman_serileri', isim: 'Zaman Serileri', ikon: '📈' }, { id: 'trend_analizi', isim: 'Trend Analizi', ikon: '📊' }, { id: 'kestirimci_model', isim: 'Kestirimci Model', ikon: '🧠' }] },
    { baslik: 'SİSTEM', elemanlar: [{ id: 'veri_kaynaklari', isim: 'Veri Kaynakları', ikon: '🗄️' }, { id: 'kullanicilar', isim: 'Kullanıcılar', ikon: '👥' }, { id: 'ayarlar', isim: 'Ayarlar', ikon: '🛠️' }] }
  ];

  useEffect(() => {
    setSensorAkisi([]);
    setOlayGunlugu([{ id: 1, tip: 'iyi', mesaj: `Motor #${seciliMotor} telemetri bağlantısı kuruldu.`, zaman: new Date().toLocaleTimeString('tr-TR') }]);
    const interval = setInterval(() => {
      const suAn = new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      const sicaklik = parseFloat((1400 + Math.random() * 25).toFixed(1));
      const basinc = parseFloat((550 + Math.random() * 12).toFixed(1));
      const bypass = parseFloat((8.4 + Math.random() * 0.2).toFixed(2));
      setSensorAkisi(eski => {
        const yeni = [...eski, { zaman: suAn, sicaklik, basinc, bypass }];
        return yeni.length > 15 ? yeni.slice(1) : yeni;
      });
      if (Math.random() > 0.85) {
        setOlayGunlugu(eski => {
          let tip = 'iyi'; let mesaj = 'Sensör verileri stabil.';
          if (sicaklik > 1420) { tip = 'uyari'; mesaj = `T24 Sıcaklığı sınırda: ${sicaklik}°C`; } 
          else if (basinc < 552) { tip = 'kritik'; mesaj = `Ps30 Basınç düşüşü!`; } 
          const yeniLog = [{ id: Date.now(), tip, mesaj, zaman: suAn }, ...eski];
          return yeniLog.slice(0, 8);
        });
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [seciliMotor]);

  const anlikVeri = sensorAkisi.length > 0 ? sensorAkisi[sensorAkisi.length - 1] : { sicaklik: 1400, basinc: 550, bypass: 8.4 };
  const fanDurumu = anlikVeri.bypass < 8.45 ? 'iyi' : 'uyari';
  const kompresorDurumu = anlikVeri.basinc < 552 ? 'kritik' : 'iyi';
  const turbinDurumu = anlikVeri.sicaklik > 1420 ? 'kritik' : (anlikVeri.sicaklik > 1415 ? 'uyari' : 'iyi');

  useEffect(() => {
    const style = document.createElement('style');
    style.innerHTML = `@keyframes pulseAnimation { 0% { transform: scale(1); opacity: 1; } 50% { transform: scale(1.5); opacity: 0.5; } 100% { transform: scale(1); opacity: 1; } }`;
    document.head.appendChild(style);
    return () => document.head.removeChild(style);
  }, []);

  const Hotspot = ({ sol, ust, isim, durum }) => {
    const renk = durum === 'kritik' ? renkler.kritik : durum === 'uyari' ? renkler.uyari : renkler.iyi;
    return (
      <div style={{ position: 'absolute', left: sol, top: ust, display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 10 }}>
        <div style={{ color: tema === 'light' ? '#fff' : renkler.yaziPasif, fontSize: '10px', textTransform: 'uppercase', marginBottom: '4px', letterSpacing: '1px', textShadow: '0 0 5px #000' }}>{isim}</div>
        <div style={{ position: 'relative', width: '16px', height: '16px' }}>
          <div style={{ position: 'absolute', width: '100%', height: '100%', backgroundColor: renk, borderRadius: '50%', animation: durum !== 'iyi' ? 'pulseAnimation 1s infinite' : 'none', opacity: 0.4 }} />
          <div style={{ position: 'absolute', top: '4px', left: '4px', width: '8px', height: '8px', backgroundColor: renk, borderRadius: '50%', boxShadow: `0 0 10px ${renk}` }} />
        </div>
      </div>
    );
  };

  const KpiKarti = ({ baslik, deger, ikon }) => (
    <div style={{ flex: 1, backgroundColor: renkler.panelBg, border: `1px solid ${renkler.acikPanel}`, borderRadius: '12px', padding: '15px', display: 'flex', alignItems: 'center', gap: '15px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
      <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: tema === 'light' ? '#F1F5F9' : renkler.acikPanel, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px' }}>{ikon}</div>
      <div>
        <div style={{ color: renkler.yaziPasif, fontSize: '11px', textTransform: 'uppercase' }}>{baslik}</div>
        <div style={{ color: renkler.yazi, fontSize: '16px', fontWeight: 'bold' }}>{deger}</div>
      </div>
    </div>
  );

  // 1. GÖSTERGE PANELİ (Motor listesi yok, tam ekran şov)
  const renderGostergePaneli = () => (
    <div style={{ display: 'flex', gap: '20px', height: 'calc(100vh - 120px)' }}>
      {/* SOL ALAN: 3D Model ve Grafikler */}
      <div style={{ flex: '3', display: 'flex', flexDirection: 'column', gap: '15px' }}>
        <div style={{ display: 'flex', gap: '15px' }}>
          <KpiKarti baslik="Seçili Motor" deger={`Motor #${aktifMotorDetayi.id}`} ikon="⚙️" />
          <KpiKarti baslik="Motor Modeli" deger={aktifMotorDetayi.model} ikon="🏷️" />
          <KpiKarti baslik="Uçuş Saati" deger={`${aktifMotorDetayi.saat} sa`} ikon="⏱️" />
          <div style={{ flex: 1, backgroundColor: renkler.panelBg, border: `1px solid ${durumRengiGetir(aktifMotorDetayi.durum)}40`, borderRadius: '12px', padding: '15px', display: 'flex', alignItems: 'center', gap: '15px', position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: '4px', backgroundColor: durumRengiGetir(aktifMotorDetayi.durum) }} />
            <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: `${durumRengiGetir(aktifMotorDetayi.durum)}20`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px' }}>
              {aktifMotorDetayi.durum === 'iyi' ? '✅' : aktifMotorDetayi.durum === 'uyari' ? '⚠️' : '🚨'}
            </div>
            <div>
              <div style={{ color: renkler.yaziPasif, fontSize: '11px', textTransform: 'uppercase' }}>Sistem Durumu</div>
              <div style={{ color: durumRengiGetir(aktifMotorDetayi.durum), fontSize: '16px', fontWeight: 'bold', textTransform: 'capitalize' }}>{aktifMotorDetayi.durum}</div>
            </div>
          </div>
        </div>

        <div style={{ flex: 1, backgroundColor: renkler.panelBg, borderRadius: '12px', border: `1px solid ${renkler.acikPanel}`, display: 'flex', flexDirection: 'column', overflow: 'hidden', boxShadow: '0 10px 30px rgba(0,0,0,0.2)' }}>
          <div style={{ padding: '15px 15px 0 15px', color: renkler.vurgu, fontSize: '11px', textTransform: 'uppercase', fontWeight: 'bold', letterSpacing: '1px' }}>3D DİJİTAL İKİZ MODELİ</div>
          <div style={{ flex: 1, position: 'relative', display: 'flex', justifyContent: 'center', alignItems: 'center', backgroundImage: 'radial-gradient(circle at 50% 50%, #0d121f 0%, transparent 70%)' }}>
            <img src="/motor.png" alt="Turbofan Motor" style={{ position: 'absolute', width: '90%', height: '90%', objectFit: 'contain', zIndex: 1, filter: 'drop-shadow(0 10px 20px rgba(0,0,0,0.8))' }} />
            <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 5 }}>
              <Hotspot sol="32%" ust="40%" isim="FAN" durum={fanDurumu} />
              <Hotspot sol="55%" ust="60%" isim="KOMPRESÖR" durum={kompresorDurumu} />
              <Hotspot sol="78%" ust="40%" isim="TÜRBİN" durum={turbinDurumu} />
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '15px', height: '160px' }}>
          {[
            { baslik: 'LPC Çıkış Sıcaklığı', key: 'sicaklik', renk: '#F43F5E', domain: [1390, 1430] },
            { baslik: 'Statik Basınç', key: 'basinc', renk: renkler.maviVurgu, domain: [540, 570] },
            { baslik: 'Bypass Oranı', key: 'bypass', renk: renkler.vurgu, domain: [8.2, 8.8] }
          ].map((grafik, index) => (
            <div key={index} style={{ flex: 1, backgroundColor: renkler.panelBg, borderRadius: '12px', padding: '10px 15px', border: `1px solid ${renkler.acikPanel}` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                <span style={{ color: renkler.yaziPasif, fontSize: '10px', textTransform: 'uppercase' }}>{grafik.baslik}</span>
                <span style={{ color: grafik.renk, fontSize: '12px', fontWeight: 'bold' }}>{sensorAkisi.length > 0 ? sensorAkisi[sensorAkisi.length-1][grafik.key] : '-'}</span>
              </div>
              <div style={{ height: '110px' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={sensorAkisi} margin={{ top: 5, right: 0, left: -25, bottom: 0 }}>
                    <XAxis dataKey="zaman" stroke={renkler.yaziPasif} fontSize={8} tickLine={false} axisLine={false} />
                    <YAxis stroke={renkler.yaziPasif} fontSize={8} domain={grafik.domain} tickLine={false} axisLine={false} />
                    <Tooltip contentStyle={{ backgroundColor: renkler.panelBg, border: `1px solid ${renkler.acikPanel}`, borderRadius: '8px' }} />
                    <Line type="monotone" dataKey={grafik.key} stroke={grafik.renk} strokeWidth={2} dot={false} isAnimationActive={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* SAĞ ALAN: RUL ve Loglar */}
      <div style={{ flex: '1', display: 'flex', flexDirection: 'column', gap: '15px' }}>
        <div style={{ backgroundColor: renkler.panelBg, borderRadius: '16px', padding: '20px', border: `1px solid ${renkler.acikPanel}`, display: 'flex', flexDirection: 'column', alignItems: 'center', boxShadow: '0 10px 30px rgba(0,0,0,0.1)' }}>
          <h3 style={{ margin: '0 0 10px 0', color: renkler.yaziPasif, fontSize: '12px', width: '100%', textAlign: 'center' }}>KALAN ÖMÜR (RUL)</h3>
          <div style={{ width: '100%', height: '140px', position: 'relative' }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={[{ value: aktifMotorDetayi.rul }, { value: aktifMotorDetayi.maxRul - aktifMotorDetayi.rul }]} cx="50%" cy="100%" startAngle={180} endAngle={0} innerRadius={80} outerRadius={100} stroke="none" dataKey="value" isAnimationActive={true}>
                  <Cell fill={durumRengiGetir(aktifMotorDetayi.durum)} />
                  <Cell fill={renkler.acikPanel} />
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div style={{ position: 'absolute', bottom: '0', left: '0', width: '100%', textAlign: 'center' }}>
              <div style={{ fontSize: '48px', fontWeight: '900', color: durumRengiGetir(aktifMotorDetayi.durum), lineHeight: '1' }}>{aktifMotorDetayi.rul}</div>
            </div>
          </div>
          <div style={{ width: '100%', height: '6px', backgroundColor: renkler.acikPanel, borderRadius: '4px', overflow: 'hidden', marginTop: '20px' }}>
            <div style={{ width: `${saglikYuzdesi}%`, height: '100%', backgroundColor: durumRengiGetir(aktifMotorDetayi.durum), transition: 'width 0.5s' }} />
          </div>
          <div style={{ color: renkler.yaziPasif, fontSize: '11px', marginTop: '5px' }}>Sağlık Skoru: %{saglikYuzdesi}</div>
        </div>

        <div style={{ flex: 1, backgroundColor: renkler.panelBg, borderRadius: '16px', padding: '15px', border: `1px solid ${renkler.acikPanel}`, display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ margin: '0 0 10px 0', color: renkler.yaziPasif, fontSize: '11px', display: 'flex', justifyContent: 'space-between' }}>
            SİSTEM LOGLARI <span style={{ color: renkler.iyi }}>● Canlı</span>
          </h3>
          <div style={{ flex: 1, overflowY: 'hidden', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {olayGunlugu.map(log => (
              <div key={log.id} style={{ display: 'flex', gap: '8px', fontSize: '10px', paddingBottom: '8px', borderBottom: `1px solid ${renkler.acikPanel}50` }}>
                <div style={{ width: '16px', height: '16px', borderRadius: '50%', backgroundColor: `${durumRengiGetir(log.tip)}20`, color: durumRengiGetir(log.tip), display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  {log.tip === 'iyi' ? '✓' : log.tip === 'uyari' ? '!' : '×'}
                </div>
                <div>
                  <div style={{ color: renkler.yazi, marginBottom: '2px', lineHeight: '1.2' }}>{log.mesaj}</div>
                  <div style={{ color: renkler.yaziPasif }}>{log.zaman}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  // 2. MOTORLAR (Filodaki tüm motorları seçme ekranı)
  const renderMotorlar = () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
      {filoVerisi.map(motor => (
        <div key={motor.id} onClick={() => { setSeciliMotor(motor.id); setAktifMenu('gosterge_paneli'); }} 
             style={{ backgroundColor: renkler.panelBg, border: `1px solid ${renkler.acikPanel}`, borderRadius: '16px', padding: '20px', cursor: 'pointer', transition: 'transform 0.2s', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: `1px solid ${renkler.acikPanel}`, paddingBottom: '10px', marginBottom: '15px' }}>
            <h3 style={{ margin: 0, fontSize: '18px' }}>Motor #{motor.id}</h3>
            <span style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: durumRengiGetir(motor.durum), boxShadow: `0 0 10px ${durumRengiGetir(motor.durum)}` }}></span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: renkler.yaziPasif, fontSize: '13px', marginBottom: '5px' }}><span>Model:</span> <span style={{ color: renkler.yazi }}>{motor.model}</span></div>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: renkler.yaziPasif, fontSize: '13px', marginBottom: '5px' }}><span>Uçuş Saati:</span> <span style={{ color: renkler.yazi }}>{motor.saat}</span></div>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: renkler.yaziPasif, fontSize: '13px', marginTop: '15px', paddingTop: '10px', borderTop: `1px solid ${renkler.acikPanel}50` }}>
            <span>Kalan Ömür (RUL):</span> <span style={{ color: durumRengiGetir(motor.durum), fontWeight: 'bold', fontSize: '16px' }}>{motor.rul} Cycle</span>
          </div>
        </div>
      ))}
    </div>
  );

  // 3. ALARMLAR (Sadece durumu kritik/uyarı olanlar)
  const renderAlarmlar = () => {
    const riskliMotorlar = filoVerisi.filter(m => m.durum === 'kritik' || m.durum === 'uyari');
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
        {riskliMotorlar.map(motor => (
          <div key={motor.id} style={{ backgroundColor: `${durumRengiGetir(motor.durum)}15`, border: `1px solid ${durumRengiGetir(motor.durum)}`, borderRadius: '12px', padding: '20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
              <div style={{ fontSize: '32px' }}>{motor.durum === 'kritik' ? '🚨' : '⚠️'}</div>
              <div>
                <h3 style={{ margin: '0 0 5px 0', color: durumRengiGetir(motor.durum) }}>Motor #{motor.id} - Acil Bakım Uyarısı</h3>
                <p style={{ margin: 0, color: renkler.yaziPasif, fontSize: '14px' }}>RUL Değeri kritik seviyeye ({motor.rul} Cycle) inmiştir. Derhal uçuş planından çıkarılmalı ve hangara alınmalıdır.</p>
              </div>
            </div>
            <button style={{ backgroundColor: durumRengiGetir(motor.durum), color: '#000', border: 'none', padding: '10px 20px', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }}>Aksiyon Al</button>
          </div>
        ))}
      </div>
    );
  };

  // 4. RAPORLAR
  const renderRaporlar = () => (
    <div style={{ backgroundColor: renkler.panelBg, borderRadius: '16px', padding: '30px', border: `1px solid ${renkler.acikPanel}` }}>
      <h2 style={{ color: renkler.vurgu, margin: '0 0 20px 0' }}>📋 Filo Genel Durum Raporu</h2>
      <div style={{ display: 'flex', gap: '20px', marginBottom: '30px' }}>
        <KpiKarti baslik="Toplam Motor" deger={filoVerisi.length} ikon="✈️" />
        <KpiKarti baslik="Kritik Motor Sayısı" deger={filoVerisi.filter(m=>m.durum==='kritik').length} ikon="🚨" />
        <KpiKarti baslik="Ortalama RUL" deger={`${Math.round(filoVerisi.reduce((a,b)=>a+b.rul,0)/filoVerisi.length)} C`} ikon="🔋" />
      </div>
      <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
        <thead>
          <tr style={{ borderBottom: `2px solid ${renkler.acikPanel}`, color: renkler.yaziPasif }}>
            <th style={{ padding: '15px' }}>Motor ID</th><th style={{ padding: '15px' }}>Durum</th><th style={{ padding: '15px' }}>RUL</th><th style={{ padding: '15px' }}>Öneri</th>
          </tr>
        </thead>
        <tbody>
          {[...filoVerisi].sort((a,b)=>a.rul-b.rul).map(motor => (
            <tr key={motor.id} style={{ borderBottom: `1px solid ${renkler.acikPanel}50` }}>
              <td style={{ padding: '15px', fontWeight: 'bold' }}>Motor #{motor.id}</td>
              <td style={{ padding: '15px', color: durumRengiGetir(motor.durum), fontWeight: 'bold', textTransform: 'uppercase' }}>{motor.durum}</td>
              <td style={{ padding: '15px' }}>{motor.rul}</td>
              <td style={{ padding: '15px', color: renkler.yaziPasif }}>{motor.durum === 'iyi' ? 'Operasyona Devam' : 'Bakım Planlanmalı'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  // 5. BAKIM PLANI
  const renderBakimPlani = () => (
    <div style={{ backgroundColor: renkler.panelBg, borderRadius: '16px', padding: '30px', border: `1px solid ${renkler.acikPanel}` }}>
      <h2 style={{ color: renkler.vurgu, margin: '0 0 20px 0' }}>📅 Yaklaşan Bakım Takvimi</h2>
      <div style={{ borderLeft: `2px solid ${renkler.acikPanel}`, marginLeft: '20px', paddingLeft: '20px' }}>
        <div style={{ position: 'relative', marginBottom: '30px' }}>
          <div style={{ position: 'absolute', left: '-27px', top: '0', width: '12px', height: '12px', borderRadius: '50%', backgroundColor: renkler.kritik }}></div>
          <h4 style={{ margin: '0 0 5px 0', color: renkler.yazi }}>05 Haziran 2026 - Hangar A</h4>
          <p style={{ margin: 0, color: renkler.yaziPasif, fontSize: '14px' }}>Motor #6 - Acil Türbin İncelemesi (RUL: 8)</p>
        </div>
        <div style={{ position: 'relative', marginBottom: '30px' }}>
          <div style={{ position: 'absolute', left: '-27px', top: '0', width: '12px', height: '12px', borderRadius: '50%', backgroundColor: renkler.kritik }}></div>
          <h4 style={{ margin: '0 0 5px 0', color: renkler.yazi }}>08 Haziran 2026 - Hangar B</h4>
          <p style={{ margin: 0, color: renkler.yaziPasif, fontSize: '14px' }}>Motor #3 - Kompresör Parça Değişimi (RUL: 12)</p>
        </div>
        <div style={{ position: 'relative' }}>
          <div style={{ position: 'absolute', left: '-27px', top: '0', width: '12px', height: '12px', borderRadius: '50%', backgroundColor: renkler.uyari }}></div>
          <h4 style={{ margin: '0 0 5px 0', color: renkler.yazi }}>15 Haziran 2026 - Hangar A</h4>
          <p style={{ margin: 0, color: renkler.yaziPasif, fontSize: '14px' }}>Motor #4 - Rutin Sensör Kalibrasyonu (RUL: 34)</p>
        </div>
      </div>
    </div>
  );

  // 6. ZAMAN SERİLERİ (Sahte uzun vadeli RUL düşüş trendi)
  const renderZamanSerileri = () => {
    const data = Array.from({length: 50}, (_, i) => ({ cycle: i*3, rul: 150 - (i*3) + (Math.random()*5 - 2.5) }));
    return (
      <div style={{ backgroundColor: renkler.panelBg, borderRadius: '16px', padding: '30px', border: `1px solid ${renkler.acikPanel}`, height: '400px' }}>
        <h2 style={{ color: renkler.vurgu, margin: '0 0 20px 0' }}>📈 Kalan Ömür Düşüş Eğrisi (Örnek Uçuş Serisi)</h2>
        <ResponsiveContainer width="100%" height="80%">
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke={renkler.acikPanel} />
            <XAxis dataKey="cycle" stroke={renkler.yaziPasif} />
            <YAxis stroke={renkler.yaziPasif} />
            <Tooltip contentStyle={{ backgroundColor: renkler.panelBg, border: `1px solid ${renkler.acikPanel}` }} />
            <Line type="monotone" dataKey="rul" stroke={renkler.maviVurgu} strokeWidth={3} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    );
  };

  // 7. TREND ANALİZİ
  const renderTrendAnalizi = () => (
    <div style={{ backgroundColor: renkler.panelBg, borderRadius: '16px', padding: '30px', border: `1px solid ${renkler.acikPanel}`, height: '400px' }}>
      <h2 style={{ color: renkler.vurgu, margin: '0 0 20px 0' }}>📊 Filo Sağlık Dağılımı</h2>
      <ResponsiveContainer width="100%" height="80%">
        <BarChart data={[{isim:'İyi', sayi:3}, {isim:'Uyarı', sayi:2}, {isim:'Kritik', sayi:2}]}>
          <CartesianGrid strokeDasharray="3 3" stroke={renkler.acikPanel} />
          <XAxis dataKey="isim" stroke={renkler.yaziPasif} />
          <YAxis stroke={renkler.yaziPasif} />
          <Tooltip cursor={{fill: renkler.acikPanel}} contentStyle={{ backgroundColor: renkler.panelBg }} />
          <Bar dataKey="sayi" fill={renkler.vurgu} radius={[8, 8, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );

  // 8. KESTİRİMCİ MODEL
  const renderKestirimciModel = () => (
    <div style={{ backgroundColor: renkler.panelBg, borderRadius: '16px', padding: '40px', border: `1px solid ${renkler.acikPanel}`, height: 'calc(100vh - 160px)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ fontSize: '64px', marginBottom: '20px' }}>🧠</div>
      <h2 style={{ color: renkler.vurgu, fontSize: '32px', margin: '0 0 10px 0' }}>LSTM Yapay Zeka Modeli Aktif</h2>
      <p style={{ color: renkler.yaziPasif, fontSize: '16px', maxWidth: '600px', textAlign: 'center', lineHeight: '1.6' }}>
        Sistem şu anda literatür standartlarına uygun olarak tasarlanmış <b>128-64 Nöronlu Çift Katmanlı LSTM</b> mimarisi üzerinden tahminleme yapmaktadır. 
      </p>
      <div style={{ marginTop: '40px', display: 'flex', gap: '30px' }}>
         <div style={{ backgroundColor: tema==='light'?'#F8FAFC':'#0A0A0A', padding: '20px 40px', borderRadius: '12px', border: `1px solid ${renkler.iyi}50`, textAlign: 'center' }}>
            <div style={{ color: renkler.yaziPasif, fontSize: '12px', textTransform: 'uppercase' }}>Test Seti Başarımı (MAE)</div>
            <div style={{ color: renkler.iyi, fontSize: '48px', fontWeight: '900' }}>18.41</div>
         </div>
         <div style={{ backgroundColor: tema==='light'?'#F8FAFC':'#0A0A0A', padding: '20px 40px', borderRadius: '12px', border: `1px solid ${renkler.maviVurgu}50`, textAlign: 'center' }}>
            <div style={{ color: renkler.yaziPasif, fontSize: '12px', textTransform: 'uppercase' }}>Sensör Boyutu</div>
            <div style={{ color: renkler.maviVurgu, fontSize: '48px', fontWeight: '900' }}>21 Değişken</div>
         </div>
      </div>
    </div>
  );

  // 9. VERİ KAYNAKLARI
  const renderVeriKaynaklari = () => (
    <div style={{ backgroundColor: renkler.panelBg, borderRadius: '16px', padding: '30px', border: `1px solid ${renkler.acikPanel}` }}>
      <h2 style={{ color: renkler.vurgu, margin: '0 0 20px 0' }}>🗄️ Eğitim Veri Seti Detayları</h2>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
        <div style={{ padding: '20px', border: `1px solid ${renkler.acikPanel}`, borderRadius: '12px' }}>
          <h3 style={{ margin: '0 0 10px 0', color: renkler.yazi }}>NASA C-MAPSS FD004</h3>
          <p style={{ color: renkler.yaziPasif, fontSize: '14px', lineHeight: '1.6' }}>Sistem modeli, ticari uçak turbofan motorlarının simülasyonunu içeren en zorlu veri setlerinden biri olan FD004 üzerinde eğitilmiştir.</p>
        </div>
        <div style={{ padding: '20px', border: `1px solid ${renkler.acikPanel}`, borderRadius: '12px' }}>
          <h3 style={{ margin: '0 0 10px 0', color: renkler.yazi }}>Operasyon Koşulları</h3>
          <ul style={{ color: renkler.yaziPasif, fontSize: '14px', lineHeight: '1.6', margin: 0, paddingLeft: '20px' }}>
            <li>Arıza Modları: 2 Farklı Mod</li>
            <li>Uçuş Koşulları: 6 Farklı İrtifa/Hız</li>
            <li>Veri Tipi: Çok değişkenli zaman serisi</li>
          </ul>
        </div>
      </div>
    </div>
  );

  // 10. KULLANICILAR
  const renderKullanicilar = () => (
    <div style={{ backgroundColor: renkler.panelBg, borderRadius: '16px', padding: '30px', border: `1px solid ${renkler.acikPanel}` }}>
      <h2 style={{ color: renkler.vurgu, margin: '0 0 20px 0' }}>👥 Yetkili Personel</h2>
      <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
        <thead>
          <tr style={{ borderBottom: `2px solid ${renkler.acikPanel}`, color: renkler.yaziPasif }}>
            <th style={{ padding: '15px' }}>İsim</th><th style={{ padding: '15px' }}>Rol</th><th style={{ padding: '15px' }}>Lokasyon / Departman</th><th style={{ padding: '15px' }}>Durum</th>
          </tr>
        </thead>
        <tbody>
          <tr style={{ borderBottom: `1px solid ${renkler.acikPanel}50` }}>
            <td style={{ padding: '15px', color: renkler.yazi, fontWeight: 'bold' }}>Emine Özkök</td>
            <td style={{ padding: '15px', color: renkler.vurgu, fontWeight: 'bold' }}>Sistem Yöneticisi / Geliştirici</td>
            <td style={{ padding: '15px', color: renkler.yaziPasif }}>Kayseri Veri Merkezi / Bilgisayar Mühendisliği</td>
            <td style={{ padding: '15px', color: renkler.iyi }}>● Aktif</td>
          </tr>
          <tr style={{ borderBottom: `1px solid ${renkler.acikPanel}50` }}>
            <td style={{ padding: '15px', color: renkler.yazi, fontWeight: 'bold' }}>Bakım Teknisyeni #1</td>
            <td style={{ padding: '15px', color: renkler.yaziPasif }}>Hangar Sorumlusu</td>
            <td style={{ padding: '15px', color: renkler.yaziPasif }}>Operasyon Merkezi</td>
            <td style={{ padding: '15px', color: renkler.yaziPasif }}>○ Çevrimdışı</td>
          </tr>
        </tbody>
      </table>
    </div>
  );

  // 11. AYARLAR
  const renderAyarlar = () => (
    <div style={{ backgroundColor: renkler.panelBg, borderRadius: '16px', padding: '30px', border: `1px solid ${renkler.acikPanel}`, maxWidth: '600px' }}>
      <h2 style={{ color: renkler.vurgu, margin: '0 0 20px 0' }}>🛠️ Sistem Konfigürasyonu</h2>
      
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 0', borderBottom: `1px solid ${renkler.acikPanel}` }}>
        <div>
          <div style={{ fontWeight: 'bold', color: renkler.yazi }}>Arayüz Teması</div>
          <div style={{ fontSize: '13px', color: renkler.yaziPasif }}>Karanlık ve aydınlık mod arasında geçiş yapın.</div>
        </div>
        <button onClick={() => setTema(tema === 'dark' ? 'light' : 'dark')} style={{ backgroundColor: renkler.vurgu, color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>
          {tema === 'dark' ? '☀️ Light Moda Geç' : '🌙 Dark Moda Geç'}
        </button>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 0', borderBottom: `1px solid ${renkler.acikPanel}` }}>
        <div>
          <div style={{ fontWeight: 'bold', color: renkler.yazi }}>Kritik Durum E-posta Bildirimleri</div>
          <div style={{ fontSize: '13px', color: renkler.yaziPasif }}>RUL 20 cycle altına düştüğünde teknisyene mail atar.</div>
        </div>
        <div style={{ backgroundColor: renkler.iyi, color: '#000', padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 'bold' }}>Açık</div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 0' }}>
        <div>
          <div style={{ fontWeight: 'bold', color: renkler.yazi }}>MongoDB Atlas Senkronizasyonu</div>
          <div style={{ fontSize: '13px', color: renkler.yaziPasif }}>Backend veri tabanı bağlantı durumu.</div>
        </div>
        <div style={{ color: renkler.maviVurgu, fontSize: '14px', fontWeight: 'bold' }}>Bağlanıyor...</div>
      </div>
    </div>
  );

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: renkler.arkaPlan, color: renkler.yazi, fontFamily: '"SF Pro Display", -apple-system, sans-serif', transition: 'background-color 0.3s' }}>
      
      {/* AÇILIR KAPANIR YAN PANEL (SIDEBAR) */}
      <div style={{ width: sidebarAcik ? '260px' : '80px', backgroundColor: renkler.sidebarBg, borderRight: `1px solid ${renkler.acikPanel}`, transition: 'width 0.3s ease', display: 'flex', flexDirection: 'column', zIndex: 100 }}>
        
        <div style={{ height: '80px', display: 'flex', alignItems: 'center', justifyContent: sidebarAcik ? 'space-between' : 'center', padding: '0 20px', borderBottom: `1px solid ${renkler.acikPanel}` }}>
          {sidebarAcik && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: `linear-gradient(135deg, ${renkler.vurgu}, #4C1D95)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px', color: '#fff' }}>🚀</div>
              <h2 style={{ margin: 0, fontSize: '18px', fontWeight: '800', letterSpacing: '1px', color: '#fff' }}>AERO-TWIN</h2>
            </div>
          )}
          <button onClick={() => setSidebarAcik(!sidebarAcik)} style={{ background: 'transparent', border: 'none', color: '#9CA3AF', cursor: 'pointer', fontSize: '20px', padding: '5px' }}>☰</button>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '20px 0' }}>
          {menuYapisi.map((grup, index) => (
            <div key={index} style={{ marginBottom: '25px' }}>
              {sidebarAcik && <div style={{ padding: '0 25px', marginBottom: '10px', fontSize: '11px', color: '#6B7280', fontWeight: 'bold', letterSpacing: '1.5px' }}>{grup.baslik}</div>}
              {grup.elemanlar.map(eleman => (
                <div key={eleman.id} onClick={() => setAktifMenu(eleman.id)} style={{ display: 'flex', alignItems: 'center', padding: '12px 25px', cursor: 'pointer', transition: '0.2s', backgroundColor: aktifMenu === eleman.id ? `${renkler.vurgu}20` : 'transparent', borderRight: aktifMenu === eleman.id ? `4px solid ${renkler.vurgu}` : '4px solid transparent', color: aktifMenu === eleman.id ? (tema === 'light' ? renkler.vurgu : renkler.yazi) : renkler.yaziPasif }} title={!sidebarAcik ? eleman.isim : ''}>
                  <span style={{ fontSize: '18px', marginRight: sidebarAcik ? '15px' : '0' }}>{eleman.ikon}</span>
                  {sidebarAcik && <span style={{ fontSize: '14px', fontWeight: aktifMenu === eleman.id ? '600' : '500' }}>{eleman.isim}</span>}
                </div>
              ))}
            </div>
          ))}
        </div>
        
        {sidebarAcik && (
          <div style={{ padding: '20px', borderTop: `1px solid ${renkler.acikPanel}`, display: 'flex', alignItems: 'center', gap: '15px', color: '#fff' }}>
            <div style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: '#4B5563', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>👩‍💻</div>
            <div>
              <div style={{ fontSize: '14px', fontWeight: 'bold' }}>Müh. Emine</div>
              <div style={{ fontSize: '11px', color: '#9CA3AF' }}>Sistem Yöneticisi</div>
            </div>
          </div>
        )}
      </div>

      {/* SAĞ TARAF: ANA İÇERİK ALANI */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        
        <div style={{ height: '80px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 30px', borderBottom: `1px solid ${renkler.acikPanel}`, backgroundColor: renkler.panelBg, boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
          <div>
            <h2 style={{ margin: 0, fontSize: '20px', fontWeight: '600' }}>{menuYapisi.flatMap(g => g.elemanlar).find(e => e.id === aktifMenu)?.isim || 'Sayfa'}</h2>
            <p style={{ margin: '4px 0 0 0', color: renkler.yaziPasif, fontSize: '12px' }}>Aero-Twin Akıllı Kestirimci Bakım Platformu</p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: `${renkler.iyi}20`, padding: '6px 12px', borderRadius: '20px', border: `1px solid ${renkler.iyi}40` }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: renkler.iyi, animation: 'pulse 1.5s infinite' }}></span>
              <span style={{ color: renkler.iyi, fontSize: '12px', fontWeight: 'bold', letterSpacing: '1px' }}>CANLI</span>
            </div>
            <div style={{ color: renkler.yaziPasif, fontSize: '14px', fontWeight: 'bold' }}>{new Date().toLocaleTimeString('tr-TR')}</div>
          </div>
        </div>

        <div style={{ flex: 1, padding: '25px 30px', overflowY: 'auto' }}>
          {aktifMenu === 'gosterge_paneli' && renderGostergePaneli()}
          {aktifMenu === 'motorlar' && renderMotorlar()}
          {aktifMenu === 'alarmlar' && renderAlarmlar()}
          {aktifMenu === 'raporlar' && renderRaporlar()}
          {aktifMenu === 'bakim_plani' && renderBakimPlani()}
          {aktifMenu === 'zaman_serileri' && renderZamanSerileri()}
          {aktifMenu === 'trend_analizi' && renderTrendAnalizi()}
          {aktifMenu === 'kestirimci_model' && renderKestirimciModel()}
          {aktifMenu === 'veri_kaynaklari' && renderVeriKaynaklari()}
          {aktifMenu === 'kullanicilar' && renderKullanicilar()}
          {aktifMenu === 'ayarlar' && renderAyarlar()}
        </div>
      </div>
    </div>
  );
}

export default App;