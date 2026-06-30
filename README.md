
# 🛒 ShopNest – MERN E-Commerce Platform

ShopNest is a full-stack e-commerce web application built using the MERN stack. It includes authentication, product browsing, cart management, orders, and Razorpay payment integration.

---

## 🚀 Tech Stack

**Frontend**

* React (CRA)
* Redux Toolkit (state management)
* React Router

**Backend**

* Node.js
* Express.js
* MongoDB + Mongoose

**Other Integrations**

* JWT Authentication
* Razorpay Payment Gateway
* Cloudinary (image storage)
* Multer (file uploads)

---

## 📸 Features

* User authentication (Login/Register)
* Product listing with categories
* Shopping cart system
* Order placement
* Razorpay payment integration (test mode)
* Admin-ready backend structure
* Image upload support
* REST API architecture

---

## ⚙️ Setup Instructions (Local)

### 1. Clone Repository

```bash
git clone https://github.com/your-username/shopnest.git
cd shopnest
```

---

### 2. Backend Setup

```bash
cd backend
npm install
```

Create `.env` file:

```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/shopnest
JWT_SECRET=your_secret
RAZORPAY_KEY_ID=your_key
RAZORPAY_KEY_SECRET=your_secret
```

Run backend:

```bash
npm run dev
```

---

### 3. Frontend Setup

```bash
cd frontend
npm install
npm start
```

---

## 🌱 Database Seeding

To insert sample products:

```bash
node seed.js
```

Admin login:

```
Email: admin@shopnest.com
Password: password123
```

---

## 🧪 API Testing

Import:

```
ShopNest_Postman_Collection.json
```

into Postman.

---

## 🚀 Deployment (Render / Railway)

### Backend + Frontend (Single Service)

1. Push project to GitHub
2. Connect repo in Render
3. Set:

   * Build Command: `npm install && npm run build`
   * Start Command: `npm start`
4. Add environment variables in dashboard
5. Deploy

---

## ⚠️ Important Notes

* Razorpay works only in **test mode unless real keys are added**
* MongoDB must be running locally or via Atlas
* Make sure `.env` is correctly configured or backend will crash

---

## 👨‍💻 Author

Built as a learning + portfolio project using MERN stack.

---
