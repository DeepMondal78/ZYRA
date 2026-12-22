const express = require('express');
const router = express.Router();
const Stripe = require('stripe');
const { protect } = require('../middleware/authMiddleware');

const stripeSecret = process.env.STRIPE_SECRET_KEY;
const stripe = stripeSecret ? new Stripe(stripeSecret) : null;

router.post('/create-payment-intent', protect, async (req, res) => {
    try {
        if (!stripe) {
            return res.status(500).json({ error: 'Stripe secret key missing on server' });
        }

        const { amount } = req.body;

        if (!amount || typeof amount !== 'number' || amount <= 0) {
            return res.status(400).json({ error: 'Valid amount is required' });
        }

        const paymentIntent = await stripe.paymentIntents.create({
            amount: Math.round(amount * 100),
            currency: 'inr',
            automatic_payment_methods: {
                enabled: true,
            },
            metadata: {
                userId: String(req.user?.id || req.user?._id || ''),
            },
        });

        return res.status(200).json({
            clientSecret: paymentIntent.client_secret,
        });
    } catch (error) {
        console.error('Stripe Error:', error.message);
        return res.status(500).json({ error: error.message });
    }
});

module.exports = router;