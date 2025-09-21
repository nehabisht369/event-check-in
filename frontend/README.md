# 🎯 Event Participation Management System - Frontend

A modern React frontend application for managing event participation, attendee registration, QR code-based check-ins, and real-time analytics with AI-powered insights.

## 🚀 Features

### 🎯 **Core Functionality**

- **Event Management**: Complete CRUD operations for events
- **Attendee Registration**: Register attendees with detailed information
- **QR Code Generation**: Unique QR codes for each attendee
- **Check-in System**: QR code scanning for attendance tracking
- **Real-time Analytics**: Live statistics and insights
- **AI-Powered Insights**: Intelligent attendance pattern analysis
- **Duplicate Prevention**: Prevents double check-ins
- **Capacity Management**: Event capacity limits and tracking

### 📊 **Analytics & Insights**

- **Live Statistics**: Total participants, checked-in vs pending
- **Peak Time Analysis**: Identifies busiest check-in periods
- **Department Analytics**: Department-wise attendance breakdown
- **Check-in Rate Analysis**: Percentage-based metrics
- **AI-Generated Recommendations**: Smart suggestions for improvement
- **Pattern Recognition**: Early birds vs late arrivals analysis
- **Time-based Insights**: Hourly and daily attendance patterns

### 👥 **Role-Based Access**

- **Organizer Role**: Full event management capabilities
- **Participant Role**: Registration and check-in access
- **Secure Authentication**: JWT-based authentication
- **Protected Routes**: Role-based route protection

## 🛠️ **Technology Stack**

### **Frontend**

- **React 18** - Modern React with hooks and functional components
- **Vite** - Fast build tool and development server
- **Tailwind CSS** - Utility-first CSS framework
- **React Router** - Client-side routing with protected routes
- **React Hot Toast** - Toast notifications
- **Heroicons** - Beautiful SVG icons
- **Axios** - HTTP client for API calls
- **Context API** - State management for authentication

### **Backend Integration**

- **RESTful API** - Complete backend API integration
- **JWT Authentication** - Secure token-based authentication
- **Real-time Updates** - Live data synchronization
- **Error Handling** - Comprehensive error management

## 📁 **Project Structure**

```
frontend/
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── Layout.jsx      # Main layout with navigation
│   │   ├── ProtectedRoute.jsx # Route protection component
│   │   └── ...
│   ├── pages/              # Page components
│   │   ├── Login.jsx       # Authentication page
│   │   ├── Dashboard.jsx   # Role-based dashboard
│   │   ├── Events.jsx      # Event management page
│   │   ├── CheckIn.jsx     # QR code check-in page
│   │   └── RegisterAttendance.jsx # Participant registration
│   ├── contexts/           # React context providers
│   │   └── AuthContext.jsx # Authentication context
│   ├── services/           # API service layer
│   │   ├── authService.js  # Authentication API calls
│   │   ├── eventService.js # Event management API
│   │   ├── attendeeService.js # Attendee management API
│   │   └── insightsService.js # AI insights API
│   ├── hooks/              # Custom React hooks
│   ├── utils/              # Utility functions
│   └── App.jsx             # Main application component
├── public/                 # Static assets
├── package.json            # Dependencies and scripts
└── README.md              # This file
```

## 🚀 **Getting Started**

### **Prerequisites**

- Node.js (v16 or higher)
- npm or yarn
- Backend server running (see backend README)

### **Installation**

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd event-check-in-app/frontend
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Set up environment variables**

   ```bash
   cp .env.example .env
   ```

   Update the `.env` file:

   ```env
   VITE_API_BASE_URL=http://localhost:5001/api
   VITE_APP_NAME=Event Participation Management
   ```

4. **Start the development server**

   ```bash
   npm run dev
   ```

5. **Access the application**
   - Frontend: http://localhost:5173
   - Make sure backend is running on http://localhost:5001

## 🔐 **Authentication & Roles**

