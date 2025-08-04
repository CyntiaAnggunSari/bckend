
const pengumumanModel = require("../models/pengumuman");
const moment = require("moment-timezone");
const bcrypt = require("bcrypt");

exports.addPengumuman = (fastify) => async (request, reply) => {
  const { judul, isi } = request.body;

  const { userId } = request.user;

  const result = await pengumumanModel.addPengumuman({
    fastify,
    judul,
    isi,
    created_at: moment().tz("Asia/Jakarta").format("YYYY-MM-DD HH:mm:ss"),
    created_by: userId,
  });
  console.log(result);
  if (result.affectedRows && result.affectedRows > 0) {
    return reply.code(201).send({
      statusCode: 201,
      message: "Sukses menambahkan Pengumuman",
      data: {
        pengumumanId: result.insertId,
      },
    });
  }

  return reply.code(200).send({
    statusCode: 500,
    message: "Gagal menambahkan Pengumuman",
  });
};


exports.updatedPengumuman = (fastify) => async (request, reply) => {
  const {judul, isi, id} = request.body;

  const result = await pengumumanModel.updatePengumuman({
    fastify,
    judul,
    isi,
    id,
  });
  console.log({id, judul, isi });
  if (result.affectedRows && result.affectedRows > 0) {
    return reply.code(200).send({
      statusCode: 200,
      message: "Sukses memperbaruhi data pengumuman",
      data: {},
    });
  }

  return reply.code(200).send({
    statusCode: 500,
    message: "Gagal memperbaruhi data pengumuman",
  });
};

exports.getDetailPengumuman = (fastify) => async (request, reply) => {
  const { id } = request.body;

  const result = await pengumumanModel.getPengumumanById({
    fastify,
    id,
  });  
  console.log({id});
  if (result.length > 0) {
    return reply.code(200).send({
      statusCode: 200,
      message: "Sukses mengambil data pengumuman",
      data: result[0],
    });
  }

  return reply.code(200).send({
    statusCode: 500,
    message: "Gagal mengambil data pengumuman",
  });
};

exports.listPengumuman = (fastify) => async (request, reply) => {
  const { limit, page, search } = request.body;

  const result = await pengumumanModel.listPengumuman({
    fastify,
    limit,
    page,
    search,
  });

  if (result.length > 0) {
    return reply.code(200).send({
      statusCode: 200,
      message: "Sukses mengambil list pengumuman",
      data: result,
    });
  }

  return reply.code(200).send({
    statusCode: 200,
    message: "List pengumuman tidak ditemukan",
    data: [],
  });
};

exports.deletePengumuman = (fastify) => async (request, reply) => {
  const { id } = request.body;

  const result = await pengumumanModel.deletePengumumanById({
    fastify,
    id,
  });  

  if (result.affectedRows && result.affectedRows > 0) {
    return reply.code(200).send({
      statusCode: 200,
      message: "Sukses menghapus data pengumuman",
      data: result[0],
    });
  }

  return reply.code(200).send({
    statusCode: 500,
    message: "Gagal menghapus data pengumuman",
  });
};