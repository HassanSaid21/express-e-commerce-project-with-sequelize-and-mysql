const Cart = require("../models/cart");
const CartItem = require("../models/Cart-Item");
const Product = require("../models/product");
const User = require("../models/User");

exports.getProducts = (req, res, next) => {
  Product.findAll()
    .then((products) => {
      res.render("shop/product-list", {
        prods: products,
        pageTitle: "All Products",
        path: "/products",
      });
    })
    .catch((err) => {
      console.log("something went wrong while fetching data", err);
    });
};

exports.getProduct = (req, res, next) => {
  const prodId = req.params.id;

  Product.findByPk(prodId)
    .then((product) => {
      console.log(product);
      res.render("shop/product-detail", {
        product: product,
        pageTitle: `product ${prodId}`,
        path: "/products",
      });
    })
    .catch((err) => console.log(err));
};

exports.getIndex = (req, res, next) => {
  Product.findAll()
    .then((products) => {
      res.render("shop/index", {
        prods: products,
        pageTitle: "Shop",
        path: "/",
      });
    })
    .catch((err) => console.log(err));
};
exports.getCart = (req, res, next) => {
  req.user
    .getCart()
    .then((cart) => {
      return cart.getProducts();
    })
    .then((products) => {
      res.render("shop/cart", {
        path: "/cart",
        pageTitle: "Your Cart",
        products: products,
      });
    })
    .catch((err) => {
      console.log(err);
    });
};

exports.postCart = (req, res, next) => {
  const id = req.body.id;
  let fetchedcart;
  req.user
    .getCart()
    .then((cart) => {
      fetchedcart = cart;
      return cart.getProducts({ where: { id } });
    })
    .then((products) => {
      if (products.length > 0) {
        // Product already exists in cart, increase quantity by 1
        const existingProduct = products[0];
        return fetchedcart
          .getProducts({ where: { id: existingProduct.id } })
          .then((products) => {
            const cartItem = products[0].CartItem;
            return cartItem.update({ quantity: cartItem.quantity + 1 });
          });
      }

      return Product.findByPk(id)
        .then((product) => {
          return fetchedcart.addProduct(product, { through: { quantity: 1 } });
        })
        .catch((err) => {
          console.log(err);
        });
    })
    .then(() => {
      res.redirect("/cart");
    })
    .catch((err) => console.log(err));
};

exports.postDeleteCart = async (req, res, next) => {
  const id = req.body.id;

  await req.user
    .getCart()
    .then((cart) => {
      return cart.getProducts({ where: { id } });
    })
    .then((products) => {
      const product = products[0];
      return product.CartItem.destroy();
    })
    .catch((err) => console.log(err));

  return res.redirect("/cart");
};

exports.getOrders = (req, res, next) => {
  req.user.getOrders({include :['products']})
  .then(orders=>{
    res.render("shop/orders", {
    path: "/orders",
    pageTitle: "Your Orders",
  orders :orders
  });
  }).catch(err=>{
    console.log(err);
  })
  
};

exports.createOrder = (req, res, next) => {
 let fetchedCart
  req.user
    .getCart()
    .then((cart) => {
      fetchedCart= cart
      return cart.getProducts();
    })
    .then((products) => {
      return req.user
        .createOrder()
        .then((order) => {
          return order.addProducts(
            products.map((product) => {
              product.orderItem = { quantity: product.CartItem.quantity };
              return product;
            })
          );
        })
        .catch((err) => console.log(err));
    })
    .then(() => {
  return  fetchedCart.setProducts(null)
    }).then(() => {
      res.redirect("/orders");
    })
    .catch((err) => console.log(err));
};
