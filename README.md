# Employee Management Portal

A full-stack Employee Management Portal developed using **React.js, Node.js, Express.js, and SQLite**. The application is designed to manage multiple companies, employees, employee information, digital identification cards, and verification workflows through a web-based interface.

The project includes an administrative dashboard, employee management functionality, digital ID cards, QR code generation, and employee/dependent information management.

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Main Features](#main-features)
3. [Technologies Used](#technologies-used)
4. [Project Structure](#project-structure)
5. [Application Architecture](#application-architecture)
6. [Prerequisites](#prerequisites)
7. [Installation and Setup](#installation-and-setup)
8. [Environment Configuration](#environment-configuration)
9. [Database Configuration](#database-configuration)
10. [Running the Application](#running-the-application)
11. [Demo Data](#demo-data)
12. [API Routes](#api-routes)
13. [Authentication and Security](#authentication-and-security)
14. [Digital ID Card and QR Verification](#digital-id-card-and-qr-verification)
15. [Email and OTP Functionality](#email-and-otp-functionality)
16. [Current Development Status](#current-development-status)
17. [Future Improvements](#future-improvements)
18. [Author](#author)

---

## Project Overview

The Employee Management Portal is a web application that provides a centralized platform for managing employee records and company information.

The application supports multiple companies, allowing company-related employee records and administrative information to be managed separately.

Administrators can manage employee information, view dashboards, access employee records, and generate digital identification cards.

The system also includes QR-based verification and OTP-related workflows intended to provide additional verification when accessing employee information.

---

## Main Features

### 1. Authentication and Authorization
- User login functionality.
- JWT-based authentication.
- Protected application routes.
- Backend authentication middleware.
- Token-based session handling.

### 2. Multi-Company Management
- Support for multiple companies.
- Company information management.
- Company-specific employee records.
- Company identification through unique slugs.

### 3. Employee Management
- Add and manage employee records.
- Store employee personal information.
- Maintain employee identification details.
- Manage employee contact information.
- Associate employees with their respective companies.
- View employee details through the application.

### 4. Admin Dashboard
- Administrative dashboard interface.
- Centralized access to employee information.
- Company and employee management.
- Organized application navigation.

### 5. Digital Employee ID Cards
- Digital employee identification cards.
- Front and back card layouts.
- Employee information displayed on cards.
- QR code integration.
- Direct card viewing.
- PDF card download functionality.

### 6. QR Code Verification
- QR code generation for employee cards.
- Verification page for employee identification.
- Company-specific employee card URLs.
- Employee information retrieval through the verification workflow.

### 7. Employee Dependents and Family Information
- Employee dependent information management.
- Display of dependent details.
- Family information representation.
- Family tree-related information display.

### 8. OTP Verification
- OTP-based verification workflow.
- Email-based OTP delivery integration.
- Backend OTP routes.
- Verification interface.

### 9. Email Functionality
- Nodemailer integration.
- Email delivery functionality.
- OTP-related email integration.
- Employee card email delivery functionality.

### 10. PDF and QR Code Generation
- Digital card PDF download.
- QR code generation.
- QR code integration within employee identification cards.

---

## Technologies Used

### Frontend

| Technology | Purpose |
|---|---|
| React.js | User interface development |
| Vite | Frontend development server and build tool |
| React Router DOM | Application routing |
| Zustand | State management |
| Axios | HTTP requests and API integration |
| React Hot Toast | Notifications |
| QRCode React | QR code rendering |
| React Icons | Application icons |

### Backend

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js | Backend API development |
| SQLite | Relational database |
| Better-SQLite3 | SQLite database operations |
| JWT | Authentication |
| BcryptJS | Password hashing |
| Nodemailer | Email integration |
| QRCode | QR code generation |
| Helmet | HTTP security headers |
| CORS | Cross-origin resource sharing |
| Express Rate Limit | Request rate limiting |
| Dotenv | Environment configuration |
| UUID | Unique identifier generation |

---

## Project Structure

The project is organized into separate frontend and backend applications.

```text
secure-employee-portal/
│
├── backend/
│   ├── config/
│   │   └── database.js
│   │
│   ├── models/
│   │   ├── Company.js
│   │   └── Employee.js
│   │
│   ├── routes/
│   │   ├── auth.js
│   │   ├── companies.js
│   │   ├── employees.js
│   │   ├── otp.js
│   │   └── card.js
│   │
│   ├── middleware/
│   │
│   ├── server.js
│   ├── seed.js
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── store/
│   │   └── ...
│   │
│   └── package.json
│
├── package.json
├── package-lock.json
└── README.md
```

*Note: This is an overview of the main project structure. Individual folders may contain additional files and components.*

---

## Application Architecture

The application follows a frontend/backend architecture.

### Frontend

The React frontend handles:
- User interface rendering.
- Login and authentication screens.
- Dashboard views.
- Employee management interfaces.
- Digital ID card display.
- QR verification pages.
- Communication with backend APIs.

### Backend

The Express backend handles:
- API requests and responses.
- Authentication and authorization.
- Employee and company operations.
- Database interactions.
- OTP-related operations.
- Card and verification endpoints.
- Email-related operations.

### Database

SQLite is used to store application information, including company and employee records.

The backend communicates with SQLite through the database configuration and model files.

---

## Prerequisites

Make sure the following software is installed:

- Node.js
- npm
- Git
- Visual Studio Code (recommended)

You can check your installed versions using:

```bash
node -v
npm -v
git --version
```

---

## Installation and Setup

### Step 1: Clone the Repository

```bash
git clone https://github.com/rassanihemant/secure-employee-portal
```

Navigate into the project directory:

```bash
cd secure-employee-portal
```

### Step 2: Install Root Dependencies

```bash
npm install
```

### Step 3: Install Backend Dependencies

```bash
cd backend
npm install
```

### Step 4: Install Frontend Dependencies

```bash
cd ../frontend
npm install
```

Return to the project root:

```bash
cd ..
```

---

## Environment Configuration

Create a `.env` file inside the `backend` directory.

```env
PORT=5000

JWT_SECRET=your_secure_secret_key

JWT_EXPIRES_IN=7d

FRONTEND_URL=http://localhost:5173
```

### Environment Variables

| Variable | Description |
|---|---|
| PORT | Backend server port |
| JWT_SECRET | Secret used for signing JWT tokens |
| JWT_EXPIRES_IN | Token expiration duration |
| FRONTEND_URL | Frontend application URL |

**Important:**

- Replace `your_secure_secret_key` with a strong, randomly generated secret.
- Never publish your actual `.env` file.
- Configure any additional email credentials required by the email implementation.
- Do not commit passwords, API keys, tokens, or private credentials to GitHub.

---

## Database Configuration

The application uses SQLite as its database.

The database connection and initialization are handled through:

```text
backend/config/database.js
```

The database is initialized by the backend application, and the required tables are created through its database setup logic.

The database file is generated locally when the application initializes.

There is no need to install or configure a separate database server for the standard local setup.

**Important:** Keep the local database file out of the public repository if it contains personal or confidential information.

---

## Running the Application

You can run the frontend and backend together from the project root.

### Start Both Applications

```bash
npm run dev
```

The applications run at:

| Application | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend | http://localhost:5000 |
| Backend Health Check | http://localhost:5000/api/health |

### Run Backend Separately

```bash
npm run backend
```

Or:

```bash
cd backend
npm run dev
```

### Run Frontend Separately

```bash
npm run frontend
```

Or:

```bash
cd frontend
npm run dev
```

---

## Demo Data

The project includes a seed script for creating sample company and employee records.

Run the following command from the project root:

```bash
node backend/seed.js
```

The seed script creates sample data for demonstration purposes.

### Sample Login Information

The current seed script provides the following sample administrator account:

| Field | Value |
|---|---|
| Company | Lahore Stock Exchange |
| Username | lse-admin |
| Password | lse@123 |

**Security Note:** These are demonstration credentials only. Do not use them in a production environment. Change or remove default credentials before deployment.

---

## API Routes

The backend exposes REST API endpoints through Express.js.

The following route groups are mounted in the backend server:

| Route | Purpose |
|---|---|
| `/api/auth` | Authentication and login |
| `/api/employees` | Employee-related operations |
| `/api/companies` | Company management |
| `/api/otp` | OTP-related operations |
| `/api/card` | Employee card and verification operations |
| `/api/health` | Backend health check |

The exact HTTP methods, request parameters, and response formats are defined in the respective route files.

---

## Authentication and Security

The application uses several security-related technologies:

- JSON Web Tokens (JWT) for authentication.
- BcryptJS for password hashing.
- Helmet for security-related HTTP headers.
- CORS configuration for frontend/backend communication.
- Express Rate Limit for limiting repeated requests.
- Environment variables for sensitive configuration.

Protected backend operations require appropriate authentication.

---

## Digital ID Card and QR Verification

The application includes a digital employee identification card system.

Each employee card is designed to display relevant employee information and a QR code.

The QR code is intended to provide access to an employee verification page.

The card functionality includes:

- Front and back card layouts.
- Employee information display.
- QR code generation.
- Direct card viewing.
- PDF download.
- Email delivery integration.

The QR verification workflow is connected to the backend card routes.

---

## Email and OTP Functionality

The application includes email-related functionality using Nodemailer.

The intended workflows include:

- OTP generation and verification.
- Sending OTP codes through email.
- Sending employee identification cards through email.
- Supporting email-based verification processes.

These workflows require valid email configuration and testing.

---

## Current Development Status

**Project status: Development / Demonstration**

The project has been set up again on a new development machine. The main application interface and several core application areas are available for demonstration.

Some functionality is not currently fully operational and requires further configuration, debugging, and testing.

The areas requiring additional work include:

- OTP verification and email delivery.
- Sending employee cards through email.
- Complete card verification workflow.
- Email-related integrations.

The current repository and screenshots should therefore be considered a demonstration of the application's development work and structure, not a claim that every feature is production-ready.

---

## Future Improvements

Potential improvements include:

- Complete testing of OTP and email workflows.
- Improve QR-based verification.
- Add further employee management features.
- Improve error handling and validation.
- Strengthen application security.
- Add automated testing.
- Improve deployment and production configuration.
- Add comprehensive API documentation.

---

## Author

**Developed as a Full-Stack Web Development Project**

Technologies: React.js, Node.js, Express.js, SQLite.

GitHub: https://github.com/rassanihemant/secure-employee-portal

---

## License

This project is available for review and demonstration. Please contact the author before redistributing or using the project commercially.
