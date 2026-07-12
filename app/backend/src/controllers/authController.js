// ============================================================================
//  Controlador de autenticación: registro e inicio de sesión.
//  Contraseñas hasheadas con bcrypt; sesión mediante JWT firmado.
// ============================================================================
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const usuarioModel = require('../models/usuarioModel');
const { JWT_SECRET } = require('../middlewares/auth');

const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '8h';
const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function firmarToken(u) {
  return jwt.sign({ id: u.id, username: u.username, rol: u.rol }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

async function register(req, res, next) {
  try {
    const { nombre, email, username, password } = req.body || {};

    if (!nombre || !email || !username || !password) {
      return res.status(400).json({ error: 'Todos los campos son obligatorios' });
    }
    if (!emailRe.test(email)) {
      return res.status(400).json({ error: 'Email con formato inválido' });
    }
    if (String(password).length < 6) {
      return res.status(400).json({ error: 'La contraseña debe tener al menos 6 caracteres' });
    }
    if (await usuarioModel.existsByEmailOrUsername(email, username)) {
      return res.status(409).json({ error: 'El email o usuario ya está registrado' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    // Los registros públicos siempre son rol 'cliente'.
    const nuevo = await usuarioModel.create({ nombre, email, username, passwordHash, rol: 'cliente' });

    const token = firmarToken(nuevo);
    return res.status(201).json({ token, usuario: nuevo });
  } catch (err) {
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const { login, password } = req.body || {};
    if (!login || !password) {
      return res.status(400).json({ error: 'Usuario y contraseña son obligatorios' });
    }

    const usuario = await usuarioModel.findByLogin(login);
    if (!usuario) {
      return res.status(401).json({ error: 'Credenciales incorrectas' });
    }
    const coincide = await bcrypt.compare(password, usuario.password_hash);
    if (!coincide) {
      return res.status(401).json({ error: 'Credenciales incorrectas' });
    }

    const publico = { id: usuario.id, nombre: usuario.nombre, email: usuario.email, username: usuario.username, rol: usuario.rol };
    return res.json({ token: firmarToken(publico), usuario: publico });
  } catch (err) {
    next(err);
  }
}

async function me(req, res, next) {
  try {
    const usuario = await usuarioModel.findById(req.user.id);
    if (!usuario) return res.status(404).json({ error: 'Usuario no encontrado' });
    return res.json({ usuario });
  } catch (err) {
    next(err);
  }
}

module.exports = { register, login, me };
