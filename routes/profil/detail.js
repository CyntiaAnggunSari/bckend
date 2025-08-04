const profilController = require("../../controllers/profil");
const authorization = require("../../middlewares/authorization");

module.exports = async function (fastify, opts) {
  fastify.addHook("preHandler", authorization);
  fastify.post("/detail", profilController.getdetailProfile(fastify));
};
