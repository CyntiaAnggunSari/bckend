const matapelajaranController = require("../../controllers/mata_pelajaran");
const authorization = require("../../middlewares/authorization");

module.exports = async function (fastify, opts) {
  fastify.addHook("preHandler", authorization);
  fastify.post("/delete", matapelajaranController.deleteMatapelajaran(fastify));
  fastify.post("/delete/mapel", matapelajaranController.deleteMapel(fastify));
};
