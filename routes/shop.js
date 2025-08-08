const path = require('path');

const express = require('express');

const shopController = require('../controllers/shop');

const router = express.Router();

router.get('/', shopController.getIndex);


router.get('/products', shopController.getProducts);
router.get('/cart', shopController.getCart);
router.post('/cart' , shopController.postCart)
router.post('/delete-from-cart' , shopController.postDeleteCart)
router.post('/create-order/' , shopController.createOrder)

router.get('/orders', shopController.getOrders);



router.get('/products/:id' , shopController.getProduct)

module.exports = router;
