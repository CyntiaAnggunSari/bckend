const siswaController = require('../../controllers/siswa')

module.exports = async function (fastify, opts) {
    fastify.post('/update', siswaController.updatedSiswa(fastify))
    
}