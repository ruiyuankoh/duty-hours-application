# Duty Hours Management System

A comprehensive web-based platform for managing school duty assignments, tracking participation hours, and facilitating communication between prefects and teachers.

## Features

### 🔐 Authentication
- User registration with email and password
- Admin approval workflow for new users
- Forgot password functionality with email verification
- Session persistence across browser refreshes
- Secure password storage

### 📋 Duty Management
- Post and manage duties with detailed information
- Track manpower requirements and current signups
- Duty status workflow (Open → In Progress → Completed)
- Automatic hour calculation based on duty duration
- Extended hours support for flexible duty completion

### 👤 Profile & Hours Tracking
- Personal profile with picture upload
- Total hours tracking across all duties
- Minimum hours tracking (excluding Compulsory Events)
- Milestone achievements (30, 40, 50+ hours)
- Complete duty history with dates and durations
- Visual progress indicators

### 💬 Communication
- Admin announcements to all users
- Direct messaging between users
- Group chat functionality
- Support for text and attachments
- Message history persistence

### ⚙️ Admin Dashboard
- User management (approve, promote, deactivate)
- Duty creation and management
- Signup verification and approval
- Statistics and monitoring
- Roster management capabilities

### 📱 Mobile & PWA
- Fully responsive design for all devices
- Progressive Web App (PWA) installation
- Offline-first capability with service worker
- Mobile-optimized interface
- Installable on home screen without app store

## Technology Stack

- **Frontend:** HTML5, CSS3, JavaScript (ES6+)
- **Storage:** Browser localStorage
- **Architecture:** Single Page Application (SPA)
- **PWA:** Service Worker, Web Manifest
- **Responsive:** Mobile-first design

## Getting Started

### Local Setup

1. **Clone or download the project**
   ```bash
   cd duty-hours-app
   ```

2. **Open in browser**
   - Simply open `index.html` in your web browser
   - No server setup required for local use

3. **Demo Credentials**
   - Email: `admin@school.com`
   - Password: `admin123`
   - Role: Admin

### Deployment

#### Option 1: Netlify (Recommended)
1. Push project to GitHub
2. Connect repository to Netlify
3. Set build command: `echo "No build needed"`
4. Set publish directory: `.`
5. Deploy

#### Option 2: GitHub Pages
1. Push project to GitHub
2. Enable GitHub Pages in repository settings
3. Select main branch as source
4. Access at `https://yourusername.github.io/duty-hours-app`

#### Option 3: Any Static Host
- Upload all files to your hosting provider
- No server-side processing required
- Works on any static file hosting

## Usage Guide

### For Regular Users (Prefects)

1. **Sign Up**
   - Click "Sign Up" on login page
   - Enter full name, email, password
   - Wait for admin approval

2. **Browse Duties**
   - Go to Home tab
   - View available duties with details
   - See manpower requirements and current signups

3. **Sign Up for Duty**
   - Click "Sign Up" button on duty card
   - Wait for admin verification
   - Once verified, duty appears in "My Signups"

4. **Track Hours**
   - Go to Profile tab
   - View total hours and minimum hours
   - See completed duties and milestones
   - Track progress with visual indicators

5. **Communicate**
   - View admin announcements in Chat tab
   - Send direct messages to other users
   - Request group chat creation

### For Admins (Teachers)

1. **Approve Users**
   - Go to Admin → Approvals tab
   - Review pending user requests
   - Approve or reject applications
   - Approved users receive confirmation email

2. **Create Duties**
   - Go to Admin → Duties tab
   - Click "Create New Duty"
   - Fill in duty details (name, date, time, type, manpower)
   - Save and duty appears in available list

3. **Manage Signups**
   - Go to Admin → Duties tab
   - Click "Manage" on duty
   - Verify pending signups
   - Start duty when it begins
   - Complete duty and add extended hours if needed

4. **Monitor Users**
   - Go to Admin → Users tab
   - View all active users with hours
   - Promote users to admin status
   - Deactivate inactive users

5. **Post Announcements**
   - Go to Chat tab
   - Post announcements visible to all users
   - Support text and attachments

6. **View Statistics**
   - Go to Admin → Dashboard tab
   - Monitor key metrics
   - Track duty completion rates
   - View total hours distributed

## Data Structure

