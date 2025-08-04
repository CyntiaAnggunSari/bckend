const kelasModel = require("../models/kelas");
const moment = require("moment-timezone");
const guruModel = require("../models/guru");
const periodeModel = require("../models/periode");
const siswaModel = require("../models/siswa");

exports.addKelas = (fastify) => async (request, reply) => {
  const { nama, wali_kelas, id_guru } = request.body;

  const { userId } = request.user;
  const getPeriode = await periodeModel.getLastPeriode({ fastify });
  if (getPeriode.length && getPeriode.length > 0) {
    const result = await kelasModel.addKelas({
      fastify,
      nama,
      wali_kelas,
      id_guru,
      id_periode: getPeriode[0].id_periode,
      created_at: moment().tz("Asia/Jakarta").format("YYYY-MM-DD HH:mm:ss"),
      created_by: userId,
    });
    console.log(result);
    if (result.affectedRows && result.affectedRows > 0) {
      return reply.code(201).send({
        statusCode: 201,
        message: "Sukses menambahkan kelas",
        data: {
          kelasId: result.insertId,
        },
      });
    }

    return reply.code(200).send({
      statusCode: 500,
      message: "Gagal menambahkan kelas",
    });
  }

  return reply.code(200).send({
    statusCode: 500,
    message:
      "Periode semester belum ada, silahkan tambahkan di periode terlebih dahulu!",
  });
};

exports.listKelas = (fastify) => async (request, reply) => {
  const { limit, tahun, page, search } = request.body;
  if (tahun) {
      const result = await kelasModel.listKelas({
        fastify,
        limit,
        page,
        search,
        tahun: tahun, // kirim ke model
      });

      if (result.length > 0) {
        return reply.code(200).send({
          statusCode: 200,
          message: "Sukses mengambil list kelas",
          data: result,
        });
      }
  }
};

exports.listKelasByPeriode = (fastify) => async (request, reply) => {
  const { limit, page, search, id_periode } = request.body;

  const result = await kelasModel.listKelasByPeriode({
    fastify,
    limit,
    page,
    id_periode,
    search,
  });

  if (result.length > 0) {
    return reply.code(200).send({
      statusCode: 200,
      message: "Sukses mengambil list kelas",
      data: result,
    });
  }

  return reply.code(200).send({
    statusCode: 200,
    message: "List kelas tidak ditemukan",
    data: [],
  });
};

exports.getDetailKelas = (fastify) => async (request, reply) => {
  const { id } = request.body;

  const result = await kelasModel.getKelasById({
    fastify,
    id,
  });
  console.log(id);
  if (result.length > 0) {
    return reply.code(200).send({
      statusCode: 200,
      message: "Sukses mengambil data kelas",
      data: result[0],
    });
  }

  return reply.code(200).send({
    statusCode: 500,
    message: "Gagal mengambil data kelas",
  });
};

exports.updatedKelas = (fastify) => async (request, reply) => {
  const { nama, wali_kelas, id_kelas, id_guru } = request.body;

  const { userId } = request.user;

  const result = await kelasModel.updateKelas({
    fastify,
    nama,
    wali_kelas,
    id_kelas,
    id_guru,
    updated_at: moment().tz("Asia/Jakarta").format("YYYY-MM-DD HH:mm:ss"),
    updated_by: userId,
  });

  console.log({ nama, wali_kelas, id_kelas, id_guru });

  if (result.affectedRows && result.affectedRows > 0) {
    return reply.code(200).send({
      statusCode: 200,
      message: "Sukses memperbaruhi data kelas",
      data: {},
    });
  }

  return reply.code(200).send({
    statusCode: 500,
    message: "Gagal memperbaruhi data kelas",
  });
};

exports.deleteKelas = (fastify) => async (request, reply) => {
  const { id_kelas } = request.body;

  const result = await kelasModel.deleteKelas({
    fastify,
    id_kelas,
  });
  console.log(id_kelas);
  if (result.affectedRows && result.affectedRows > 0) {
    return reply.code(200).send({
      statusCode: 200,
      message: "Kelas berhasil dihapus",
    });
  }

  // ✅ TAMBAHKAN response jika tidak berhasil
  return reply.code(404).send({
    statusCode: 404,
    message: "Kelas tidak ditemukan atau gagal dihapus",
  });
};

exports.addKelasSiswa = (fastify) => async (request, reply) => {
  try {
    const { siswa, id } = request.body;
    const { userId } = request.user;
    console.log("➡️ Body:", request.body);
    console.log("➡️ User:", request.user);

    if (!id || !Array.isArray(siswa)) {
      return reply.code(400).send({
        status: 400,
        message: "Data siswa atau id tidak valid",
      });
    }

    const getKelas = await kelasModel.getKelasById({ fastify, id });
    if (!getKelas || getKelas.length === 0) {
      return reply.code(404).send({
        status: 404,
        message: "Kelas tidak ditemukan",
      });
    }

    const listResult = await Promise.all(
      siswa.map(async (id_siswa) => {
        const result = await kelasModel.addKelasSiswa({
          fastify,
          id_siswa,
          id,
          created_at: moment().tz("Asia/Jakarta").format("YYYY-MM-DD HH:mm:ss"),
          created_by: userId,
        });

        return result.affectedRows && result.affectedRows > 0 ? true : id_siswa;
      })
    );

    const gagal = listResult.filter((res) => res !== true);

    if (gagal.length === 0) {
      return reply.code(200).send({
        status: 200,
        message: "Berhasil menambahkan siswa ke kelas.",
      });
    } else {
      return reply.code(207).send({
        status: 207,
        message: "Sebagian siswa gagal ditambahkan.",
        gagal,
      });
    }
  } catch (err) {
    console.error("❌ Error addKelasSiswa:", err);
    return reply.code(500).send({
      status: 500,
      message: "Terjadi kesalahan server.",
    });
  }
};

