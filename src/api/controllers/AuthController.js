const authService = require('../../application/services/AdminAuthService');

class AuthController {
  async register(req, res, next) {
    try {
      const result = await authService.register(req.body);
      res.status(201).json({
        status: 'success',
        message: 'Registrasi berhasil',
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  async login(req, res, next) {
    try {
      const { admin, token } = await authService.login(req.body);

      // Set JWT in HttpOnly Cookie
      res.cookie('token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production', // Secure hanya di production (HTTPS)
        sameSite: 'strict',
        maxAge: 24 * 60 * 60 * 1000 // 1 hari
      });

      res.status(200).json({
        status: 'success',
        message: 'Login berhasil',
        data: { admin } // Token tidak dikirim lagi di body, tapi via cookie
      });
    } catch (error) {
      next(error);
    }
  }

  async profile(req, res, next) {
    try {
      const result = await authService.getProfile(req.user.id);
      res.status(200).json({
        status: 'success',
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  async logout(req, res) {
    res.clearCookie('token');
    res.status(200).json({
      status: 'success',
      message: 'Logout berhasil'
    });
  }
}

module.exports = new AuthController();
