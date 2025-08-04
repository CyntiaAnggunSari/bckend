const dashboardModel = require("../models/dashboard");
const guruModel = require("../models/guru");
const siswaModel = require("../models/siswa");
const kelasModel = require("../models/kelas");

exports.getDataDashboard = (fastify) => async (request, reply) => {
  const { roleId, userId } = request.user;

  if (roleId == 2) {
    const result = await guruModel.getGuruByUserId({
      fastify,
      userId: userId,
    });

    if (result.length > 0) {
      const kelas = await dashboardModel.getJumlahKelasByGuru({
        fastify,
        id_guru: result[0].id_guru,
      });
      const materi = await dashboardModel.getJumlahMateriByGuru({
        fastify,
        id_guru: result[0].id_guru,
      });
      const tugas = await dashboardModel.getJumlahTugasByGuru({
        fastify,
        id_guru: result[0].id_guru,
      });
      const tugasAktif = await dashboardModel.getJumlahTugasAktifByGuru({
        fastify,
        id_guru: result[0].id_guru,
      });
      const listTugas = await dashboardModel.getListTugasAktifByGuru({
        fastify,
        id_guru: result[0].id_guru,
      });

      return reply.code(200).send({
        statusCode: 200,
        message: "Sukses mendapatkan data dashboard",
        data: {
          jumlahKelas: kelas?.[0]?.total ?? 0,
          jumlahMateri: materi?.[0]?.total ?? 0,
          jumlahTugas: tugas?.[0]?.total ?? 0,
          jumlahTugasAktif: tugasAktif?.[0]?.total ?? 0,
          listTugas: listTugas ?? [],
        },
      });
    }

    return reply.code(500).send({
      statusCode: 500,
      message: "Gagal mendapatkan data dashboard guru",
    });
  }

  else if (roleId == 3) {
    const result = await siswaModel.getSiswaByUserId({
      fastify,
      userId: userId,
    });

    if (result.length > 0) {
      const result2 = await kelasModel.getKelasBySiswa({
        fastify,
        id: result[0].id_siswa,
      });

      if (result2.length > 0) {
        const materi = await dashboardModel.getJumlahMateriByKelas({
          fastify,
          id_kelas: result2[0].id_kelas,
        });
        const tugas = await dashboardModel.getJumlahTugasByKelas({
          fastify,
          id_kelas: result2[0].id_kelas,
        });
        const tugasAktif = await dashboardModel.getJumlahTugasAktifByKelas({
          fastify,
          id_kelas: result2[0].id_kelas,
        });
        const tugasDikumpulkan =
          await dashboardModel.getJumlahTugasDikumpulkanBySiswa({
            fastify,
            id_siswa: result[0].id_siswa,
            id_kelas: result2[0].id_kelas,
          });
          console.log( tugasDikumpulkan);
          
        const listTugas = await dashboardModel.getListTugasAktifByKelas({
          fastify,
          id_kelas: result2[0].id_kelas,
        });
        
        const tugasBelumDikumpulkan =
          tugas?.[0]?.total && tugasDikumpulkan?.[0]?.total
            ? parseInt(tugas[0].total) - parseInt(tugasDikumpulkan[0].total)
            : 0;

        return reply.code(200).send({
          statusCode: 200,
          message: "Sukses mendapatkan data dashboard",
          data: {
            jumlahMateri: materi?.[0]?.total ?? 0,
            jumlahTugas: tugas?.[0]?.total ?? 0,
            jumlahTugasAktif: tugasAktif?.[0]?.total ?? 0,
            jumlahTugasDikumpulkan: tugasDikumpulkan?.[0]?.total ?? 0,
            JumlahTugasBelumDikumpulkan: tugasBelumDikumpulkan,
            listTugas: listTugas ?? [],
          },
        });
      }
    }

    return reply.code(500).send({
      statusCode: 500,
      message: "Gagal mendapatkan data dashboard siswa",
    });
  } else if (roleId == 1) {
    const guru = await dashboardModel.getJumlahGuru({ fastify });
    const siswa = await dashboardModel.getJumlahSiswa({ fastify });
    const kelas = await dashboardModel.getJumlahKelas({ fastify });

    return reply.code(200).send({
      statusCode: 200,
      message: "Sukses mendapatkan data dashboard",
      data: {
        jumlahGuru: guru?.[0]?.total ?? 0,
        jumlahSiswa: siswa?.[0]?.total ?? 0,
        jumlahKelas: kelas?.[0]?.total ?? 0,
      },
    });
  }

  return reply.code(403).send({
    statusCode: 403,
    message: "Role tidak dikenal",
    data: {},
  });
};
