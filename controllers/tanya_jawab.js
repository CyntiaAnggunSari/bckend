const tanyaJawabModel = require("../models/tanya_jawab");
const moment = require("moment-timezone");

exports.addTanyaJawab = (fastify) => async (request, reply) => {
  const { konten, nama, materi_id, parent_id } = request.body;
  const { userId } = request.user;

  const result = await tanyaJawabModel.addTanyaJawab({
    fastify,
    konten,
    nama,
    materi_id,
    parent_id,
    created_at: moment().tz("Asia/Jakarta").format("YYYY-MM-DD HH:mm:ss"),
    created_by: userId,
  });

  if (result.affectedRows && result.affectedRows > 0) {
    return reply.code(201).send({
      statusCode: 201,
      message: parent_id
        ? "Sukses mengirim jawaban"
        : "Sukses mengirim pertanyaan",
      data: {},
    });
  }

  return reply.code(200).send({
    statusCode: 500,
    message: parent_id ? "Gagal mengirim jawaban" : "Gagal mengirim pertanyaan",
  });
};

exports.listTanyaJawab = (fastify) => async (request, reply) => {
  const { materi_id } = request.body;

  const result = await tanyaJawabModel.getTanyaJawabByMateriId({
    fastify,
    materiId: materi_id,
  });
  
  if (result.length > 0) {
    const data = [];
    for (let i = 0; i < result.length; i++) {
      const balasan = await tanyaJawabModel.getTanyaJawabByParentId({
        fastify,
        parentId: result[i].id,
      });
      
      if (balasan.length && balasan.length > 0) {
        data.push({ ...result[i], balasan: balasan });
      } else {
        data.push(result[i]);
      }
    }
    return reply.code(200).send({
      statusCode: 200,
      message: "Sukses mengambil pertanyaan",
      data: data,
    });
  }

  return reply.code(200).send({
    statusCode: 200,
    message: "Tidak ada pertanyaan yang tersedia",
    data: [],
  });
};
