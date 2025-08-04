const siswaModel = require("../models/siswa");
const userModel = require("../models/user");
const moment = require("moment-timezone");
const bcrypt = require("bcrypt");


exports.getSiswa = (fastify) => async (request, reply) => {
  const result = await siswaModel.getSiswa({
    fastify,
  });

  if (result.length > 0) {
    return reply.code(200).send({
      statusCode: 200,
      message: "Sukses mendapatkan data siswa",
      data: result,
    });
  }

  return reply.code(200).send({
    statusCode: 200,
    message: "Tidak mendapatkan data siswa",
    data: [],
  });
};

exports.addSiswa = (fastify) => async (request, reply) => {
  const { nis, nama, jenis_kelamin, alamat, agama, no_hp, password } =
    request.body;
  
  const { userId } = request.user;

  const saltRounds = 10;

  const passwordHash = await bcrypt.hash(password, saltRounds);

  const result = await userModel.addUser({
    fastify,
    username: nis,
    password: passwordHash,
    created_at: moment().tz("Asia/Jakarta").format("YYYY-MM-DD HH:mm:ss"),
    created_by: userId,
    status: 1,
    role_id: 3,
  });
 
  if (result.affectedRows && result.affectedRows > 0) {
    const result2 = await siswaModel.addSiswa({
      fastify,
      nis,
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
        message: "Sukses menambahkan siswa",
        data: {
          siswaId: result2.insertId,
        },
      });
    }
  }

  return reply.code(200).send({
    statusCode: 500,
    message: "Gagal menambahkan siswa",
  });
};


exports.updatedSiswa = (fastify) => async (request, reply) => {
  const {
    nis,
    nama,
    jenis_kelamin,
    alamat,
    agama,
    no_hp,
    password, // optional
  } = request.body;

  try {
  
    const siswa = await siswaModel.getSiswaByNis({ fastify, nis });

    if (!siswa || siswa.siswa === 0) {
      return reply.code(404).send({
        statusCode: 404,
        message: "Siswa tidak ditemukan",
      });
    }

    const userId = siswa[0].user_id;

    // Update data admin
    const result1 = await siswaModel.updateSiswa({
      fastify,
      nis,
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
        username: nis, // jika ingin ubah username juga
        password: passwordHash,
        updated_at: moment().tz("Asia/Jakarta").format("YYYY-MM-DD HH:mm:ss"),
      });
    } else {
      // jika tidak ubah password, tetap update username jika perlu
      await userModel.updateUser({
        fastify,
        id: userId,
        username: nis,
        updated_at: moment().tz("Asia/Jakarta").format("YYYY-MM-DD HH:mm:ss"),
      });
    }

    return reply.code(200).send({
      statusCode: 200,
      message: "Siswa berhasil diperbarui",
    });
  } catch (error) {
    console.error(error);
    return reply.code(500).send({
      statusCode: 500,
      message: "Terjadi kesalahan saat memperbarui Siswa",
    });
  }
};


exports.getDetailSiswa = (fastify) => async (request, reply) => {
  const { nis } = request.body;

  const result = await siswaModel.getSiswaByNis({
    fastify,
    nis,
  });  
  if (result.length > 0) {
    return reply.code(200).send({
      statusCode: 200,
      message: "Sukses mengambil data siswa",
      data: result[0],
    });
  }

  return reply.code(200).send({
    statusCode: 500,
    message: "Gagal mengambil data siswa",
  });
};



exports.listSiswa = (fastify) => async (request, reply) => {
  const { limit, page, search } = request.body;

  const result = await siswaModel.listSiswa({
    fastify,
    limit,
    page,
    search,
  });

  if (result.length > 0) {
    return reply.code(200).send({
      statusCode: 200,
      message: "Sukses mengambil list siswa",
      data: result,
    });
  }

  return reply.code(200).send({
    statusCode: 200,
    message: "List siswa tidak ditemukan",
    data: [],
  });
};

exports.deleteSiswa = (fastify) => async (request, reply) => {
  const { nis } = request.body;

  const result = await siswaModel.deleteSiswaByNis({
    fastify,
    nis,
  });  
  if (result.affectedRows && result.affectedRows > 0) {
    return reply.code(200).send({
      statusCode: 200,
      message: "Sukses menghapus data siswa",
      data: result[0],
    });
  }

  return reply.code(200).send({
    statusCode: 500,
    message: "Gagal menghapus data siswa",
  });
};

exports.getSiswaByKelas = (fastify) => async (request, reply) => {
  const { id_kelas } = request.body;

  const result = await siswaModel.getSiswaByKelas({
    fastify,
    id_kelas,
  });

  if (result.length > 0) {
    return reply.code(200).send({
      statusCode: 200,
      message: "Sukses mengambil list siswa",
      data: result,
    });
  }

  return reply.code(200).send({
    statusCode: 200,
    message: "List siswa tidak ditemukan",
    data: [],
  });
};

exports.listSiswaKelas = (fastify) => async (request, reply) => {
  const { limit, page, search } = request.body;

  const result = await siswaModel.listSiswaKelas({
    fastify,
    limit,
    page,
    search,
  });

  if (result.length > 0) {
    return reply.code(200).send({
      statusCode: 200,
      message: "Sukses mengambil list siswa",
      data: result,
    });
  }

  return reply.code(200).send({
    statusCode: 200,
    message: "List siswa tidak ditemukan",
    data: [],
  });
};

exports.listSiswaAvailable = (fastify) => async (request, reply) => {
  const { id_periode } = request.body;
  
  if (!id_periode) {
    return reply.code(400).send({
      statusCode: 400,
      message: "Periode wajib diisi",
      data: [],
    });
  }
  try {
    const result = await siswaModel.listSiswaAvailable({
      fastify,
      id_periode,
    });

    if (result.length > 0) {
      return reply.code(200).send({
        statusCode: 200,
        message: "Sukses mengambil siswa yang tersedia",
        data: result,
      });
    }

    return reply.code(200).send({
      statusCode: 200,
      message: "Tidak ada siswa tersedia",
      data: [],
    });
  } catch (error) {
    console.error("❌ Error listSiswaAvailable:", error);
    return reply.code(500).send({
      statusCode: 500,
      message: "Terjadi kesalahan saat mengambil data siswa",
      data: [],
    });
  }
};
