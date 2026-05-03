const { z } = require('zod');

const registerSchema = z.object({
  email: z.string().email('Format email tidak valid'),
  username: z.string().min(3, 'Username minimal 3 karakter').max(50),
  password: z.string().min(8, 'Password minimal 8 karakter'),
  nama: z.string().min(1, 'Nama wajib diisi')
});

const loginSchema = z.object({
  username: z.string().min(1, 'Username wajib diisi'),
  password: z.string().min(1, 'Password wajib diisi')
});

module.exports = {
  registerSchema,
  loginSchema
};
