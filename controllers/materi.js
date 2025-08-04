const fs = require("node:fs");
const path = require("node:path");
const { LOCATION } = require("../uploads/constant");
const materiModel = require("../models/materi");
const kelasModel = require("../models/kelas");
const guruModel = require("../models/guru");
const siswaModel = require("../models/siswa");
const periodeModel = require("../models/periode");
const moment = require("moment-timezone");

exports.getMateri = (fastify) => async (request, reply) => {
  const { roleId, userId } = request.user;
  if (roleId == 2) {
    const result = await materiModel.getMateriByGuruId({
      fastify,
      id: userId,
    });

    if (result.length > 0) {
      return reply.code(200).send({
        statusCode: 200,
        message: "Sukses mendapatkan data materi",
        data: result,
      });
    }
  } else if (roleId == 3) {
    const result = await kelasModel.getKelasBySiswaId({
      fastify,
      id: userId,
    });
    if (result.length > 0) {
      const result2 = await materiModel.getMateriByKelasId({
        fastify,
        id: result[0].kelas_id,
      });
      if (result2.length > 0) {
        return reply.code(200).send({
          statusCode: 200,
          message: "Sukses mendapatkan data materi",
          data: result,
        });
      }
    }
  }
  return reply.code(200).send({
    statusCode: 200,
    message: "Tidak mendapatkan data materi",
    data: [],
  });
};

exports.addMateri = (fastify) => async (request, reply) => {
  const { judul, deskripsi, filename, fileMateri, mapel, matapelajaran_id } =
    request.body;

  const getPeriode = await periodeModel.getLastPeriode({ fastify });
  if (!getPeriode || getPeriode.length === 0) {
    return reply.code(500).send({
      statusCode: 500,
      message: "Periode semester belum ada, silahkan tambahkan dahulu!",
    });
  }

  const id_periode = getPeriode[0].id_periode;
  const { userId } = request.user;

  const formatFileName = filename.split(".")[0].replaceAll(" ", "_");
  const saveFileName = `${formatFileName}_${moment()
    .tz("Asia/Jakarta")
    .format("YYYY-MM-DD_HH_mm_ss")}.pdf`;

  const base64Data = fileMateri.replace(/^data:application\/pdf;base64,/, "");

  try {
    fs.appendFileSync(
      path.resolve(LOCATION, saveFileName),
      base64Data,
      { encoding: "base64" }
    );
  } catch (err) {
    return reply.code(500).send({
      statusCode: 500,
      message: "Gagal upload materi",
    });
  }

  const getGuru = await guruModel.getGuruByUserId({ fastify, userId });
  if (getGuru.length > 0 && mapel?.length > 0) {
    const listResult = await Promise.all(
      mapel.map(async (value) => {
        const result = await materiModel.addMateri({
          fastify,
          judul,
          deskripsi,
          filename: saveFileName,
          kelas_id: value.id_kelas,
          matapelajaran_id: value.id_mp,
          id_periode,
          guru_id: getGuru[0].id_guru,
          uploaded_at: moment()
            .tz("Asia/Jakarta")
            .format("YYYY-MM-DD HH:mm:ss"),
        });

        if (result.affectedRows && result.affectedRows > 0) {
          return true;
        }
        return value.nama; // kalau gagal, return nama kelas yang gagal
      })
    );

    // ✅ Tambahkan pengecekan yang hilang ini
    const filterResult = listResult.filter((value) => value !== true);

    if (filterResult.length > 0) {
      return reply.code(500).send({
        statusCode: 500,
        message: "Gagal menambahkan materi di beberapa kelas",
        data: {
          kelas: filterResult,
        },
      });
    }
  }

  return reply.code(201).send({
    statusCode: 201,
    message: "Sukses menambahkan materi ke semua kelas",
    data: {
      kelas: null,
    },
  });
};

exports.updateMatapelajaran = (fastify) => async (request, reply) => {
  const { nama_mp, id_guru, id_kelas } = request.body;

  const result = await siswaModel.updateSiswa({
    fastify,
    nis,
    nama,
    jenis_kelamin,
  });

  if (result.affectedRows && result.affectedRows > 0) {
    return reply.code(200).send({
      statusCode: 200,
      message: "Sukses mengupdate data siswa",
      data: [
        {
          nis: nis,
          nama: nama,
          jenis_kelamin: jenis_kelamin,
        },
      ],
    });
  }
  return reply.code(200).send({
    statusCode: 500,
    message: "Gagal mengupdate data siswa",
    data: [],
  });
};

