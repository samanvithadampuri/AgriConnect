
const express = require('express');
const router = express.Router();

const mongoose = require('mongoose');
const Product = require('../models/Product');
const Farmer = require('../models/Farmer');

// =====================================
// GET ALL PRODUCTS (BUYER BROWSING)
// =====================================
router.get('/', async (req, res) => {
    try {
        const products = await Product.find().sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            products
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// =====================================
// GET PRODUCTS OF A PARTICULAR FARMER
// =====================================
router.get('/farmer/:farmerId', async (req, res) => {
    try {
        const { farmerId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(farmerId)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid farmer ID'
            });
        }

        const products = await Product.find({ farmerId })
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            products
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// =====================================
// ADD A NEW PRODUCT
// =====================================
router.post('/', async (req, res) => {
    try {
        const {
            farmerId,
            productName,
            category,
            quantity,
            price,
            description,
            location
        } = req.body;

        if (
            !farmerId ||
            !productName ||
            !category ||
            quantity === undefined ||
            price === undefined ||
            !location
        ) {
            return res.status(400).json({
                success: false,
                message: 'Please fill all required fields'
            });
        }

        if (
            !mongoose.Types.ObjectId.isValid(farmerId) ||
            !Number.isFinite(Number(quantity)) ||
            Number(quantity) <= 0 ||
            !Number.isFinite(Number(price)) ||
            Number(price) <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: 'Please enter valid farmer, quantity and price details'
            });
        }

        const farmer = await Farmer.findById(farmerId);

        if (!farmer) {
            return res.status(404).json({
                success: false,
                message: 'Farmer not found'
            });
        }

        const newProduct = new Product({
            farmerId,
            productName,
            category,
            quantity: Number(quantity),
            price: Number(price),
            description,
            location
        });

        await newProduct.save();

        res.status(201).json({
            success: true,
            message: 'Product added successfully',
            product: newProduct
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// =====================================
// UPDATE A PRODUCT
// =====================================
router.put('/:productId', async (req, res) => {
    try {
        const { productId } = req.params;
        const {
            farmerId,
            productName,
            category,
            quantity,
            price,
            description,
            location
        } = req.body;

        if (
            !mongoose.Types.ObjectId.isValid(productId) ||
            !mongoose.Types.ObjectId.isValid(farmerId)
        ) {
            return res.status(400).json({
                success: false,
                message: 'Invalid product or farmer ID'
            });
        }

        if (
            !productName ||
            !category ||
            quantity === undefined ||
            price === undefined ||
            !location ||
            !Number.isFinite(Number(quantity)) ||
            Number(quantity) <= 0 ||
            !Number.isFinite(Number(price)) ||
            Number(price) <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: 'Please provide valid product details'
            });
        }

        const product = await Product.findOneAndUpdate(
            { _id: productId, farmerId },
            {
                productName,
                category,
                quantity: Number(quantity),
                price: Number(price),
                description,
                location
            },
            { new: true, runValidators: true }
        );

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found for this farmer'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Product updated successfully',
            product
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// =====================================
// DELETE A PRODUCT
// =====================================
router.delete('/:productId', async (req, res) => {
    try {
        const { productId } = req.params;
        const { farmerId } = req.query;

        if (
            !mongoose.Types.ObjectId.isValid(productId) ||
            !mongoose.Types.ObjectId.isValid(farmerId)
        ) {
            return res.status(400).json({
                success: false,
                message: 'Invalid product or farmer ID'
            });
        }

        const product = await Product.findOneAndDelete({
            _id: productId,
            farmerId
        });

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found for this farmer'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Product deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

module.exports = router;
