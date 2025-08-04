"use strict";

const kelasController = require("../../controllers/kelas");
const authorization = require("../../middlewares/authorization");

module.exports = async function (fastify, opts) {
  fastify.addHook("preHandler", authorization);
  fastify.post("/siswa", kelasController.listKelasBySiswa(fastify));
};