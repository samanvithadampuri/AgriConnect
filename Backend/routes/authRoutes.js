
const express = require('express');
const router = express.Router();

const Farmer = require('../models/Farmer');
const Buyer = require('../models/Buyer');

const bcrypt = require('bcryptjs');


// ===============================
// FARMER REGISTRATION
// ===============================
router.post('/register/farmer', async (req, res) => {
    console.log('FARMER REGISTRATION ROUTE HIT');

    try {
        const { name, mobile, email, location, password } = req.body;

        if (!name || !mobile || !email || !location || !password) {
            return res.status(400).json({
                message: 'Please fill all fields'
            });
        }

        const existingFarmer = await Farmer.findOne({
            $or: [{ email }, { mobile }]
        });

        if (existingFarmer) {
            return res.status(400).json({
                message: 'Farmer already registered'
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const farmer = new Farmer({
            name,
            mobile,
            email,
            location,
            password: hashedPassword
        });

        await farmer.save();

        res.status(201).json({
            message: 'Farmer registered successfully'
        });

    } catch (error) {
        console.log('FARMER REGISTRATION ERROR:', error.message);

        res.status(500).json({
            message: error.message
        });
    }
});


// ===============================
// FARMER LOGIN
// ===============================
router.post('/login/farmer', async (req, res) => {
    console.log('FARMER LOGIN ROUTE HIT');

    try {
        const { mobile, password } = req.body;

        const farmer = await Farmer.findOne({ mobile });

        if (!farmer) {
            return res.status(400).json({
                message: 'Farmer not found'
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            farmer.password
        );

        if (!isMatch) {
            return res.status(400).json({
                message: 'Invalid password'
            });
        }

        res.status(200).json({
            message: 'Farmer login successful',
            farmer: {
                id: farmer._id,
                name: farmer.name,
                mobile: farmer.mobile,
                email: farmer.email,
                location: farmer.location
            }
        });

    } catch (error) {
        console.log('FARMER LOGIN ERROR:', error.message);

        res.status(500).json({
            message: error.message
        });
    }
});


// ===============================
// BUYER REGISTRATION
// ===============================
router.post('/register/buyer', async (req, res) => {
    console.log('BUYER REGISTRATION ROUTE HIT');

    try {
        const { name, mobile, email, location, password } = req.body;

        if (!name || !mobile || !email || !location || !password) {
            return res.status(400).json({
                message: 'Please fill all fields'
            });
        }

        const existingBuyer = await Buyer.findOne({
            $or: [{ email }, { mobile }]
        });

        if (existingBuyer) {
            return res.status(400).json({
                message: 'Buyer already registered'
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const buyer = new Buyer({
            name,
            mobile,
            email,
            location,
            password: hashedPassword
        });

        await buyer.save();

        res.status(201).json({
            message: 'Buyer registered successfully'
        });

    } catch (error) {
        console.log('BUYER REGISTRATION ERROR:', error.message);

        res.status(500).json({
            message: error.message
        });
    }
});


// ===============================
// BUYER LOGIN
// ===============================
router.post('/login/buyer', async (req, res) => {
    console.log('BUYER LOGIN ROUTE HIT');

    try {
        const { email, password } = req.body;

        console.log('LOGIN EMAIL:', email);

        const buyer = await Buyer.findOne({
            email: email.trim()
        });

        console.log('BUYER FOUND:', buyer);

        if (!buyer) {
            return res.status(400).json({
                message: 'Buyer not found'
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            buyer.password
        );

        if (!isMatch) {
            return res.status(400).json({
                message: 'Invalid password'
            });
        }

        res.status(200).json({
            message: 'Buyer login successful',
            buyer: {
                _id: buyer._id,
                id: buyer._id,
                name: buyer.name,
                mobile: buyer.mobile,
                email: buyer.email,
                location: buyer.location
            }
        });

    } catch (error) {
        console.log('BUYER LOGIN ERROR:', error.message);

        res.status(500).json({
            message: error.message
        });
    }
});


console.log('AUTH ROUTES FILE LOADED');

module.exports = router;
