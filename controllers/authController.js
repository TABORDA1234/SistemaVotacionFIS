const bcrypt = require('bcrypt');
const User = require('../models/User');
const Eleccion = require('../models/Eleccion');
const UserProfile = require('../models/UserProfile');

exports.showLogin = (req, res) => {
  res.render('login', { alert: null });
};

exports.showRegister = (req, res) => {
  res.render('register', { alert: null });
};

exports.register = async (req, res) => {
  try {
    if (!req.session.user || req.session.user.role !== 'admin') {
      return res.redirect('/dashboard');
    }

    const { identificacion, username, password, role, email } = req.body;

    const trimmedUsername = username.trim().toLowerCase();
    const trimmedEmail = email ? email.trim().toLowerCase() : '';

    if (role === 'admin') {
      return res.render('register', { alert: '⚠️ No tienes permiso para registrar usuarios con rol admin.' });
    }

    if (/\s/.test(trimmedUsername)) {
      return res.render('register', { alert: '⚠️ El nombre de usuario no debe contener espacios.' });
    }

    if (!trimmedEmail) {
      return res.render('register', { alert: '⚠️ El email es obligatorio.' });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      return res.render('register', { alert: '⚠️ El formato del email no es válido.' });
    }

    const exists = await User.findOne({ where: { identificacion, role } });
    if (exists) {
      return res.render('register', { alert: '⚠️ Ya existe un usuario con esa identificación y rol.' });
    }

    const userExists = await User.findOne({ where: { username: trimmedUsername } });
    if (userExists) {
      return res.render('register', { alert: '⚠️ El nombre de usuario ya está en uso.' });
    }

    const emailExists = await User.findOne({ where: { email: trimmedEmail } });
    if (emailExists) {
      return res.render('register', { alert: '⚠️ El email ya está en uso.' });
    }

    const hash = await bcrypt.hash(password, 10);
    await User.create({ identificacion, username: trimmedUsername, password_hash: hash, email: trimmedEmail, role });

    await UserProfile.create({ user_identificacion: identificacion });

    res.redirect('/login');
  } catch (error) {
    res.render('register', { alert: '⚠️ Error al registrar usuario. Revisa la consola para más detalles.' });
  }
};

exports.login = async (req, res) => {
  const { username, password } = req.body;
  const user = await User.findOne({ where: { username } });

  if (user && await bcrypt.compare(password, user.password_hash)) {
    req.session.user = user;
    res.redirect('/dashboard');
  } else {
    res.render('login', { alert: '⚠️ Credenciales incorrectas' });
  }
};

exports.dashboard = async (req, res) => {
  if (!req.session.user) return res.redirect('/login');

  let eleccionesDisponibles = 0;
  if (req.session.user.role === 'votante') {
    eleccionesDisponibles = await Eleccion.count({ where: { estado: 'activa' } });
  }

  res.render('dashboard', {
    user: req.session.user,
    eleccionesDisponibles
  });
};

exports.logout = (req, res) => {
  req.session.destroy();
  res.redirect('/login');
};
