# Agrikultivate — Admin Portal Overview

The Admin Portal is a high-privilege management interface designed for platform administrators to oversee the marketplace's ecosystem. It provides real-time analytics, user management, and moderation tools.

## 🏗️ Dashboard Architecture
The portal uses a consistent layout across all views, ensuring a premium and professional feel.

- **Sidebar Navigation**: A dark-themed (`#1A2B1A`) fixed sidebar on desktop, collapsible into a mobile drawer. It contains links to all management sections.
- **Top Header**: Displays the current page title and subtitle, with a mobile menu toggle.
- **Role-Based Access**: Restricted to users with the `admin` role, verified via Supabase Auth metadata.

---

## 📊 Pages & Features

### 1. Admin Overview
The landing page for administrators, providing a "pulse check" of the platform.
- **Quick Stats**: Real-time counters for Total Users, Total Orders, and Active Products.
- **GMV Tracking**: Displays the total Gross Merchandise Value from completed transactions.
- **Welcome Hub**: A centralized area describing the portal's capabilities.

### 2. User Management
Allows administrators to manage the platform's user base (Buyers, Sellers, and Admins).
- **User Directory**: A comprehensive table listing name, email, role, and registration date.
- **Search & Filter**: Real-time search by user name or email address.
- **Moderation**: Placeholder functionality for banning users to maintain platform safety.

### 3. Order Analytics
Provides visibility into the platform's transactional health.
- **Financial Metrics**:
    - **Completed GMV**: Total revenue from fulfilled orders.
    - **Pending Pipeline**: Value of orders currently in processing (Pending, Paid, To Ship).
    - **Order Velocity**: Total count of all orders placed on the platform.
- **Transaction Log**: A detailed table of recent orders showing buyer/seller associations and fulfillment status.

### 4. Product Oversight
Centralized moderation of the marketplace catalog.
- **Catalog View**: List of all products including thumbnails, pricing, and seller details.
- **Visibility Toggle**: Admins can instantly hide (`is_active: false`) or restore product listings to handle prohibited items or disputes.
- **Product Search**: Easily find specific listings or browse products by a specific seller.

### 5. Platform Health
Monitors the underlying infrastructure supporting Agrikultivate.
- **System Status**: Global operational indicator.
- **Service Monitoring**:
    - **Frontend Hosting**: Status of the Vite/Web server.
    - **Database**: Connectivity status with Supabase.
    - **Network**: Real-time latency metrics to ensure a responsive experience.

---

## 🛠️ Technology Stack
- **Framework**: React with Vite
- **Styling**: Vanilla CSS / Tailwind-like utility classes with a custom green-centric color palette (`#4A7C59`, `#2C3E2E`).
- **Icons**: Lucide React
- **Backend**: Supabase (Real-time DB & Auth)
