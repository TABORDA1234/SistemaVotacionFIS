const bcrypt = require('bcrypt');
const sequelize = require('../config/db');
const User = require('../models/User');

async function createUser() {
  const args = process.argv.slice(2);
  if (args.length !== 5) {
    console.log('❗ Uso: node scripts/createUser.js <identificacion> <username> <password> <email> <role>');
    return process.exit(1);
  }

  const [identificacion, username, password, email, role] = args;

  const validRoles = ['admin', 'administrativo', 'candidato', 'votante'];
  if (!validRoles.includes(role)) {
    console.log(`❌ Rol inválido. Opciones válidas: ${validRoles.join(', ')}`);
    return process.exit(1);
  }

  // Validar email
  if (!email) {
    console.log('❌ El email es obligatorio.');
    return process.exit(1);
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    console.log('❌ El formato del email no es válido.');
    return process.exit(1);
  }

  try {
    await sequelize.sync();

    // Validar combinación única de identificación + rol
    const idRoleExists = await User.findOne({ where: { identificacion, role } });
    if (idRoleExists) {
      console.log(`❌ Ya existe un usuario con identificación ${identificacion} y rol ${role}.`);
      return process.exit(1);
    }

    // Validar username único
    const userExists = await User.findOne({ where: { username } });
    if (userExists) {
      console.log(`❌ El nombre de usuario '${username}' ya está en uso.`);
      return process.exit(1);
    }

    // Validar email único
    const emailExists = await User.findOne({ where: { email } });
    if (emailExists) {
      console.log(`❌ El email '${email}' ya está en uso.`);
      return process.exit(1);
    }

    const hash = await bcrypt.hash(password, 10);
    await User.create({ identificacion, username, password_hash: hash, email, role });

    console.log(`✅ Usuario creado con éxito:
    - Usuario: ${username}
    - Identificación: ${identificacion}
    - Email: ${email}
    - Rol: ${role}`);
    process.exit(0);
  } catch (error) {
    console.error('❌ Error al crear usuario:', error);
    process.exit(1);
  }
}

createUser();
