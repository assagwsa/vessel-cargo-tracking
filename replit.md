# Vessel Cargo Tracking System - Multiuser

## Overview

A comprehensive multiuser web application for tracking vessel cargo operations with real-time data management, user authentication, and export capabilities. The system allows multiple users to securely manage vessel arrivals, cargo entries with Bill of Lading (B/L) information, and track shipping operations with data isolation per user. Features include vessel management, cargo tracking, dashboard analytics, search/filter capabilities, and Excel export functionality with a responsive design that works across desktop, tablet, and mobile devices.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Single Page Application (SPA)**: Pure HTML/CSS/JavaScript frontend without frameworks
- **Responsive Design**: CSS Grid and Flexbox for mobile-first responsive layouts
- **Client-Side State Management**: JavaScript objects for managing cargo data, user sessions, and UI state
- **Authentication UI**: Toggle-based login/register forms with session persistence
- **Real-time Updates**: Dynamic DOM manipulation for immediate user feedback

### Backend Architecture
- **Express.js Server**: RESTful API server with middleware for authentication, CORS, and session management
- **Session-Based Authentication**: Server-side session storage with PostgreSQL session store
- **Secure Password Handling**: bcryptjs for password hashing and verification
- **Data Isolation**: User-specific data filtering at the database query level
- **Error Handling**: Comprehensive error handling with user-friendly responses

### Database Design
- **PostgreSQL Database**: Primary data store with the following key tables:
  - `users`: User authentication and profile information
  - `vessel_cargo`: Main cargo tracking data with user association
  - `user_sessions`: Session storage managed by connect-pg-simple
- **Data Relationships**: Foreign key relationships between users and their cargo data
- **Security**: Row-level security through user_id filtering

### Authentication & Authorization
- **Session Management**: Express-session with PostgreSQL session store for scalability
- **Password Security**: bcryptjs hashing with salt rounds for secure password storage
- **User Isolation**: All database queries filtered by authenticated user's ID
- **Session Persistence**: Secure cookies with proper configuration for production environments

### API Structure
- **RESTful Endpoints**:
  - `POST /auth/register` - User registration
  - `POST /auth/login` - User authentication
  - `POST /auth/logout` - Session termination
  - `GET /auth/check` - Session validation
  - `GET /api/cargo` - Retrieve user's cargo data
  - `POST /api/cargo` - Add new cargo entry
  - `PUT /api/cargo/:id` - Update existing cargo entry
  - `DELETE /api/cargo/:id` - Delete cargo entry

### Data Export Functionality
- **Excel Export**: XLSX library for generating Excel spreadsheets
- **Client-Side Processing**: Browser-based export functionality without server dependency
- **Formatted Output**: Properly formatted Excel files with headers and styling

## External Dependencies

### Core Runtime Dependencies
- **express**: Web application framework for Node.js API server
- **pg**: PostgreSQL client for database connectivity
- **bcryptjs**: Password hashing library for secure authentication
- **express-session**: Session middleware for user state management
- **connect-pg-simple**: PostgreSQL session store for scalable session management

### Additional Libraries
- **cors**: Cross-Origin Resource Sharing middleware for API access
- **xlsx**: Excel file generation library for data export functionality

### Database Requirements
- **PostgreSQL**: Primary database system for user data, cargo information, and session storage
- **SSL Support**: Configured for both development and production environments

### Environment Configuration
- **DATABASE_URL**: PostgreSQL connection string
- **SESSION_SECRET**: Secret key for session encryption
- **NODE_ENV**: Environment detection for production optimizations
- **PORT**: Configurable server port (defaults to 5000)
- **ALLOWED_ORIGINS**: CORS origin configuration for production security

### Development Tools
- **Node.js**: Runtime environment (v16+ required)
- **npm**: Package manager for dependency management