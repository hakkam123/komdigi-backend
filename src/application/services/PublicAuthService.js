const { generateToken } = require('../../utils/jwt');
const { hashPassword, comparePassword } = require('../../utils/password');
const userRepository = require('../../infrastructure/repositories/UserRepository');
const AppError = require('../../utils/appError');
const logger = require('../../config/logger');

class PublicAuthService {
  async register({ email, password, nama }) {
    const existingUser = await userRepository.findByEmail(email);
    if (existingUser) throw new AppError('Email sudah terdaftar', 400);

    const hashedPassword = await hashPassword(password);

    const user = await userRepository.create({
      email,
      password: hashedPassword,
      nama,
      role: 'USER'
    });

    const { password: _, ...userWithoutPassword } = user;
    logger.info('Public user berhasil terdaftar', userWithoutPassword);
    return userWithoutPassword;
  }

  async login({ email, password }) {
    const user = await userRepository.findByEmail(email);
    if (!user) throw new AppError('Email atau password salah', 404);

    const isPasswordValid = await comparePassword(password, user.password);
    if (!isPasswordValid) throw new AppError('Email atau password salah', 404);

    const token = generateToken({ 
      id: user.id, 
      email: user.email, 
      role: user.role 
    });

    const { password: _, ...userWithoutPassword } = user;
    logger.info('Public user berhasil login', { user: userWithoutPassword });
    return { user: userWithoutPassword, token };
  }

  async getProfile(id) {
    const user = await userRepository.findById(id);
    if (!user) throw new AppError('User tidak ditemukan', 404);

    const { password: _, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }
}

module.exports = new PublicAuthService();
