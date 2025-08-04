const adminController = require("../../controllers/admin");
const authorization = require("../../middlewares/authorization");

module.exports = async function (fastify, opts) {
  fastify.addHook("preHandler", authorization);
  fastify.post("/detail", adminController.getDetailAdmin(fastify));
};
