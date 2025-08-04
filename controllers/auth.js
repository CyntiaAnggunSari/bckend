const userModel = require("../models/user");
const adminModel = require("../models/admin");
const guruModel = require("../models/guru");
const siswaModel = require("../models/siswa");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const fs = require("fs");

exports.login = (fastify) => async (request, reply) => {
  const { username, password } = request.body;
  const user = await userModel.getUserByUsername({ fastify, username });
  
  if (user.length > 0) {
    if (user[0].sts < 1) {
      return reply.code(200).send({
        statusCode: 400,
        message: "User not active",
      });
    }
    const validPassword = await bcrypt.compare(password, user[0].password);
    if (validPassword) {
      let nama = "";
      if (user[0].role_id == 1) {
        const admin = await adminModel.getAdminByUserId({
          fastify,
          userId: user[0].id,
        });    
        if (admin.length > 0) {
          nama = admin[0].nama;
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
          nama = guru[0].nama;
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
          nama = siswa[0].nama;
        } else {
          return reply.code(200).send({
            statusCode: 404,
            message: "Data tidak ditemukan",
          });
        }
      }
      const privateKey = fs.readFileSync("./keys/private.key");
      const token = jwt.sign(
        {
          userId: user[0].id,
          roleId: user[0].role_id,
          username: user[0].username,
        },
        privateKey,
        { algorithm: "RS256", expiresIn: 60 * 60 * 24 }
      );
      return reply.code(200).send({
        statusCode: 200,
        message: "Login successfuly",
        data: { accessToken: token, username: username, nama: nama, userId: user[0].id, roleId: user[0].role_id, },
      });
    } else {
      return reply.code(200).send({
        statusCode: 400,
        message: "Invalid username or password",
      });
    }
  } else {
    return reply.code(200).send({
      statusCode: 400,
      message: "Invalid username or password",
    });
  }
};
