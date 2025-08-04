const fs = require("node:fs");
const path = require("node:path");
const { LOCATION } = require("../uploads/constant");
const tugasModel = require("../models/tugas");
const kelasModel = require("../models/kelas");
const guruModel = require("../models/guru");
const siswaModel = require("../models/siswa");
const periodeModel = require("../models/periode");
const moment = require("moment-timezone");

exports.getTugas = (fastify) => async (request, reply) => {
  const { roleId, userId } = request.user;
  if (roleId == 2) {
    const result = await tugasModel.getTugasByGuruId({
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
      const result2 = await tugasModel.getTugasByKelasId({
        fastify,
        id: result[0].id_kelas,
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

exports.addTugas = (fastify) => async (request, reply) => {
  try {
    const {
      judul,
      deskripsi,
      filename,
      tanggal_mulai,
      tanggal_berakhir,
      fileTugas,
      kelas,
      mapel,
      jenis,
      soal,
    } = request.body;
    const getPeriode = await periodeModel.getLastPeriode({ fastify });
    if (!getPeriode || getPeriode.length === 0) {
      return reply.code(500).send({
        statusCode: 500,
        message: "Periode semester belum ada, silahkan tambahkan dahulu!",
      });
    }
    const id_periode = getPeriode[0].id_periode;
    const { userId } = request.user;

    // Simpan file PDF (hanya jika jenis = upload)
    let saveFileName;
    if (jenis == "upload") {
      const formatFileName = filename.split(".")[0].replaceAll(" ", "_");
      saveFileName = `${judul.replaceAll(" ", "_")}_${formatFileName}_${moment()
        .tz("Asia/Jakarta")
        .format("YYYY-MM-DD_HH_mm_ss")}.pdf`;

      const base64Data = fileTugas.replace(
        /^data:application\/pdf;base64,/,
        ""
      );
      try {
        fs.writeFileSync(path.resolve(LOCATION, saveFileName), base64Data, {
          encoding: "base64",
        });
      } catch (err) {
        return reply.code(500).send({
          statusCode: 500,
          message: "Gagal upload file tugas",
        });
      }
    }
    // Cek guru
    const getGuru = await guruModel.getGuruByUserId({ fastify, userId });
    if (!getGuru || getGuru.length === 0) {
      return reply.code(403).send({
        statusCode: 403,
        message: "Guru tidak ditemukan",
      });
    }
    const id_guru = getGuru[0].id_guru;

    const listResult = [];
    if (mapel.length && mapel.length > 0) {
      for (let i = 0; i < mapel.length; i++) {
        const result = await tugasModel.addTugas({
          fastify,
          judul,
          deskripsi,
          filename: jenis == "upload" ? saveFileName : null,
          jenis,
          tanggal_mulai,
          tanggal_selesai: tanggal_berakhir,
          id_kelas: mapel[i].id_kelas,
          id_mapel: mapel[i].id_mp,
          id_guru,
          id_periode,
          created_at: moment().tz("Asia/Jakarta").format("YYYY-MM-DD HH:mm:ss"),
        });
  
        if (jenis === "campuran" && (!soal || !Array.isArray(soal))) {
          return reply
            .code(400)
            .send({ status: false, message: "Soal campuran wajib diisi" });
        }
  
        if (result.affectedRows && result.insertId) {
          // Jika jenis tugas campuran, simpan soal ke tabel soal
          if (jenis === "campuran" && soal && soal.length > 0) {
            for (let i = 0; i < soal.length; i++) {
              await tugasModel.addSoal({
                fastify,
                id_tugas: result.insertId,
                jenis: soal[i].tipe,
                pertanyaan: soal[i].pertanyaan,
                pilihan_a: soal[i].opsi?.[0] || "",
                pilihan_b: soal[i].opsi?.[1] || "",
                pilihan_c: soal[i].opsi?.[2] || "",
                pilihan_d: soal[i].opsi?.[3] || "",
                jawaban_benar: soal[i].jawaban?.toUpperCase() || "",
              });
            }
          }
  
          listResult.push(true);
        } else {
          listResult.push(kelasItem.nama);
        }
      }
    }

    const gagalKelas = listResult.filter((v) => v !== true);
    if (gagalKelas.length > 0) {
      return reply.code(207).send({
        statusCode: 500,
        message: "Gagal menambahkan tugas ke beberapa kelas",
        data: { kelas: gagalKelas },
      });
    }

    return reply.code(201).send({
      statusCode: 201,
      message: "Sukses menambahkan tugas ke semua kelas",
    });
  } catch (error) {
    console.error("❌ addTugas error:", error);
    return reply.code(500).send({
      statusCode: 500,
      message: "Terjadi kesalahan saat menyimpan tugas",
    });
  }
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

exports.listTugas = (fastify) => async (request, reply) => {
  const { limit, page, search } = request.body;

  const result = await tugasModel.listTugas({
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

exports.listTugasByGuru = (fastify) => async (request, reply) => {
  const { limit, page, search, kelasId, matapelajaranId, id_periode } = request.body;

  const { userId } = request.user;
  const getGuru = await guruModel.getGuruByUserId({ fastify, userId });
  if (getGuru.length > 0) {
    const result = await tugasModel.listTugasByGuru({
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
        message: "Sukses mengambil list tugas",
        data: result,
      });
    }
  }

  return reply.code(200).send({
    statusCode: 200,
    message: "List tugas tidak ditemukan",
    data: [],
  });
};

exports.listTugasByKelas = (fastify) => async (request, reply) => {
  const { limit, page, search, kelasId, matapelajaranId,id_periode } = request.body;

  const result = await tugasModel.listTugasByKelas({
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
      message: "Sukses mengambil list tugas",
      data: result,
    });
  }

  return reply.code(200).send({
    statusCode: 200,
    message: "List tugas tidak ditemukan",
    data: [],
  });
};

exports.getDetailTugas = (fastify) => async (request, reply) => {
  const { id } = request.body;
  const { userId, roleId } = request.user;
 
  
  let result = [];

  if (roleId == 2) {
    const getGuru = await guruModel.getGuruByUserId({ fastify, userId });
    if (getGuru.length > 0) {
      result = await tugasModel.getDetailTugasById({
        fastify,
        id,
      });
    }
  } else if (roleId == 3) {
    const getSiswa = await siswaModel.getSiswaByUserId({ fastify, userId });
    if (getSiswa.length > 0) {
      result = await tugasModel.getDetailTugasById({
        fastify,
        id,
      });
    }
  }

  if (result.length === 0) {
    return reply.code(200).send({
      statusCode: 200,
      message: "List tugas tidak ditemukan",
      data: [],
    });
  }

  const tugas = result[0];

  // Baca file tugas (jika ada)
  let base64Data = "";
  if (tugas.jenis == "upload") {
    const filePath = path.resolve(LOCATION, tugas.filename || "");
    if (tugas.filename && fs.existsSync(filePath)) {
      const file = fs.readFileSync(filePath, { encoding: "base64" });
      base64Data = "data:application/pdf;base64," + file;
    }

    return reply.code(200).send({
      statusCode: 200,
      message: "Sukses mengambil detail tugas",
      data: {
        ...tugas,
        file: base64Data,
        soal: [],
      },
    });
  } else if (tugas.jenis === "campuran") {
    const soal = await tugasModel.getSoalByTugas({ fastify, id_tugas: id });

    return reply.code(200).send({
      statusCode: 200,
      message: "Sukses mengambil detail tugas",
      data: {
        ...tugas,
        file: null,
        soal: soal,
      },
    });
  }

  return reply.code(200).send({
    statusCode: 500,
    message: "Gagal mengambil detail tugas",
    data: {},
  });
};

exports.addTugasSiswa = (fastify) => async (request, reply) => {
  const { fileTugas, filename, id_tugas } = request.body;

  const { userId } = request.user;

  const getSiswa = await siswaModel.getSiswaByUserId({ fastify, userId });
  const getPeriode = await periodeModel.getLastPeriode({ fastify });
  const getTugas = await tugasModel.getTugasById({ fastify, id: id_tugas });
  if (getSiswa.length > 0 && getPeriode.length > 0 && getTugas.length > 0) {
    const formatFileName = filename.split(".")[0].replaceAll(" ", "_");
    const saveFileName = `${getSiswa[0].nis}_${formatFileName}_${moment()
      .tz("Asia/Jakarta")
      .format("YYYY-MM-DD_HH_mm_ss")}.pdf`;
    const base64Data = fileTugas.replace(/^data:application\/pdf;base64,/, "");

    fs.appendFileSync(
      path.resolve(LOCATION, saveFileName),
      base64Data,
      { encoding: "base64" },
      function (err) {
        return reply.code(200).send({
          statusCode: 500,
          message: "Gagal upload tugas",
        });
      }
    );
    const result = await tugasModel.addTugasSiswa({
      fastify,
      filename: saveFileName,
      tanggal_upload: moment().tz("Asia/Jakarta").format("YYYY-MM-DD HH:mm:ss"),
      id_tugas,
      id_siswa: getSiswa[0].id_siswa,
      id_periode: getPeriode[0].id_periode,
      id_mapel: getTugas[0].id_mapel,
    });

    if (result.affectedRows && result.affectedRows > 0) {
      return reply.code(200).send({
        statusCode: 200,
        message: "Sukses mengumpulkan tugas",
        data: {
          kelas: null,
        },
      });
    }
    return reply.code(200).send({
      statusCode: 500,
      message: "Gagal mengumpulkan tugas, silahkan coba lagi!",
      data: {},
    });
  }
};

exports.getDetailTugasSiswa = (fastify) => async (request, reply) => {
  const { id_tugas, id_siswa } = request.body;

  const { userId, roleId } = request.user;

  if (roleId == 2) {
    const result = await tugasModel.getTugasBySiswa({
      fastify,
      id: id_siswa,
      tugasId: id_tugas,
    });

    const tugas = await tugasModel.getTugasById({ fastify, id: id_tugas });

    if (result.length > 0) {
      if (tugas[0].jenis == "upload") {
        let file = fs.readFileSync(path.resolve(LOCATION, result[0].filename), {
          encoding: "base64",
        });
        const base64Data = "data:application/pdf;base64," + file;

        return reply.code(200).send({
          statusCode: 200,
          message: "Sukses mengambil list Tugas",
          data: { ...result[0], file: base64Data, jenis: tugas[0].jenis },
        });
      } else if (tugas[0].jenis == "campuran") {
        const soal = await tugasModel.getSoalCampuranByTugas({
          fastify,
          id_tugas: id_tugas,
        });
        let listSoal = [];
        if (soal.length) {
          for (let i = 0; i < soal.length; i++) {
            const jawaban = await tugasModel.getSoalJawabanByTugas({
              fastify,
              id_pertanyaan: soal[i].id_soal,
              id_siswa: id_siswa,
            });
            listSoal.push({
              ...soal[i],
              jawaban_pg: jawaban[0].jawaban_pg,
              jawaban_esai: jawaban[0].jawaban_esai,
            });
          }
        }
        return reply.code(200).send({
          statusCode: 200,
          message: "Sukses mengambil list Tugas",
          data: {
            ...result[0],
            file: null,
            jenis: tugas[0].jenis,
            soal: listSoal,
          },
        });
      }
    }
  } else if (roleId == 3) {
    const getSiswa = await siswaModel.getSiswaByUserId({ fastify, userId });
    if (getSiswa.length > 0) {
      const result = await tugasModel.getTugasBySiswa({
        fastify,
        id: getSiswa[0].id_siswa,
        tugasId: id_tugas,
      });
      const tugas = await tugasModel.getTugasById({ fastify, id: id_tugas });
      console.log(getSiswa);
      
      if (result.length > 0 && tugas.length > 0) {
        if (tugas[0].jenis == "upload") {
          if (result[0].filename) {
            let file = fs.readFileSync(
              path.resolve(LOCATION, result[0].filename),
              {
                encoding: "base64",
              }
            );
            const base64Data = "data:application/pdf;base64," + file;
  
            return reply.code(200).send({
              statusCode: 200,
              message: "Sukses mengambil list tugas",
              data: { ...result[0], file: base64Data, jenis: tugas[0].jenis },
            });
          }
        } else if (tugas[0].jenis == "campuran") {
          return reply.code(200).send({
            statusCode: 200,
            message: "Sukses mengambil list tugas",
            data: { ...result[0], file: null, jenis: tugas[0].jenis },
          });
        }
      }
    }
  }

  return reply.code(200).send({
    statusCode: 200,
    message: "List tugas tidak ditemukan",
    data: [],
  });
};

exports.listTugasSiswa = (fastify) => async (request, reply) => {
  const { limit, page, search, id_tugas } = request.body;

  const result = await tugasModel.listTugasSiswa({
    fastify,
    limit,
    page,
    search,
    id_tugas,
  });

  if (result.length > 0) {
    return reply.code(200).send({
      statusCode: 200,
      message: "Sukses mengambil list tugas",
      data: result,
    });
  }

  return reply.code(200).send({
    statusCode: 200,
    message: "List tugas tidak ditemukan",
    data: [],
  });
};

exports.updateNilaiTugasSiswa = (fastify) => async (request, reply) => {
  const { id_tugas, id_siswa, nilai, jawaban = [] } = request.body;

  try {
    // Update nilai total tugas
    const result = await tugasModel.updateNilaiTugasSiswa({
      fastify,
      id: id_siswa,
      tugasId: id_tugas,
      nilai,
    });

    if (result.affectedRows) {
      for (const item of jawaban) {
        await tugasModel.updateNilaiJawabanSiswa({
          fastify,
          id: id_siswa,
          pertanyaanId: item.id_pertanyaan,
          nilai: item.nilai,
        });
      }
      
      return reply.code(200).send({
        statusCode: 200,
        message: "Sukses mengumpulkan tugas dan memperbarui nilai jawaban.",
        data: {},
      });
    }

    return reply.code(500).send({
      statusCode: 500,
      message: "Gagal mengupdate nilai tugas.",
      data: {},
    });
  } catch (error) {
    console.error("Error saat update nilai:", error);
    return reply.code(500).send({
      statusCode: 500,
      message: "Terjadi kesalahan server.",
      error: error.message,
    });
  }
};

exports.addJawabanTugasSiswa = (fastify) => async (request, reply) => {
  const { id_tugas, jawaban } = request.body;

  const { userId } = request.user;

  const getSiswa = await siswaModel.getSiswaByUserId({ fastify, userId });
  const getPeriode = await periodeModel.getLastPeriode({ fastify });
  const getTugas = await tugasModel.getTugasById({ fastify, id: id_tugas });

  if (getSiswa.length > 0 && getPeriode.length > 0 && getTugas.length > 0) {
    const result = await tugasModel.addTugasSiswa({
      fastify,
      filename: null,
      tanggal_upload: moment().tz("Asia/Jakarta").format("YYYY-MM-DD HH:mm:ss"),
      id_tugas,
      id_siswa: getSiswa[0].id_siswa,
      id_periode: getPeriode[0].id_periode,
      id_mapel: getTugas[0].id_mapel,
    });
    if (result.affectedRows && result.insertId) {
      for (let i = 0; i < jawaban.length; i++) {
        if (jawaban[i].jenis == "pg") {
          await tugasModel.addJawabanSiswa({
            fastify,
            id_pertanyaan: jawaban[i].id_soal,
            id_siswa: getSiswa[0].id_siswa,
            id_tugas_siswa: result.insertId,
            jawaban_pg: jawaban[i].jawaban,
            jawaban_esai: "",
          });
        } else if (jawaban[i].jenis == "esai") {
          await tugasModel.addJawabanSiswa({
            fastify,
            id_pertanyaan: jawaban[i].id_soal,
            id_siswa: getSiswa[0].id_siswa,
            id_tugas_siswa: result.insertId,
            jawaban_pg: "",
            jawaban_esai: jawaban[i].jawaban,
          });
        }
      }
      return reply.code(200).send({
        statusCode: 200,
        message: "Sukses mengumpulkan tugas",
        data: {
          kelas: null,
        },
      });
    }
    return reply.code(200).send({
      statusCode: 500,
      message: "Gagal mengumpulkan tugas, silahkan coba lagi!",
      data: {},
    });
  }
};
