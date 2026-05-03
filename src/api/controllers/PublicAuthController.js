const publicAuthService = require('../../application/services/PublicAuthService');

class PublicAuthController {
  async register(req, res, next) {
    try {
      const result = await publicAuthService.register(req.body);
      res.status(201).json({
        status: 'success',
        message: 'Registrasi user berhasil',
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  async login(req, res, next) {
    try {
      const { user, token } = await publicAuthService.login(req.body);

      // Set JWT in HttpOnly Cookie
      res.cookie('token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 24 * 60 * 60 * 1000
      });

      res.status(200).json({
        status: 'success',
        message: 'Login user berhasil',
        data: { user }
      });
    } catch (error) {
      next(error);
    }
  }

  async profile(req, res, next) {
    try {
      const result = await publicAuthService.getProfile(req.user.id);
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

module.exports = new PublicAuthController();
