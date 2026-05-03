const validate = (schema) => (req, res, next) => {
  try {
    // Parse and validate data
    const validatedData = schema.parse(req.body);
    
    // Replace req.body with validated and sanitized data
    req.body = validatedData;
    
    next();
  } catch (error) {
    const errors = error.errors.map(err => ({
      path: err.path[0],
      message: err.message
    }));

    return res.status(400).json({
      status: 'error',
      message: 'Validasi gagal',
      errors
    });
  }
};

module.exports = validate;
