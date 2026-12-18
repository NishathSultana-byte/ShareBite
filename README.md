# ShareBite – Food Donation & Surplus Food Redistribution Platform

**Rescue Food. Reduce Waste. Feed Communities.**

ShareBite is a MERN-stack web application designed to reduce food waste by connecting food donors, NGOs, and buyers through a single platform. It supports free food donations for eligible NGOs and discounted surplus food sales for consumers.

## 1. Project Overview

Food waste and food insecurity are two important challenges. ShareBite aims to address both by providing a digital platform where surplus food can be listed, discovered, reserved, and redistributed.

The application supports three primary user roles:

- **Donor:** Lists available food for donation or discounted sale and manages reservations.
- **NGO:** Discovers and reserves free food donations.
- **Buyer:** Browses and reserves discounted surplus food.

## 2. Features and Functionality

### Authentication and User Management
- User registration and login.
- Email OTP verification.
- Password hashing and JWT-based authentication.
- Role-based access control.
- User profile management.

### Food Listings
- Create food donation and surplus sale listings.
- Browse available food listings.
- Store food quantity, location, pricing, and relevant dates.
- Track food safety and pickup deadlines using expiration-related fields.

### Reservations
- NGOs can reserve free donation listings.
- Buyers can reserve discounted surplus food.
- Donors can manage reservation statuses.
- Stock availability is updated during reservations.
- Stock is restored when eligible reservations are cancelled.

### Reviews
- Buyers can submit ratings and comments for completed reservations.
- Reviews help establish trust between users.

## 3. Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JWT, bcrypt |
| Email Verification | Resend |
| API Testing | Postman |
| Development Tools | VS Code, Code0, Git, GitHub |

## 4. Project Architecture

ShareBite follows a client-server architecture.

```text
ShareBite/
│
├── client/
│   ├── public/
│   └── src/
│       ├── context/
│       ├── layouts/
│       ├── pages/
│       ├── services/
│       ├── App.jsx
│       └── main.jsx
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── utils/
│   └── server.js
│
└── .gitignore
```

**Frontend:** React provides the user interface and communicates with backend APIs.

**Backend:** Express.js handles API requests, authentication, authorization, listing operations, reservations, and reviews.

**Database:** MongoDB stores user accounts, food listings, reservations, and reviews.

## 5. Installation and Setup

### Prerequisites

- Node.js and npm
- MongoDB Atlas account
- Git
- Code editor (VS Code recommended)

### Step 1: Clone the repository

```bash
git clone https://github.com/NishathSultana-byte/ShareBite.git
cd ShareBite
```

### Step 2: Install backend dependencies

```bash
cd server
npm install
```

### Step 3: Configure environment variables

Create a `.env` file inside the `server` directory.

Add the following variables using your own credentials:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
RESEND_API_KEY=your_resend_api_key
```

Never publish your actual environment variables or API keys.

### Step 4: Start the backend

Run the development command configured in `server/package.json`.

### Step 5: Install frontend dependencies

Open another terminal:

```bash
cd client
npm install
```

### Step 6: Start the frontend

Run the development command configured in `client/package.json`.

Open the local frontend URL displayed by Vite in your browser.

## 6. Testing and Validation

The application was manually tested using its major user workflows.

| Test workflow | Result |
|---|---|
| User registration and login | Passed |
| Donor creates food listings | Passed |
| NGO reserves free donations | Passed |
| Buyer reserves surplus food | Passed |
| Donor manages reservations | Passed |
| Buyer submits reviews | Passed |

Postman was also used during backend API development and testing.

## 7. Screenshots and Demo

## Screenshots

### 1. Homepage
![ShareBite Homepage](screenshots/home.png)

### 2. Registration Page
![Registration Page](screenshots/Registration%20page.png)

### 3. Login Page
![Login Page](screenshots/Login%20page.png)

### 4. Donate Food Page
![Donate Food Page](screenshots/Donation%20food%20page.png)

### 5. Buy Surplus Page
![Buy Surplus Page](screenshots/Buy%20surplus%20page.png)

### 6. Food Listing Form
![Food Listing Form](screenshots/Food%20listing%20form.png)

### 7. Donor Management Dashboard
![Donor Management](screenshots/Donar%20management%20page.png)

### 8. Buyer Reservations
![Buyer Reservations](screenshots/Buyer%20my%20reservation%20page.png)

### 9. NGO Reservations
![NGO Reservations](screenshots/NGO%20my%20reservation%20page.png)

### 10. My Profile
![My Profile](screenshots/My%20profile.png)

### 11. Profile Dropdown
![Profile Dropdown](screenshots/Profile%20dropdown.png)

## 8. AI-Assisted Development Experience – Code0

Code0, a VS Code extension, was used as an AI-assisted development tool during the assessment.

Four activities were completed:

### Activity 1: Repository Architecture Analysis
- Used Code0 to examine the existing project structure.
- Reviewed the separation between frontend, backend, API routes, and database models.
- Independently reviewed the project structure and implementation.

### Activity 2: Backend API Review
- Used Code0 to review backend API organization and implementation.
- Examined listing operations, reservation handling, stock management, and review functionality.
- Compared its observations against the existing implementation.

### Activity 3: Authentication and Authorization Review
- Used Code0 to examine authentication and authorization-related code.
- Reviewed JWT authentication, password handling, user roles, and frontend authentication context.
- Evaluated the suggestions against the existing code.

### Activity 4: Application Testing Plan
- Used Code0 to generate a manual testing plan for major application workflows.
- Reviewed scenarios involving registration, listings, reservations, stock management, reviews, and unauthorized operations.
- Independently performed manual testing of the application's six major workflows.

**How Code0 helped:** It provided additional perspectives on architecture, backend implementation, authentication, and testing scenarios.

**Independent verification:** Code0's suggestions were treated as recommendations rather than automatically accepted changes. The existing implementation and application behavior were checked independently.

**Outcome:** Four AI-assisted review and planning activities were completed, and their reports were saved as assessment evidence. These activities were read-only and did not directly modify project files.

## 9. Known Limitations and Future Improvements

Potential future enhancements include:

- Stronger automated testing and expanded edge-case coverage.
- Additional backend authorization checks.
- Improved location-based food discovery.
- Notifications for reservation updates and approaching food deadlines.
- Deployment and production monitoring.
- Improved food verification and trust mechanisms.

## 10. Project Information

**Project Name:** ShareBite  
**Project Type:** Full-Stack Web Application  
**Technology:** MERN Stack  
**Repository:** https://github.com/NishathSultana-byte/ShareBite  
**Developer:** Nishath Sultana

---

*ShareBite – Rescue