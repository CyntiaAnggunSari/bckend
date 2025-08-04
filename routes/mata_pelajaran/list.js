"use strict";

const matapelajaranController = require("../../controllers/mata_pelajaran");
const authorization = require("../../middlewares/authorization");

module.exports = async function (fastify, opts) {
  fastify.addHook("preHandler", authorization);
  fastify.post("/list", matapelajaranController.listMatapelajaran(fastify));
  fastify.post("/list/mapel", matapelajaranController.listMapel(fastify));
  fastify.post("/list/listunique", matapelajaranController.listMatapelajaranByGuruIdPeriode(fastify));
};
