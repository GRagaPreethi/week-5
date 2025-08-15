# Task Manager App

## Overview

A full-stack task management application built with React and Express, originally designed to use Firebase but currently configured with a PostgreSQL + Drizzle setup. The app provides user authentication and CRUD operations for task management with a modern UI built using shadcn/ui components and Tailwind CSS.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Library**: shadcn/ui components with Radix UI primitives for accessibility
- **Styling**: Tailwind CSS with custom CSS variables for theming
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query for server state management
- **Authentication**: Firebase Auth integration on the client side
- **Forms**: React Hook Form with Zod validation

### Backend Architecture
- **Runtime**: Node.js with Express.js server
- **Language**: TypeScript with ES modules
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Authentication**: Firebase Admin SDK for token verification
- **API Design**: RESTful endpoints with middleware-based authentication
- **Build Process**: ESBuild for production builds

### Data Storage Solutions
- **Primary Database**: PostgreSQL (configured via DATABASE_URL)
- **ORM**: Drizzle with migrations support
- **Schema Management**: Shared schema definitions using Zod for validation
- **Connection**: Neon serverless PostgreSQL connector

### Authentication and Authorization
- **Client Authentication**: Firebase Auth with email/password
- **Server Authentication**: Firebase Admin SDK for token verification
- **Authorization Pattern**: JWT token-based authentication with middleware
- **User Context**: React Context API for managing authentication state
- **Protected Routes**: Route-level authentication guards

### Key Design Patterns
- **Monorepo Structure**: Shared schema and types between client and server
- **Type Safety**: Full TypeScript integration with Zod schema validation
- **Error Handling**: Centralized error handling with toast notifications
- **Component Architecture**: Modular UI components with consistent design system
- **API Layer**: Abstract query functions with token management
- **Responsive Design**: Mobile-first approach with Tailwind breakpoints

## External Dependencies

### Core Framework Dependencies
- **React Ecosystem**: React 18 with TypeScript, Vite, and modern hooks
- **Express.js**: Web server framework with middleware support
- **Drizzle**: Type-safe ORM with PostgreSQL support

### UI and Styling
- **shadcn/ui**: Complete component library built on Radix UI
- **Tailwind CSS**: Utility-first CSS framework
- **Radix UI**: Headless UI components for accessibility
- **Class Variance Authority**: Component variant management
- **Lucide React**: Icon system

### Authentication Services
- **Firebase**: Authentication service and Admin SDK
- **Neon Database**: Serverless PostgreSQL hosting

### Development and Build Tools
- **Vite**: Frontend build tool and dev server
- **ESBuild**: Backend build tool for production
- **TypeScript**: Static type checking
- **Zod**: Schema validation library

### Data Management
- **TanStack Query**: Server state management and caching
- **React Hook Form**: Form handling with validation
- **Date-fns**: Date manipulation utilities

### Additional Integrations
- **Replit**: Development environment integration with error overlays and cartographer
- **PostCSS**: CSS processing with Tailwind and Autoprefixer