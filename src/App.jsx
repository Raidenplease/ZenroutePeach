import React, { useState, useEffect } from 'react';
import { 
  Plane, Car, Train, Navigation, AlertTriangle, Monitor,
  Volume2, VolumeX, ChevronLeft, MapPin, CheckCircle, Ticket, 
  Power, Compass, Clock, Map as MapIcon, XSquare, Activity, Award,
  Sun, Moon, Users, Fingerprint, Map, User, BookOpen, Maximize, Minimize
} from 'lucide-react';

// --- FIREBASE CLOUD STORAGE ---
import { initializeApp } from 'firebase/app';
import { getAuth, signInWithCustomToken, signInAnonymously, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, doc, setDoc, getDoc, collection, onSnapshot, addDoc, updateDoc, increment } from 'firebase/firestore';

let app, auth, db, appId;
try {
  const firebaseConfig = typeof __firebase_config !== 'undefined' ? JSON.parse(__firebase_config) : null;
  if (firebaseConfig) {
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
    appId = typeof __app_id !== 'undefined' ? __app_id : 'zenroute-local';
  }
} catch (error) {
  console.warn("Cloud features disabled. Running in local mode.", error);
}

// --- GLOBAL CSS & HIGH-FIDELITY TEXTURES ---
const globalStyles = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;700&display=swap');

  body { font-family: 'Inter', sans-serif; margin: 0; overflow-x: hidden; }
  .font-mono { font-family: 'JetBrains Mono', monospace; }

  .glass-base { backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px); }

  /* Focus Hardware Screens */
  .ife-hardware { background: #111; border-radius: 24px; box-shadow: inset 0 10px 20px rgba(255,255,255,0.05), 0 40px 60px rgba(0,0,0,0.8); border: 4px solid #222; padding: 16px; position: relative; }
  @media (min-width: 768px) { .ife-hardware { border-radius: 32px; padding: 24px; } }
  .ife-screen { background: #000; border-radius: 12px; overflow: hidden; position: relative; box-shadow: inset 0 0 40px rgba(0,0,0,1); }
  .ife-glare { position: absolute; top: -50%; left: -50%; width: 200%; height: 200%; background: linear-gradient(135deg, rgba(255,255,255,0.05) 0%, transparent 40%); pointer-events: none; z-index: 50; }

  .train-tablet { background: #e2e8f0; border-radius: 16px; box-shadow: 0 20px 40px rgba(0,0,0,0.6), inset 0 2px 5px rgba(255,255,255,0.8); border: 6px solid #f8fafc; color: #0f172a; }
  @media (min-width: 768px) { .train-tablet { border-radius: 24px; border: 8px solid #f8fafc; } }

  .gps-screen { background: #0f172a; border-radius: 16px; border: 2px solid #334155; box-shadow: 0 0 30px rgba(59, 130, 246, 0.2); position: relative; overflow: hidden; }

  /* Seats */
  .seat-base { transition: all 0.2s ease; cursor: pointer; min-width: 40px; }
  .seat-available { background: rgba(51, 65, 85, 0.8); border: 2px solid rgba(71, 85, 105, 1); color: white; }
  .seat-available:hover { background: rgba(59, 130, 246, 0.8); border-color: rgba(96, 165, 250, 1); transform: scale(1.05); }
  .seat-selected { background: rgba(59, 130, 246, 1); border: 2px solid rgba(147, 197, 253, 1); color: white; box-shadow: 0 0 15px rgba(59,130,246,0.5); transform: scale(1.05); }
  .seat-taken { background: rgba(30, 41, 59, 0.5); border: 2px solid rgba(15, 23, 42, 0.5); color: rgba(255,255,255,0.2); cursor: not-allowed; }

  /* Tickets */
  .plane-ticket { background: white; color: #0f172a; border-radius: 20px; box-shadow: 0 20px 50px rgba(0,0,0,0.5); border-left: 12px solid #2563eb; position: relative; }
  @media (min-width: 768px) { .plane-ticket { border-left: 20px solid #2563eb; } }
  .barcode { background-image: repeating-linear-gradient(to right, #000 0, #000 2px, transparent 2px, transparent 4px, #000 4px, #000 5px, transparent 5px, transparent 8px, #000 8px, #000 12px, transparent 12px, transparent 14px); }

  .train-ticket { background: #fcd34d; color: #451a03; border-radius: 8px; border: 4px solid #b45309; box-shadow: 0 20px 40px rgba(0,0,0,0.6); position: relative; }
  .train-ticket::before, .train-ticket::after { content: ''; position: absolute; top: 50%; width: 24px; height: 24px; background: rgba(0,0,0,0.8); border-radius: 50%; transform: translateY(-50%); }
  .train-ticket::before { left: -16px; }
  .train-ticket::after { right: -16px; }

  ::-webkit-scrollbar { width: 6px; height: 6px; }
  ::-webkit-scrollbar-track { background: rgba(0,0,0,0.1); }
  ::-webkit-scrollbar-thumb { background: rgba(150,150,150,0.3); border-radius: 10px; }

  /* Animations */
  @keyframes slideUp { from { transform: translateY(50px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
  .animate-slide-up { animation: slideUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
  
  @keyframes pulse-slow { 0%, 100% { opacity: 0.8; } 50% { opacity: 0.3; } }
  .animate-pulse-slow { animation: pulse-slow 3s infinite; }

  @keyframes slideLeft { from { transform: translateX(0); } to { transform: translateX(-50%); } }
  .animate-slide-left-slow { animation: slideLeft 60s linear infinite; }
  .animate-slide-left-med { animation: slideLeft 30s linear infinite; }
  .animate-slide-left-fast { animation: slideLeft 5s linear infinite; }
`;

// --- SCENERY ASSETS ---
const Clouds = () => (
  <svg width="100%" height="100%" viewBox="0 0 1000 300" fill="white" preserveAspectRatio="none">
    <circle cx="140" cy="80" r="30" /><circle cx="185" cy="65" r="40" /><circle cx="230" cy="80" r="30" /><rect x="140" y="80" width="90" height="30" />
    <circle cx="640" cy="150" r="25" /><circle cx="680" cy="140" r="35" /><circle cx="720" cy="150" r="25" /><rect x="640" y="150" width="80" height="25" />
    <circle cx="900" cy="100" r="20" /><circle cx="930" cy="90" r="30" /><circle cx="960" cy="100" r="20" /><rect x="900" y="100" width="60" height="20" />
  </svg>
);
const Mountains = () => <svg width="100%" height="100%" viewBox="0 0 1000 200" fill="currentColor" preserveAspectRatio="none"><polygon points="0,200 150,50 300,200 500,80 750,200 850,100 1000,200" /></svg>;
const Hills = () => <svg width="100%" height="100%" viewBox="0 0 1000 100" fill="currentColor" preserveAspectRatio="none"><path d="M 0 100 Q 250 0 500 100 T 1000 100 L 1000 100 L 0 100 Z" /></svg>;

// --- REAL SATELLITE MAP ENGINE (Leaflet + Esri) ---
const RealMapOverlay = ({ route, progress, mode, isDark, isFullscreen }) => {
  const mapRef = React.useRef(null);
  const mapInstance = React.useRef(null);
  const markerInstance = React.useRef(null);

  React.useEffect(() => {
    const initMap = () => {
      if (!mapRef.current || !window.L || mapInstance.current) return;
      
      const start = route.latLng[0];
      const end = route.latLng[1];
      
      const map = window.L.map(mapRef.current, {
        zoomControl: false, attributionControl: false, dragging: false,
        touchZoom: false, scrollWheelZoom: false, doubleClickZoom: false,
        center: start,
        zoom: mode === 'plane' ? 4 : mode === 'train' ? 7 : 14,
      });

      window.L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
         maxZoom: 19
      }).addTo(map);

      const latlngs = [];
      for (let i = 0; i <= 100; i++) {
         const t = i / 100;
         const lat = start[0] + (end[0] - start[0]) * t + (mode === 'plane' ? Math.sin(t * Math.PI) * 10 : 0);
         const lng = start[1] + (end[1] - start[1]) * t;
         latlngs.push([lat, lng]);
      }

      window.L.polyline(latlngs, {
        color: mode === 'plane' ? '#38bdf8' : mode === 'train' ? '#8b5cf6' : '#10b981',
        weight: mode === 'plane' ? 4 : 6,
        opacity: 0.8,
        dashArray: mode === 'train' ? '10, 10' : null
      }).addTo(map);

      const iconHtml = `<div style="background: ${mode === 'plane' ? '#fff' : mode === 'train' ? '#8b5cf6' : '#10b981'}; width: 16px; height: 16px; border-radius: 50%; border: 2px solid #fff; box-shadow: 0 0 10px rgba(0,0,0,0.5);"></div>`;
      const customIcon = window.L.divIcon({ html: iconHtml, className: '', iconSize: [16, 16], iconAnchor: [8, 8] });
      
      const marker = window.L.marker(start, { icon: customIcon }).addTo(map);

      mapInstance.current = map;
      markerInstance.current = marker;
    };

    if (!window.L && !document.getElementById('leaflet-css')) {
      const link = document.createElement('link');
      link.id = 'leaflet-css'; link.rel = 'stylesheet'; link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      document.head.appendChild(link);

      const script = document.createElement('script');
      script.id = 'leaflet-script'; script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
      script.async = true; script.onload = initMap;
      document.head.appendChild(script);
    } else if (window.L) {
      initMap();
    }

    return () => {
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
      }
    };
  }, [route, mode]);

  React.useEffect(() => {
    if (mapInstance.current && markerInstance.current && window.L) {
       const start = route.latLng[0];
       const end = route.latLng[1];
       const t = progress;
       
       const curLat = start[0] + (end[0] - start[0]) * t + (mode === 'plane' ? Math.sin(t * Math.PI) * 10 : 0);
       const curLng = start[1] + (end[1] - start[1]) * t;
       
       const newPos = [curLat, curLng];
       markerInstance.current.setLatLng(newPos);
       mapInstance.current.panTo(newPos, { animate: false });
    }
  }, [progress, route, mode]);

  // Fix map tile rendering when CSS fallback fullscreen is triggered
  React.useEffect(() => {
    if (mapInstance.current) {
      setTimeout(() => {
        mapInstance.current.invalidateSize();
      }, 550); // Allow CSS transition to finish
    }
  }, [isFullscreen]);

  return <div ref={mapRef} className={`absolute inset-0 z-0 ${isDark ? 'opacity-70' : 'opacity-100'}`} style={{ transition: 'opacity 0.5s', background: 'transparent' }} />;
};

// --- DYNAMIC BACKGROUND ENGINE ---
const DynamicBackground = ({ progress, mode }) => {
  const dayOpacity = Math.max(0, 1 - progress * 2.5);
  const sunsetOpacity = Math.max(0, 1 - Math.abs(progress - 0.5) * 3);
  const nightOpacity = Math.max(0, progress * 2.5 - 1.5);
  const celestialX = progress * 100;
  const celestialY = 80 - Math.sin(progress * Math.PI) * 60; 
  const brightness = 1 - (progress * 0.7); 

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
      <div className="absolute inset-0 bg-gradient-to-b from-sky-300 to-sky-100 transition-opacity duration-1000" style={{ opacity: dayOpacity }}></div>
      <div className="absolute inset-0 bg-gradient-to-b from-orange-500 via-rose-400 to-purple-600 transition-opacity duration-1000" style={{ opacity: sunsetOpacity }}></div>
      <div className="absolute inset-0 bg-gradient-to-b from-slate-900 via-indigo-950 to-slate-950 transition-opacity duration-1000" style={{ opacity: nightOpacity }}></div>
      <div className="absolute w-16 h-16 md:w-24 md:h-24 rounded-full transition-all duration-1000 blur-[2px]" style={{ left: `calc(${celestialX}% - 3rem)`, top: `${celestialY}%`, background: progress < 0.5 ? '#fef08a' : '#f8fafc', boxShadow: progress < 0.5 ? '0 0 60px #fef08a' : '0 0 40px #f8fafc' }}></div>
      <div className="absolute inset-0 bg-[radial-gradient(white_1px,_transparent_1px)] bg-[length:40px_40px] transition-opacity duration-1000" style={{ opacity: nightOpacity * 0.6 }}></div>
      <div className="absolute inset-0" style={{ filter: `brightness(${brightness})`, transition: 'filter 1s linear' }}>
        {mode === 'plane' && (
           <div className="absolute top-[10%] w-[200%] h-[40vh] flex animate-slide-left-slow opacity-80"><div className="w-1/2 flex"><Clouds /></div><div className="w-1/2 flex"><Clouds /></div></div>
        )}
        {(mode === 'train' || mode === 'car') && (
           <>
              <div className="absolute bottom-0 w-[200%] h-[45vh] flex animate-slide-left-slow text-slate-700 opacity-60"><div className="w-1/2 flex"><Mountains /></div><div className="w-1/2 flex"><Mountains /></div></div>
              <div className="absolute bottom-0 w-[200%] h-[25vh] flex animate-slide-left-med text-slate-800 opacity-80"><div className="w-1/2 flex"><Hills /></div><div className="w-1/2 flex"><Hills /></div></div>
              <div className="absolute bottom-0 w-[200%] h-4 flex animate-slide-left-fast opacity-90"><div className="w-full bg-slate-900" style={{ backgroundImage: 'repeating-linear-gradient(90deg, transparent, transparent 100px, rgba(255,255,255,0.15) 100px, rgba(255,255,255,0.15) 110px)' }}></div></div>
           </>
        )}
      </div>
    </div>
  );
};

// --- EXTENDED ROUTE CATALOG ---
const CATALOG = {
  plane: [
    { id: 'p1', no: 'ZR-900', name: 'Singapore to New York', from: 'SIN', to: 'JFK', dur: 240, p1: [788, 246], p2: [295, 137], latLng: [[1.3521, 103.8198], [40.6413, -73.7781]] },
    { id: 'p2', no: 'ZR-104', name: 'New York to Tokyo', from: 'JFK', to: 'HND', dur: 120, p1: [295, 137], p2: [888, 151], latLng: [[40.6413, -73.7781], [35.5494, 139.7798]] },
    { id: 'p3', no: 'ZR-220', name: 'London to Los Angeles', from: 'LHR', to: 'LAX', dur: 90, p1: [499, 107], p2: [171, 155], latLng: [[51.4700, -0.4543], [33.9416, -118.4085]] },
    { id: 'p4', no: 'ZR-881', name: 'Dubai to Paris', from: 'DXB', to: 'CDG', dur: 60, p1: [653, 180], p2: [507, 114], latLng: [[25.2532, 55.3657], [49.0097, 2.5479]] },
    { id: 'p5', no: 'ZR-90', name: 'Sydney to Singapore', from: 'SYD', to: 'SIN', dur: 45, p1: [920, 344], p2: [788, 246], latLng: [[-33.9399, 151.1753], [1.3521, 103.8198]] },
    { id: 'p6', no: 'ZR-11', name: 'Bangkok to Tokyo', from: 'BKK', to: 'NRT', dur: 360, p1: [780, 260], p2: [888, 151], latLng: [[13.6900, 100.7501], [35.7719, 140.3928]] },
    { id: 'p7', no: 'ZR-34', name: 'London to Dubai', from: 'LHR', to: 'DXB', dur: 420, p1: [499, 107], p2: [653, 180], latLng: [[51.4700, -0.4543], [25.2532, 55.3657]] },
    { id: 'p8', no: 'ZR-55', name: 'Los Angeles to Sydney', from: 'LAX', to: 'SYD', dur: 900, p1: [171, 155], p2: [920, 344], latLng: [[33.9416, -118.4085], [-33.9399, 151.1753]] },
    { id: 'p9', no: 'ZR-77', name: 'New York to Paris', from: 'JFK', to: 'CDG', dur: 450, p1: [295, 137], p2: [507, 114], latLng: [[40.6413, -73.7781], [49.0097, 2.5479]] },
    { id: 'p10', no: 'ZR-88', name: 'Bangkok to London', from: 'BKK', to: 'LHR', dur: 720, p1: [780, 260], p2: [499, 107], latLng: [[13.6900, 100.7501], [51.4700, -0.4543]] },
    { id: 'p11', no: 'ZR-99', name: 'Bangkok to Singapore', from: 'BKK', to: 'SIN', dur: 150, p1: [780, 260], p2: [788, 246], latLng: [[13.6900, 100.7501], [1.3521, 103.8198]] },
    { id: 'p12', no: 'ZR-02', name: 'Bangkok to Sydney', from: 'BKK', to: 'SYD', dur: 540, p1: [780, 260], p2: [920, 344], latLng: [[13.6900, 100.7501], [-33.9399, 151.1753]] }
  ],
  train: [
    { id: 't1', no: 'TS-1', name: 'Trans-Siberian Exp', from: 'Moscow', to: 'Vladivostok', dur: 180, p1: [100, 100], p2: [900, 150], latLng: [[55.7558, 37.6173], [43.1198, 131.8869]] },
    { id: 't2', no: 'SHIN-8', name: 'Tokaido Shinkansen', from: 'Tokyo', to: 'Kyoto', dur: 90, p1: [900, 200], p2: [100, 300], latLng: [[35.6895, 139.6917], [35.0116, 135.7681]] },
    { id: 't3', no: 'EUR-9', name: 'Eurostar Route', from: 'London', to: 'Amsterdam', dur: 60, p1: [200, 200], p2: [800, 200], latLng: [[51.5074, -0.1278], [52.3676, 4.9041]] },
    { id: 't4', no: 'EXP-1', name: 'Glacier Express', from: 'Zermatt', to: 'St. Moritz', dur: 40, p1: [100, 400], p2: [900, 100], latLng: [[46.0207, 7.7491], [46.4908, 9.8355]] },
    { id: 't5', no: 'ICE-3', name: 'Paris to Berlin', from: 'Paris', to: 'Berlin', dur: 120, p1: [300, 300], p2: [700, 100], latLng: [[48.8566, 2.3522], [52.5200, 13.4050]] },
    { id: 't6', no: 'FRE-4', name: 'Milan to Rome', from: 'Milan', to: 'Rome', dur: 180, p1: [200, 100], p2: [800, 400], latLng: [[45.4642, 9.1900], [41.9028, 12.4964]] },
    { id: 't7', no: 'AVE-1', name: 'Madrid to Barcelona', from: 'Madrid', to: 'Barcelona', dur: 150, p1: [200, 300], p2: [800, 200], latLng: [[40.4168, -3.7038], [41.3851, 2.1734]] },
    { id: 't8', no: 'SRT-9', name: 'Bangkok to Chiang Mai', from: 'Bangkok', to: 'Chiang Mai', dur: 240, p1: [500, 400], p2: [450, 150], latLng: [[13.7563, 100.5018], [18.7953, 98.9620]] },
    { id: 't9', no: 'SRT-4', name: 'Bangkok to Hua Hin', from: 'Bangkok', to: 'Hua Hin', dur: 150, p1: [500, 200], p2: [550, 350], latLng: [[13.7563, 100.5018], [12.5684, 99.9577]] },
    { id: 't10', no: 'SRT-2', name: 'Bangkok to Ayutthaya', from: 'Bangkok', to: 'Ayutthaya', dur: 90, p1: [500, 200], p2: [480, 250], latLng: [[13.7563, 100.5018], [14.3506, 100.5586]] }
  ],
  car: [
    { id: 'c1', no: 'OUT', name: 'Outback Highway', from: 'Alice Springs', to: 'Darwin', dur: 180, p1: [500, 400], p2: [500, 100], latLng: [[-23.6980, 133.8807], [-12.4634, 130.8456]] },
    { id: 'c2', no: 'RTE66', name: 'Route 66 Sprint', from: 'Chicago', to: 'St. Louis', dur: 120, p1: [200, 100], p2: [800, 400], latLng: [[41.8781, -87.6298], [38.6270, -90.1994]] },
    { id: 'c3', no: 'PCH', name: 'Pacific Coast Hwy', from: 'San Francisco', to: 'Big Sur', dur: 60, p1: [500, 50], p2: [500, 450], latLng: [[37.7749, -122.4194], [36.2704, -121.8081]] },
    { id: 'c4', no: 'ALP', name: 'Amalfi Coast Drive', from: 'Naples', to: 'Positano', dur: 30, p1: [100, 250], p2: [900, 250], latLng: [[40.8518, 14.2681], [40.6281, 14.4850]] },
    { id: 'c5', no: 'TH-3', name: 'Bangkok to Pattaya', from: 'Bangkok', to: 'Pattaya', dur: 90, p1: [400, 100], p2: [600, 400], latLng: [[13.7563, 100.5018], [12.9236, 100.8825]] },
    { id: 'c6', no: 'A6', name: 'Paris to Lyon', from: 'Paris', to: 'Lyon', dur: 240, p1: [300, 100], p2: [700, 400], latLng: [[48.8566, 2.3522], [45.7640, 4.8357]] },
    { id: 'c7', no: 'US-1', name: 'Miami to Key West', from: 'Miami', to: 'Key West', dur: 200, p1: [800, 100], p2: [200, 400], latLng: [[25.7617, -80.1918], [24.5551, -81.7800]] },
    { id: 'c8', no: 'TH-2', name: 'Bangkok to Khao Yai', from: 'Bangkok', to: 'Khao Yai', dur: 180, p1: [400, 300], p2: [500, 200], latLng: [[13.7563, 100.5018], [14.4392, 101.3723]] }
  ]
};

const TAKEN_SEATS = ['1B', '2D', '3A', '3F', '4C', '5E', '1C', '2B', 'Passenger', 'Back Mid'];

export default function ZenRouteWeb() {
  const [theme, setTheme] = useState('dark');
  const [screen, setScreen] = useState('auth'); 
  
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState({ name: 'Guest', totalMins: 0, totalDist: 0 });
  const [history, setHistory] = useState([]);
  const [pilotName, setPilotName] = useState('');

  const [mode, setMode] = useState(null);
  const [route, setRoute] = useState(null);
  const [seat, setSeat] = useState(null);
  const [mapStyle, setMapStyle] = useState('real');
  const [showAbortModal, setShowAbortModal] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  
  const [totalSecs, setTotalSecs] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [isActive, setIsActive] = useState(false);

  const isDark = theme === 'dark';
  const progress = totalSecs > 0 ? ((totalSecs - timeLeft) / totalSecs) : 0;

  // --- CLOUD AUTH & DATA SYNC ---
  useEffect(() => {
    if (!auth) {
       setScreen('auth');
       return;
    }
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (e) { console.error("Auth init error:", e); }
    };
    initAuth();

    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser && db) {
         const profileRef = doc(db, 'artifacts', appId, 'users', currentUser.uid, 'profile', 'data');
         const snap = await getDoc(profileRef);
         if (snap.exists()) {
           setScreen('hub'); 
         } else {
           setScreen('auth'); 
         }
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user || !db) return;
    const profileRef = doc(db, 'artifacts', appId, 'users', user.uid, 'profile', 'data');
    const unsubProfile = onSnapshot(profileRef, (snap) => {
       if (snap.exists()) setProfile(snap.data());
    }, (err) => console.error(err));

    const historyRef = collection(db, 'artifacts', appId, 'users', user.uid, 'history');
    const unsubHistory = onSnapshot(historyRef, (snap) => {
       const items = [];
       snap.forEach(doc => items.push({ id: doc.id, ...doc.data() }));
       items.sort((a,b) => b.timestamp - a.timestamp); 
       setHistory(items);
    }, (err) => console.error(err));

    return () => { unsubProfile(); unsubHistory(); }
  }, [user]);

  // --- TIMER ENGINE ---
  useEffect(() => {
    let timer;
    if (isActive && timeLeft > 0) {
      timer = setInterval(() => setTimeLeft(t => t - 1), 1000);
    } else if (isActive && timeLeft === 0) {
      setIsActive(false);
      handleArrival();
    }
    return () => clearInterval(timer);
  }, [isActive, timeLeft]);

  // --- NATIVE FULLSCREEN API WITH CSS FALLBACK ---
  useEffect(() => {
    const handleFullscreenChange = () => {
      if (!document.fullscreenElement) {
        setIsFullscreen(false);
      }
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  const toggleFullscreen = async () => {
    if (!isFullscreen) {
      setIsFullscreen(true); // Trigger CSS Fallback Immediately
      if (document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().catch(err => {
          console.warn("Native fullscreen blocked in iframe. Using immersive CSS fallback.", err);
        });
      }
    } else {
      setIsFullscreen(false);
      if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(err => console.warn(err));
      }
    }
  };

  // --- ACTIONS ---
  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    const alias = pilotName.trim() || 'Traveler';
    if (auth && db && user) {
       const profileRef = doc(db, 'artifacts', appId, 'users', user.uid, 'profile', 'data');
       await setDoc(profileRef, { name: alias, totalMins: 0, totalDist: 0, joinedAt: Date.now() });
    } else {
       setProfile(prev => ({ ...prev, name: alias }));
    }
    setScreen('hub');
  };

  const handleArrival = async () => {
    setScreen('arrival');
    const distCalc = route.dur * (mode === 'plane' ? 12 : mode === 'train' ? 3 : 1);
    
    if (user && db) {
      const historyRef = collection(db, 'artifacts', appId, 'users', user.uid, 'history');
      await addDoc(historyRef, {
        mode, from: route.from, to: route.to, duration: route.dur, distance: distCalc, timestamp: Date.now()
      });
      const profileRef = doc(db, 'artifacts', appId, 'users', user.uid, 'profile', 'data');
      await updateDoc(profileRef, {
         totalMins: increment(route.dur),
         totalDist: increment(distCalc)
      }).catch(async () => {
         await setDoc(profileRef, { name: profile.name, totalMins: route.dur, totalDist: distCalc });
      });
    } else {
      setHistory([{ id: Date.now(), mode, from: route.from, to: route.to, duration: route.dur, distance: distCalc, timestamp: Date.now() }, ...history]);
      setProfile(prev => ({ ...prev, totalMins: prev.totalMins + route.dur, totalDist: prev.totalDist + distCalc }));
    }
  };

  const startJourney = () => { setTotalSecs(route.dur * 60); setTimeLeft(route.dur * 60); setScreen('focus'); setIsActive(true); };
  const proceedToTickets = () => setScreen('setup');
  const confirmAbort = () => { setIsActive(false); setShowAbortModal(false); setScreen('routes'); };
  const fmtTime = (s) => `${Math.floor(s/60).toString().padStart(2,'0')}:${(s%60).toString().padStart(2,'0')}`;
  const fmtHours = (m) => `${Math.floor(m/60)}H ${m%60}M`;

  // --- UI COMPONENTS ---
  const renderControls = () => (
    <div className="absolute top-4 right-4 md:top-10 md:right-10 flex gap-2 md:gap-3 z-50">
      <button onClick={toggleFullscreen} title="Toggle Fullscreen"
        className={`p-2 md:p-3 rounded-full transition-all duration-300 ${isDark ? 'bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700' : 'bg-white text-slate-600 shadow-lg hover:text-slate-900 hover:bg-slate-100'}`}>
        {isFullscreen ? <Minimize size={20} /> : <Maximize size={20} />}
      </button>
      <button onClick={() => setTheme(isDark ? 'light' : 'dark')} title="Toggle Theme"
        className={`p-2 md:p-3 rounded-full transition-all duration-300 ${isDark ? 'bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700' : 'bg-white text-slate-600 shadow-lg hover:text-slate-900 hover:bg-slate-100'}`}>
        {isDark ? <Sun size={20} /> : <Moon size={20} />}
      </button>
    </div>
  );

  const renderMapToggle = () => (
    <div className={`flex items-center gap-2 p-1 rounded-xl mb-6 w-fit mx-auto ${isDark ? 'bg-slate-800 border border-slate-700' : 'bg-slate-100 border border-slate-200'}`}>
      <button onClick={() => setMapStyle('cartoon')} className={`px-4 py-2 rounded-lg font-bold text-xs uppercase tracking-widest transition-all ${mapStyle === 'cartoon' ? (isDark ? 'bg-slate-600 text-white shadow' : 'bg-white shadow text-blue-600') : 'text-slate-500'}`}>Cartoon Map</button>
      <button onClick={() => setMapStyle('real')} className={`px-4 py-2 rounded-lg font-bold text-xs uppercase tracking-widest transition-all ${mapStyle === 'real' ? (isDark ? 'bg-slate-600 text-white shadow' : 'bg-white shadow text-blue-600') : 'text-slate-500'}`}>Real Satellite</button>
    </div>
  );

  const renderAbortModal = () => {
    if (!showAbortModal) return null;
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-slide-up px-4">
        <div className={`p-6 md:p-8 rounded-3xl max-w-sm w-full shadow-2xl ${isDark ? 'bg-slate-900 border border-slate-700 text-white' : 'bg-white border border-slate-200 text-slate-900'}`}>
          <AlertTriangle size={48} className="text-red-500 mb-4 mx-auto" />
          <h3 className="text-xl md:text-2xl font-bold text-center mb-2">Abort Journey?</h3>
          <p className={`text-center mb-6 font-mono text-sm ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Your focus session progress will be lost permanently.</p>
          <div className="flex gap-4">
            <button onClick={() => setShowAbortModal(false)} className={`flex-1 py-3 rounded-xl font-bold transition-colors ${isDark ? 'bg-slate-800 hover:bg-slate-700 text-white' : 'bg-slate-100 hover:bg-slate-200 text-slate-900'}`}>Cancel</button>
            <button onClick={confirmAbort} className="flex-1 py-3 bg-red-600 text-white rounded-xl font-bold hover:bg-red-500 transition-colors">Abort</button>
          </div>
        </div>
      </div>
    );
  };

  // --- SCREEN 0: AUTH (PASSPORT CONTROL) ---
  const renderAuth = () => (
    <div className={`min-h-[100dvh] w-full flex flex-col items-center justify-center p-4 py-16 md:py-24 relative transition-colors duration-500 ${isDark ? 'bg-[#020617]' : 'bg-slate-100'}`}>
       {renderControls()}
       <div className={`w-full max-w-md p-8 md:p-10 rounded-[2rem] md:rounded-[2.5rem] border animate-slide-up shadow-2xl relative overflow-x-hidden ${isDark ? 'bg-slate-900/60 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'}`}>
          <div className="absolute top-0 inset-x-0 h-2 bg-gradient-to-r from-blue-500 via-purple-500 to-emerald-500"></div>
          <div className="text-center mb-8 mt-4">
             <div className="w-16 h-16 md:w-20 md:h-20 mx-auto rounded-full bg-blue-500/10 flex items-center justify-center mb-6">
                <User size={36} className="text-blue-500" />
             </div>
             <h1 className="text-2xl md:text-3xl font-black tracking-tighter font-mono mb-2 uppercase">Passport Control</h1>
             <p className={`text-xs uppercase tracking-widest font-bold ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Identify yourself to begin cloud logging</p>
          </div>
          
          <form onSubmit={handleAuthSubmit} className="flex flex-col gap-6">
             <div>
                <label className={`block text-[10px] font-bold uppercase tracking-widest mb-2 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Traveler Alias</label>
                <input type="text" autoFocus required value={pilotName} onChange={(e) => setPilotName(e.target.value)} placeholder="e.g. Maverick" 
                       className={`w-full p-4 rounded-xl font-mono text-base md:text-lg outline-none border transition-colors ${isDark ? 'bg-slate-950 border-slate-800 focus:border-blue-500 text-white placeholder-slate-700' : 'bg-slate-50 border-slate-300 focus:border-blue-500 text-slate-900 placeholder-slate-400'}`} />
             </div>
             <button type="submit" className="w-full py-4 rounded-xl font-bold uppercase tracking-widest bg-blue-600 text-white hover:bg-blue-500 shadow-[0_0_20px_rgba(37,99,235,0.4)] transition-all">
                Issue Passport
             </button>
          </form>
       </div>
    </div>
  );

  // --- SCREEN 1: HUB ---
  const renderHub = () => (
    <div className={`min-h-[100dvh] w-full flex flex-col p-4 md:p-10 relative overflow-x-hidden transition-colors duration-500 ${isDark ? 'bg-[#020617]' : 'bg-slate-50'}`}>
      <div className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] max-w-[600px] max-h-[600px] rounded-full bg-blue-500/20 blur-[100px] mix-blend-screen pointer-events-none animate-pulse-slow"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[50vw] h-[50vw] max-w-[600px] max-h-[600px] rounded-full bg-purple-500/20 blur-[100px] mix-blend-screen pointer-events-none animate-pulse-slow" style={{ animationDelay: '2s' }}></div>

      {renderControls()}
      <button onClick={() => setScreen('logbook')} className={`absolute top-4 right-20 md:top-10 md:right-40 p-2 md:p-3 rounded-full transition-all duration-300 z-50 flex items-center gap-2 font-bold text-xs uppercase tracking-widest ${isDark ? 'bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700' : 'bg-white text-slate-600 shadow-lg hover:text-slate-900 hover:bg-slate-100'}`}>
        <BookOpen size={16} className="md:w-5 md:h-5" /> <span className="hidden md:inline">Travel Logs</span>
      </button>

      <div className="flex justify-between items-end mb-8 mt-16 md:mt-4 px-2 md:px-10 max-w-7xl mx-auto w-full relative z-10">
        <div>
          <div className={`text-xs md:text-sm font-bold uppercase tracking-[0.3em] mb-2 flex items-center gap-2 ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>
             Welcome Back, {profile.name}
          </div>
          <h1 className={`text-5xl md:text-8xl font-black tracking-tighter font-mono ${isDark ? 'text-white' : 'text-slate-900'}`}>
            ZEN<span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400">ROUTE</span>
          </h1>
          <p className={`tracking-widest uppercase text-xs md:text-sm mt-4 font-semibold ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Immersive Focus Journeys</p>
        </div>
        
        <div className={`hidden lg:flex gap-6 text-right p-6 rounded-[2rem] glass-base border ${isDark ? 'bg-slate-900/50 border-slate-800' : 'bg-white/60 border-slate-200 shadow-xl'}`}>
           <div className="border-r border-current pr-6 opacity-80">
              <div className="text-xs font-bold uppercase tracking-widest mb-2">Total Focused</div>
              <div className={`text-3xl font-mono font-black tracking-tighter ${isDark ? 'text-white' : 'text-slate-900'}`}>{fmtHours(profile.totalMins)}</div>
           </div>
           <div>
              <div className="text-xs font-bold uppercase tracking-widest mb-2">Total Distance</div>
              <div className={`text-3xl font-mono font-black tracking-tighter ${isDark ? 'text-white' : 'text-slate-900'}`}>{profile.totalDist.toLocaleString()} <span className="text-sm text-emerald-500">MI</span></div>
           </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col md:flex-row items-center justify-center gap-6 px-2 md:px-10 max-w-7xl mx-auto w-full relative z-10 pb-16">
        {[
          { id: 'plane', icon: Plane, label: 'Aviation', desc: 'High Altitude Focus', colorText: 'text-blue-500', colorBorder: 'hover:border-blue-500', colorShadow: 'hover:shadow-[0_20px_50px_rgba(59,130,246,0.25)]', bgImg: 'linear-gradient(to bottom, rgba(59,130,246,0.1), transparent)' },
          { id: 'train', icon: Train, label: 'Railway', desc: 'Scenic Parallax Routes', colorText: 'text-purple-500', colorBorder: 'hover:border-purple-500', colorShadow: 'hover:shadow-[0_20px_50px_rgba(168,85,247,0.25)]', bgImg: 'linear-gradient(to bottom, rgba(168,85,247,0.1), transparent)' },
          { id: 'car', icon: Car, label: 'Roadway', desc: 'Dashboard GPS Driving', colorText: 'text-emerald-500', colorBorder: 'hover:border-emerald-500', colorShadow: 'hover:shadow-[0_20px_50px_rgba(16,185,129,0.25)]', bgImg: 'linear-gradient(to bottom, rgba(16,185,129,0.1), transparent)' }
        ].map(m => (
          <button key={m.id} onClick={() => { setMode(m.id); setScreen('routes'); }}
            className={`flex-1 w-full h-[240px] md:h-[500px] glass-base rounded-[2rem] md:rounded-[2.5rem] flex flex-col items-center justify-between p-6 md:p-8 transition-all duration-500 transform hover:-translate-y-2 md:hover:-translate-y-4 group overflow-hidden relative border 
              ${isDark ? 'bg-slate-900/40 border-slate-800 text-white hover:bg-slate-800/80' : 'bg-white/80 border-white text-slate-900 shadow-2xl hover:bg-white'} ${m.colorBorder} ${m.colorShadow}`}>
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" style={{ background: m.bgImg }}></div>
            <div className="w-full flex justify-between items-start z-10">
              <div className={`px-4 py-2 rounded-full text-[10px] md:text-xs font-bold uppercase tracking-widest border ${isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'} ${m.colorText}`}>Select Module</div>
              <Navigation size={20} className={`opacity-0 group-hover:opacity-100 transition-all duration-300 -translate-x-4 group-hover:translate-x-0 ${m.colorText}`} />
            </div>
            <div className={`w-20 h-20 md:w-36 md:h-36 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform duration-500 z-10 ${isDark ? 'bg-slate-950 shadow-[inset_0_0_30px_rgba(0,0,0,0.5)]' : 'bg-slate-50 shadow-inner'}`}>
              <m.icon className={`w-10 h-10 md:w-16 md:h-16 ${m.colorText}`} />
            </div>
            <div className="w-full text-left z-10">
              <h2 className="text-2xl md:text-4xl font-black font-mono uppercase mb-1 md:mb-2 tracking-tight">{m.label}</h2>
              <p className={`uppercase tracking-widest text-[10px] md:text-sm font-bold ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{m.desc}</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );

  // --- SCREEN 1.5: LOGBOOK ---
  const renderLogbook = () => (
    <div className={`min-h-[100dvh] w-full flex flex-col p-4 md:p-10 transition-colors duration-500 ${isDark ? 'bg-slate-950 text-white' : 'bg-slate-100 text-slate-900'}`}>
       {renderControls()}
       <div className="max-w-4xl mx-auto w-full flex flex-col">
          <div className="flex items-center gap-4 md:gap-6 mb-8 mt-16 md:mt-0">
             <button onClick={() => setScreen('hub')} className={`p-2 md:p-3 rounded-xl transition-colors ${isDark ? 'bg-slate-800 hover:bg-slate-700 text-white' : 'bg-white hover:bg-slate-50 text-slate-900 shadow-sm'}`}><ChevronLeft size={24} /></button>
             <div>
                <h2 className="text-2xl md:text-3xl font-mono font-black uppercase tracking-widest">Travel Logs</h2>
                <p className={`text-[10px] md:text-xs font-bold uppercase tracking-widest mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Cloud Synced History</p>
             </div>
          </div>
          
          <div className="space-y-4 pb-20">
             {history.length === 0 ? (
                <div className="text-center py-20 opacity-50 font-mono font-bold uppercase tracking-widest text-sm">No journeys recorded yet.</div>
             ) : history.map(item => (
                <div key={item.id} className={`p-4 md:p-6 rounded-2xl md:rounded-3xl flex items-center justify-between border ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-md'}`}>
                   <div className="flex items-center gap-4 md:gap-6">
                      <div className={`w-10 h-10 md:w-14 md:h-14 shrink-0 rounded-full flex items-center justify-center ${isDark ? 'bg-slate-950' : 'bg-slate-100'} ${item.mode === 'plane' ? 'text-blue-500' : item.mode === 'train' ? 'text-purple-500' : 'text-emerald-500'}`}>
                         {item.mode === 'plane' ? <Plane size={20}/> : item.mode === 'train' ? <Train size={20}/> : <Car size={20}/>}
                      </div>
                      <div>
                         <div className="font-bold text-sm md:text-lg flex items-center flex-wrap">{item.from} <span className="opacity-50 mx-1 md:mx-2">→</span> {item.to}</div>
                         <div className={`text-[10px] md:text-xs font-mono font-bold uppercase tracking-widest mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{new Date(item.timestamp).toLocaleString()}</div>
                      </div>
                   </div>
                   <div className="text-right shrink-0">
                      <div className="text-xl md:text-2xl font-mono font-black">{item.duration} <span className="text-[10px] md:text-sm opacity-50">MIN</span></div>
                      <div className={`text-[10px] md:text-xs font-bold uppercase tracking-widest mt-1 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>{item.distance} MI</div>
                   </div>
                </div>
             ))}
          </div>
       </div>
    </div>
  );

  // --- SCREEN 2: ROUTE SELECTION ---
  const renderRoutes = () => (
    <div className={`min-h-[100dvh] w-full flex flex-col transition-colors duration-500 ${isDark ? 'bg-[#0f172a]' : 'bg-slate-100'}`}>
      {renderControls()}
      <div className={`p-4 md:p-8 pt-20 md:pt-8 flex items-center gap-4 md:gap-6 border-b ${isDark ? 'border-white/5' : 'border-slate-200'}`}>
        <button onClick={() => setScreen('hub')} className={`p-2 md:p-3 glass-base rounded-xl transition-colors ${isDark ? 'bg-slate-800/50 text-white hover:bg-slate-700' : 'bg-white text-slate-900 shadow-sm hover:bg-slate-50'}`}><ChevronLeft size={24} /></button>
        <h2 className={`text-xl md:text-3xl font-mono font-bold uppercase tracking-widest ${isDark ? 'text-white' : 'text-slate-900'}`}>Select {mode} Route</h2>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6 p-4 md:p-10 pb-20">
        {CATALOG[mode].map(r => (
          <button key={r.id} onClick={() => { setRoute(r); setSeat(null); setScreen('seats'); }}
            className={`text-left glass-base p-6 md:p-8 rounded-2xl md:rounded-3xl transition-all border group flex flex-col h-48 md:h-64 relative overflow-hidden 
              ${isDark ? 'bg-slate-900/40 border-slate-700 hover:border-blue-500 hover:bg-slate-800 text-white' : 'bg-white border-slate-200 hover:border-blue-500 hover:shadow-xl text-slate-900'}`}>
            <div className="absolute inset-0 opacity-10 group-hover:opacity-20 transition-opacity">
              <svg width="100%" height="100%" viewBox="0 0 1000 500" preserveAspectRatio="none"><path d={`M ${r.p1[0]} ${r.p1[1]} Q ${500} ${100} ${r.p2[0]} ${r.p2[1]}`} fill="none" stroke="currentColor" strokeWidth="4" strokeDasharray="10 10"/></svg>
            </div>
            <div className="relative z-10 flex justify-between items-start mb-auto">
              <div className="bg-blue-500/10 text-blue-500 px-3 py-1 rounded font-mono text-[10px] md:text-xs font-bold border border-blue-500/30">{r.no}</div>
              <div className="flex items-center gap-1 font-bold text-sm md:text-base"><Clock size={14}/> {r.dur}m</div>
            </div>
            <div className="relative z-10">
              <h3 className="text-xl md:text-2xl font-bold mb-2 md:mb-4">{r.name}</h3>
              <div className={`flex items-center text-[10px] md:text-sm font-mono justify-between ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                <span className="font-bold">{r.from}</span><Navigation size={14} className="rotate-90 opacity-50 mx-2" /><span className="font-bold">{r.to}</span>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );

  // --- SCREEN 3: SEAT SELECTION ---
  const renderSeats = () => {
    const SeatNode = ({ id, type, label }) => {
      const isTaken = TAKEN_SEATS.includes(id);
      const isSelected = seat?.id === id;
      const statusClass = isTaken ? 'seat-taken' : isSelected ? 'seat-selected' : 'seat-available';
      return (
        <div onClick={() => !isTaken && setSeat({ id, type })} className={`w-10 h-12 md:w-12 md:h-14 rounded-t-lg md:rounded-t-xl rounded-b flex items-center justify-center font-mono text-[10px] md:text-xs font-bold seat-base shrink-0 ${statusClass}`}>
          {label || id}
        </div>
      );
    };

    return (
      <div className={`min-h-[100dvh] w-full flex flex-col transition-colors duration-500 ${isDark ? 'bg-slate-900 text-white' : 'bg-slate-200 text-slate-900'}`}>
        <div className={`p-4 md:p-8 pt-20 md:pt-8 flex flex-col md:flex-row md:justify-between items-start md:items-center border-b gap-4 ${isDark ? 'bg-slate-950 border-white/5' : 'bg-white border-slate-300'}`}>
          <div className="flex items-center gap-4 md:gap-6 w-full md:w-auto">
             <button onClick={() => setScreen('routes')} className={`p-2 md:p-3 rounded-xl transition-colors ${isDark ? 'bg-slate-800 hover:bg-slate-700' : 'bg-slate-100 hover:bg-slate-200'}`}><ChevronLeft size={24} /></button>
             <div>
               <h2 className="text-xl md:text-3xl font-mono font-bold uppercase tracking-widest">Select Position</h2>
               <p className={`text-[10px] md:text-sm mt-1 font-mono uppercase tracking-widest ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{route.name} | {route.dur} Mins</p>
             </div>
          </div>
          <button disabled={!seat} onClick={proceedToTickets} className={`w-full md:w-auto px-6 py-3 md:px-8 md:py-4 rounded-xl font-bold text-sm md:text-base uppercase tracking-widest transition-all ${seat ? 'bg-blue-600 text-white hover:bg-blue-500 shadow-[0_0_20px_rgba(37,99,235,0.4)]' : 'bg-slate-700 text-slate-500 cursor-not-allowed opacity-50'}`}>
            {seat ? `Confirm ${seat.id}` : 'Select a Seat'}
          </button>
        </div>

        <div className="w-full overflow-x-auto pb-20">
          <div className="p-4 md:p-10 flex justify-center items-start min-w-[max-content]">
            {mode === 'plane' && (
              <div className={`p-6 md:p-10 rounded-[40px] md:rounded-[60px] border-4 md:border-8 shadow-2xl flex flex-col items-center gap-4 md:gap-6 ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-300'}`}>
                <div className={`w-24 h-12 md:w-32 md:h-16 rounded-t-full mb-4 md:mb-8 border-b-4 flex items-center justify-center text-[10px] md:text-xs font-bold uppercase tracking-widest ${isDark ? 'bg-slate-700 border-slate-600 text-slate-400' : 'bg-slate-200 border-slate-300 text-slate-500'}`}>Cockpit</div>
                {[1,2,3,4,5,6].map(row => (
                  <div key={row} className="flex gap-4 md:gap-8 items-center">
                    <div className="flex gap-1 md:gap-2"><SeatNode id={`${row}A`} type="Window" /><SeatNode id={`${row}B`} type="Middle" /><SeatNode id={`${row}C`} type="Aisle" /></div>
                    <div className={`w-6 md:w-8 text-center font-mono text-xs md:text-sm font-bold opacity-30`}>{row}</div>
                    <div className="flex gap-1 md:gap-2"><SeatNode id={`${row}D`} type="Aisle" /><SeatNode id={`${row}E`} type="Middle" /><SeatNode id={`${row}F`} type="Window" /></div>
                  </div>
                ))}
              </div>
            )}

            {mode === 'train' && (
              <div className={`p-6 md:p-10 rounded-[20px] md:rounded-[30px] border-x-4 md:border-x-8 shadow-2xl flex flex-col gap-8 md:gap-12 w-full max-w-2xl ${isDark ? 'bg-slate-800 border-slate-600' : 'bg-white border-slate-400'}`}>
                 {[1,2,3].map(group => (
                   <div key={group} className="flex flex-col gap-3 md:gap-4">
                      <div className="flex justify-between px-2 md:px-8">
                         <div className="flex gap-1 md:gap-2"><SeatNode id={`${group}A`} type="Window" /><SeatNode id={`${group}B`} type="Aisle" /></div>
                         <div className="flex gap-1 md:gap-2"><SeatNode id={`${group}C`} type="Aisle" /><SeatNode id={`${group}D`} type="Window" /></div>
                      </div>
                      <div className={`w-full h-8 md:h-12 rounded-md md:rounded-lg flex items-center justify-center font-mono text-[10px] md:text-xs font-bold tracking-[0.2em] md:tracking-[0.3em] opacity-80 ${isDark ? 'bg-amber-900/40 text-amber-500' : 'bg-amber-100 text-amber-800'}`}>TABLE</div>
                      <div className="flex justify-between px-2 md:px-8">
                         <div className="flex gap-1 md:gap-2"><SeatNode id={`${group}E`} type="Window" /><SeatNode id={`${group}F`} type="Aisle" /></div>
                         <div className="flex gap-1 md:gap-2"><SeatNode id={`${group}G`} type="Aisle" /><SeatNode id={`${group}H`} type="Window" /></div>
                      </div>
                   </div>
                 ))}
              </div>
            )}

            {mode === 'car' && (
              <div className={`p-8 md:p-12 rounded-[40px] md:rounded-[50px] border-4 md:border-8 shadow-2xl flex flex-col items-center gap-6 md:gap-8 w-[320px] md:w-full md:max-w-lg relative ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-300'}`}>
                 <div className={`absolute top-6 left-10 md:top-10 md:left-16 w-12 h-12 md:w-16 md:h-16 rounded-full border-4 flex items-center justify-center ${isDark ? 'border-slate-600' : 'border-slate-300'}`}><div className="w-6 md:w-8 h-1 md:h-2 bg-current rounded"></div></div>
                 <div className={`w-full h-16 md:h-24 rounded-t-2xl md:rounded-t-3xl mb-4 md:mb-8 flex items-end justify-center pb-2 font-mono text-[10px] md:text-xs font-bold tracking-widest ${isDark ? 'bg-slate-900 text-slate-500' : 'bg-slate-200 text-slate-400'}`}>Dashboard</div>
                 <div className="flex gap-12 md:gap-24 w-full justify-center"><SeatNode id="Driver" label="DRV" type="Control" /><SeatNode id="Passenger" label="PASS" type="Nav" /></div>
                 <div className="w-full h-1 md:h-2 rounded-full my-2 md:my-4 opacity-20 bg-current"></div>
                 <div className="flex gap-4 md:gap-6 w-full justify-center"><SeatNode id="Back Left" label="BL" type="Window" /><SeatNode id="Back Mid" label="BM" type="Middle" /><SeatNode id="Back Right" label="BR" type="Window" /></div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  // --- SCREEN 4: SETUP (TICKETS & MAP TOGGLE) ---
  const renderSetup = () => {
    if (mode === 'plane') {
      return (
        <div className="min-h-[100dvh] w-full flex flex-col items-center justify-center p-4 py-20 bg-[radial-gradient(circle_at_center,_#1e293b,_#020617)] relative">
          <button onClick={() => setScreen('seats')} className="absolute top-4 left-4 md:top-10 md:left-10 p-2 md:p-3 bg-white/10 text-white rounded-xl hover:bg-white/20"><ChevronLeft size={24} /></button>
          <div className="w-full max-w-4xl plane-ticket flex flex-col md:flex-row animate-slide-up mt-10 md:mt-0">
            <div className="flex-1 p-6 md:p-12 border-b-2 md:border-b-0 md:border-r-2 border-dashed border-slate-300 relative rounded-t-[20px] md:rounded-l-[20px] md:rounded-tr-none">
              <div className="flex justify-between items-center mb-6 md:mb-10"><div className="font-bold uppercase tracking-widest text-blue-600 flex items-center gap-2"><Plane/> Zen Airlines</div><div className="font-mono text-[10px] md:text-sm text-slate-400 font-bold">BOARDING PASS</div></div>
              <div className="flex justify-between items-end mb-8 md:mb-12 border-b-2 border-slate-100 pb-6 md:pb-8">
                <div><div className="text-4xl md:text-7xl font-light">{route.from}</div></div>
                <div className="text-center px-2 md:px-8"><div className="text-[10px] md:text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">{route.dur} Mins</div><Plane size={24} className="md:w-8 md:h-8 text-slate-300 rotate-90" /></div>
                <div className="text-right"><div className="text-4xl md:text-7xl font-light">{route.to}</div></div>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 font-mono text-xs md:text-sm">
                <div><div className="text-slate-400 text-[10px] md:text-xs mb-1">PASSENGER</div><div className="font-bold truncate">{profile.name.toUpperCase()}</div></div>
                <div><div className="text-slate-400 text-[10px] md:text-xs mb-1">FLIGHT</div><div className="font-bold">{route.no}</div></div>
                <div><div className="text-slate-400 text-[10px] md:text-xs mb-1">SEAT</div><div className="font-bold text-blue-600 text-lg md:text-xl">{seat?.id}</div></div>
                <div><div className="text-slate-400 text-[10px] md:text-xs mb-1">CLASS</div><div className="font-bold uppercase">{seat?.type}</div></div>
              </div>
            </div>
            <div className="w-full md:w-72 bg-slate-50 p-6 md:p-8 flex flex-col justify-between rounded-b-[20px] md:rounded-r-[20px] md:rounded-bl-none">
              <div>
                <div className="barcode h-12 md:h-16 w-full mb-6 opacity-60"></div>
                <div className="grid grid-cols-2 md:grid-cols-1 gap-2">
                   <div className="font-mono text-xs md:text-sm mb-2 md:mb-4"><span className="text-slate-400">FLIGHT:</span> {route.no}</div>
                   <div className="font-mono text-xs md:text-sm mb-2 md:mb-4"><span className="text-slate-400">DEST:</span> {route.to}</div>
                </div>
                <div className="font-mono text-lg md:text-xl text-blue-600 font-bold mb-6"><span className="text-slate-400 text-xs md:text-sm">SEAT:</span> {seat?.id}</div>
              </div>
              {renderMapToggle()}
              <button onClick={startJourney} className="w-full py-4 bg-blue-600 text-white rounded-xl font-bold uppercase tracking-widest text-sm hover:bg-blue-500 shadow-lg mt-auto">Scan & Board</button>
            </div>
          </div>
        </div>
      );
    }
    
    if (mode === 'train') {
      return (
         <div className="min-h-[100dvh] w-full flex flex-col items-center justify-center p-4 py-20 bg-[url('https://www.transparenttextures.com/patterns/wood-pattern.png')] bg-[#292524] relative">
          <button onClick={() => setScreen('seats')} className="absolute top-4 left-4 md:top-10 md:left-10 p-2 md:p-3 bg-black/40 text-white rounded-xl hover:bg-black/60"><ChevronLeft size={24} /></button>
          <div className="train-ticket w-full max-w-2xl p-6 md:p-12 flex flex-col animate-slide-up bg-[url('https://www.transparenttextures.com/patterns/cardboard-flat.png')] mt-10 md:mt-0">
            <div className="flex justify-between items-start border-b-2 border-[#b45309] pb-4 md:pb-6 mb-6 md:mb-8">
              <div><h2 className="text-2xl md:text-4xl font-black uppercase tracking-[0.1em] text-[#451a03]">{route.name}</h2><div className="font-mono text-[10px] md:text-sm mt-1 md:mt-2 font-bold tracking-widest text-[#78350f]">NATIONAL RAILWAY PASS</div></div>
              <Train size={36} className="md:w-12 md:h-12 text-[#b45309] opacity-80 shrink-0 ml-4" />
            </div>
            <div className="flex justify-between items-center text-3xl md:text-5xl font-mono font-bold mb-8 md:mb-10 text-[#451a03]">
               <span className="truncate">{route.from}</span> <span className="text-[#d97706] px-2 md:px-4">→</span> <span className="truncate">{route.to}</span>
            </div>
            <div className="grid grid-cols-3 gap-2 md:gap-4 border-t-2 border-[#b45309] pt-4 md:pt-6 mb-6 md:mb-8">
              <div><div className="text-[10px] md:text-xs uppercase font-bold text-[#92400e]">Passenger</div><div className="font-mono text-sm md:text-lg font-bold truncate">{profile.name.toUpperCase()}</div></div>
              <div><div className="text-[10px] md:text-xs uppercase font-bold text-[#92400e]">Duration</div><div className="font-mono text-sm md:text-xl font-bold">{route.dur} Mins</div></div>
              <div><div className="text-[10px] md:text-xs uppercase font-bold text-[#92400e]">Seat</div><div className="font-mono text-sm md:text-xl font-bold">{seat?.id}</div></div>
            </div>
            {renderMapToggle()}
            <button onClick={startJourney} className="w-full py-3 md:py-4 text-xs md:text-base bg-[#451a03] text-[#fcd34d] rounded font-bold uppercase tracking-[0.2em] hover:bg-[#78350f] transition-colors border-2 border-[#fcd34d] shadow-xl">Punch Ticket</button>
          </div>
        </div>
      );
    }

    return (
      <div className="min-h-[100dvh] w-full flex flex-col items-center justify-center p-4 py-20 bg-slate-950 relative overflow-x-hidden">
        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle at 50% -20%, #10b981 0%, transparent 50%)' }}></div>
        <button onClick={() => setScreen('seats')} className="absolute top-4 left-4 md:top-10 md:left-10 p-2 md:p-3 bg-white/10 text-white rounded-xl hover:bg-white/20 z-20"><ChevronLeft size={24} /></button>
        <div className="w-full max-w-md bg-slate-900 rounded-[2rem] md:rounded-[40px] p-6 md:p-10 text-center animate-slide-up border-2 border-slate-800 shadow-[0_0_100px_rgba(16,185,129,0.1)] relative z-10 flex flex-col items-center mt-10 md:mt-0">
          <div className="w-24 h-24 md:w-32 md:h-32 rounded-full border-4 border-emerald-500/30 flex items-center justify-center mb-6 md:mb-8 bg-slate-950 shadow-[inset_0_0_20px_rgba(16,185,129,0.2)]"><Fingerprint size={40} className="md:w-[50px] md:h-[50px] text-emerald-500" /></div>
          <h2 className="text-2xl md:text-3xl font-bold font-mono uppercase mb-2 text-white">Security Cleared</h2>
          <div className="text-emerald-500 font-mono font-bold tracking-widest uppercase mb-6 text-[10px] md:text-sm">Welcome, {profile.name}</div>
          <div className="w-full bg-slate-950 p-4 md:p-6 rounded-xl md:rounded-2xl border border-slate-800 mb-6 text-left">
            <div className="text-[10px] md:text-xs text-slate-500 uppercase tracking-widest mb-1 font-bold">Route Configured</div>
            <div className="font-mono text-sm md:text-lg text-white mb-4">{route.from} to {route.to}</div>
            <div className="flex justify-between items-center border-t border-slate-800 pt-4">
              <span className="text-[10px] md:text-xs text-slate-500 uppercase tracking-widest font-bold">Est Travel Time</span><span className="font-mono font-bold text-emerald-400 text-sm">{route.dur} MIN</span>
            </div>
          </div>
          {renderMapToggle()}
          <button onClick={startJourney} className="w-full py-4 md:py-6 text-sm md:text-base bg-emerald-600 text-white rounded-xl md:rounded-2xl font-bold uppercase tracking-widest hover:bg-emerald-500 shadow-[0_0_30px_rgba(16,185,129,0.4)] transition-all flex justify-center items-center gap-2 md:gap-3">
             <Power size={20} /> Engine Start
          </button>
        </div>
      </div>
    );
  };

  // --- SCREEN 5: FOCUS (DYNAMIC MAPS) ---
  const renderFocus = () => {
    const cpX = (route.p1[0] + route.p2[0]) / 2;
    const cpY = Math.min(route.p1[1], route.p2[1]) - 150;
    const pathD = `M ${route.p1[0]} ${route.p1[1]} Q ${cpX} ${cpY} ${route.p2[0]} ${route.p2[1]}`;
    const trainPathD = `M ${route.p1[0]} ${route.p1[1]} L ${route.p2[0]} ${route.p2[1]}`;

    const t = progress;
    const planeX = Math.pow(1 - t, 2) * route.p1[0] + 2 * (1 - t) * t * cpX + Math.pow(t, 2) * route.p2[0];
    const planeY = Math.pow(1 - t, 2) * route.p1[1] + 2 * (1 - t) * t * cpY + Math.pow(t, 2) * route.p2[1];
    const dX = 2 * (1 - t) * (cpX - route.p1[0]) + 2 * t * (route.p2[0] - cpX);
    const dY = 2 * (1 - t) * (cpY - route.p1[1]) + 2 * t * (route.p2[1] - cpY);
    const planeAngle = (Math.atan2(dY, dX) * 180) / Math.PI;

    if (mode === 'plane') {
      return (
        <div className="min-h-[100dvh] w-full flex items-center justify-center p-2 md:p-8 relative overflow-hidden bg-black">
          <DynamicBackground progress={progress} mode="plane" />
          <div className={`flex flex-col z-10 transition-all duration-500 ${isFullscreen ? 'fixed inset-0 z-[100] bg-[#111] p-0 border-0 rounded-none' : 'flex-1 w-full max-w-6xl min-h-[500px] ife-hardware my-auto'}`}>
            <div className={`ife-screen flex-1 flex flex-col ${isFullscreen ? 'rounded-none' : ''}`}>
              <div className="ife-glare"></div>
              <div className="bg-[#0f172a] h-10 md:h-12 flex items-center justify-between px-3 md:px-6 border-b border-white/10 z-10 relative">
                <div className="flex items-center gap-2 md:gap-4 text-[10px] md:text-xs font-mono font-bold text-slate-400">
                  <Monitor size={12} className="md:w-[14px] md:h-[14px]"/> <span className="hidden sm:inline">ZEN FLIGHT SYSTEM v4.2</span>
                  <span className="bg-slate-800 px-2 py-1 rounded ml-1 md:ml-4">SEAT: {seat?.id}</span>
                </div>
                <div className="flex items-center gap-2 md:gap-4">
                  <button onClick={toggleFullscreen} className="text-slate-400 hover:text-white transition-colors cursor-pointer" title="Fullscreen"><Maximize size={14}/></button>
                  <button onClick={() => setShowAbortModal(true)} className="text-red-500 hover:text-red-400 flex items-center gap-1 bg-red-500/10 px-2 rounded cursor-pointer text-[10px] md:text-xs py-1"><XSquare size={12}/> ABORT</button>
                </div>
              </div>

              <div className={`flex-1 relative overflow-hidden ${mapStyle === 'cartoon' ? 'bg-[#082f49]' : 'bg-black'}`}>
                {mapStyle === 'real' ? (
                  <RealMapOverlay route={route} progress={progress} mode="plane" isDark={isDark} isFullscreen={isFullscreen} />
                ) : (
                  <>
                    <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.2) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.2) 1px, transparent 1px)', backgroundSize: '50px 50px' }}></div>
                    <svg className="absolute w-full h-full" viewBox="0 0 1000 500" preserveAspectRatio="xMidYMid slice">
                      <path d={pathD} fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="4" strokeDasharray="10 10" />
                      <path d={pathD} fill="none" stroke="#38bdf8" strokeWidth="6" pathLength="100" style={{ strokeDasharray: 100, strokeDashoffset: 100 - (progress * 100), transition: 'stroke-dashoffset 1s linear' }} />
                      <circle cx={route.p1[0]} cy={route.p1[1]} r="8" fill="white" />
                      <circle cx={route.p2[0]} cy={route.p2[1]} r="8" fill="#38bdf8" className="animate-pulse-slow" />
                      <text x={route.p1[0]} y={route.p1[1]+25} fill="white" fontSize="16" fontFamily="monospace" textAnchor="middle">{route.from}</text>
                      <text x={route.p2[0]} y={route.p2[1]+25} fill="#38bdf8" fontSize="16" fontFamily="monospace" textAnchor="middle">{route.to}</text>
                      <g style={{ transform: `translate(${planeX}px, ${planeY}px)`, transition: 'transform 1s linear' }}><Plane size={40} className="text-white fill-white drop-shadow-[0_0_10px_rgba(56,189,248,0.8)]" style={{ transform: `translate(-20px, -20px) rotate(${planeAngle + 45}deg)` }} /></g>
                    </svg>
                  </>
                )}
                <div className="absolute bottom-0 left-0 right-0 h-24 md:h-32 bg-gradient-to-t from-[#020617] to-transparent flex items-end justify-between p-4 md:p-8 z-10">
                  <div><div className="text-[8px] md:text-[10px] text-sky-400 uppercase tracking-[0.2em] font-bold mb-1">Time to Dest</div><div className="text-3xl md:text-5xl font-mono font-bold text-white drop-shadow-lg">{fmtTime(timeLeft)}</div></div>
                  <div className="text-right"><div className="text-[8px] md:text-[10px] text-sky-400 uppercase tracking-[0.2em] font-bold mb-1">Altitude</div><div className="text-xl md:text-3xl font-mono font-bold text-white">35,000 <span className="text-[10px] md:text-sm text-sky-400">FT</span></div></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (mode === 'train') {
      return (
        <div className="min-h-[100dvh] w-full flex items-center justify-center p-2 md:p-8 relative overflow-hidden bg-black">
           <div className="absolute top-0 inset-x-0 h-[60%]"><DynamicBackground progress={progress} mode="train" /></div>
           <div className="absolute bottom-0 inset-x-0 h-[40%] bg-gradient-to-b from-[#1c1917] to-[#0c0a09] border-t-4 md:border-t-8 border-slate-900 shadow-[inset_0_20px_50px_rgba(0,0,0,0.8)]"></div>
           <div className={`flex flex-col overflow-hidden relative z-10 transition-all duration-500 shadow-[0_20px_60px_rgba(0,0,0,0.9)] ${isFullscreen ? 'fixed inset-0 z-[100] bg-[#e2e8f0] border-0 rounded-none' : 'flex-1 w-full max-w-5xl min-h-[500px] train-tablet my-auto'}`}>
             <div className="bg-[#f8fafc] h-12 md:h-14 flex justify-between items-center px-4 md:px-8 border-b border-slate-200">
               <div className="font-bold text-slate-800 tracking-widest text-xs md:text-base truncate mr-2">{route.name} <span className="hidden sm:inline text-[10px] md:text-xs text-slate-400 ml-2 md:ml-4 font-mono">SEAT {seat?.id}</span></div>
               <div className="flex items-center gap-2 md:gap-4 shrink-0">
                 <button onClick={toggleFullscreen} className="text-slate-400 hover:text-slate-600 transition-colors cursor-pointer" title="Fullscreen"><Maximize size={14} className="md:w-4 md:h-4" /></button>
                 <button onClick={() => setShowAbortModal(true)} className="text-red-600 font-bold text-[10px] md:text-sm uppercase flex items-center gap-1 hover:bg-red-50 p-1 md:p-2 rounded cursor-pointer"><AlertTriangle size={14} className="md:w-4 md:h-4"/> Stop</button>
               </div>
             </div>
             <div className="flex-1 flex flex-col">
               <div className={`flex-1 relative ${mapStyle === 'cartoon' ? 'bg-slate-100' : 'bg-slate-800'}`}>
                  {mapStyle === 'real' ? (
                    <RealMapOverlay route={route} progress={progress} mode="train" isDark={isDark} isFullscreen={isFullscreen} />
                  ) : (
                    <svg className="absolute w-full h-full" viewBox="0 0 1000 500" preserveAspectRatio="xMidYMid slice">
                      <path d="M 0 300 Q 250 200 500 350 T 1000 250" fill="none" stroke="#cbd5e1" strokeWidth="2" />
                      <path d="M 0 400 Q 300 450 600 350 T 1000 450" fill="none" stroke="#cbd5e1" strokeWidth="2" />
                      <path d={trainPathD} fill="none" stroke="#cbd5e1" strokeWidth="12" />
                      <path d={trainPathD} fill="none" stroke="#64748b" strokeWidth="12" strokeDasharray="10 10" />
                      <path d={trainPathD} fill="none" stroke="#8b5cf6" strokeWidth="8" pathLength="100" style={{ strokeDasharray: 100, strokeDashoffset: 100 - (progress * 100), transition: 'stroke-dashoffset 1s linear' }} />
                      <circle cx={route.p1[0]} cy={route.p1[1]} r="12" fill="white" stroke="#64748b" strokeWidth="4" />
                      <circle cx={route.p2[0]} cy={route.p2[1]} r="12" fill="white" stroke="#8b5cf6" strokeWidth="4" />
                      <text x={route.p1[0]} y={route.p1[1]-25} fill="#334155" fontSize="20" fontWeight="bold" textAnchor="middle">{route.from}</text>
                      <text x={route.p2[0]} y={route.p2[1]-25} fill="#8b5cf6" fontSize="20" fontWeight="bold" textAnchor="middle">{route.to}</text>
                      <g style={{ transform: `translate(${route.p1[0] + (route.p2[0] - route.p1[0]) * progress}px, ${route.p1[1] + (route.p2[1] - route.p1[1]) * progress}px)`, transition: 'transform 1s linear' }}><circle cx="0" cy="0" r="16" fill="#8b5cf6" className="animate-pulse-slow" /><Train size={20} className="text-white transform -translate-x-2.5 -translate-y-2.5" /></g>
                    </svg>
                  )}
               </div>
               <div className="h-24 md:h-1/3 bg-white border-t border-slate-200 flex flex-row items-center justify-around px-4 md:px-10 py-2">
                 <div className="text-center"><div className="text-slate-400 text-[8px] md:text-xs font-bold uppercase tracking-widest mb-1 md:mb-2">Arrival In</div><div className="text-3xl md:text-6xl font-mono font-bold text-slate-800">{fmtTime(timeLeft)}</div></div>
                 <div className="w-px h-12 md:h-24 bg-slate-200"></div>
                 <div className="text-center"><div className="text-slate-400 text-[8px] md:text-xs font-bold uppercase tracking-widest mb-1 md:mb-2">Current Speed</div><div className="text-xl md:text-4xl font-mono font-bold text-slate-800">124 <span className="text-xs md:text-lg text-slate-400">KM/H</span></div></div>
               </div>
             </div>
           </div>
        </div>
      );
    }

    return (
      <div className="min-h-[100dvh] w-full flex items-center justify-center p-2 md:p-10 relative overflow-hidden bg-black">
        <div className="absolute top-0 inset-x-0 h-[75%]"><DynamicBackground progress={progress} mode="car" /></div>
        <div className="absolute bottom-0 inset-x-0 h-[25%] bg-gradient-to-b from-[#020617] to-black border-t-4 border-[#1e293b] shadow-[0_-20px_50px_rgba(0,0,0,0.8)]"></div>

        <div className={`flex flex-col z-10 relative bg-black transition-all duration-500 ${isFullscreen ? 'fixed inset-0 z-[100] border-0 rounded-none translate-y-0' : 'flex-1 w-full max-w-4xl min-h-[500px] gps-screen translate-y-2 md:translate-y-4 shadow-[0_-10px_60px_rgba(0,0,0,0.8)] border-4 border-[#1e293b] my-auto'}`}>
          <div className="h-10 md:h-14 bg-slate-900 border-b border-slate-800 flex justify-between items-center px-4 md:px-6 text-emerald-500 z-30">
            <div className="font-mono text-[10px] md:text-sm font-bold flex items-center gap-1 md:gap-2"><Navigation size={14} className="md:w-4 md:h-4"/> AUTO-NAV <span className="hidden sm:inline text-slate-500 ml-2 font-normal">[{seat?.id}]</span></div>
            <div className="flex items-center gap-2 md:gap-4">
              <button onClick={toggleFullscreen} className="text-slate-500 hover:text-emerald-500 transition-colors cursor-pointer" title="Fullscreen"><Maximize size={14} className="md:w-4 md:h-4"/></button>
              <button onClick={() => setShowAbortModal(true)} className="text-slate-500 hover:text-red-500 font-bold text-[10px] md:text-sm uppercase cursor-pointer transition-colors">End Route</button>
            </div>
          </div>
          
          <div className={`flex-1 relative ${mapStyle === 'cartoon' ? 'bg-[#064e3b]' : 'bg-[#1c1917]'}`}>
             <div className="absolute top-[-50%] left-[-50%] w-[200%] h-[200%] bg-gradient-to-br from-white/5 to-transparent rotate-[30deg] pointer-events-none z-20"></div>

             {mapStyle === 'real' ? (
                <div className="absolute w-[200%] h-[200%] left-[-50%] top-[-50%] z-0" style={{ transform: 'perspective(800px) rotateX(55deg)', transformOrigin: 'center' }}>
                   <RealMapOverlay route={route} progress={progress} mode="car" isDark={isDark} isFullscreen={isFullscreen} />
                </div>
             ) : (
                <div className="absolute w-[200%] h-[200%] left-[-50%] top-[-50%] z-0 bg-[#064e3b]" style={{ transform: 'perspective(800px) rotateX(60deg)', transformOrigin: 'center' }}>
                  <div className="absolute inset-0" style={{ backgroundImage: 'linear-gradient(rgba(16,185,129,0.3) 2px, transparent 2px), linear-gradient(90deg, rgba(16,185,129,0.3) 2px, transparent 2px)', backgroundSize: '100px 100px', animation: 'slideUp 1.5s linear infinite' }}></div>
                  <div className="absolute top-0 bottom-0 left-1/2 w-40 md:w-64 -translate-x-1/2 bg-slate-900 border-l-[8px] md:border-l-[12px] border-r-[8px] md:border-r-[12px] border-slate-500 shadow-[0_0_80px_rgba(0,0,0,1)] flex justify-center">
                     <div className="w-2 md:w-4 h-full opacity-90" style={{ backgroundImage: 'repeating-linear-gradient(180deg, transparent, transparent 80px, #eab308 80px, #eab308 160px)', animation: 'slideUp 0.6s linear infinite' }}></div>
                  </div>
                </div>
             )}

             <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none z-30">
               <div className="text-emerald-300 text-[10px] md:text-sm font-mono font-bold uppercase tracking-[0.3em] mb-2 md:mb-4 text-center bg-slate-900/80 px-4 md:px-8 py-2 md:py-3 rounded-full border border-emerald-500/30 backdrop-blur shadow-[0_0_30px_rgba(16,185,129,0.2)]">
                 Next Turn: {route.to}
               </div>
               <div className="text-6xl md:text-9xl font-mono font-black text-white drop-shadow-[0_10px_30px_rgba(0,0,0,0.8)]">{fmtTime(timeLeft)}</div>
             </div>

             <div className="absolute bottom-0 inset-x-0 h-20 md:h-28 bg-slate-900/95 backdrop-blur-xl border-t-2 border-slate-800 flex justify-between items-center px-4 md:px-10 z-40">
               <div className="text-emerald-500 font-mono w-1/4">
                 <div className="text-[8px] md:text-[10px] uppercase tracking-widest mb-1 opacity-60">Speed</div>
                 <div className="text-lg md:text-3xl font-bold text-white">65 <span className="text-[10px] md:text-sm text-emerald-500 hidden sm:inline">MPH</span></div>
               </div>
               <div className="w-1/2 px-2 md:px-8">
                  <div className="flex justify-between text-[8px] md:text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest mb-1 md:mb-2">
                     <span className="truncate pr-2">{route.from}</span><span className="truncate pl-2">{route.to}</span>
                  </div>
                  <div className="w-full h-2 md:h-3 bg-slate-800 rounded-full overflow-hidden shadow-inner">
                    <div className="h-full bg-emerald-500 transition-all duration-1000 shadow-[0_0_10px_#10b981]" style={{width: `${progress*100}%`}}></div>
                  </div>
               </div>
               <div className="text-emerald-500 font-mono text-right w-1/4">
                 <div className="text-[8px] md:text-[10px] uppercase tracking-widest mb-1 opacity-60">Rem.</div>
                 <div className="text-lg md:text-3xl font-bold text-white">{Math.ceil(route.dur * (1-progress))} <span className="text-[10px] md:text-sm text-emerald-500 hidden sm:inline">MI</span></div>
               </div>
             </div>

             <div className="absolute top-4 right-4 md:top-6 md:right-6 w-10 h-14 md:w-16 md:h-20 bg-white rounded-md md:rounded-lg border-2 md:border-4 border-slate-900 z-30 flex flex-col items-center justify-center shadow-2xl">
               <div className="text-[6px] md:text-[8px] font-black uppercase text-slate-900 tracking-tighter">Speed</div>
               <div className="text-[6px] md:text-[8px] font-black uppercase text-slate-900 tracking-tighter">Limit</div>
               <div className="text-lg md:text-2xl font-black text-slate-900 leading-none mt-1">65</div>
             </div>
          </div>
        </div>
      </div>
    );
  };

  // --- SCREEN 6: ARRIVAL ---
  const renderArrival = () => (
    <div className={`min-h-[100dvh] w-full flex flex-col items-center justify-center p-4 py-20 relative transition-colors duration-500 ${isDark ? 'bg-slate-950 text-white' : 'bg-white text-slate-900'}`}>
      <div className={`absolute inset-0 opacity-[0.03] ${isDark ? 'bg-white' : 'bg-black'}`} style={{ maskImage: 'repeating-linear-gradient(45deg, transparent, transparent 20px, black 20px, black 40px)' }}></div>
      <div className="relative z-10 text-center flex flex-col items-center animate-slide-up">
        <div className={`w-48 h-48 md:w-64 md:h-64 border-4 md:border-8 rounded-full flex flex-col items-center justify-center mb-8 md:mb-10 transform -rotate-12 p-4 ${isDark ? 'border-white text-white' : 'border-slate-900 text-slate-900'}`}>
           <div className={`absolute inset-2 border-2 md:border-4 border-dashed rounded-full ${isDark ? 'border-white' : 'border-slate-900'}`}></div>
           <Award className="w-12 h-12 md:w-16 md:h-16 mb-2" />
           <div className="font-black text-2xl md:text-4xl uppercase tracking-tighter">{route.to}</div>
           <div className={`font-bold text-[10px] md:text-sm uppercase tracking-widest mt-2 border-t-2 md:border-t-4 pt-2 ${isDark ? 'border-white' : 'border-slate-900'}`}>{route.dur} MINS LOGGED</div>
        </div>
        <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tight mb-2 md:mb-4">Journey Complete</h2>
        <p className={`font-mono text-sm md:text-lg mb-8 md:mb-10 font-bold ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Arrived at {route.to} from {route.from}.</p>
        <button onClick={() => setScreen('hub')} className={`px-8 py-4 md:px-10 md:py-5 rounded-xl md:rounded-2xl font-bold uppercase tracking-[0.2em] text-sm md:text-base shadow-2xl hover:scale-105 active:scale-95 transition-transform ${isDark ? 'bg-white text-slate-900 hover:bg-slate-200' : 'bg-slate-900 text-white hover:bg-slate-800'}`}>
          Return to Hub
        </button>
      </div>
    </div>
  );

  return (
    <>
      <style>{globalStyles}</style>
      <div className="w-full min-h-[100dvh] overflow-x-hidden font-sans relative">
        {screen === 'auth' && renderAuth()}
        {screen === 'hub' && renderHub()}
        {screen === 'logbook' && renderLogbook()}
        {screen === 'routes' && renderRoutes()}
        {screen === 'seats' && renderSeats()}
        {screen === 'setup' && renderSetup()}
        {screen === 'focus' && renderFocus()}
        {screen === 'arrival' && renderArrival()}
        {renderAbortModal()}

        {/* Branding Watermark */}
        <div className={`absolute bottom-3 right-4 z-[200] font-mono text-[8px] md:text-[10px] font-bold uppercase tracking-widest opacity-40 pointer-events-none ${isDark ? 'text-white' : 'text-slate-900'}`}>
          Study timer by Peach
        </div>
      </div>
    </>
  );
}