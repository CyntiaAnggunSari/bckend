const materiController = require("../../controllers/materi");
const authorization = require("../../middlewares/authorization");

module.exports = async function (fastify, opts) {
  fastify.addHook("preHandler", authorization);
  fastify.post("/detail", materiController.getDetailMateri(fastify));
};