### **User Roles**

- **Organizer**:

  - Create and manage events
  - Register attendees
  - View analytics and insights
  - Access check-in system
  - Manage event capacity

- **Participant**:
  - Register attendance
  - View personal check-in status
  - Access event information

### **Demo Credentials**

**Organizer:**

- Email: `organizer@event.com`
- Password: `password123`

**Participant:**

- Email: `participant@event.com`
- Password: `password123`

## 📱 **Responsive Design**

The application is fully responsive and optimized for:

- **Desktop**: Full-featured experience with sidebar navigation
- **Tablet**: Optimized layout with collapsible sidebar
- **Mobile**: Mobile-first design with hamburger menu
- **QR Scanner**: Optimized for mobile QR code scanning

## 🎨 **UI/UX Features**

- **Modern Design**: Clean, professional interface
- **Role-based Navigation**: Dynamic menu based on user role
- **Real-time Updates**: Live data synchronization
- **Loading States**: Smooth loading indicators
- **Error Handling**: User-friendly error messages
- **Toast Notifications**: Real-time feedback
- **Form Validation**: Client-side validation
- **Accessibility**: WCAG compliant design

## 🔧 **API Integration**

### **Authentication Endpoints**

- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update profile

### **Event Management**

- `GET /api/events` - Get all events
- `POST /api/events` - Create event
- `PUT /api/events/:id` - Update event
- `DELETE /api/events/:id` - Delete event
- `GET /api/events/:id/stats` - Get event statistics

### **Attendee Management**

- `POST /api/attendees/register` - Register attendee
- `POST /api/attendees/checkin` - Check-in attendee
- `GET /api/attendees` - Get all attendees
- `GET /api/attendees/stats` - Get attendance statistics

### **AI Insights**

- `GET /api/insights` - Get AI-powered insights
- `GET /api/insights/:eventId` - Get event-specific insights

## 🧪 **Testing**

```bash
# Run tests
npm run test

# Run tests with coverage
npm run test:coverage

# Run tests in watch mode
npm run test:watch
```

## 📦 **Build & Deployment**

### **Development Build**

```bash
npm run dev
```

### **Production Build**

```bash
npm run build
npm run preview
```

### **Deployment (Vercel/Netlify)**

1. Build the application:
   ```bash
   npm run build
   ```
2. Deploy the `dist` folder to your hosting platform
3. Set up environment variables in your hosting platform

## 🔧 **Development Scripts**

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Lint code
npm run lint

# Format code
npm run format
```

## 🎯 **Key Features in Detail**

### **QR Code Check-in System**

- Unique QR code generation for each attendee
- Mobile-optimized QR scanner interface
- Duplicate check-in prevention
- Real-time status updates

### **Real-time Dashboard**

- Live attendance statistics
- Peak check-in time analysis
- Department-wise breakdown
- Check-in rate monitoring

### **AI-Powered Insights**

- Attendance pattern analysis
- Peak time identification
- Department performance insights
- Smart recommendations for event improvement

### **Event Management**

- Complete event lifecycle management
- Capacity planning and monitoring
- Attendee registration management
- Event statistics and analytics

## 🤝 **Contributing**

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/new-feature`
3. Make your changes
4. Add tests if applicable
5. Commit your changes: `git commit -m 'Add new feature'`
6. Push to the branch: `git push origin feature/new-feature`
7. Submit a pull request

## 📄 **License**

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 **Support**

For support and questions:

- Create an issue in the repository
- Contact the development team
- Check the documentation

## 🔮 **Future Enhancements**

- **Mobile App**: React Native mobile application
- **Advanced Analytics**: Business intelligence dashboard
- **Integration**: Third-party service integrations
- **Automation**: Workflow automation features
- **AI Features**: Enhanced AI-powered insights
- **Offline Support**: Offline-first architecture
- **Push Notifications**: Real-time event notifications

---

**Built with ❤️ for seamless event participation management**
