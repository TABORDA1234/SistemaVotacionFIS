
const Candidatura = require('../models/Candidatura');
const User = require('../models/User');
const Eleccion = require('../models/Eleccion');
const UserProfile = require('../models/UserProfile'); // Importar el modelo de UserProfile

// Mostrar formulario para agregar candidatura a una elección
exports.showForm = async (req, res) => {
  const eleccionId = req.params.id;
  const { nombre, identificacion } = req.query; // <-- Leer filtros de la URL

  const eleccion = await Eleccion.findByPk(eleccionId);

  // Filtro para candidatos por identificación
  let candidatosWhere = { role: 'candidato' };
  let userProfileWhere = {};
  if (identificacion) {
    userProfileWhere.identificacion = identificacion;
  }

  const candidatos = await User.findAll({
    where: candidatosWhere,
    include: [{
      model: UserProfile,
      where: Object.keys(userProfileWhere).length ? userProfileWhere : undefined
    }]
  });

  if (!eleccion) {
    req.flash('alert', '❌ Elección no encontrada.');
    return res.redirect('/elecciones');
  }

  // Filtro para candidaturas por nombre
  let userWhere = {};
  if (nombre) {
    userWhere.nombre = { [require('sequelize').Op.like]: `%${nombre}%` };
  }

  const registros = await Candidatura.findAll({
    where: { eleccionId },
    include: [
      {
        model: User,
        where: Object.keys(userWhere).length ? userWhere : undefined,
        include: [
          {
            model: UserProfile,
            required: false
          }
        ]
      }
    ]
  });

  res.render('agregar_candidatos', {
    eleccion,
    candidatos,
    registros
  });
};
  

// Guardar candidatura
exports.create = async (req, res) => { // Procesar la creación de una candidatura
    const { eleccionId, userId, propuesta } = req.body;
  
    try {
      const palabras = propuesta.trim().split(/\s+/);
      if (palabras.length < 3) {
        req.flash('alert', '⚠️ La propuesta debe tener al menos 3 palabras.');
        return res.redirect(`/elecciones/${eleccionId}/candidatos`);
      }
  
      const existente = await Candidatura.findOne({
        where: { eleccionId, userId }
      });
  
      if (existente) {
        req.flash('alert', '⚠️ Este usuario ya está registrado como candidato en esta elección.');
        return res.redirect(`/elecciones/${eleccionId}/candidatos`);
      }
  
      await Candidatura.create({ eleccionId, userId, propuesta });
      req.flash('alert', '✅ Candidato agregado correctamente.');
  
    } catch (error) {
      console.error('❌ Error al agregar candidato:', error);
      req.flash('alert', '❌ Error al agregar el candidato.');
    }
  
    res.redirect(`/elecciones/${eleccionId}/candidatos`);
  };
  
  
  // Mostrar formulario de edición de propuesta con datos del candidato
exports.editForm = async (req, res) => {
  const candidatura = await Candidatura.findByPk(req.params.id, {
    include: [
      {
        model: User,
        include: [UserProfile] // Incluye datos del perfil
      },
      Eleccion
    ]
  });

  if (!candidatura) {
    req.flash('alert', '❌ Candidatura no encontrada.');
    return res.redirect('/elecciones');
  }

  res.render('editar_candidatura', { candidatura });
};

// Nueva función para mostrar candidaturas del usuario autenticado con rol "candidato"
exports.misCandidaturas = async (req, res) => {
  try {
    const userId = req.session.user.id;
    const userRole = req.session.user.role;
    const { nombre } = req.query;

    if (userRole !== 'candidato') {
      req.flash('alert', '⚠️ No tienes permiso para acceder a esta página.');
      return res.redirect('/dashboard');
    }

    let eleccionWhere = {};
    if (nombre) {
      eleccionWhere.nombre = { [require('sequelize').Op.like]: `%${nombre}%` };
    }

    const candidaturas = await Candidatura.findAll({
      where: { userId },
      include: [
        {
          model: Eleccion,
          where: eleccionWhere,
          attributes: ['id', 'nombre', 'fecha_inicio', 'fecha_fin']
        }
      ]
    });

    res.render('mis_candidaturas', { candidaturas, nombre });
  } catch (error) {
    console.error('❌ Error al obtener candidaturas:', error);
    req.flash('alert', '❌ Error al obtener tus candidaturas.');
    res.redirect('/dashboard');
  }
};

