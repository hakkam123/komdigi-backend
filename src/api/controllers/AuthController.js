const authService = require('../../application/services/AuthService');

class AuthController {
  async register(req, res) {
    try {
      const result = await authService.register(req.body);
      return res.status(201).json({
        status: 'success',
        message: 'Registrasi berhasil',
        data: result
      });
    } catch (error) {
      return res.status(400).json({
        status: 'error',
        message: error.message
      });
    }
  }

  async login(req, res) {
    try {
      const result = await authService.login(req.body);
      return res.status(200).json({
        status: 'success',
        message: 'Login berhasil',
        data: result
      });
    } catch (error) {
      return res.status(401).json({
        status: 'error',
        message: error.message
      });
    }
  }

  async profile(req, res) {
    try {
      const result = await authService.getProfile(req.user.id);
      return res.status(200).json({
        status: 'success',
        data: result
      });
    } catch (error) {
      return res.status(404).json({
        status: 'error',
        message: error.message
      });
    }
  }
}

module.exports = new AuthController();
