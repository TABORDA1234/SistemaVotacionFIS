const bcrypt = require('bcrypt');
const sequelize = require('../config/db');
const User = require('../models/User');

async function createAdmin() {
  try {
    await sequelize.sync();

    const identificacion = '1050603';
    const username = 'admin';
    const password = '1234';
    const email = 'admin1@gmail.com';
    const role = 'admin';

    // Validar que no exista otro con la misma identificación y rol
    const idRoleExists = await User.findOne({ where: { identificacion, role } });
    if (idRoleExists) {
      console.log(`❌ Ya existe un usuario con identificación ${identificacion} para el rol ${role}.`);
      return process.exit(1);
    }

    // Validar que el username sea único
    const existingUsername = await User.findOne({ where: { username } });
    if (existingUsername) {
      console.log(`❌ El nombre de usuario '${username}' ya está en uso.`);
      return process.exit(1);
    }

    const hash = await bcrypt.hash(password, 10);
    await User.create({
      identificacion,
      username,
      password_hash: hash,
      role
    });

    console.log(`✅ Usuario admin creado con éxito:
    - Usuario: ${username}
    - Identificación: ${identificacion}
    - Rol: ${role}`);
    process.exit(0);
  } catch (error) {
    console.error('❌ Error al crear el usuario admin:', error);
    process.exit(1);
  }
}

createAdmin();
