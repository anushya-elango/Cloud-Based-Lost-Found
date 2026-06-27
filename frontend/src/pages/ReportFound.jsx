import { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const categories = ['Wallet','Keys','ID Card','Laptop','Water Bottle','Earbuds','Calculator','Book','Other'];

function ReportFound() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ itemName:'', category:'', foundLocation:'', foundDate:'', description:'' });
  const [finderName, setFinderName] = useState('');
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [progress, setProgress] = useState(0);
  const [uploadStatus, setUploadStatus] = useState('idle');
  const [msg, setMsg] = useState('');

  const handleImage = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImage(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleNext = () => {
    if (!form.itemName || !form.category || !form.foundLocation || !form.foundDate) {
      setMsg('Please fill all required fields'); return;
    }
    setMsg(''); setStep(2);
  };

  const handleSubmit = async () => {
    if (!finderName.trim()) { setMsg('Please enter your name'); return; }
    setUploadStatus('uploading');
    setProgress(20);
    setMsg('');

    try {
      const token = localStorage.getItem('token');
      const formData = new FormData();
      formData.append('itemName', form.itemName);
      formData.append('category', form.category);
      formData.append('foundLocation', form.foundLocation);
      formData.append('foundDate', form.foundDate);
      formData.append('description', form.description);
      formData.append('finderName', finderName);
      if (image) formData.append('image', image);

      await axios.post('http://localhost:5000/api/found', formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        },
        onUploadProgress: (e) => {
          const pct = Math.round((e.loaded / e.total) * 100);
          setProgress(pct);
        }
      });

      setProgress(100);
      setUploadStatus('done');
      setStep(3);
    } catch (err) {
      setUploadStatus('error');
      setMsg('Upload failed. Make sure backend is running.');
    }
  };

  return (
    <div style={{ minHeight:'100vh', background:'#0f172a', color:'white', fontFamily:'system-ui,sans-serif' }}>

      {/* Top bar */}
      <div style={{ background:'#1e293b', borderBottom:'1px solid #334155', padding:'0 32px', display:'flex', alignItems:'center', gap:16, height:64 }}>
        <button onClick={() => navigate('/dashboard')}
          style={{ background:'none', border:'none', color:'#64748b', cursor:'pointer', fontSize:20 }}>←</button>
        <span style={{ fontWeight:700, fontSize:18 }}>🔍 Lost & Found</span>
        <span style={{ color:'#64748b' }}>/ Report Found Item</span>
      </div>

      <div style={{ maxWidth:600, margin:'0 auto', padding:'48px 24px' }}>

        {/* Step indicator */}
        {step < 3 && (
          <div style={{ display:'flex', alignItems:'center', marginBottom:40 }}>
            {[['1','Item Details'],['2','Finder Info']].map(([num, label], i) => (
              <div key={num} style={{ display:'flex', alignItems:'center' }}>
                <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                  <div style={{
                    width:30, height:30, borderRadius:'50%',
                    display:'flex', alignItems:'center', justifyContent:'center',
                    background: step >= parseInt(num) ? '#22c55e' : '#1e293b',
                    border: `2px solid ${step >= parseInt(num) ? '#22c55e' : '#334155'}`,
                    fontSize:13, fontWeight:700,
                    color: step >= parseInt(num) ? 'white' : '#64748b'
                  }}>{num}</div>
                  <span style={{ fontSize:13, color: step >= parseInt(num) ? 'white' : '#64748b', fontWeight: step >= parseInt(num) ? 600 : 400 }}>{label}</span>
                </div>
                {i === 0 && <div style={{ width:48, height:2, background: step >= 2 ? '#22c55e' : '#334155', margin:'0 12px' }} />}
              </div>
            ))}
          </div>
        )}

        {/* STEP 1 */}
        {step === 1 && (
          <>
            <h1 style={{ fontSize:26, fontWeight:800, margin:'0 0 6px' }}>Report Found Item</h1>
            <p style={{ color:'#64748b', margin:'0 0 32px', fontSize:14 }}>Tell us about the item you found.</p>

            <div style={{ background:'#1e293b', border:'1px solid #334155', borderRadius:16, padding:28 }}>
              <div style={{ marginBottom:18 }}>
                <label style={lbl}>Item Name *</label>
                <input placeholder="e.g. Black Wallet" value={form.itemName}
                  onChange={e => setForm({...form, itemName:e.target.value})} style={inp} />
              </div>
              <div style={{ marginBottom:18 }}>
                <label style={lbl}>Category *</label>
                <select value={form.category} onChange={e => setForm({...form, category:e.target.value})} style={inp}>
                  <option value="">Select category</option>
                  {categories.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14, marginBottom:18 }}>
                <div>
                  <label style={lbl}>Found Location *</label>
                  <input placeholder="e.g. Library" value={form.foundLocation}
                    onChange={e => setForm({...form, foundLocation:e.target.value})} style={inp} />
                </div>
                <div>
                  <label style={lbl}>Date Found *</label>
                  <input type="date" value={form.foundDate}
                    onChange={e => setForm({...form, foundDate:e.target.value})} style={inp} />
                </div>
              </div>
              <div style={{ marginBottom:18 }}>
                <label style={lbl}>Description</label>
                <textarea placeholder="Color, brand, any marks..." value={form.description}
                  onChange={e => setForm({...form, description:e.target.value})}
                  rows={3} style={{...inp, resize:'vertical'}} />
              </div>

              {/* Image upload */}
              <div style={{ marginBottom:24 }}>
                <label style={lbl}>Photo (optional)</label>
                <div onClick={() => document.getElementById('imgInput').click()}
                  style={{ border:'2px dashed #334155', borderRadius:12, padding: preview ? 12 : 32, textAlign:'center', cursor:'pointer' }}
                  onMouseEnter={e => e.currentTarget.style.borderColor='#22c55e'}
                  onMouseLeave={e => e.currentTarget.style.borderColor='#334155'}>
                  {preview
                    ? <img src={preview} alt="preview" style={{ maxHeight:160, borderRadius:8, objectFit:'cover', maxWidth:'100%' }} />
                    : <>
                        <div style={{ fontSize:32, marginBottom:8 }}>📷</div>
                        <div style={{ color:'#64748b', fontSize:14 }}>Click to upload photo</div>
                        <div style={{ color:'#475569', fontSize:12, marginTop:4 }}>JPG, PNG up to 5MB</div>
                      </>
                  }
                </div>
                <input id="imgInput" type="file" accept="image/*" onChange={handleImage} style={{ display:'none' }} />
                {preview && (
                  <button onClick={() => { setImage(null); setPreview(null); }}
                    style={{ marginTop:8, background:'none', border:'none', color:'#64748b', fontSize:12, cursor:'pointer' }}>
                    ✕ Remove photo
                  </button>
                )}
              </div>

              {msg && <p style={{ color:'#f87171', fontSize:13, marginBottom:12 }}>{msg}</p>}

              <button onClick={handleNext}
                style={{ width:'100%', padding:13, background:'#22c55e', color:'white', border:'none', borderRadius:10, fontSize:15, fontWeight:700, cursor:'pointer' }}>
                Next → Finder Info
              </button>
            </div>
          </>
        )}

        {/* STEP 2 */}
        {step === 2 && (
          <>
            <h1 style={{ fontSize:26, fontWeight:800, margin:'0 0 6px' }}>Who Found It?</h1>
            <p style={{ color:'#64748b', margin:'0 0 32px', fontSize:14 }}>Your name will be recorded for office verification.</p>

            <div style={{ background:'#1e293b', border:'1px solid #334155', borderRadius:16, padding:28 }}>
              {/* Summary */}
              <div style={{ background:'#0f172a', border:'1px solid #334155', borderRadius:12, padding:16, marginBottom:24 }}>
                <div style={{ fontSize:12, color:'#64748b', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.5px', marginBottom:8 }}>Item Summary</div>
                <div style={{ fontWeight:700, fontSize:16, marginBottom:4 }}>{form.itemName}</div>
                <div style={{ color:'#64748b', fontSize:13 }}>📍 {form.foundLocation} · {form.category}</div>
                {preview && <img src={preview} alt="" style={{ width:60, height:60, objectFit:'cover', borderRadius:8, marginTop:10 }} />}
              </div>

              <div style={{ marginBottom:20 }}>
                <label style={lbl}>Your Full Name *</label>
                <input placeholder="Enter your full name" value={finderName}
                  onChange={e => setFinderName(e.target.value)} style={inp} />
                <p style={{ color:'#475569', fontSize:12, marginTop:6 }}>
                  ℹ️ Shared with item owner via college office only.
                </p>
              </div>

              {/* Progress bar */}
              {uploadStatus === 'uploading' && (
                <div style={{ marginBottom:20 }}>
                  <div style={{ display:'flex', justifyContent:'space-between', marginBottom:8 }}>
                    <span style={{ color:'#94a3b8', fontSize:13 }}>
                      {progress < 100 ? `Uploading... ${progress}%` : 'Saving report...'}
                    </span>
                    <span style={{ color:'#22c55e', fontSize:13 }}>{progress}%</span>
                  </div>
                  <div style={{ background:'#334155', borderRadius:8, height:6 }}>
                    <div style={{ background:'#22c55e', height:6, borderRadius:8, width:`${progress}%`, transition:'width 0.3s' }} />
                  </div>
                </div>
              )}

              {msg && <p style={{ color:'#f87171', fontSize:13, marginBottom:12 }}>{msg}</p>}

              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
                <button onClick={() => { setStep(1); setMsg(''); setUploadStatus('idle'); setProgress(0); }}
                  style={{ padding:13, background:'#334155', color:'white', border:'none', borderRadius:10, fontSize:14, cursor:'pointer', fontWeight:600 }}>
                  ← Back
                </button>
                <button onClick={handleSubmit} disabled={uploadStatus === 'uploading'}
                  style={{ padding:13, background: uploadStatus === 'uploading' ? '#334155' : '#22c55e', color:'white', border:'none', borderRadius:10, fontSize:14, fontWeight:700, cursor: uploadStatus === 'uploading' ? 'not-allowed' : 'pointer' }}>
                  {uploadStatus === 'uploading' ? `Uploading ${progress}%` : '📦 Submit Report'}
                </button>
              </div>
            </div>
          </>
        )}

        {/* STEP 3 — Success */}
        {step === 3 && (
          <div style={{ background:'#1e293b', border:'1px solid #22c55e33', borderRadius:16, padding:40, textAlign:'center' }}>
            <div style={{ width:72, height:72, background:'rgba(34,197,94,0.15)', borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', fontSize:32, margin:'0 auto 20px' }}>✅</div>
            <h2 style={{ fontSize:22, fontWeight:800, margin:'0 0 8px', color:'#22c55e' }}>Report Submitted!</h2>
            <p style={{ color:'#94a3b8', fontSize:14, marginBottom:28, lineHeight:1.6 }}>
              Thank you, <b style={{ color:'white' }}>{finderName}</b>!<br />
              If someone claims this item, the <b style={{ color:'white' }}>college office will contact you</b>.
            </p>
            <div style={{ background:'#0f172a', border:'1px solid #334155', borderRadius:12, padding:20, marginBottom:28, textAlign:'left' }}>
              <div style={{ fontSize:13, color:'#64748b', fontWeight:700, marginBottom:12, textTransform:'uppercase' }}>What happens next?</div>
              {[
                ['🔔','Auto-notification sent to matching lost item reporters'],
                ['🤝','Owner submits proof of ownership to college office'],
                ['🏫','Office verifies and coordinates handover'],
                ['✅','Item returned safely to rightful owner'],
              ].map(([icon, text]) => (
                <div key={text} style={{ display:'flex', gap:10, marginBottom:10 }}>
                  <span style={{ fontSize:16 }}>{icon}</span>
                  <span style={{ color:'#94a3b8', fontSize:13, lineHeight:1.5 }}>{text}</span>
                </div>
              ))}
            </div>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
              <button onClick={() => { setStep(1); setForm({ itemName:'', category:'', foundLocation:'', foundDate:'', description:'' }); setFinderName(''); setImage(null); setPreview(null); setProgress(0); setUploadStatus('idle'); setMsg(''); }}
                style={{ padding:13, background:'#334155', color:'white', border:'none', borderRadius:10, fontSize:14, cursor:'pointer', fontWeight:600 }}>
                Report Another
              </button>
              <button onClick={() => navigate('/dashboard')}
                style={{ padding:13, background:'#3b82f6', color:'white', border:'none', borderRadius:10, fontSize:14, cursor:'pointer', fontWeight:600 }}>
                Go to Dashboard
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const lbl = { display:'block', color:'#94a3b8', fontSize:13, fontWeight:600, marginBottom:8 };
const inp = {
  width:'100%', padding:'11px 14px', background:'#0f172a',
  border:'1px solid #334155', borderRadius:10, color:'white',
  fontSize:14, boxSizing:'border-box', outline:'none'
};

export default ReportFound;