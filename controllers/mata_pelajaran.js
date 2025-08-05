const matapelajaranModel = require("../models/mata_pelajaran");
const guruModel = require("../models/guru");
const periodeModel = require("../models/periode");
const moment = require("moment-timezone");

exports.getMatapelajaran = (fastify) => async (request, reply) => {
  const result = await matapelajaranModel.getMatapelajaran({
    fastify,
  });

  if (result.length > 0) {
    return reply.code(200).send({
      statusCode: 200,
      message: "Sukses mendapatkan data matapelajaran guru",
      data: result,
    });
  }

  return reply.code(200).send({
    statusCode: 200,
    message: "Tidak mendapatkan data matapelajaran guru",
    data: [],
  });
};

exports.addMatapelajaran = (fastify) => async (request, reply) => {
  const { nama_mp,id_mapel, guru_mp, id_guru, id_kelas } = request.body;

  const { userId } = request.user;

  const getPeriode = await periodeModel.getLastPeriode({ fastify });

  if (getPeriode.length && getPeriode.length > 0) {
    const result = await matapelajaranModel.addMatapelajaran({
      fastify,
      nama_mp,
      id_mapel,
      guru_mp,
      id_guru,
      id_kelas,
      id_periode: getPeriode[0].id_periode,
      created_at: moment().tz("Asia/Jakarta").format("YYYY-MM-DD HH:mm:ss"),
      created_by: userId,
    });

    if (result.affectedRows && result.affectedRows > 0) {
      return reply.code(201).send({
        statusCode: 201,
        message: "Sukses menambahkan matapelajaran guru",
        data: {
          kelasId: result.insertId,
        },
      });
    }
    return reply.code(200).send({
      statusCode: 500,
      message: "Gagal menambahkan matapelajaran guru",
    });
  }

  return reply.code(200).send({
    statusCode: 500,
    message:
      "Periode semester belum ada, silahkan tambahkan di periode terlebih dahulu!",
  });
};

