# Gym Management System

A comprehensive gym management system with separate portals for administrators and customers, featuring modern UI, secure authentication, and real-time tracking capabilities.

## Features

### Administration Portal
- **Customer Management**: View and manage all registered gym customers
- **Attendance Tracking**: Monitor daily check-ins and check-outs
- **Monthly Reports**: Generate comprehensive analytics and reports
- **Performance Monitoring**: Track customer workout consistency and progress

### Customer Portal
- **Workout Tracking**: Log daily exercises and activities
- **Performance Insights**: View calories burned, workout duration, and progress
- **Attendance Management**: Check-in/out functionality
- **Monthly Progress Reports**: Personal fitness journey analytics

## Tech Stack

- **Frontend**: React.js with responsive design
- **Backend**: Node.js with Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT-based secure login
- **UI/UX**: Modern CSS with mobile compatibility

## Quick Start

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or cloud instance)
- npm or yarn package manager

### Installation

1. **Clone and setup the project**
   ```bash
   cd gym-management-system
   ```

2. **Setup Backend**
   ```bash
   cd backend
   npm install
   ```

3. **Setup Frontend**
   ```bash
   cd ../frontend
   npm install
   ```

4. **Configure Environment**
   - Update `backend/.env` with your MongoDB connection string
   - Default: `mongodb://localhost:27017/gym_management`

5. **Initialize Database**
   ```bash
   cd ../backend
   node ../database/init.js
   ```

6. **Start the Application**
   
   Terminal 1 (Backend):
   ```bash
   cd backend
   npm start
   ```
   
   Terminal 2 (Frontend):
   ```bash
   cd frontend
   npm start
   ```

7. **Access the Application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000

## Demo Accounts

### Administrator
- **Email**: admin@gym.com
- **Password**: admin123
- **Access**: Full system management

### Customer
- **Email**: customer@gym.com
- **Password**: customer123
- **Access**: Personal dashboard and tracking

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration

### Customers
- `GET /api/customers` - Get all customers (Admin only)
- `GET /api/customers/profile` - Get user profile
- `GET /api/customers/monthly-report/:month/:year` - Monthly report

### Attendance
- `POST /api/attendance/checkin` - Check into gym
- `PUT /api/attendance/checkout` - Check out from gym
- `GET /api/attendance` - Get attendance records

### Workouts
- `POST /api/workouts` - Add new workout
- `GET /api/workouts` - Get user workouts
- `GET /api/workouts/daily-stats` - Get daily statistics

## Project Structure

```
gym-management-system/
├── backend/
│   ├── models/          # Database models
│   ├── routes/          # API routes
│   ├── middleware/      # Authentication middleware
│   └── server.js        # Main server file
├── frontend/
│   ├── src/
│   │   ├── components/  # Reusable components
│   │   ├── pages/       # Main page components
│   │   ├── services/    # API services
│   │   └── utils/       # Utility functions
│   └── public/          # Static files
└── database/
    └── init.js          # Database initialization
```

## Features in Detail

### Admin Dashboard
- Real-time customer statistics
- Attendance monitoring with check-in/out times
- Monthly revenue and membership analytics
- Customer management with full CRUD operations

### Customer Dashboard
- Personal workout logging with exercise details
- Daily calorie and duration tracking
- Monthly progress visualization
- Gym check-in/out functionality

### Security Features
- JWT-based authentication
- Password hashing with bcrypt
- Role-based access control
- Protected API routes

### Responsive Design
- Mobile-first approach
- Cross-browser compatibility
- Modern UI with intuitive navigation
- Accessible design principles

## Development

### Adding New Features
1. Create new API routes in `backend/routes/`
2. Add corresponding frontend components in `src/components/`
3. Update navigation and routing as needed

### Database Schema
- **Users**: Customer and admin accounts
- **Attendance**: Check-in/out records
- **Workouts**: Exercise sessions and performance data

## Deployment

### Production Setup
1. Set up MongoDB Atlas or production database
2. Configure environment variables for production
3. Build frontend: `npm run build`
4. Deploy backend to cloud service (Heroku, AWS, etc.)
5. Deploy frontend to static hosting (Netlify, Vercel, etc.)

## Support

For issues or questions:
1. Check the console for error messages
2. Verify MongoDB connection
3. Ensure all dependencies are installed
4. Check API endpoints are responding

## License

This project is created for educational and demonstration purposes.