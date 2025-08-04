exports.getJumlahKelasByGuru = async ({ fastify, id_guru }) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query("SELECT COUNT(*) AS total FROM kelas JOIN matapelajaran ON matapelajaran.id_kelas = kelas.id_kelas WHERE matapelajaran.id_guru = ? AND matapelajaran.id_periode = (SELECT MAX(id_periode) FROM matapelajaran)", [ id_guru ]);
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};

exports.getJumlahMateriByGuru = async ({ fastify, id_guru }) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query("SELECT COUNT(id_materi) as total from materi where guru_id = ?", [ id_guru ]);
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};

exports.getJumlahTugasByGuru = async ({ fastify, id_guru }) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query("SELECT COUNT(id_tugas) as total from tugas where id_guru = ?", [ id_guru ]);
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};

exports.getJumlahTugasAktifByGuru = async ({ fastify, id_guru }) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query("SELECT COUNT(id_tugas) as total from tugas where id_guru = ? and tanggal_selesai > now()", [ id_guru ]);
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};

exports.getListTugasAktifByGuru = async ({ fastify, id_guru }) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query("SELECT tugas.*, matapelajaran.nama_mp from tugas left join matapelajaran on tugas.id_mapel = matapelajaran.id_mp where tugas.id_guru = ? and tugas.tanggal_selesai > now()", [ id_guru ]);
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};

exports.getJumlahMateriByKelas = async ({ fastify, id_kelas }) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query("SELECT COUNT(id_materi) as total from materi where kelas_id = ?", [ id_kelas ]);
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};

exports.getJumlahTugasByKelas = async ({ fastify, id_kelas }) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query("SELECT COUNT(id_tugas) as total from tugas where id_kelas = ?", [ id_kelas ]);
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};

exports.getJumlahTugasAktifByKelas = async ({ fastify, id_kelas }) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query("SELECT COUNT(id_tugas) as total from tugas where id_kelas = ? AND tanggal_selesai > now()", [ id_kelas ]);
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};

exports.getListTugasAktifByKelas = async ({ fastify, id_kelas }) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query("SELECT tugas.*, matapelajaran.nama_mp from tugas left join matapelajaran on tugas.id_mapel = matapelajaran.id_mp where tugas.id_kelas = ? AND tugas.tanggal_selesai > now()", [ id_kelas ]);
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};

exports.getJumlahTugasDikumpulkanBySiswa = async ({ fastify, id_siswa, id_kelas }) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query("SELECT COUNT(id_ts) as total from tugas_siswa JOIN tugas ON tugas.id_tugas= tugas_siswa.id_tugas WHERE tugas_siswa.id_siswa = ? AND tugas.id_kelas= ? ", [ id_siswa,id_kelas]);
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};

exports.getJumlahKelas = async ({fastify }) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query("SELECT COUNT(*) AS total FROM kelas ");
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};

exports.getJumlahGuru = async ({fastify }) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query("SELECT COUNT(*) AS total FROM guru ");
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};

exports.getJumlahSiswa = async ({fastify }) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query("SELECT COUNT(*) AS total FROM siswa ");
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};