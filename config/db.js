const { Sequelize } = require('sequelize');

const sequelize = new Sequelize('login_db', 'root', '', {
  host: 'localhost',
  dialect: 'mysql',
  logging: false //  Esto desactiva los logs para evitar que se muestren en la consola los queries SQL

});

module.exports = sequelize;
  