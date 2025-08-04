const userModel = require("../models/user");
const adminModel = require("../models/admin");
const moment = require("moment-timezone");
const bcrypt = require("bcrypt");

exports.addAdmin = (fastify) => async (request, reply) => {
  const { nip, nama, jenis_kelamin, alamat, agama, no_hp, password } =
    request.body;

  const saltRounds = 10;

  const passwordHash = await bcrypt.hash(password, saltRounds);

  const result = await userModel.addUser({
    fastify,
    username: nip,
    password: passwordHash,
    created_at: moment().tz("Asia/Jakarta").format("YYYY-MM-DD HH:mm:ss"),
    status: 1,
    role_id: 1,
  });

  if (result.affectedRows && result.affectedRows > 0) {
    const result2 = await adminModel.addAdmin({
      fastify,
      nip,
      nama,
      jenis_kelamin,
      alamat,
      agama,
      no_hp,
      created_at: moment().tz("Asia/Jakarta").format("YYYY-MM-DD HH:mm:ss"),
      created_by: null,
      user_id: result.insertId,
    });

    if (result2.affectedRows && result2.affectedRows > 0) {
      return reply.code(201).send({
        statusCode: 201,
        message: "Sukses menambahkan admin",
        data: {
          adminId: result2.insertId,
        },
      });
    }
  }

  return reply.code(200).send({
    statusCode: 500,
    message: "Gagal menambahkan admin",
  });
};

exports.updatedAdmin = (fastify) => async (request, reply) => {
  const {
    nip,
    nama,
    jenis_kelamin,
    alamat,
    agama,
    no_hp,
    password, // optional
  } = request.body;
console.log("➡️ Request masuk:", request.body);
  try {
    // Ambil data admin dulu (untuk mendapatkan user_id)
    const admin = await adminModel.getAdminByNip({ fastify, nip });

    if (!admin || admin.length === 0) {
      return reply.code(404).send({
        statusCode: 404,
        message: "Admin tidak ditemukan",
      });
    }

    const userId = admin[0].user_id;

    // Update data admin
    const result1 = await adminModel.updateAdmin({
      fastify,
      nip,
      nama,
      jenis_kelamin,
      alamat,
      agama,
      no_hp,
      updated_at: moment().tz("Asia/Jakarta").format("YYYY-MM-DD HH:mm:ss"),
    });

    // Jika ada password baru, hash dan update user
    if (password && password.trim() !== "") {
      const saltRounds = 10;
      const passwordHash = await bcrypt.hash(password, saltRounds);

      await userModel.updateUser({
        fastify,
        id: userId,
        username: nip, // jika ingin ubah username juga
        password: passwordHash,
        updated_at: moment().tz("Asia/Jakarta").format("YYYY-MM-DD HH:mm:ss"),
      });
    } else {
      // jika tidak ubah password, tetap update username jika perlu
      await userModel.updateUser({
        fastify,
        id: userId,
        username: nip,
        updated_at: moment().tz("Asia/Jakarta").format("YYYY-MM-DD HH:mm:ss"),
      });
    }

    return reply.code(200).send({
      statusCode: 200,
      message: "Admin berhasil diperbarui",
    });
  } catch (error) {
    console.error(error);
    return reply.code(500).send({
      statusCode: 500,
      message: "Terjadi kesalahan saat memperbarui admin",
    });
  }
};

exports.getDetailAdmin = (fastify) => async (request, reply) => {
  const { nip } = request.body;

  const result = await adminModel.getAdminByNip({
    fastify,
    nip,
  });  

  if (result.length > 0) {
    return reply.code(200).send({
      statusCode: 200,
      message: "Sukses mengambil data admin",
      data: result[0],
    });
  }

  return reply.code(200).send({
    statusCode: 500,
    message: "Gagal mengambil data admin",
  });
};

exports.listAdmin = (fastify) => async (request, reply) => {
  const { limit, page, search } = request.body;

  const result = await adminModel.listAdmin({
    fastify,
    limit,
    page,
    search,
  });

  if (result.length > 0) {
    return reply.code(200).send({
      statusCode: 200,
      message: "Sukses mengambil list admin",
      data: result,
    });
  }

  return reply.code(200).send({
    statusCode: 200,
    message: "List admin tidak ditemukan",
    data: [],
  });
};

exports.deleteAdmin = (fastify) => async (request, reply) => {
  const { nip } = request.body;

  const result = await adminModel.deleteAdminByNip({
    fastify,
    nip,
  });  

  if (result.affectedRows && result.affectedRows > 0) {
    return reply.code(200).send({
      statusCode: 200,
      message: "Sukses menghapus data admin",
      data: result[0],
    });
  }

  return reply.code(200).send({
    statusCode: 500,
    message: "Gagal menghapus data admin",
  });
};