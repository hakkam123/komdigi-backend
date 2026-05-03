const { generateToken } = require('../../utils/jwt');
const { hashPassword, comparePassword } = require('../../utils/password');
const adminRepository = require('../../infrastructure/repositories/AdminRepository');
const AppError = require('../../utils/appError');
const logger = require('../../config/logger');

class AuthService {
  async register({ email, username, password, nama }) {
    // Check if user exists
    const existingEmail = await adminRepository.findByEmail(email);
    if (existingEmail) throw new AppError('Email sudah terdaftar', 400);

    const existingUsername = await adminRepository.findByUsername(username);
    if (existingUsername) throw new AppError('Username sudah terdaftar', 400);

    // Hash password using utility
    const hashedPassword = await hashPassword(password);

    // Create user
    const admin = await adminRepository.create({
      email,
      username,
      password: hashedPassword,
      nama,
      role: 'ADMIN'
    });

    // Remove password from response
    const { password: _, ...adminWithoutPassword } = admin; // ambil password -> pisahin lalu masukin semua sisa nya ke var admin
    logger.info('Admin berhasil terdaftar', adminWithoutPassword);
    return adminWithoutPassword;
  }

  async login({ username, password }) {
    // Find user
    const admin = await adminRepository.findByUsername(username);
    if (!admin) throw new AppError('Username atau password salah', 404);

    // Verify password using utility
    const isPasswordValid = await comparePassword(password, admin.password);
    if (!isPasswordValid) throw new AppError('Username atau password salah', 404);

    // Generate token using utility
    const token = generateToken({
      id: admin.id,
      username: admin.username,
      role: admin.role
    });

    // Remove password from response
    const { password: _, ...adminWithoutPassword } = admin;
    logger.info('Admin berhasil login', { admin: adminWithoutPassword, token });
    return { admin: adminWithoutPassword, token };
  }

  async getProfile(id) {
    const admin = await adminRepository.findById(id);
    if (!admin) throw new AppError('User tidak ditemukan', 404);

    const { password: _, ...adminWithoutPassword } = admin;
    logger.info('Admin berhasil mendapatkan profile', adminWithoutPassword);
    return adminWithoutPassword;
  }

  async logout(id) {
    const admin = await adminRepository.findById(id);
    if (!admin) throw new AppError('User tidak ditemukan', 404);

    const { password: _, ...adminWithoutPassword } = admin;
    logger.info('Admin berhasil logout', adminWithoutPassword);
    return adminWithoutPassword;
  }
}

module.exports = new AuthService();
