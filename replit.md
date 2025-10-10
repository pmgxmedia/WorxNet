# WorxNet - Verified Technical Service Provider Platform

## Overview

WorxNet is a South African marketplace platform that connects consumers with verified technical service providers specializing in CCTV installations, alarm systems, access control, network infrastructure, Wi-Fi solutions, and NDI networks. The platform addresses the critical problem of consumer fraud by maintaining a curated directory of background-checked and verified service providers.

The application is built as a modern web platform with a React frontend using Vite, an Express.js backend, and PostgreSQL database with Drizzle ORM. It features a clean, trust-focused design inspired by modern SaaS platforms, with mobile-first responsive design and comprehensive SEO optimization.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite for build tooling and development server
- **Routing**: Wouter for client-side routing with comprehensive page structure:
  - **Main Pages**: Home, Provider Listings, Provider Details, Admin Dashboard, Provider Dashboard
  - **Company Pages**: About Us, How It Works, Verification Process, Safety Standards, Contact
  - **Provider Pages**: Join Application, Verification Requirements, Support Center
- **UI Components**: Radix UI primitives with Tailwind CSS for styling, following a design system with consistent theming
- **State Management**: TanStack Query for server state management and data fetching
- **Form Handling**: React Hook Form with Zod validation for type-safe form management

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **API Design**: RESTful API with endpoints for provider listings, filtering, and individual provider details
- **Data Layer**: In-memory storage implementation with interface for future database integration
- **Middleware**: Request logging, JSON parsing, CORS handling, and error management

### Database Schema
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Tables**: 
  - Service providers with comprehensive business information, verification status, and contact details
  - Reviews and ratings system linked to providers
  - Service categories for classification
  - User authentication tables
- **Data Types**: JSON fields for arrays (services, coverage areas, specialties), decimal for ratings, timestamps for audit trails

### Authentication & Authorization
- Session-based authentication setup with potential for user registration and provider dashboards
- Verification system for service providers with background checks and professional credential validation

### Search & Filtering System
- Multi-criteria filtering by service type, location, rating, and verification status
- Full-text search capabilities across provider names, descriptions, and services
- Geographic filtering by province and city coverage areas

### SEO & Performance Optimization
- Server-side rendering capability for improved search engine visibility
- Dynamic metadata generation for provider detail pages
- Optimized image loading and responsive design for mobile performance
- Clean URL structure with semantic routing

## External Dependencies

### UI Framework & Styling
- **Radix UI**: Comprehensive set of accessible, unstyled UI primitives for consistent component behavior
- **Tailwind CSS**: Utility-first CSS framework with custom color scheme and design tokens
- **Lucide React**: Icon library providing consistent iconography throughout the platform

### Data Management
- **TanStack Query**: Server state management for efficient data fetching, caching, and synchronization
- **Drizzle ORM**: Type-safe database ORM with PostgreSQL support
- **Zod**: Runtime type validation for API responses and form data

### Development Tools
- **Vite**: Modern build tool providing fast development server and optimized production builds
- **TypeScript**: Static type checking for improved code quality and developer experience
- **ESBuild**: Fast JavaScript bundler for server-side code compilation

### Database & Hosting
- **PostgreSQL**: Primary database for storing provider information, reviews, and user data
- **Neon Database**: Serverless PostgreSQL provider for cloud hosting (based on connection string format)

### Third-Party Services
- **Unsplash**: Stock photography service for provider profile images and platform imagery
- **Google Fonts**: Web font delivery for typography (Geist, DM Sans, Fira Code font families)

### Development Environment
- **Replit**: Cloud-based development environment with integrated deployment capabilities
- **Cartographer**: Replit's file system mapping tool for development workflow optimization