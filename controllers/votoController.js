// controllers/votoController.js
const Eleccion = require('../models/Eleccion');
const Candidatura = require('../models/Candidatura');
const User = require('../models/User');
const UserProfile = require('../models/UserProfile');
const Voto = require('../models/Voto');

const { Op } = require('sequelize');

exports.listarEleccionesActivas = async (req, res) => {
  const { q } = req.query;
  const where = { estado: 'activa' };

  if (q && q.trim() !== '') {
    where[Op.or] = [
      { nombre: { [Op.like]: `%${q}%` } },
      { descripcion: { [Op.like]: `%${q}%` } }
    ];
  }

  const elecciones = await Eleccion.findAll({
    where,
    order: [['fecha_inicio', 'DESC']]
  });

  res.render('votante_elecciones', { elecciones, q });
};

exports.verCandidatos = async (req, res) => {
  const eleccionId = req.params.id;
  const eleccion = await Eleccion.findByPk(eleccionId);
  const yaVoto = await Voto.findOne({
    where: { userId: req.session.user.id, eleccionId }
  });

  const candidatos = await Candidatura.findAll({
    where: { eleccionId },
    include: [{
      model: User,
      include: [UserProfile]
    }]
  });

  res.render('votar', { eleccion, candidatos, yaVoto });
};

exports.emitirVoto = async (req, res) => {
  const { eleccionId, candidaturaId } = req.body;
  try {
    await Voto.create({
      userId: req.session.user.id,
      eleccionId,
      candidaturaId
    });
    req.flash('alert', '✅ Voto registrado correctamente.');
  } catch (error) {
    req.flash('alert', '❌ Ya has votado en esta elección.');
  }
  res.redirect('/votar/elecciones');
};

exports.verResultadosEleccion = async (req, res) => {
    const eleccionId = req.params.id;
    const eleccion = await Eleccion.findByPk(eleccionId);
  
    const resultados = await Candidatura.findAll({
      where: { eleccionId },
      include: [
        {
          model: User,
          include: [UserProfile]
        },
        {
          model: Voto
        }
      ]
    });
  
    res.render('resultados_eleccion', { eleccion, resultados });
  };

exports.misVotos = async (req, res) => { // Mostrar los votos emitidos por el usuario
  try {
    const { nombre } = req.query;
    const userId = req.session.user.id;

    let eleccionWhere = {};
    if (nombre) {
      eleccionWhere.nombre = { [require('sequelize').Op.like]: `%${nombre}%` };
    }

    const votos = await Voto.findAll({
      where: { userId },
      include: [
        {
          model: Eleccion,
          where: eleccionWhere
        },
        {
          model: Candidatura,
          include: [
            {
              model: User,
              include: [UserProfile]
            }
          ]
        }
      ]
    });

    res.render('mis_votos', { votos, nombre });
  } catch (error) {
    console.error('❌ Error al obtener votos:', error);
    req.flash('alert', '❌ Error al obtener tus votos.');
    res.redirect('/dashboard');
  }
};
  