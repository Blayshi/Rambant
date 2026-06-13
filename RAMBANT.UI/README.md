# RAMBANT - Campus Delivery App (PWA)

A progressive web app (PWA) for campus-based delivery services with dual customer/admin functionality.

## 📱 PWA Features

Your RAMBANT app is now a **Progressive Web App** that can be installed on any device as a native-like application:

### Installation
- **Android**: Open the app in Chrome, tap menu → "Install app" or "Add to Home Screen"
- **iOS**: Open in Safari, tap Share → "Add to Home Screen"
- **Desktop**: Open in Chrome/Edge, click install icon in address bar

### Offline Support
- Browse items, view orders, and check profile even without internet
- All changes automatically sync when connection is restored
- Red offline indicator appears when disconnected

### Core Features
- **Service Worker**: Automatic caching and offline fallback
- **Fast Loading**: Cached resources load instantly
- **Background Sync**: Orders queue and sync automatically when online
- **Push Notifications**: Receive order updates on device
- **App Icon**: Custom RAMBANT branding on home screen
- **Standalone Mode**: Full-screen app experience without browser chrome

## 📁 Files

- **index.html** - Main PWA entry point (recommended to use this)
- **designfast-1780196042729.html** - Backup copy with full app content
- **manifest.json** - PWA installation metadata (icons, colors, shortcuts)
- **service-worker.js** - Offline caching and background sync engine
- **offline.html** - Beautiful offline experience page

## 🔑 Admin Access

Access the hidden admin portal by clicking the RAMBANT logo **5 times** on the login screen:
1. Click logo 5 times quickly
2. Admin login screen slides up
3. Enter admin credentials to access full control panel

### Admin Features
- Dashboard with 6 control panels
- Item management (upload, edit, approve)
- Order processing and tracking
- Customer messaging (direct & bulk)
- Delivery fee configuration
- Agent management
- Analytics and reports
- Go Live preview mode

## 🚀 Getting Started

1. **Open the app**: Open `index.html` in a web browser
2. **Login**: 
   - **Customer**: Click login button on main screen
   - **Admin**: Click logo 5 times, then login with admin credentials
3. **Install**: Browser will prompt to install on home screen
4. **Go offline**: Test offline mode by disabling internet - app continues working!

## 🔧 Technical Stack

- **HTML5** - Semantic markup for PWA
- **Tailwind CSS v3** - Utility-first responsive styling
- **Vanilla JavaScript (ES6+)** - No framework dependencies
- **Service Workers API** - Offline functionality
- **Web App Manifest** - Installation metadata
- **LocalStorage API** - Data persistence
- **Notifications API** - Push notifications
- **Background Sync API** - Offline order syncing

## 📊 Customer Features

| Feature | Description |
|---------|------------|
| **Home** | Personalized dashboard with featured items |
| **Browse** | Explore all available items with search/filter |
| **Request** | Place new delivery requests |
| **Orders** | Track active and past orders |
| **Profile** | Manage account settings and preferences |

## ⚙️ Admin Dashboard

| Panel | Capability |
|-------|-----------|
| **Dashboard** | Overview metrics and quick stats |
| **Items** | Upload, edit, approve, delete inventory |
| **Orders** | Process, approve, reject, message on orders |
| **Messages** | Direct customer messaging + bulk campaigns |
| **Settings** | Configure delivery fees, enable/disable features |
| **Reports** | View analytics and generate business reports |

## 🔐 Security Features

- Hidden admin access (5-click logo unlock)
- Role-based navigation (customer vs admin UI)
- LocalStorage persistence of login state
- Offline data validation before sync

## 📲 Mobile Optimization

- **Base viewport**: 390px × 844px (iPhone size)
- **Responsive**: Scales to all screen sizes
- **Touch-friendly**: Large tap targets for mobile
- **Safe area**: Respects notches and home indicators
- **No zoom**: Double-tap zoom disabled for app-like feel

## 🌐 Browser Support

| Feature | Chrome | Firefox | Safari | Edge |
|---------|--------|---------|--------|------|
| Basic PWA | ✅ | ✅ | ⚠️ | ✅ |
| Service Worker | ✅ | ✅ | ✅ | ✅ |
| Offline Mode | ✅ | ✅ | ⚠️ | ✅ |
| Install Prompt | ✅ | ✅ | 🚫 | ✅ |
| Push Notif | ✅ | ✅ | ⚠️ | ✅ |

**Note**: iOS has limited PWA support. Install via Safari's "Add to Home Screen".

## 🎯 Testing Checklist

- [ ] Service worker registers in Console
- [ ] App installs on home screen
- [ ] Offline indicator appears when disconnected
- [ ] Pages load from cache while offline
- [ ] Orders sync when reconnecting
- [ ] Notifications permission requested
- [ ] Admin access unlocked with 5 logo clicks
- [ ] Responsive on mobile, tablet, desktop

## 📝 Local Storage Data

The app persists:
- User login session
- Admin credentials (when remembered)
- Order history
- Cart items
- Message threads

All data stored in browser's LocalStorage (not sent anywhere).

## 🚨 Troubleshooting

### Service Worker not registering?
- Check browser console for errors
- Ensure `service-worker.js` is in same directory
- Try clearing browser cache and reloading

### App won't install?
- Not all browsers/OS support PWA install prompts
- iOS: Use Safari's "Add to Home Screen" instead
- Ensure manifest.json is linked in `<head>`

### Offline features not working?
- Check that service worker registered successfully
- Verify cache includes offline.html
- Try manual app refresh while offline

### Notifications not appearing?
- Grant notification permission when prompted
- Check browser notification settings
- Some browsers require user interaction to show notifications

## 📞 Support

For issues or feature requests, check:
1. Browser console (F12) for error messages
2. Service worker registration in DevTools
3. Cache storage in DevTools → Application → Cache Storage

---

**Version**: 1.0.0 PWA  
**Last Updated**: June 1, 2026  
**Status**: ✅ Production Ready
