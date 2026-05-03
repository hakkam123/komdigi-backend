const argon2 = require('argon2');
const jwt = require('jsonwebtoken');
const adminRepository = require('../../infrastructure/repositories/AdminRepository');
const { config } = require('../../config/env');

class AuthService {
  async register({ email, username, password, nama }) {
    // Check if user exists
    const existingEmail = await adminRepository.findByEmail(email);
    if (existingEmail) throw new Error('Email sudah terdaftar');

    const existingUsername = await adminRepository.findByUsername(username);
    if (existingUsername) throw new Error('Username sudah terdaftar');

    // Hash password
    const hashedPassword = await argon2.hash(password);

    // Create user
    const admin = await adminRepository.create({
      email,
      username,
      password: hashedPassword,
      nama,
      role: 'ADMIN'
    });

    // Remove password from response
    const { password: _, ...adminWithoutPassword } = admin;
    return adminWithoutPassword;
  }

  async login({ username, password }) {
    // Find user
    const admin = await adminRepository.findByUsername(username);
    if (!admin) throw new Error('Username atau password salah');

    // Verify password
    const isPasswordValid = await argon2.verify(admin.password, password);
    if (!isPasswordValid) throw new Error('Username atau password salah');

    // Generate token
    const token = jwt.sign(
      { id: admin.id, username: admin.username, role: admin.role },
      process.env.JWT_SECRET || 'secret_key',
      { expiresIn: '1d' }
    );

    // Remove password from response
    const { password: _, ...adminWithoutPassword } = admin;
    return { admin: adminWithoutPassword, token };
  }

  async getProfile(id) {
    const admin = await adminRepository.findById(id);
    if (!admin) throw new Error('User tidak ditemukan');

    const { password: _, ...adminWithoutPassword } = admin;
    return adminWithoutPassword;
  }
}

module.exports = new AuthService();
