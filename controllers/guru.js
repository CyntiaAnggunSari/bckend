const userModel = require("../models/user");
const guruModel = require("../models/guru");
const moment = require("moment-timezone");
const bcrypt = require("bcrypt");

exports.addGuru = (fastify) => async (request, reply) => {
  const { nip, nama, jenis_kelamin, alamat, agama, no_hp, password } =
    request.body;

  const { userId } = request.user;

  const saltRounds = 10;

  const passwordHash = await bcrypt.hash(password, saltRounds);

  const result = await userModel.addUser({
    fastify,
    username: nip,
    password: passwordHash,
    created_at: moment().tz("Asia/Jakarta").format("YYYY-MM-DD HH:mm:ss"),
    created_by: userId,
    status: 1,
    role_id: 2,
  });

  if (result.affectedRows && result.affectedRows > 0) {
    const result2 = await guruModel.addGuru({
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
        message: "Sukses menambahkan guru",
        data: {
          guruId: result2.insertId,
        },
      });
    }
  }

  return reply.code(200).send({
    statusCode: 500,
    message: "Gagal menambahkan guru",
  });
};

exports.updatedGuru = (fastify) => async (request, reply) => {
  const {
    nip,
    nama,
    jenis_kelamin,
    alamat,
    agama,
    no_hp,
    password, // optional
  } = request.body;
  try {
  
    const guru = await guruModel.getGuruByNip({ fastify, nip });

    if (!guru || guru.length === 0) {
      return reply.code(404).send({
        statusCode: 404,
        message: "Guru tidak ditemukan",
      });
    }

    const userId = guru[0].user_id;

    // Update data admin
    const result1 = await guruModel.updateGuru({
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
      message: "Guru berhasil diperbarui",
    });
  } catch (error) {
    console.error(error);
    return reply.code(500).send({
      statusCode: 500,
      message: "Terjadi kesalahan saat memperbarui Guru",
    });
  }
};


exports.getDetailGuru = (fastify) => async (request, reply) => {
  const { nip } = request.body;

  const result = await guruModel.getGuruByNip({
    fastify,
    nip,
  });  
 
  if (result.length > 0) {
    return reply.code(200).send({
      statusCode: 200,
      message: "Sukses mengambil data guru",
      data: result[0],
    });
  }

  return reply.code(200).send({
    statusCode: 500,
    message: "Gagal mengambil data guru",
  });
};


exports.listGuru = (fastify) => async (request, reply) => {
  const { limit, page, search } = request.body;

  const result = await guruModel.listGuru({
    fastify,
    limit,
    page,
    search,
  });

  if (result.length > 0) {
    return reply.code(200).send({
      statusCode: 200,
      message: "Sukses mengambil list guru",
      data: result,
    });
  }

  return reply.code(200).send({
    statusCode: 200,
    message: "List guru tidak ditemukan",
    data: [],
  });
};

exports.deleteGuru = (fastify) => async (request, reply) => {
  const { nip } = request.body;

  const result = await guruModel.deleteGuruByNip({
    fastify,
    nip,
  });  
  if (result.affectedRows && result.affectedRows > 0) {
    return reply.code(200).send({
      statusCode: 200,
      message: "Sukses menghapus data guru",
      data: result[0],
    });
  }

  return reply.code(200).send({
    statusCode: 500,
    message: "Gagal menghapus data guru",
  });
};