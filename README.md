# 🎓 HiveShare

Campus sharing platform for students to split costs and find companions.

## 🚀 Features

- 🚗 **Carpool** - Share rides
- 📦 **Split Shipping** - Share shipping costs
- 🍕 **Food Orders** - Group food delivery
- 🛒 **Group Buy** - Bulk purchases
- 📱 **Phone Plans** - Share family plans
- 🏠 **Find Roommate** - Find roommates
- 📚 **Study Buddy** - Study partners

## 📁 Project Structure
```
HiveShare/
├── frontend/          # React + TypeScript
└── backend/           # Java Spring Boot
```

## 💻 Running Locally

### Prerequisites
- Node.js (v18 or higher)
- Java 17 or higher
- Maven (or use the included `mvnw` wrapper)

### Backend Setup
1. Navigate to the backend directory:
```bash
cd backend
```

2. Run the Spring Boot application:
```bash
./mvnw spring-boot:run
# On Windows: mvnw.cmd spring-boot:run
```

The backend will start on `http://localhost:8080`

### Frontend Setup
1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The frontend will start on `http://localhost:5173` (or another port if 5173 is busy)

### First Time Setup
1. Start the backend first (it needs to be running for the frontend to work)
2. Start the frontend
3. Open `http://localhost:5173` in your browser
4. Click "Login" in the navigation bar
5. Create an account (email is optional but must be .edu if provided)
6. Start creating and joining orders!

### API Endpoints
- Backend API: `http://localhost:8080/api`
- Frontend proxy: Automatically configured to proxy `/api` requests to the backend

## 🛠 Tech Stack

- Frontend: React 18 + TypeScript + Vite
- Backend: Java Spring Boot + H2 Database (in-memory for development)

## 👥 Team

Campus sharing hackathon project - Nov 2025
