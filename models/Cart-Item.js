const { DataTypes } = require('sequelize');
const sequelize = require('../util/database');

const CartItem = sequelize.define('CartItem', {
  quantity: {
    type: DataTypes.INTEGER,
    allowNull: false,
  }
});

module.exports = CartItem;
