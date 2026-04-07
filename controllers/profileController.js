const UserProfile = require('../models/UserProfile');

exports.getProfile = async (req, res) => {
  try {
    if (!req.session.user) return res.redirect('/login');

    const userIdent = req.session.user.identificacion;

    let profile = await UserProfile.findOne({ where: { user_identificacion: userIdent } });

    if (!profile) {
      profile = await UserProfile.create({
        user_identificacion: userIdent,
        profile_picture: 'default.jpg'
      });
    }

    res.render('profile', { user: req.session.user, profile });
  } catch (error) {
    console.error('Error en getProfile:', error);
    res.status(500).send('Error al obtener el perfil');
  }
};

exports.updateProfile = async (req, res) => {
  const {
    email,
    bio,
    full_name,
    age,
    year_experience,
    language_preference,
    notifications_enabled,
  } = req.body;
  const userIdent = req.session.user.identificacion;

  const updateData = {
    email,
    bio,
    full_name,
    age,
    year_experience,
    language_preference,
    notifications_enabled: notifications_enabled === 'on'
  };

  if (req.file) {
    updateData.profile_picture = req.file.filename;
  }

  await UserProfile.update(updateData, {
    where: { user_identificacion: userIdent }
  });

  res.redirect('/profile');
};
