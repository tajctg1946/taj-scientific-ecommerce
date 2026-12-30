# Taj Scientific & Surgical Pvt. Ltd. — Medical Equipment E-Commerce Platform

Complete full-stack corporate website and medical/scientific equipment e-commerce platform for **Taj Scientific & Surgical Pvt. Ltd.**, importing medical and surgical instruments from China and distributing them throughout Bangladesh.

- **Phone:** `+8801737634507`
- **Email:** `tajctg1946@gmail.com`
- **Target Market:** Bangladesh
- **Currency:** Bangladeshi Taka (`BDT` / `৳`)

---

## Architecture & Technology Stack

| Layer | Technology |
| --- | --- |
| **Frontend** | React 18, TypeScript, Vite 6, Tailwind CSS, React Router v6, Framer Motion, Lucide React, React Hook Form, Zod, Axios, `@emailjs/browser` |
| **Backend** | Node.js (ESM), Express.js, Mongoose ODM, JWT (`jsonwebtoken`), `bcryptjs`, Zod validation, Helmet, CORS, Express Rate Limit, Multer |
| **Database** | MongoDB Atlas (11 normalized collections: `User`, `Address`, `Category`, `Brand`, `Product`, `Cart`, `Order`, `Payment`, `FAQ`, `WebsiteSettings`, `AdminActivityLog`) |
| **Media** | Cloudinary (multi-image uploads, automatic `f_auto,q_auto` delivery, public ID cleanup) |
| **Contact Email** | EmailJS (client-side public key + configurable service & template IDs) |
| **Deployment** | Frontend on Vercel (`frontend/vercel.json`) · Backend on Render (`render.yaml`) |

### Brand Design System (Extracted from Official Logo)
- **Primary Deep Teal:** `#1C6375` (dark `#144B59`, deep `#0E3540`, tint `#EEF6F8`)
- **Secondary Muted Slate:** `#687679` (borders `#DCE3E5`)
- **Restrained Warm Gold Accent:** `#B98A3E` (hover `#996F2E`, soft `#FBF5EB`)
- **Backgrounds:** `#FFFFFF` and `#F7F9FA`
- **Typography:** `Plus Jakarta Sans` (headings) + `Inter` (body)
- **Logo Assets:** `frontend/public/taj-logo.webp` & `frontend/public/taj-logo.jpg` (preserved unaltered)

---

## Repository Structure

```text
.
├── backend/
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── app.js                  # Express app, Helmet, CORS, rate limit, sanitization, routes
│       ├── server.js               # Entry point, DB connect, default settings/FAQs & admin init
│       ├── config/                 # env.js, db.js, cloudinary.js
│       ├── models/                 # User, Address, Category, Brand, Product, Cart, Order, Payment, FAQ, WebsiteSettings, AdminActivityLog
│       ├── middleware/             # auth.js, validate.js, sanitize.js, upload.js, errorHandler.js
│       ├── services/               # cloudinaryService.js, bkashService.js, settingsService.js, auditLogService.js, adminBootstrap.js
│       ├── validators/             # schemas.js (Zod request validation)
│       ├── controllers/            # auth, account, catalog, cart, order, admin
│       ├── routes/                 # auth, account, catalog, cart, order, admin
│       ├── utils/                  # AppError, asyncHandler, slugify, orderNumber
│       └── scripts/                # seedAdmin.js, verifyApi.test.js
├── frontend/
│   ├── .env.example
│   ├── vercel.json                 # SPA rewrite rules for Vercel
│   ├── package.json
│   ├── public/                     # Official company logo files
│   └── src/
│       ├── components/             # BrandLogo, Header (autocomplete + dynamic categories), Footer, CartDrawer, ProductCard, ProtectedRoute
│       ├── context/                # AuthContext, CartContext, SiteContext, ToastContext
│       ├── layouts/                # StoreLayout, AdminLayout
│       ├── pages/                  # Home, Products, ProductDetail, About, Contact, FAQ, Legal, Auth, Cart, Checkout, AccountDashboard
│       ├── pages/admin/            # Overview, Products, Categories, Brands, Orders, Customers, Settings/CMS, FAQs, ActivityLogs
│       ├── services/               # api.ts
│       ├── types/                  # index.ts
│       └── utils/                  # format.ts (BDT formatting, 64 Bangladesh districts, status helpers)
├── render.yaml                     # Render deployment blueprint for backend
├── .gitignore
└── README.md
```

---

## Local Development Setup

### Prerequisites
- Node.js `>= 20.x`
- MongoDB Atlas connection URI (or local MongoDB instance)
- Cloudinary account (for image and payment receipt uploads)
- EmailJS account (for Contact Us form)

