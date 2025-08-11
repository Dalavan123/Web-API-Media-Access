import { useEffect, useRef, useState } from 'react';

export default function CameraQuick() {
  const videoRef = useRef(null);
  const [stream, setStream] = useState(null);
  const [mode, setMode] = useState('none'); // none | camera | screen
  const [error, setError] = useState('');

  const attach = async (s, nextMode) => {
    setStream(s);
    setMode(nextMode);
    if (videoRef.current) {
      videoRef.current.srcObject = s;
      await videoRef.current.play().catch(() => {});
    }
  };

  const stop = () => {
    stream?.getTracks().forEach(t => t.stop());
    setStream(null);
    setMode('none');
    if (videoRef.current) videoRef.current.srcObject = null;
  };

  const startCamera = async () => {
    setError('');
    try {
      stop();
      const s = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      await attach(s, 'camera');
    } catch (err) {
      setError(err.message);
      alert(`${err.name}: ${err.message}`);
    }
  };

  const shareScreen = async () => {
    setError('');
    try {
      stop();
      const s = await navigator.mediaDevices.getDisplayMedia({
        video: { frameRate: { ideal: 30, max: 60 } },
        audio: true, // “best effort” – funkar inte i alla lägen/webbläsare
      });
      // Om användaren stoppar via webbläsarens UI ⇒ städa vår UI också
      const [vTrack] = s.getVideoTracks();
      vTrack?.addEventListener('ended', () => stop());
      await attach(s, 'screen');
    } catch (err) {
      // Användaren kan ha stängt dialogen = AbortError/NotAllowedError
      if (err.name !== 'AbortError' && err.name !== 'NotAllowedError') {
        setError(err.message);
        alert(`${err.name}: ${err.message}`);
      }
    }
  };

  useEffect(() => () => stop(), []); // städa på unmount

  return (
    <div className='container'>
      <h1>Media Streams – demo</h1>

      <div className='video-shell'>
        <video ref={videoRef} autoPlay muted playsInline />
      </div>

      <div className='controls'>
        <button className='btn' onClick={startCamera}>
          Starta kamera
        </button>
        <button className='btn' onClick={shareScreen}>
          Dela skärm
        </button>
        <button className='btn' onClick={stop} disabled={!stream}>
          Stoppa
        </button>
      </div>

      <small style={{ color: '#6b7280' }}>
        Källa:{' '}
        {mode === 'camera' ? 'Kamera' : mode === 'screen' ? 'Skärm' : 'Ingen'}.
      </small>

      {error && <div style={{ color: 'crimson' }}>{error}</div>}
    </div>
  );
}
