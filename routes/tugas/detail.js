const tugasController = require("../../controllers/tugas");
const authorization = require("../../middlewares/authorization");

module.exports = async function (fastify, opts) {
  fastify.addHook("preHandler", authorization);
  fastify.post("/detail", tugasController.getDetailTugas(fastify));
};