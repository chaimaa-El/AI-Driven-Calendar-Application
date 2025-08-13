[![Review Assignment Due Date](https://classroom.github.com/assets/deadline-readme-button-22041afd0340ce965d47ae6ef1cefeee28c7c493a6346c4f15d667ab976d596c.svg)](https://classroom.github.com/a/6hBsRUe3)

# AI-Driven Calendar Application

This repository contains the source code for the **AI-Driven Calendar Application**, a full-stack web application developed as part of the **Summer Semester 2025 AI-Driven Software Development** final project.  
The application features user management, event scheduling (including recurring events and sharing), event tagging, and data persistence.

---

## 1. Required Tools and Technologies

To build and run this application, the following tools and SDKs are required on your system:

- **Java Development Kit (JDK):** Version 21 or newer (e.g., OpenJDK 21)
- **Node.js:** LTS version 18 or newer
- **Maven:** Version 3.8.x or newer (for backend dependency management and build)
- **npm:** Version 8.x or newer (comes with Node.js, for frontend dependency management)
- **Git:** For cloning the repository and version control.
- **Web Browser:** Chrome & Firefox (for running the frontend application)

---

## 2. Setup and Running the Application

Follow these steps to set up and run the Calendar Application locally.

### 2.1. Clone the Repository

```
git clone https://github.com/se2p/ss25-ai-lab-final-project-chaimaa-El.git
cd ss25-ai-lab-final-project-chaimaa-El
``` 
# Calendar Application

## 2.2. Backend Setup and Run

The backend is a Spring Boot application.

### Navigate to the backend directory:

```bash
cd backend
```
### Clean and Install Backend Dependencies

It's crucial to perform a clean build and purge the local Maven repository to ensure all dependencies are correctly downloaded and no corrupted artifacts remain. This step is especially important if you encounter any compilation or runtime errors related to dependencies.

```
mvn clean
mvn dependency:purge-local-repository # Confirm 'y' if prompted
mvn install
```

### Run the Backend Application

```
mvn spring-boot:run
```
The backend application will start on `http://localhost:8080`. You should see logs indicating successful startup.

##2.3. Frontend Setup and Run

###The frontend is a React application.
Open a new terminal window (keep the backend terminal running).
Navigate to the frontend directory:
```
cd frontend
```
Install Frontend Dependencies:
```
npm install
```
This command will install all the required Node.js packages for the frontend.
Run the Frontend Application:
```
npm run dev
```
The frontend application will start on http://localhost:5173 (or another available port if 5173 is in use). Your default web browser should automatically open the application.

## 3. Running Tests

Both the backend and frontend include automated test suites.
### 3.1. Running Backend Tests
Navigate to the backend directory:
```
cd backend
```
Execute backend tests:
```
 mvn test
```
This command will run all unit and integration tests for the Spring Boot backend.

### 3.2. Running Frontend Tests
Navigate to the frontend directory:
```
cd frontend
```
Execute frontend tests:
```
npm test
```
This command will run all unit and component tests for the React frontend.

## 4. Implemented Features

This application implements the following core features as per the project requirements:

- **User Management**: Register, Login, Logout, and Change Password functionality.
- **Calendar Views**: Supports monthly, weekly, and daily views to display events.
- **Event Management**: Create, Edit, and Delete events with title, description, start/end date/time, and tags.
- **Recurring Events**: Events can be configured to repeat daily, weekly, monthly, or yearly.
- **Event Tags**: Events can be tagged with user-defined categories.
- **Data Persistence**: All user and event data is stored persistently in an H2 database.
- **Security**: Secure user authentication using JWT tokens, password hashing (BCrypt), and Spring Security.
- **Responsiveness**: The user interface is designed to be responsive and functional across desktop and mobile devices.
- **Event Sharing**: Events can be shared with other users, allowing for collaborative event management.
- **Location**: Each event can include a location field.

## 5. Application Screenshots

Here are some screenshots showcasing some of the key features and user interface of the Calendar Application:

### Landing Page
![Landing Page](screenshots/landing-page.png)

### Login Form
![Login Form](screenshots/login-form.png)

### Registration Form
![Registration Form](screenshots/registration-form.png)

### Monthly Calendar View
![Monthly Calendar View](screenshots/monthly-calendar-view.png)

### Weekly Calendar View
![Weekly Calendar View](screenshots/weekly-calendar-view.png)

### Daily Calendar View
![Daily Calendar View](screenshots/daily-calendar-view.png)

### Agenda View
![Agenda View](screenshots/agenda-view.png)

### Event Creation
![Event Creation](screenshots/event-creation-1.png)
![Event Creation](screenshots/event-creation-2.png)

### Edit/Delete Form
![Edit/Delete Form](screenshots/edit-form.png)

### Event Sharing Confirmation
![Event Sharing Confirmation](screenshots/event-sharing-confirmation.png)

### Recurring Events
![Recurring Events](screenshots/recurrent-event.png)


