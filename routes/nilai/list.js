const nilaiController = require("../../controllers/nilai");
const authorization = require("../../middlewares/authorization");

module.exports = async function (fastify, opts) {
  fastify.addHook("preHandler", authorization);
  fastify.post("/list", nilaiController.listNilaiSiswa(fastify));
};