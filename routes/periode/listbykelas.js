const periodeController = require("../../controllers/periode");
const authorization = require("../../middlewares/authorization");

module.exports = async function (fastify, opts) {
  fastify.addHook("preHandler", authorization);
  fastify.post("/listbykelas", periodeController.listPeriodeByKelas(fastify));
};