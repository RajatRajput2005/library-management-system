# Library Management System

A **full-stack Library Management System** built for a technical assessment. This system allows management of books, members, and user roles, along with a complete workflow for issuing and returning books.

## Features

### Authentication & Authorization
- Secure login system using **NextAuth.js**.
- Role-based access control (**Admin** vs **User**).

### Maintenance Module (Admin only)
- Add, update, and view books.
- Add, update, and view memberships.
- Add and view system users with **password hashing** (bcryptjs).

### Transactions Module
- Public book search functionality.
- Secure workflow for issuing a book to a member.
- Book return workflow, including **automated fine calculation** for overdue items.

### Reports Module (Admin only)
- View all currently overdue books.

## Technology Stack
- **Framework:** Next.js (App Router)  
- **Database:** MongoDB with Mongoose  
- **Authentication:** NextAuth.js  
- **Password Hashing:** bcryptjs  
- **Styling:** Tailwind CSS  

## Getting Started

### Prerequisites
- Node.js installed
- MongoDB running locally or a MongoDB URI

### Installation
1. Clone the repository:  
   ```bash
   git clone https://github.com/RajatRajput2005/library-management-system
   cd library-management-system
Install dependencies:

npm install


Set up environment variables:

Create a .env.local file in the root directory.

Add all necessary variables based on .env.example.

Run the development server:

npm run dev


Open your browser and visit: http://localhost:3000
