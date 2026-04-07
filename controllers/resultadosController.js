const Eleccion = require('../models/Eleccion');
const Candidatura = require('../models/Candidatura');
const User = require('../models/User');
const UserProfile = require('../models/UserProfile');
const Voto = require('../models/Voto');

exports.verResultados = async (req, res) => {
  const { nombre, estado } = req.query;

  // Construir condiciones de filtro
  const where = {};
  if (nombre) {
    where.nombre = { [require('sequelize').Op.like]: `%${nombre}%` };
  }
  if (estado) {
    where.estado = estado;
  }

  const elecciones = await Eleccion.findAll({
    where,
    include: {
      model: Candidatura,
      include: [
        {
          model: User,
          include: [UserProfile]
        },
        {
          model: Voto
        }
      ]
    },
    order: [['fecha_inicio', 'DESC']]
  });

  res.render('resultados', { elecciones, nombre, estado });
};
