const multer = require('multer'); // esto es para manejar la subida de archivos
const path = require('path'); // esto es para manejar las rutas de los archivos

const storage = multer.diskStorage({ /* esto es para configurar el almacenamiento de los archivos subidos */
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    const uniqueName = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueName + path.extname(file.originalname));
  }
});

const upload = multer({ /* esto es para crear el middleware de multer */
  storage,
  limits: { fileSize: 2 * 1024 * 1024 }, // 2MB max
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (ext !== '.jpg' && ext !== '.jpeg' && ext !== '.png') {
      return cb(new Error('Solo se permiten imágenes JPG o PNG'));
    }
    cb(null, true);
  }
});

module.exports = upload;
