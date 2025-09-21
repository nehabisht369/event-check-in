# 🎯 Event Participation Management System - Backend

A powerful Node.js backend system for managing event participation, attendee registration, QR code generation, and real-time analytics with AI-powered insights.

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

### 🔐 **Security & Authentication**

- **JWT Authentication**: Secure token-based authentication
- **Role-based Access Control**: Organizer and participant roles
- **Password Hashing**: bcrypt encryption for passwords
- **Protected Routes**: Middleware protection for API endpoints
- **Input Validation**: Comprehensive data validation

## 🛠️ **Technology Stack**

### **Backend**

- **Node.js** - JavaScript runtime environment
- **Express.js** - Web application framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB object modeling
- **JWT** - JSON Web Tokens for authentication
- **bcryptjs** - Password hashing
- **CORS** - Cross-origin resource sharing
- **dotenv** - Environment variable management
- **QRCode** - QR code generation library

## 📁 **Project Structure**

```
backend/
├── controllers/            # Route controllers
│   ├── authController.js   # Authentication logic
│   ├── eventController.js  # Event management
│   ├── attendeeController.js # Attendee management
│   └── insightsController.js # AI insights
├── models/                 # Database models
│   ├── Organizer.js        # Organizer schema
│   ├── Event.js           # Event schema
│   └── Attendee.js        # Attendee schema
├── routes/                 # API routes
│   ├── authRoutes.js       # Authentication routes
│   ├── eventRoutes.js      # Event routes
│   ├── attendeeRoutes.js   # Attendee routes
│   └── insightsRoutes.js   # Insights routes
├── middlewares/            # Custom middleware
│   ├── auth.js            # Authentication middleware
│   └── errorHandler.js    # Error handling
├── config/                 # Configuration files
│   ├── config.js          # App configuration
│   └── database.js        # Database connection
├── utils/                  # Utility functions
├── server.js              # Server entry point
└── package.json           # Dependencies
```

## 🚀 **Getting Started**

### **Prerequisites**

