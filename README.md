# Health System

A comprehensive web-based patient health profile management system connecting patients, doctors, and administrators.

## Features

- **Authentication System**: Secure login and registration for Patients, Doctors, and Admin.
- **Role-Based Access Control**:
  - **Patients**: Manage personal health profiles, view medical history, book appointments, and check health metrics.
  - **Doctors**: View patient profiles (read-only), manage appointments, and provide recommendations.
  - **Admin**: Oversee the system, manage users, and view global statistics.
- **Health Profile Management**: Detailed health forms including personal info, physical metrics, lifestyle, medical history, and family history.
- **Health Metrics**: Real-time calculation of BMI, BMR, and health risk scores.
- **Dynamic Dashboard**: Personalized dashboards for each user role.
- **Responsive Design**: Modern, elegant UI built with Tailwind CSS.

## Tech Stack

### Frontend
- **React**: UI library
- **Vite**: Build tool
- **Tailwind CSS**: Utility-first CSS framework
- **Chart.js**: Data visualization
- **Axios**: HTTP client

### Backend
- **Node.js**: Runtime environment
- **Express**: Web framework
- **MongoDB**: NoSQL database
- **Mongoose**: ODM library
- **JWT**: Authentication

## Prerequisites

- Node.js (v16 or higher)
- MongoDB (running locally or cloud connection string)

## Installation

### 1. Clone the Repository
```bash
git clone <repository-url>
cd health-system
```

### 2. Backend Setup
Install server dependencies from the root directory:
```bash
npm install
```

Create a `.env` file in the root directory:
```env
MONGO_URI=mongodb://localhost:27017/health-system
JWT_SECRET=your_jwt_secret_key
PORT=5000
```

### 3. Frontend Setup
Navigate to the client directory and install dependencies:
```bash
cd client
npm install
```

## Running the Application

### Start the Server
From the root directory:
```bash
node server/server.js
```
The server will start on `http://localhost:5000`.

### Start the Client
Open a new terminal, navigate to the client directory, and start the development server:
```bash
cd client
npm run dev
```
The application will be accessible at `http://localhost:5173`.

## Project Structure

- `/client`: React frontend application
- `/server`: Node.js/Express backend
- `/server/models`: Mongoose database schemas
- `/server/routes`: API routes
- `/server/controllers`: Logic for route handling
