# 🚢 Vessel Cargo Tracking System - Multiuser

A comprehensive multiuser web application for tracking vessel cargo operations with real-time data management, user authentication, and export capabilities.

## 🌟 Features

- **🔐 Multi-user Authentication**: Secure user registration and login system
- **🚢 Vessel Management**: Add, edit, and track multiple vessels
- **📦 Cargo Tracking**: Detailed cargo entry management with B/L information
- **📊 Dashboard Analytics**: Real-time vessel status overview
- **🔍 Search & Filter**: Advanced vessel and cargo search capabilities
- **📈 Export Functions**: Excel export for data analysis
- **📱 Responsive Design**: Works on desktop, tablet, and mobile devices
- **🛡️ Data Security**: Per-user data isolation and secure password hashing

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- PostgreSQL database
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/assagwsa/vessel-cargo-tracking.git
   cd vessel-cargo-tracking
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   # Copy the example environment file
   cp .env.example .env
   
   # Edit .env with your database credentials
   DATABASE_URL=postgresql://username:password@localhost:5432/vessel_cargo
   SESSION_SECRET=your-secret-key-here
   ```

4. **Start the application**
   ```bash
   npm start
   ```

5. **Open your browser**
   Navigate to `http://localhost:5000`

## 🖥️ Usage

### Getting Started
1. **Register** - Create a new account or login with existing credentials
2. **Add Vessels** - Create vessel entries with ETA, agent information
3. **Manage Cargo** - Add cargo details including B/L numbers, weights, packages
4. **Track Status** - Monitor vessel progress through the dashboard
5. **Export Data** - Generate Excel reports for analysis

### Key Operations
- **Vessel Creation**: Add vessel name, ETA, agent, and DOC information
- **Cargo Entry**: Input importer details, B/L information, POL, packages, and weights
- **Data Management**: Edit, delete, and search existing entries
- **Status Tracking**: View upcoming, running, and completed vessels

## 🏗️ Technology Stack

- **Backend**: Node.js, Express.js
- **Database**: PostgreSQL
- **Authentication**: bcrypt, express-session
- **Frontend**: Vanilla JavaScript, CSS3, HTML5
- **Export**: SheetJS (xlsx)
- **Styling**: Modern CSS with gradients and responsive design

## 🛠️ API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/check` - Check authentication status

### Cargo Management
- `GET /api/cargo` - Get user's cargo entries
- `POST /api/cargo` - Create new cargo entry
- `PUT /api/cargo/:id` - Update cargo entry
- `DELETE /api/cargo/:id` - Delete cargo entry
- `DELETE /api/cargo/clear` - Clear all user data

## 📱 Screenshots

### Login Screen
Clean and secure authentication interface

### Dashboard
Real-time vessel status overview with color-coded indicators

### Cargo Management
Comprehensive cargo entry and editing interface

### Data Export
Excel export functionality for reporting and analysis

## 🚀 Deployment

### Replit Deployment
This application is optimized for Replit deployment:

1. **Import to Replit**
   - Go to [Replit](https://replit.com)
   - Click "Create Repl" > "Import from GitHub"
   - Enter your repository URL

2. **Configure Database**
   - Replit automatically provides PostgreSQL
   - No additional configuration needed

3. **Run Application**
   - Click the "Run" button
   - Application starts automatically

### Manual Deployment
For other platforms, ensure you have:
- PostgreSQL database configured
- Environment variables set
- Node.js runtime available

## 🔧 Configuration

### Environment Variables
- `DATABASE_URL` - PostgreSQL connection string
- `SESSION_SECRET` - Secret key for session management
- `PORT` - Application port (default: 5000)
- `NODE_ENV` - Environment (development/production)

### Database Schema
The application automatically creates the required tables:
- `users` - User authentication data
- `cargo_entries` - Cargo and vessel information

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

If you encounter any issues or have questions:
1. Check the [Issues](https://github.com/assagwsa/vessel-cargo-tracking/issues) page
2. Create a new issue if your problem isn't listed
3. Provide detailed information about the error or question

## 🎯 Future Enhancements

- [ ] Real-time notifications
- [ ] Advanced reporting and analytics
- [ ] Mobile app version
- [ ] Integration with shipping APIs
- [ ] Multi-language support
- [ ] Role-based access control
- [ ] Document upload capabilities
- [ ] Automated email reports

---

**Built with ❤️ for the maritime industry**

*Streamline your vessel cargo operations with modern technology*