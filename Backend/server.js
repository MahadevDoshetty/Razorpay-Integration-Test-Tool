const express = require('express');
const app = express();
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const cors = require("cors");
const crypto = require('crypto');
app.use(cors())
dotenv.config();
const Razorpay = require('razorpay');
const bodyParser = require('body-parser');
app.use(express.json());
const razorpay = new Razorpay({
    key_id: process.env.Razorpay_ID,
    key_secret: process.env.Razorpay_Secret
});
const date = new Date();
app.get("/", (req, res) => {
    return res.send(`Today's date is ${date.toLocaleString()}`);
});
// razorpay.orders.fetchPayments();
app.post("/api/create-order", (req, res) => {
    let amount = Number(req.body.amount);
    const { couponcode } = req.body;
    if (couponcode === process.env.COUPON_CODE) {
        amount -= 50;
    }
    if (!amount || isNaN(amount) || amount == 0 || amount < 0) {
        return res.json({
            message: "Invalid Entry!"
        })
    }
    razorpay.orders.create({
        amount: amount * 100,
        currency: "INR",
        receipt: `${Math.floor(Math.random() * 100000)}`
    }).then((order) => {
        console.log("Order Created!");
        return res.json({
            message: "Order Created!",
            order
        });
    }).catch((error) => {
        console.error(error);
        return res.status(500).json({
            message: error.description
        })
    })
});
app.post("/api/payment-verification", (req, res) => {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    const body = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSignature = crypto.createHmac("sha256", process.env.Razorpay_Secret).update(body.toString()).digest('hex');
    if (expectedSignature === razorpay_signature) {
        return res.status(200).json({
            message: "The payment is authentic!"
        });
    } else {
        return res.status(401).json({
            message: "The payment is invalid!"
        });
    }
});
app.get("/api/batch-access", (req, res) => {
    return res.send("Batch Access Granted !");
});
app.listen(process.env.PORT, () => {
    console.log(`The server is running on ${process.env.PORT}`);
});