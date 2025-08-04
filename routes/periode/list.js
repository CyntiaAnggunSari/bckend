const periodeController = require("../../controllers/periode");
const authorization = require("../../middlewares/authorization");

module.exports = async function (fastify, opts) {
  fastify.addHook("preHandler", authorization);
  fastify.post("/list", periodeController.listPeriode(fastify));
  fastify.post("/list/tahun", periodeController.listTahun(fastify));
};