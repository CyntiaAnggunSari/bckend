const guruController = require("../../controllers/guru");
const authorization = require("../../middlewares/authorization");

module.exports = async function (fastify, opts) {
  fastify.addHook("preHandler", authorization);
  fastify.post("/detail", guruController.getDetailGuru(fastify));
};
