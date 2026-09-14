// ─────────────────────────────────────────────────────────────
// DEVELOPMENT ENVIRONMENT
//
// If running in browser:      use localhost:5000
// If running on Android emulator: use 10.0.2.2:5000
// If running on a real device:    use your PC's LAN IP e.g. 192.168.1.5:5000
//
// Change API_HOST below to match your situation:
// ─────────────────────────────────────────────────────────────

// // For browser testing:
<<<<<<< HEAD
const API_HOST = 'http://localhost:5000';
=======

//const API_HOST = 'http://localhost:5000';

const API_HOST = 'http://3.7.57.37:5000';


//const API_HOST = 'http://192.168.1.35:5000';
>>>>>>> 3b61756f94da40136e4dcba1d5b223c922ea602d
//const API_HOST = 'http://10.0.77.122:5000';

// ↓ Uncomment this if running on Android EMULATOR:
// const API_HOST = 'http://10.0.2.2:5000';

// ↓ Uncomment this if running on a REAL Android/iOS device
//   (replace with your actual PC local IP — run `ipconfig` on Windows or `ifconfig` on Mac/Linux):
// const API_HOST = 'http://192.168.1.XXX:5000';

export const environment = {
  production: false,
  apiUrl: `${API_HOST}/api`,
  socketUrl: API_HOST,
  uploadsUrl: API_HOST
};