exports.updateMatapelajaran = (fastify) => async (request, reply) => {
  const { nama_mp, id_guru, id_kelas } = request.body;

  const result = await siswaModel.updateSiswa({
    fastify,
    nama_mp,
    id_guru,
    id_kelas,
  });

  if (result.affectedRows && result.affectedRows > 0) {
    return reply.code(200).send({
      statusCode: 200,
      message: "Sukses mengupdate data mata pelajaran guru",
      data: [
        {
          nama_mp,
          id_guru,
          id_kelas,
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

exports.listMatapelajaran = (fastify) => async (request, reply) => {
  const { limit, page, search, tahun } = request.body;
  const { roleId, userId } = request.user;

  if (roleId == 1) {
    const result = await matapelajaranModel.listMatapelajaran({
      fastify,
      limit,
      page,
      search,
      tahun,
    });

    if (result.length > 0) {
      return reply.code(200).send({
        statusCode: 200,
        message: "Sukses mengambil list mata pelajaran",
        data: result,
      });
    }
  } else {
    const getGuru = await guruModel.getGuruByUserId({ fastify, userId });
    if (getGuru.length > 0) {
      const result = await matapelajaranModel.listMatapelajaranByGuru({
        fastify,
        search,
        userId: getGuru[0].id_guru,
        tahun,
      });

      if (result.length > 0) {
        return reply.code(200).send({
          statusCode: 200,
          message: "Sukses mengambil list mata pelajaran",
          data: result,
        });
      }
    }
  }

  return reply.code(200).send({
    statusCode: 200,
    message: "List mata pelajaran tidak ditemukan",
    data: [],
  });
};

exports.listMateriMatapelajaranByGuru = (fastify) => async (request, reply) => {
  const { search, kelasId, tahun } = request.body; // ⬅️ Tambahkan id_periode di sini
  const { userId } = request.user;

  const getGuru = await guruModel.getGuruByUserId({ fastify, userId });

  if (getGuru.length > 0) {
    const result = await matapelajaranModel.listMateriMatapelajaranByGuru({
      fastify,
      search,
      kelasId,
      userId: getGuru[0].id_guru,
      tahun, // ⬅️ Pastikan ini dikirim ke model
    });

    if (result.length > 0) {
      return reply.code(200).send({
        statusCode: 200,
        message: "Sukses mengambil list matapelajaran",
        data: result,
      });
    }
  }

  return reply.code(200).send({
    statusCode: 200,
    message: "List kelas tidak memiliki matapelajaran",
    data: [],
  });
};



exports.listMatapelajaranByKelas = (fastify) => async (request, reply) => {
  const { search, kelasId, tahun } = request.body;

  const result = await matapelajaranModel.listMatapelajaranByKelas({
    fastify,
    search,
    kelasId,
    tahun,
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
    message: "List matapelajaran tidak ditemukan",
    data: [],
  });
};

exports.getMatapelajaranByKelas = (fastify) => async (request, reply) => {
  const { id_kelas, tahun } = request.body;

  const result = await matapelajaranModel.getMatapelajaranByKelas({
    fastify,
    id_kelas,
    tahun,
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
    message: "List matapelajaran tidak ditemukan",
    data: [],
  });
};

exports.deleteMatapelajaran = (fastify) => async (request, reply) => {
  const { id_mp } = request.body;

  const result = await matapelajaranModel.deleteMatapelajaran({
    fastify,
    id_mp,
  });
  console.log(id_mp);
  if (result.affectedRows && result.affectedRows > 0) {
    return reply.code(200).send({
      statusCode: 200,
      message: "Mata pelajaran guru berhasil dihapus",
    });
  }

  // ✅ TAMBAHKAN response jika tidak berhasil
  return reply.code(404).send({
    statusCode: 404,
    message: "Mata Pelajaran Guru tidak ditemukan atau gagal dihapus",
  });
};

exports.listMatapelajaranByGuruIdPeriode = (fastify) => async (request, reply) => {
  const { search, tahun, id_kelas } = request.body;
  const { userId } = request.user;
   if (id_kelas) {
     const getGuru = await guruModel.getGuruByUserId({ fastify, userId });     
     if (getGuru.length > 0) {
       const result = await matapelajaranModel.listMatapelajaranByKelasId({
         fastify,
         search,
         tahun,
         id: getGuru[0].id_guru,
         id_kelas,
       });

       console.log("result :", result);
       
 
       if (result.length > 0) {
         return reply.code(200).send({
           statusCode: 200,
           message: "Sukses mengambil list kelas",
           data: result,
         });
       }
     }
   } else if (tahun) {
     const getGuru = await guruModel.getGuruByUserId({ fastify, userId });
     if (getGuru.length > 0) {
       const result = await matapelajaranModel.listMatapelajaranByGuruIdPeriode({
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
         const result = await matapelajaranModel.listMatapelajaranByGuruIdPeriode({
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

exports.listMapel = (fastify) => async (request, reply) => {
  const { limit, page, search } = request.body;

  const result = await matapelajaranModel.listMapel({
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
    message: "List matapelajaran tidak ditemukan",
    data: [],
  });
};

exports.deleteMapel = (fastify) => async (request, reply) => {
  const { id } = request.body;
  console.log(request.body);
  const result = await matapelajaranModel.deleteMapel({
    fastify,
    id,
  });  

  if (result.affectedRows && result.affectedRows > 0) {
    return reply.code(200).send({
      statusCode: 200,
      message: "Sukses menghapus data Matapelajaran",
      data: result[0],
    });
  }

  return reply.code(200).send({
    statusCode: 500,
    message: "Gagal menghapus data Matapelajaran",
  });
};

exports.addMapel = (fastify) => async (request, reply) => {
  const { id_mapel, nama_mapel } = request.body;

  const { userId } = request.user;

  const result = await matapelajaranModel.addMapel({
    fastify,
    id_mapel,
    nama_mapel,
    created_at: moment().tz("Asia/Jakarta").format("YYYY-MM-DD HH:mm:ss"),
    created_by: userId,
  });
  console.log(result);
  if (result.affectedRows && result.affectedRows > 0) {
    return reply.code(201).send({
      statusCode: 201,
      message: "Sukses menambahkan mata pelajaran",
      data: {
        kelasId: result.insertId,
      },
    });
  }
  return reply.code(200).send({
    statusCode: 500,
    message: "Gagal menambahkan mata pelajaran",
  });
};


exports.getDetailMapel = (fastify) => async (request, reply) => {
  const { id } = request.body;

  const result = await matapelajaranModel.getMapelById({
    fastify,
    id,
  });  
  console.log({id});
  if (result.length > 0) {
    return reply.code(200).send({
      statusCode: 200,
      message: "Sukses mengambil data Mata Pelajaran",
      data: result[0],
    });
  }

  return reply.code(200).send({
    statusCode: 500,
    message: "Gagal mengambil data Mata Pelajaran",
  });
};

exports.updatedMapel = (fastify) => async (request, reply) => {
  const {nama_mapel, id} = request.body;

  const result = await matapelajaranModel.updateMapel({
    fastify,
    nama_mapel,
    id,
  });
  
  if (result.affectedRows && result.affectedRows > 0) {
    return reply.code(200).send({
      statusCode: 200,
      message: "Sukses memperbaruhi data Matapelajaran",
      data: {},
    });
  }

  return reply.code(200).send({
    statusCode: 500,
    message: "Gagal memperbaruhi data Matapelajaran",
  });
};
