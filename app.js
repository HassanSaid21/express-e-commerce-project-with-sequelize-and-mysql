const path = require("path");
const sequelize = require("./util/database");
const express = require("express");
const bodyParser = require("body-parser");

const errorController = require("./controllers/error");
//const db = require('./util/database')

const app = express();

app.set("view engine", "ejs");
app.set("views", "views");

const adminRoutes = require("./routes/admin");
const shopRoutes = require("./routes/shop");
const { Sequelize } = require("sequelize");
const User = require("./models/User");
const Product = require("./models/product");
const Cart = require("./models/cart");
const CartItem = require("./models/Cart-Item");
const Order = require("./models/order");
const OrderItem = require("./models/order-item");

app.use(bodyParser.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, "public")));
app.use((req, res, next) => {
  User.findByPk(1)
    .then((user) => {
      //* user is a sequeilzed object that hold the database data and  comes with dozens of utility methods like destroy and so on
      //*  and not a reqgular js object
      req.user = user;
      next();
    })
    .catch((err) => console.log(err));
});
app.use("/admin", adminRoutes);
app.use(shopRoutes);

app.use(errorController.get404);

//* this will add some methods to user like crateProduct method and these method differ based on relationship
Product.belongsTo(User, { constraints: true, onDelete: "CASCADE" });
User.hasMany(Product);
User.hasOne(Cart);
Cart.belongsTo(User);
Cart.belongsToMany(Product, { through: CartItem,  });
Product.belongsToMany(Cart, { through: CartItem,  });
Order.belongsTo(User )
User.hasMany(Order)
Order.belongsToMany(Product , {through :OrderItem,})
Product.belongsToMany(Order , {through :OrderItem,})

sequelize
  .sync()
  //* force property
  //*   It drops all existing tables in your database.

  //* Then it recreates them based on your Sequelize model definitions.

  //* This is useful when you change your models (fields, associations, etc.) and want a clean, fresh database structure.

  //! ⚠️ WARNING
  //* This will delete all data in the database tables.
  //* Only use it in development, testing, or when you're intentionally resetting the DB.
  //{force: true}

  .then(() => {
    return User.findByPk(1);
  })
  .then((user) => {
    if (!user)
      return User.create({
        name: "karim",
        email: "karimsaid214@gmail.com",
        id: 1,
      });
    return user;
  })
  .then((user) => {
    if (user) {
      return user.createCart();
    }
  })
  .then(() => {
    app.listen(3000);
  })
  .catch((err) => {
    console.log("error :", err);
  });
