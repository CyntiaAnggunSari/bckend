const tugasController = require("../../controllers/tugas");
const authorization = require("../../middlewares/authorization");

module.exports = async function (fastify, opts) {
  fastify.addHook("preHandler", authorization);
  fastify.post("/siswa", tugasController.addTugasSiswa(fastify));
  fastify.post("/siswa/jawab", tugasController.addJawabanTugasSiswa(fastify));
  fastify.post("/siswa/detail", tugasController.getDetailTugasSiswa(fastify));
  fastify.post("/siswa/list", tugasController.listTugasSiswa(fastify));
  fastify.post("/siswa/nilai", tugasController.updateNilaiTugasSiswa(fastify));
};