- Node.js (v16 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn

### **Installation**

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd event-check-in-app/backend
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Set up environment variables**

   ```bash
   cp env.example .env
   ```

   Update the `.env` file:

   ```env
   MONGODB_URI=mongodb://localhost:27017/event_participation_db
   JWT_SECRET=your-super-secret-jwt-key-change-in-production
   JWT_EXPIRE=30d
   PORT=5001
   NODE_ENV=development
   FRONTEND_URL=http://localhost:5173
   ```

4. **Start MongoDB**

   ```bash
   # Using MongoDB service
   sudo systemctl start mongod

   # Or using Docker
   docker run -d -p 27017:27017 --name mongodb mongo:latest
   ```

5. **Start the development server**

   ```bash
   npm run dev
   ```

6. **Verify the server is running**
   - API: http://localhost:5001
   - Health check: http://localhost:5001/api/health

## 🔐 **Authentication & Authorization**

### **User Roles**

- **Organizer**: Full access to event management and analytics
- **Participant**: Limited access for registration and check-in

### **Default Credentials**

- **Email**: `organizer@event.com`
- **Password**: `password123`

### **Authentication Flow**

1. User logs in with email and password
2. JWT token is generated and returned
3. Token is included in Authorization header for protected routes
4. Middleware validates token and user permissions

## 📊 **Database Design**

### **Organizer Schema**

```javascript
{
  name: String (required),
  email: String (required, unique),
  password: String (required, hashed),
  role: String (enum: ['organizer', 'admin']),
  status: String (enum: ['active', 'inactive']),
  organization: String,
  phone: String,
  timestamps: true
}
```

### **Event Schema**

```javascript
{
  name: String (required),
  description: String,
  date: Date (required),
  location: String (required),
  organizer: String (required),
  organizerEmail: String (required),
  status: String (enum: ['UPCOMING', 'ONGOING', 'COMPLETED', 'CANCELLED']),
  maxAttendees: Number,
  checkInStartTime: Date,
  checkInEndTime: Date,
  timestamps: true
}
```

### **Attendee Schema**

```javascript
{
  name: String (required),
  email: String (required),
  department: String (required),
  phone: String,
  position: String,
  qrCode: String (required),
  qrCodeData: String (required, unique),
  checkedIn: Boolean (default: false),
  checkInTime: Date,
  eventId: ObjectId (required, ref: 'Event'),
  registrationDate: Date (default: Date.now),
  timestamps: true
}
```

## 🔧 **API Endpoints**

### **Authentication**

- `POST /api/auth/register` - Register organizer
- `POST /api/auth/login` - Login organizer
- `GET /api/auth/profile` - Get profile (protected)
- `PUT /api/auth/profile` - Update profile (protected)
- `PUT /api/auth/change-password` - Change password (protected)

### **Event Management**

- `POST /api/events` - Create event
- `GET /api/events` - Get all events (with pagination)
- `GET /api/events/:id` - Get event by ID
- `PUT /api/events/:id` - Update event
- `DELETE /api/events/:id` - Delete event
- `GET /api/events/:id/stats` - Get event statistics

### **Attendee Management**

- `POST /api/attendees/register` - Register attendee
- `POST /api/attendees/checkin` - Check-in attendee (QR/email)
- `GET /api/attendees` - Get all attendees (with filtering)
- `GET /api/attendees/:id` - Get attendee by ID
- `GET /api/attendees/stats` - Get attendance statistics

### **AI Insights**

- `GET /api/insights` - Get AI-powered insights
- `GET /api/insights?eventId=:id` - Get event-specific insights

### **Health Check**

- `GET /api/health` - API health status

## 🧪 **Testing**

```bash
# Run tests
npm test

# Run tests with coverage
npm run test:coverage

# Run tests in watch mode
npm run test:watch
```

## 📦 **Production Deployment**

### **Environment Setup**

```env
NODE_ENV=production
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/event_participation_db
JWT_SECRET=your-production-jwt-secret
PORT=5001
FRONTEND_URL=https://your-frontend-domain.com
```

### **Deployment Options**

#### **Heroku**

1. Create Heroku app
2. Set environment variables
3. Deploy:
   ```bash
   git push heroku main
   ```

#### **Railway**

1. Connect GitHub repository
2. Set environment variables
3. Deploy automatically

#### **Docker**

```dockerfile
FROM node:16-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 5001
CMD ["npm", "start"]
```

## 🔧 **Development Scripts**

```bash
# Start development server with nodemon
npm run dev

# Start production server
npm start

# Install dependencies
npm install

# Check for vulnerabilities
npm audit

# Fix vulnerabilities
npm audit fix
```

## 📊 **AI Insights Features**

### **Time-based Analysis**

- Peak check-in hour identification
- Early bird vs late arrival patterns
- Time range analysis (9-9:30 AM insights)

### **Department Analytics**

- Department-wise attendance rates
- Performance comparisons
- Department-specific recommendations

### **Pattern Recognition**

- Check-in distribution analysis
- Attendance trend identification
- Capacity utilization insights

### **Smart Recommendations**

- Event timing optimization
- Capacity planning suggestions
- Engagement improvement tips

## 🛡️ **Security Features**

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcrypt with salt rounds
- **Input Validation**: Comprehensive data validation
- **CORS Protection**: Cross-origin request handling
- **Rate Limiting**: API rate limiting (can be added)
- **Environment Variables**: Secure configuration management

## 📈 **Performance Optimization**

- **Database Indexing**: Optimized queries with proper indexes
- **Pagination**: Efficient data pagination
- **Caching**: Response caching (can be implemented)
- **Compression**: Response compression
- **Connection Pooling**: MongoDB connection optimization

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
- Check the API documentation

## 🔮 **Future Enhancements**

- **Real-time WebSockets**: Live updates for check-ins
- **Advanced Analytics**: Business intelligence dashboard
- **Integration APIs**: Third-party service integrations
- **Automation**: Automated event workflows
- **AI Features**: Enhanced machine learning insights
- **Caching Layer**: Redis integration for performance
- **Rate Limiting**: API rate limiting and throttling
- **Monitoring**: Application performance monitoring

---

**Built with ❤️ for seamless event participation management**
