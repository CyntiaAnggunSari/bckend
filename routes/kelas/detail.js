const kelasController = require("../../controllers/kelas");
const authorization = require("../../middlewares/authorization");

module.exports = async function (fastify, opts) {
  fastify.addHook("preHandler", authorization);
  fastify.post("/detail", kelasController.getDetailKelas(fastify));
};
