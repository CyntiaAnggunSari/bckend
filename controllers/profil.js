const userModel = require("../models/user");
const adminModel = require("../models/admin");
const guruModel = require("../models/guru");
const siswaModel = require("../models/siswa");
const moment = require("moment-timezone");
const bcrypt = require("bcrypt");

exports.getdetailProfile = (fastify) => async (request, reply) => {
  const { userId } = request.user;
  const user = await userModel.getUserById({ fastify, id: userId });

  if (user.length > 0) {
    if (user[0].sts < 1) {
      return reply.code(200).send({
        statusCode: 400,
        message: "User not active",
      });
    }
    if (user[0].role_id == 1) {
      const admin = await adminModel.getAdminByUserId({
        fastify,
        userId: user[0].id,
      });
      if (admin.length > 0) {
        return reply.code(200).send({
          statusCode: 200,
          message: "Sukses mendapatkan data profile",
          data: admin[0],
        });
      } else {
        return reply.code(200).send({
          statusCode: 404,
          message: "Data tidak ditemukan",
        });
      }
    } else if (user[0].role_id == 2) {
      const guru = await guruModel.getGuruByUserId({
        fastify,
        userId: user[0].id,
      });
      if (guru.length > 0) {
        return reply.code(200).send({
          statusCode: 200,
          message: "Sukses mendapatkan data profile",
          data: guru[0],
        });
      } else {
        return reply.code(200).send({
          statusCode: 404,
          message: "Data tidak ditemukan",
        });
      }
    } else {
      const siswa = await siswaModel.getSiswaByUserId({
        fastify,
        userId: user[0].id,
      });
      if (siswa.length > 0) {
        return reply.code(200).send({
          statusCode: 200,
          message: "Sukses mendapatkan data profile",
          data: siswa[0],
        });
      } else {
        return reply.code(200).send({
          statusCode: 404,
          message: "Data tidak ditemukan",
        });
      }
    }
  } else {
    return reply.code(200).send({
      statusCode: 400,
      message: "Invalid username or password",
    });
  }
};

exports.updatePassword = (fastify) => async (request, reply) => {
  const { passwordLama, passwordBaru } = request.body;
  const { userId } = request.user;
  const user = await userModel.getUserById({ fastify, id: userId });

  if (!userId || !passwordLama || !passwordBaru) {
    return reply.code(200).send({
      statusCode: 400,
      message: "Data tidak lengkap",
    });
  }

  if (user.length > 0) {
    const validPassword = await bcrypt.compare(passwordLama, user[0].password);
    if (validPassword) {
      const saltRounds = 10;

      const passwordHash = await bcrypt.hash(passwordBaru, saltRounds);
      const result = await userModel.updatePassword({
        fastify,
        userId,
        password: passwordHash,
        updated_at: moment().tz("Asia/Jakarta").format("YYYY-MM-DD HH:mm:ss"),
      });
      
      if (result.affectedRows && result.affectedRows > 0) {
        return reply.code(200).send({
          statusCode: 200,
          message: "Password berhasil diupdate",
        });
      }
    } else {
      return reply.code(200).send({
        statusCode: 401,
        message: "Password lama salah",
      });
    }
  }

  return reply.code(200).send({
    statusCode: 500,
    message: "Gagal update password",
  });
};
