const { verifyToken } = require('../../utils/jwt');

const authMiddleware = (req, res, next) => {
  // Cek token di cookie atau Authorization header (sebagai fallback)
  const token = req.cookies.token || (req.headers.authorization && req.headers.authorization.startsWith('Bearer ') 
    ? req.headers.authorization.split(' ')[1] 
    : null);

  if (!token) {
    return res.status(401).json({
      status: 'error',
      message: 'Unauthorized: Token tidak ditemukan'
    });
  }

  const decoded = verifyToken(token);

  if (!decoded) {
    return res.status(401).json({
      status: 'error',
      message: 'Unauthorized: Token tidak valid atau kadaluarsa'
    });
  }

  req.user = decoded;
  next();
};

module.exports = authMiddleware;
