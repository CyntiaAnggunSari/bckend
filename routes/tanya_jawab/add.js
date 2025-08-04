const tanyaJawabController = require("../../controllers/tanya_jawab");
const authorization = require("../../middlewares/authorization");

module.exports = async function (fastify, opts) {
  fastify.addHook("preHandler", authorization);
  fastify.post("/add", tanyaJawabController.addTanyaJawab(fastify));
};