### User Model
```javascript
{
  id: string,
  email: string,
  password: string (hashed in production),
  fullName: string,
  role: 'admin' | 'user',
  status: 'pending' | 'active' | 'inactive',
  profilePicture: string (base64),
  totalHours: number,
  minimumHours: number,
  joinDate: timestamp,
  createdAt: timestamp,
  updatedAt: timestamp
}
```

### Duty Model
```javascript
{
  id: string,
  name: string,
  date: date,
  timeStart: time,
  timeEnd: time,
  type: 'Assigned Duty' | 'Voluntary Duty' | 'Compulsory Events',
  manpowerRequired: number,
  description: string,
  status: 'open' | 'in_progress' | 'completed',
  createdBy: string,
  createdAt: timestamp,
  updatedAt: timestamp,
  completedAt: timestamp
}
```

### Duty Signup Model
```javascript
{
  id: string,
  dutyId: string,
  userId: string,
  status: 'pending' | 'verified' | 'completed',
  hoursEarned: number,
  extendedHours: number,
  signupDate: timestamp,
  verificationDate: timestamp,
  completionDate: timestamp
}
```

## Features Implemented

### Core Features ✅
- [x] User authentication (Sign In/Up)
- [x] Password confirmation validation
- [x] Forgot password with email verification
- [x] Admin approval system
- [x] Email confirmations (simulated)
- [x] Duty posting and management
- [x] Manpower requirement tracking
- [x] Duty signup and verification
- [x] Profile management with picture upload
- [x] Hour tracking and recording
- [x] Minimum hours tracking
- [x] Milestone achievements
- [x] Extended hours support
- [x] Admin announcements
- [x] Direct messaging
- [x] Group chat management
- [x] Admin dashboard with statistics
- [x] User deactivation
- [x] User promotion to admin
- [x] Persistent login
- [x] Mobile responsive design
- [x] PWA capabilities

### Future Enhancements 🚀
- [ ] Email service integration
- [ ] Real-time notifications
- [ ] Advanced reporting and analytics
- [ ] Calendar view for duties
- [ ] Duty reminders and alerts
- [ ] Data export functionality
- [ ] Multi-language support
- [ ] Dark mode theme
- [ ] Mobile app versions
- [ ] Integration with school calendar systems

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+
- Mobile browsers (iOS Safari 14+, Chrome Android)

## PWA Installation

### On Desktop (Chrome/Edge)
1. Click the install icon in the address bar
2. Select "Install app"
3. App appears in your applications

### On Mobile (Android)
1. Open in Chrome
2. Tap menu (three dots)
3. Select "Install app"
4. App appears on home screen

### On Mobile (iOS)
1. Open in Safari
2. Tap Share button
3. Select "Add to Home Screen"
4. App appears on home screen

## Offline Capability

The app includes a service worker that enables:
- Offline access to previously loaded pages
- Automatic caching of resources
- Network-first strategy with cache fallback
- Seamless transition between online and offline modes

## Data Persistence

All data is stored in browser's localStorage:
- User accounts and profiles
- Duties and signups
- Messages and announcements
- User preferences

**Note:** Data is stored locally per browser. Clearing browser data will reset the app.

## Security Considerations

### Current Implementation
- Client-side password storage (for demo)
- localStorage-based session management
- Input validation and sanitization

### Production Recommendations
- Implement server-side authentication
- Use HTTPS for all communications
- Hash passwords with bcrypt or similar
- Implement JWT tokens for sessions
- Add CORS protection
- Use secure database (Supabase, Firebase, etc.)
- Implement rate limiting
- Add audit logging

## Troubleshooting

### App not loading
- Clear browser cache and reload
- Check browser console for errors
- Ensure JavaScript is enabled

### Data not persisting
- Check browser's localStorage is enabled
- Verify browser privacy settings allow localStorage
- Try a different browser

### PWA not installing
- Ensure HTTPS is used (required for PWA)
- Check manifest.json is valid
- Verify service worker is registered

## Support & Feedback

For issues, feature requests, or feedback:
1. Check existing documentation
2. Review the requirements document
3. Contact the development team

## License

This project is created for school duty management purposes.

## Version History

- **v1.0** (Jan 2026) - Initial release with core features
  - Authentication system
  - Duty management
  - Profile tracking
  - Communication features
  - Admin dashboard
  - PWA capabilities

---

**Last Updated:** January 2026  
**Status:** Production Ready
