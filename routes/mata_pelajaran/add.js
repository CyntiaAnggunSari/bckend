const matapelajaranController = require("../../controllers/mata_pelajaran");
const authorization = require("../../middlewares/authorization");

module.exports = async function (fastify, opts) {
  fastify.addHook("preHandler", authorization);
  fastify.post("/add", matapelajaranController.addMatapelajaran(fastify));
  fastify.post("/add/mapel", matapelajaranController.addMapel(fastify));
};
