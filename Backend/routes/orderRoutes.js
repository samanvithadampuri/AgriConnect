
const express = require('express');
const mongoose = require('mongoose');

const router = express.Router();

const Order = require('../models/Order');
const Buyer = require('../models/Buyer');
const Product = require('../models/Product');

// =====================================
// PLACE A NEW ORDER
// =====================================
router.post('/place', async (req, res) => {
    const updatedProducts = [];

    try {
        const { buyerId, items, deliveryLocation } = req.body;

        if (!mongoose.Types.ObjectId.isValid(buyerId)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid buyer ID'
            });
        }

        if (!Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Your cart is empty'
            });
        }

        if (!deliveryLocation || !deliveryLocation.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Delivery location is required'
            });
        }

        const buyer = await Buyer.findById(buyerId);

        if (!buyer) {
            return res.status(404).json({
                success: false,
                message: 'Buyer not found'
            });
        }

        const quantities = new Map();

        for (const item of items) {
            if (
                !mongoose.Types.ObjectId.isValid(item.productId) ||
                !Number.isInteger(Number(item.quantity)) ||
                Number(item.quantity) < 1
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid product or quantity'
                });
            }

            const id = String(item.productId);

            quantities.set(
                id,
                (quantities.get(id) || 0) + Number(item.quantity)
            );
        }

        const orderItems = [];
        let totalAmount = 0;

        for (const [productId, quantity] of quantities) {

            const product = await Product.findOneAndUpdate(
                {
                    _id: productId,
                    quantity: { $gte: quantity }
                },
                {
                    $inc: { quantity: -quantity }
                },
                {
                    new: true
                }
            );

            if (!product) {
                throw new Error(
                    `Product unavailable or insufficient stock: ${productId}`
                );
            }

            updatedProducts.push({
                productId: product._id,
                quantity
            });

            orderItems.push({
                productId: product._id,
                productName: product.productName,
                quantity,
                price: product.price
            });

            totalAmount += product.price * quantity;
        }

        const newOrder = new Order({
            buyerId,
            items: orderItems,
            totalAmount,
            deliveryLocation: deliveryLocation.trim()
        });

        await newOrder.save();

        res.status(201).json({
            success: true,
            message: 'Order placed successfully!',
            order: newOrder
        });

    } catch (error) {
        console.error('Order error:', error);

        for (const item of updatedProducts) {
            await Product.updateOne(
                { _id: item.productId },
                { $inc: { quantity: item.quantity } }
            );
        }

        res.status(400).json({
            success: false,
            message: error.message || 'Unable to place order'
        });
    }
});


// =====================================
// GET BUYER ORDERS
// =====================================
router.get('/buyer/:buyerId', async (req, res) => {
    try {
        const { buyerId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(buyerId)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid buyer ID'
            });
        }

        const orders = await Order.find({ buyerId })
            .populate('items.productId')
            .sort({ orderDate: -1 });

        res.status(200).json({
            success: true,
            orders
        });

    } catch (error) {
        console.error('Fetch buyer orders error:', error);

        res.status(500).json({
            success: false,
            message: 'Unable to fetch orders'
        });
    }
});


// =====================================
// GET FARMER ORDERS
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

        const orders = await Order.find()
            .populate('buyerId', 'name mobile email location')
            .populate({
                path: 'items.productId',
                select: 'farmerId productName'
            })
            .sort({ orderDate: -1 });

        const farmerOrders = [];

        for (const order of orders) {

            const farmerItems = order.items.filter(item => {
                if (!item.productId) return false;

                return (
                    String(item.productId.farmerId) === String(farmerId)
                );
            });

            if (farmerItems.length > 0) {

                const farmerTotal = farmerItems.reduce(
                    (total, item) =>
                        total + item.price * item.quantity,
                    0
                );

                farmerOrders.push({
                    _id: order._id,
                    buyer: order.buyerId,
                    items: farmerItems,
                    totalAmount: farmerTotal,
                    deliveryLocation: order.deliveryLocation,
                    status: order.status,
                    orderDate: order.orderDate
                });
            }
        }

        res.status(200).json({
            success: true,
            orders: farmerOrders
        });

    } catch (error) {
        console.error('Fetch farmer orders error:', error);

        res.status(500).json({
            success: false,
            message: 'Unable to fetch farmer orders'
        });
    }
});


// =====================================
// UPDATE FARMER ORDER STATUS
// =====================================
router.patch('/farmer/:farmerId/:orderId/status', async (req, res) => {
    try {
        const { farmerId, orderId } = req.params;
        const { status } = req.body;

        if (
            !mongoose.Types.ObjectId.isValid(farmerId) ||
            !mongoose.Types.ObjectId.isValid(orderId)
        ) {
            return res.status(400).json({
                success: false,
                message: 'Invalid farmer or order ID'
            });
        }

        const allowedStatuses = [
            'Pending',
            'Accepted',
            'Completed',
            'Cancelled'
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid order status'
            });
        }

        const order = await Order.findById(orderId)
            .populate({
                path: 'items.productId',
                select: 'farmerId'
            });

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        const belongsToFarmer = order.items.some(item => {
            return (
                item.productId &&
                String(item.productId.farmerId) === String(farmerId)
            );
        });

        if (!belongsToFarmer) {
            return res.status(403).json({
                success: false,
                message: 'You cannot update this order'
            });
        }

        order.status = status;

        await order.save();

        res.status(200).json({
            success: true,
            message: 'Order status updated successfully',
            order
        });

    } catch (error) {
        console.error('Update order status error:', error);

        res.status(500).json({
            success: false,
            message: 'Unable to update order status'
        });
    }
});


module.exports = router;