### 1. Configure Backend
```bash
cd backend
cp .env.example .env
```
Edit `backend/.env` and set your real credentials:
- `MONGODB_URI` — MongoDB Atlas URI
- `JWT_SECRET` — strong random 64-character secret
- `CLIENT_URL` — `http://localhost:5173`
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
- `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME`, `ADMIN_PHONE`
- `EMAILJS_SERVICE_ID`, `EMAILJS_OTP_TEMPLATE_ID`, `EMAILJS_PUBLIC_KEY`, `EMAILJS_PRIVATE_KEY` *(for server-side Email OTP verification on customer registration and OTP login; enable "Allow EmailJS API for non-browser applications" in EmailJS Account → Security)*

Install dependencies (if not already installed):
```bash
npm install
```

### 2. Initialize the Administrator Account
Customers can never self-register as administrators. Initialize your protected admin account from the environment variables in `backend/.env`:
```bash
npm run seed:admin
```
*(The server also safely ensures this initial admin account exists on first boot whenever `ADMIN_EMAIL` and `ADMIN_PASSWORD` are provided.)*

### 3. Run the Backend Server
```bash
npm run dev
```
Verify the health endpoint: `http://localhost:5000/api/health`

### 4. Configure & Run Frontend
```bash
cd frontend
cp .env.example .env
```
Edit `frontend/.env`:
```env
VITE_API_URL=http://localhost:5000/api
VITE_EMAILJS_SERVICE_ID=your_service_id
VITE_EMAILJS_TEMPLATE_ID=your_template_id
VITE_EMAILJS_PUBLIC_KEY=your_public_key
```
*(Never place an EmailJS private key in frontend environment variables.)*

Install dependencies & start development server:
```bash
npm install
npm run dev
```
Open `http://localhost:5173` for the storefront and `http://localhost:5173/admin/login` for the administrator dashboard.

---

## Testing & Verification

### Backend API & Security Tests
```bash
cd backend
npm test
```
Covers Bangladesh phone validation, product discount rules, payment method validation, NoSQL injection sanitization, delivery zone & free-threshold calculation, health checks, and 401/404 enforcement.

### Frontend Production Build Check
```bash
cd frontend
npm run build
```

---

## Production Deployment Guide

### 1. MongoDB Atlas
1. Create a cluster in MongoDB Atlas and create a database user with read/write permissions.
2. Under **Network Access**, allow your Render outbound IPs (or `0.0.0.0/0` if using dynamic Render IPs).
3. Copy the SRV connection string into `MONGODB_URI`.

### 2. Cloudinary
1. Retrieve your **Cloud Name**, **API Key**, and **API Secret** from the Cloudinary Console.
2. Add them to your Render backend environment variables. Uploaded images are stored in `taj-scientific/{products,categories,brands,receipts,site}`.

### 3. Backend Deployment (Render)
1. Push this repository to GitHub (verify `.env` files are excluded via `.gitignore`).
2. In Render, choose **New → Blueprint** and select the repository (uses `render.yaml`), or create a **Web Service** manually:
   - **Root Directory:** `backend`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/api/health`
3. Configure all required environment variables in Render (`MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL` pointing to your Vercel domain, `CLOUDINARY_*`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`).
4. Verify `https://<your-render-service>.onrender.com/api/health` returns `"status": "healthy"`.

### 4. Frontend Deployment (Vercel)
1. In Vercel, import the GitHub repository:
   - **Root Directory:** `frontend`
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
2. Configure environment variables in Vercel:
   - `VITE_API_URL=https://<your-render-service>.onrender.com/api`
   - `VITE_EMAILJS_SERVICE_ID=<your_service_id>`
   - `VITE_EMAILJS_TEMPLATE_ID=<your_template_id>`
   - `VITE_EMAILJS_PUBLIC_KEY=<your_public_key>`
3. Deploy and update `CLIENT_URL` on Render to your live Vercel URL (`https://<your-domain>.vercel.app`) so CORS allows production requests.

---

## Key Operational Workflows

- **Dynamic CMS & Catalogue:** Categories, Brands, Products (with multi-image Cloudinary uploads and arbitrary custom Technical Specifications), FAQs, Hero content, Company Profile, Social Links, Payment Methods, and Delivery Zones are all managed inside `/admin`.
- **Three Payment Workflows:**
  - **Online Bank Transfer:** Displays live admin-configured bank details at checkout; customer submits transaction reference, date, amount, and receipt screenshot. Starts as `"Awaiting Verification"`.
  - **bKash Payment:** Displays admin-configured merchant/payment number and instructions; customer submits sender mobile number and TrxID. Starts as `"Awaiting Verification"`. Architecture includes `backend/src/services/bkashService.js` ready for official bKash Tokenized Checkout API credentials when enabled.
  - **Cash on Delivery:** Starts as `"Payment Pending"` and can be marked `"Paid"` by an admin upon collection.
- **Inventory & Price Safety:** All prices, discounts, delivery charges, and stock levels are recalculated and validated server-side. Order placement deducts stock atomically and prevents duplicate submissions via idempotency keys; cancelling an order restores stock automatically.
