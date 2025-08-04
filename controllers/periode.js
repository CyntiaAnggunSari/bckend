const periodeModel = require("../models/periode");

exports.addPeriode = (fastify) => async (request, reply) => {
  const { semester, tahun } = request.body;

  const result = await periodeModel.addPeriode({
    fastify,
    semester,
    tahun,
  });

  if (result.affectedRows && result.affectedRows > 0) {
    return reply.code(201).send({
      statusCode: 201,
      message: "Sukses menambahkan periode",
      data: {},
    });
  }

  return reply.code(200).send({
    statusCode: 500,
    message: "Gagal menambahkan periode",
  });
};

exports.listPeriode = (fastify) => async (request, reply) => {
  const { limit, page, search } = request.body;

  const result = await periodeModel.listPeriode({
    fastify,
    limit,
    page,
    search,
  });

  if (result.length > 0) {
    return reply.code(200).send({
      statusCode: 200,
      message: "Sukses mengambil list periode",
      data: result,
    });
  }

  return reply.code(200).send({
    statusCode: 200,
    message: "List periode tidak ditemukan",
    data: [],
  });
};

exports.listPeriodeByKelas = (fastify) => async (request, reply) => {
  const { limit, page, search } = request.body;

  const result = await periodeModel.listPeriodeByKelas({
    fastify,
    limit,
    page,
    search,
  });

  if (result.length > 0) {
    return reply.code(200).send({
      statusCode: 200,
      message: "Sukses mengambil list periode",
      data: result,
    });
  }

  return reply.code(200).send({
    statusCode: 200,
    message: "List periode tidak ditemukan",
    data: [],
  });
};

exports.listTahun = (fastify) => async (request, reply) => {
  const { limit, page, search } = request.body;

  const result = await periodeModel.getListTahun({
    fastify,
  });

  if (result.length > 0) {
    return reply.code(200).send({
      statusCode: 200,
      message: "Sukses mengambil list periode",
      data: result,
    });
  }

  return reply.code(200).send({
    statusCode: 200,
    message: "List periode tidak ditemukan",
    data: [],
  });
};
