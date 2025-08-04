const tugasModel = require("../models/tugas");
const matapelajaranModel = require("../models/mata_pelajaran");
const siswaModel = require("../models/siswa");
const guruModel = require("../models/guru");

exports.listNilaiSiswa = (fastify) => async (request, reply) => {
  const { id_kelas, id_mapel, id_periode, id_siswa, tahun } = request.body;

  const { userId, roleId } = request.user;

  if (roleId == 2) {
    const getGuru = await guruModel.getGuruByUserId({ fastify, userId });

    if (getGuru.length && getGuru.length > 0) {
      if (id_siswa == "") {
        const getSiswa = await siswaModel.getSiswaByKelas({
          fastify,
          id_kelas,
        });

        if (getSiswa.length && getSiswa.length > 0) {
          const data = [];
          for (let i = 0; i < getSiswa.length; i++) {
            const nilai = await tugasModel.getTotalNilai({
              fastify,
              id_mapel: id_mapel,
              id_siswa: getSiswa[i].id_siswa,
              id_periode,
            });
            const jumlah = await tugasModel.getJumlahTugas({
              fastify,
              id_mapel: id_mapel,
              id_siswa: getSiswa[i].id_siswa,
              id_periode,
            });

            const intNilai =
              nilai?.length > 0 ? parseInt(nilai[0].total_nilai) : 0;
            const intJumlah =
              jumlah?.length > 0 ? parseInt(jumlah[0].jumlah_tugas) : 1;

            const nilaiRataRata = intNilai / intJumlah;
            data.push({
              id: getSiswa[i].id_siswa,
              siswa: getSiswa[i].nama,
              nilai: nilaiRataRata ? Math.round(nilaiRataRata) : 0,
            });
          }

          return reply.code(200).send({
            statusCode: 200,
            message: "Sukses mengambil nilai",
            data: data,
          });
        }
      } else {
        const result = await tugasModel.getNilaiTugasSiswa({
          fastify,
          id_mapel,
          id_siswa: id_siswa,
          id_periode,
        });

        if (result.length && result.length > 0) {
          return reply.code(200).send({
            statusCode: 200,
            message: "Sukses mengambil nilai",
            data: result,
          });
        }
      }
    }
  } else if (roleId == 3) {
    const getSiswa = await siswaModel.getSiswaByUserId({ fastify, userId });

    if (getSiswa.length && getSiswa.length > 0) {
      if (id_mapel == "") {
        const getMapel = await matapelajaranModel.getMatapelajaranByKelas({
          fastify,
          id_kelas,
          tahun,
        });

        if (getMapel.length && getMapel.length > 0) {
          const data = [];
          for (let i = 0; i < getMapel.length; i++) {
            const nilai = await tugasModel.getTotalNilai({
              fastify,
              id_mapel: getMapel[i].id_mp,
              id_siswa: getSiswa[0].id_siswa,
              id_periode,
            });
            const jumlah = await tugasModel.getJumlahTugas({
              fastify,
              id_mapel: getMapel[i].id_mp,
              id_siswa: getSiswa[0].id_siswa, 
              id_periode,
            });

            const intNilai =
              nilai?.length > 0 ? parseInt(nilai[0].total_nilai) : 0;
            const intJumlah =
              jumlah?.length > 0 ? parseInt(jumlah[0].jumlah_tugas) : 1;

            const nilaiRataRata = intNilai / intJumlah;
            data.push({
              id: getMapel[i].id_mp,
              matapelajaran: getMapel[i].nama_mp,
              nilai: nilaiRataRata ? Math.round(nilaiRataRata) : 0,
            });
          }

          return reply.code(200).send({
            statusCode: 200,
            message: "Sukses mengambil nilai",
            data: data,
          });
        }
      } else {
        const result = await tugasModel.getNilaiTugasSiswa({
          fastify,
          id_mapel,
          id_siswa: getSiswa[0].id_siswa,
          id_periode,
        });

        if (result.length && result.length > 0) {
          return reply.code(200).send({
            statusCode: 200,
            message: "Sukses mengambil nilai",
            data: result,
          });
        }
      }
    }
  }

  return reply.code(200).send({
    statusCode: 200,
    message: "Nilai tidak ditemukan",
    data: [],
  });
};
