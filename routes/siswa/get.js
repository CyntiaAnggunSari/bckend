const siswaController = require('../../controllers/siswa')

module.exports = async function (fastify, opts) {
    fastify.get('/get', siswaController.getSiswa(fastify))
    
}