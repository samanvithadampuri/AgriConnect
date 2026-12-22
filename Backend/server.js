
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Import routes
const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const orderRoutes = require('./routes/orderRoutes');

// Middleware
app.use(cors());
app.use(express.json());

// Debug incoming requests
app.use((req, res, next) => {
    console.log('INCOMING REQUEST:', req.method, req.url);
    next();
});

console.log('DEBUGGING MIDDLEWARE IS ACTIVE');

// Main route
app.get('/', (req, res) => {
    res.send('AgriConnect Backend is Running!');
});

// Authentication routes
app.use('/api/auth', authRoutes);

// Product routes
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);

// Authentication test route
app.get('/test-auth', (req, res) => {
    res.send('Authentication routing is working!');
});

// Check loaded authentication routes
console.log('SERVER FILE:', __filename);
console.log(
    'AUTH ROUTES:',
    authRoutes.stack.map(route => route.route?.path)
);

// Handle unknown routes
app.use((req, res) => {
    console.log('ROUTE NOT FOUND:', req.method, req.url);

    res.status(404).json({
        success: false,
        message: 'API route not found'
    });
});

// MongoDB connection and server start
const PORT = process.env.PORT || 5000;

mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log('MongoDB Connected Successfully!');

        app.listen(PORT, () => {
            console.log(`AgriConnect server running on port ${PORT}`);
        });
    })
    .catch((error) => {
        console.log('MongoDB Connection Failed:', error.message);
        process.exit(1);
    });