exports.listKelasSiswa = (fastify) => async (request, reply) => {
  const { limit, page, search, id_kelas, id_periode } = request.body;
  console.log("➡️ Payload masuk:", request.body);

  const result = await kelasModel.listKelasSiswa({
    fastify,
    limit,
    page,
    search,
    id_kelas,
    id_periode,
  });

  if (result.length > 0) {
    return reply.code(200).send({
      statusCode: 200,
      message: "Sukses mengambil list kelas siswa",
      data: result,
    });
  }

  return reply.code(200).send({
    statusCode: 200,
    message: "List kelas siswa tidak ditemukan",
    data: [],
  });
};

exports.listKelasByGuru = (fastify) => async (request, reply) => {
  const { search, tahun } = request.body;
  const { userId } = request.user;

  const getGuru = await guruModel.getGuruByUserId({ fastify, userId });
  if (getGuru.length > 0) {
    const result = await kelasModel.listKelasByGuru({
      fastify,
      search,
      tahun, // kirim ke model
      id: getGuru[0].id_guru,
    });

    if (result.length > 0) {
      return reply.code(200).send({
        statusCode: 200,
        message: "Sukses mengambil list kelas",
        data: result,
      });
    }
  }

  return reply.code(200).send({
    statusCode: 200,
    message: "Tidak ada kelas yang tersedia",
    data: [],
  });
};

exports.listKelasByGuruIdPeriode = (fastify) => async (request, reply) => {
  const { search, tahun } = request.body;
  const { userId } = request.user;
  console.log("tahun1:",tahun);
  
  if (tahun) {
    const getGuru = await guruModel.getGuruByUserId({ fastify, userId });
    if (getGuru.length > 0) {
      const result = await kelasModel.listKelasByGuruIdPeriode({
        fastify,
        search,
        tahun, // kirim ke model
        id: getGuru[0].id_guru,
      });

      if (result.length > 0) {
        return reply.code(200).send({
          statusCode: 200,
          message: "Sukses mengambil list kelas",
          data: result,
        });
      }
    }
  } else {
    const getPeriode = await periodeModel.getLastPeriode({ fastify });
    if (getPeriode.length && getPeriode.length > 0) {
      const getGuru = await guruModel.getGuruByUserId({ fastify, userId });
      if (getGuru.length > 0) {
        const result = await kelasModel.listKelasByGuruIdPeriode({
          fastify,
          search,
          tahun: getPeriode[0].tahun, // kirim ke model
          id: getGuru[0].id_guru,
        });

        if (result.length > 0) {
          return reply.code(200).send({
            statusCode: 200,
            message: "Sukses mengambil list kelas",
            data: result,
          });
        }
      }
    }
  }

  return reply.code(200).send({
    statusCode: 200,
    message: "Tidak ada kelas yang tersedia",
    data: [],
  });
};

exports.listKelasBySiswa = (fastify) => async (request, reply) => {
  const { search, tahun } = request.body; // ⬅️ tambahkan tahun
  const { userId } = request.user;

  if (tahun) {
    const getSiswa = await siswaModel.getSiswaByUserId({ fastify, userId });
    if (getSiswa.length > 0) {
      const result = await kelasModel.listKelasBySiswa({
        fastify,
        search,
        id: getSiswa[0].id_siswa,
        tahun, // ⬅️ kirim ke model
      });

      console.log(result);

      if (result.length > 0) {
        return reply.code(200).send({
          statusCode: 200,
          message: "Sukses mengambil list kelas",
          data: result,
        });
      }
    }
  } else {
    const getPeriode = await periodeModel.getLastPeriode({ fastify });
    if (getPeriode.length && getPeriode.length > 0) {
      const getSiswa = await siswaModel.getSiswaByUserId({ fastify, userId });
      if (getSiswa.length > 0) {
        const result = await kelasModel.listKelasBySiswa({
          fastify,
          search,
          id: getSiswa[0].id_siswa,
          tahun: getPeriode[0].tahun, // ⬅️ kirim ke model
        });

        if (result.length > 0) {
          return reply.code(200).send({
            statusCode: 200,
            message: "Sukses mengambil list kelas",
            data: result,
          });
        }
      }
    }
  }

  return reply.code(200).send({
    statusCode: 200,
    message: "Tidak ada kelas yang tersedia",
    data: [],
  });
};
exports.deleteKelasSiswa = (fastify) => async (request, reply) => {
  const { id_ks } = request.body;

  const result = await kelasModel.deleteKelasSiswa({
    fastify,
    id_ks,
  });
  console.log(id_ks);
  if (result.affectedRows && result.affectedRows > 0) {
    return reply.code(200).send({
      statusCode: 200,
      message: "Siswa berhasil dihapus",
    });
  }

  // ✅ TAMBAHKAN response jika tidak berhasil
  return reply.code(404).send({
    statusCode: 404,
    message: "Siswa tidak ditemukan atau gagal dihapus",
  });
};
