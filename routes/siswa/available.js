"use strict";

const siswaController = require("../../controllers/siswa");
const authorization = require("../../middlewares/authorization");

module.exports = async function (fastify, opts) {
  fastify.addHook("preHandler", authorization);
  fastify.post("/available", siswaController.listSiswaAvailable(fastify));
};