exports.listMateri = (fastify) => async (request, reply) => {
  const { limit, page, search } = request.body;

  const result = await materiModel.listMateri({
    fastify,
    limit,
    page,
    search,
  });

  if (result.length > 0) {
    return reply.code(200).send({
      statusCode: 200,
      message: "Sukses mengambil list matapelajaran",
      data: result,
    });
  }

  return reply.code(200).send({
    statusCode: 200,
    message: "List kelas tidak matapelajaran",
    data: [],
  });
};

exports.listMateriByGuru = (fastify) => async (request, reply) => {
  const { limit, page, search, kelasId, matapelajaranId, id_periode } =
    request.body;

  const { userId } = request.user;
  const getGuru = await guruModel.getGuruByUserId({ fastify, userId });
  if (getGuru.length > 0) {
    const result = await materiModel.listMateriByGuru({
      fastify,
      limit,
      page,
      search,
      kelasId,
      matapelajaranId,
      id_periode,
      userId: getGuru[0].id_guru,
    });

    if (result.length > 0) {
      return reply.code(200).send({
        statusCode: 200,
        message: "Sukses mengambil list materi",
        data: result,
      });
    }
  }

  return reply.code(200).send({
    statusCode: 200,
    message: "List materi tidak ditemukan",
    data: [],
  });
};

exports.getDetailMateri = (fastify) => async (request, reply) => {
  const { id } = request.body;

  const { userId, roleId } = request.user;

  if (roleId == 2) {
    const getGuru = await guruModel.getGuruByUserId({ fastify, userId });
    if (getGuru.length > 0) {
      const result = await materiModel.getDetailMateriById({
        fastify,
        id,
      });
      if (result.length > 0) {
        let file = fs.readFileSync(path.resolve(LOCATION, result[0].filename), {
          encoding: "base64",
        });
        const base64Data = "data:application/pdf;base64," + file;

        return reply.code(200).send({
          statusCode: 200,
          message: "Sukses mengambil list materi",
          data: { ...result[0], file: base64Data },
        });
      }
    }
  } else if (roleId == 3) {
    const getSiswa = await siswaModel.getSiswaByUserId({ fastify, userId });

    if (getSiswa.length > 0) {
      const result = await materiModel.getDetailMateriById({
        fastify,
        id,
      });

      if (result.length > 0) {
        let file = fs.readFileSync(path.resolve(LOCATION, result[0].filename), {
          encoding: "base64",
        });
        const base64Data = "data:application/pdf;base64," + file;

        return reply.code(200).send({
          statusCode: 200,
          message: "Sukses mengambil list materi",
          data: { ...result[0], file: base64Data },
        });
      }
    }
  }

  return reply.code(200).send({
    statusCode: 200,
    message: "List materi tidak ditemukan",
    data: [],
  });
};

exports.listMateriByKelas = (fastify) => async (request, reply) => {
  const { limit, page, search, kelasId, matapelajaranId, id_periode } =
    request.body;

  const result = await materiModel.listMateriByKelas({
    fastify,
    limit,
    page,
    search,
    kelasId,
    matapelajaranId,
    id_periode,
  });

  if (result.length > 0) {
    return reply.code(200).send({
      statusCode: 200,
      message: "Sukses mengambil list materi",
      data: result,
    });
  }

  return reply.code(200).send({
    statusCode: 200,
    message: "List materi tidak ditemukan",
    data: [],
  });
};

exports.deleteMateri = (fastify) => async (request, reply) => {
  const { id_materi } = request.body;

  const getMateri = await materiModel.getMateriById({ fastify, id: id_materi });

  if (getMateri.length > 0) {
    const result = await materiModel.deleteMateri({
      fastify,
      id: id_materi,
    });

    if (result.affectedRows && result.affectedRows > 0) {
      fs.unlinkSync(path.resolve(LOCATION, getMateri[0].filename));
      return reply.code(200).send({
        statusCode: 200,
        message: "Sukses menghapus materi",
        data: [],
      });
    }
  }

  return reply.code(200).send({
    statusCode: 500,
    message: "Gagal menghapus materi",
    data: [],
  });
};
