"use strict";

exports.addTugas = async ({
  fastify,
  judul,
  deskripsi,
  jenis,
  id_kelas,
  id_mapel,
  id_guru,
  tanggal_mulai,
  tanggal_selesai,
  filename,
  created_at,
  id_periode,
}) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows] = await connection.query(
      "INSERT INTO tugas (judul, deskripsi, jenis, id_kelas, id_mapel, id_guru, tanggal_mulai, tanggal_selesai,filename, created_at, id_periode)VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
      [
        judul,
        deskripsi,
        jenis,
        id_kelas,
        id_mapel,
        id_guru,
        tanggal_mulai,
        tanggal_selesai,
        filename,
        created_at,
        id_periode,
      ]
    );
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};

exports.addSoal = async ({
  fastify,
  id_tugas,
  jenis,
  pertanyaan,
  pilihan_a = null,
  pilihan_b = null,
  pilihan_c = null,
  pilihan_d = null,
  jawaban_benar = null,
}) => {
  const conn = await fastify.mysql.getConnection();
  try {
    const [result] = await conn.query(
      `INSERT INTO soal (
        id_tugas,
        jenis,
        pertanyaan,
        opsi_a,
        opsi_b,
        opsi_c,
        opsi_d,
        jawaban_benar
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `,
      [
        id_tugas,
        jenis,
        pertanyaan,
        pilihan_a,
        pilihan_b,
        pilihan_c,
        pilihan_d,
        jawaban_benar,
      ]
    );

    return result;
  } catch (err) {
    console.error("❌ Error addSoal:", err);
    throw err;
  } finally {
    conn.release();
  }
};

exports.getTugasById = async ({ fastify, id }) => {
  try {
    const connection = await fastify.mysql.getConnection();

    // Ambil data tugas
    const [rows] = await connection.query(
      "SELECT tugas.*,kelas.nama AS nama_kelas, matapelajaran.nama_mp, guru.nama AS nama_guru FROM tugas LEFT JOIN kelas ON kelas.id_kelas = tugas.id_kelas LEFT JOIN matapelajaran ON matapelajaran.id_mp = tugas.id_mapel LEFT JOIN guru ON guru.id_guru = tugas.id_guru  WHERE tugas.id_tugas = ? LIMIT 1",
      [id]
    );

    connection.release();
    return rows;
  } catch (err) {
    return {
      status: 500,
      message: "Terjadi kesalahan saat mengambil tugas",
      error: err.message,
    };
  }
};

exports.getTugasByGuruId = async ({ fastify, id, guruId }) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query(
      "SELECT tugas.*,kelas.nama AS nama_kelas,matapelajaran.nama_mp,guru.nama AS nama_guru FROM tugas LEFT JOIN kelas ON kelas.id_kelas = tugas.id_kelas LEFT JOIN matapelajaran ON matapelajaran.id_mp = tugas.id_mapel LEFT JOIN guru ON guru.id_guru = tugas.id_guru WHERE tugas.id_tugas = ? AND tugas.id_guru = ? LIMIT 1",
      [id, guruId]
    );
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};

exports.getTugasByKelasId = async ({ fastify, id, kelasId }) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query(
      "SELECT tugas.*, kelas.nama as nama_kelas, matapelajaran.nama_mp, guru.nama as nama_guru FROM tugas LEFT JOIN kelas ON kelas.id_kelas = tugas.id_kelas LEFT JOIN matapelajaran ON matapelajaran.id_mp = tugas.id_mapel LEFT JOIN guru ON guru.id_guru = tugas.id_guru WHERE tugas.id_tugas = ? AND tugas.id_kelas = ?",
      [id, kelasId]
    );
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};

exports.getDetailTugasById = async ({ fastify, id }) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query(
      "SELECT tugas.*, kelas.nama as nama_kelas, matapelajaran.nama_mp, guru.nama as nama_guru FROM tugas LEFT JOIN kelas ON kelas.id_kelas = tugas.id_kelas LEFT JOIN matapelajaran ON matapelajaran.id_mp = tugas.id_mapel LEFT JOIN guru ON guru.id_guru = tugas.id_guru WHERE tugas.id_tugas = ?",
      [id]
    );
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};

exports.listTugas = async ({ fastify, limit, page, search }) => {
  try {
    const offset = page * limit - limit;
    const connection = await fastify.mysql.getConnection();
    if (search == "") {
      const [rows, fields] = await connection.query(
        "SELECT * FROM kelas LIMIT ? OFFSET ?",
        [limit, offset]
      );
      connection.release();
      return rows;
    } else {
      const [rows, fields] = await connection.query(
        "SELECT * FROM kelas WHERE id_kelas LIKE CONCAT('%',?,'%') OR nama LIKE CONCAT('%',?,'%') LIMIT ? OFFSET ?",
        [search, search, limit, offset]
      );
      connection.release();
      return rows;
    }
  } catch (error) {
    return error;
  }
};

exports.listTugas = async ({ fastify, limit, page, search }) => {
  try {
    const offset = page * limit - limit;
    const connection = await fastify.mysql.getConnection();
    if (search == "") {
      const [rows, fields] = await connection.query(
        "SELECT * FROM tugas LIMIT ? OFFSET ?",
        [limit, offset]
      );
      connection.release();
      return rows;
    } else {
      const [rows, fields] = await connection.query(
        "SELECT * FROM tugas WHERE id_tugas LIKE CONCAT('%',?,'%') OR nama LIKE CONCAT('%',?,'%') LIMIT ? OFFSET ?",
        [search, search, limit, offset]
      );
      connection.release();
      return rows;
    }
  } catch (error) {
    return error;
  }
};

exports.listTugasByGuru = async ({
  fastify,
  limit,
  page,
  search,
  kelasId,
  matapelajaranId,
  userId,
  id_periode
}) => {
  try {
    const offset = page * limit - limit;
    const connection = await fastify.mysql.getConnection();
    if (search == "") {
      const [rows, fields] = await connection.query(
        "SELECT * FROM tugas WHERE id_kelas = ? AND id_mapel = ? AND id_guru = ? AND jenis IN ('upload', 'campuran') AND id_periode=? LIMIT ? OFFSET ?",
        [kelasId, matapelajaranId, userId, id_periode, limit, offset]
      );
      connection.release();
      return rows;
    } else {
      const [rows, fields] = await connection.query(
        "SELECT * FROM tugas WHERE id_kelas = ? AND id_mapel = ? AND id_guru = ? AND jenis IN ('upload', 'campuran') AND id_periode=?  AND nama LIKE CONCAT('%',?,'%') LIMIT ? OFFSET ?",
        [kelasId, matapelajaranId, userId, id_periode, search, limit, offset]
      );
      connection.release();
      return rows;
    }
  } catch (error) {
    return error;
  }
};

exports.listTugasByKelas = async ({
  fastify,
  limit,
  page,
  search,
  kelasId,
  matapelajaranId,
  id_periode,
}) => {
  try {
    const offset = page * limit - limit;
    const connection = await fastify.mysql.getConnection();
    if (search == "") {
      const [rows, fields] = await connection.query(
        "SELECT * FROM tugas WHERE id_kelas = ? AND id_mapel = ?  AND id_periode=? AND jenis IN ('upload', 'campuran') LIMIT ? OFFSET ?",
        [kelasId, matapelajaranId, id_periode, limit, offset]
      );
      connection.release();
      return rows;
    } else {
      const [rows, fields] = await connection.query(
        "SELECT * FROM tugas WHERE id_kelas = ? AND id_mapel = ? AND id_periode=? AND jenis IN ('upload', 'campuran') AND nama LIKE CONCAT('%',?,'%') LIMIT ? OFFSET ?",
        [kelasId, matapelajaranId, id_periode, search, limit, offset]
      );
      connection.release();
      return rows;
    }
  } catch (error) {
    return error;
  }
};

exports.addTugasSiswa = async ({
  fastify,
  filename,
  tanggal_upload,
  id_tugas,
  id_siswa,
  id_periode,
  id_mapel,
}) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query(
      "INSERT INTO tugas_siswa (filename, created_at, id_tugas, id_siswa, id_periode, id_mapel) VALUES (?, ?, ?, ?, ?, ?)",
      [filename, tanggal_upload, id_tugas, id_siswa, id_periode, id_mapel]
    );
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};

exports.addJawabanSiswa = async ({
  fastify,
  id_tugas_siswa,
  id_pertanyaan,
  jawaban_pg,
  jawaban_esai,
  nilai,
  id_siswa,
}) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query(
      "INSERT INTO jawaban_siswa (id_tugas_siswa, id_pertanyaan, jawaban_pg, jawaban_esai, nilai, id_siswa) VALUES (?, ?, ?, ?, ?, ?)",
      [id_tugas_siswa, id_pertanyaan, jawaban_pg, jawaban_esai, nilai, id_siswa]
    );
    VALUES(0, 0, NULL, NULL, NULL, NULL);
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};

exports.getTugasBySiswa = async ({ fastify, id, tugasId }) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query(
      "SELECT * FROM tugas_siswa WHERE id_siswa = ? AND id_tugas = ? LIMIT 1",
      [id, tugasId]
    );
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};

exports.updateNilaiTugasSiswa = async ({ fastify, nilai, id, tugasId }) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query(
      "UPDATE tugas_siswa SET nilai = ? WHERE id_siswa = ? AND id_tugas = ?",
      [nilai, id, tugasId]
    );
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};

exports.updateNilaiJawabanSiswa = async ({ fastify, nilai, id, pertanyaanId }) => {
  let connection;
  try {
    connection = await fastify.mysql.getConnection();
    const [result] = await connection.query(
      "UPDATE jawaban_siswa SET nilai = ? WHERE id_siswa = ? AND id_pertanyaan = ?",
      [nilai, id, pertanyaanId]
    );
    console.log(result);
    return result;
  } catch (err) {
    console.error("Error updateNilaiJawabanSiswa:", err);
    throw err; // biar error bisa ditangkap di controller
  } finally {
    if (connection) connection.release(); // pastikan selalu dilepas walaupun error
  }
};


exports.listTugasSiswa = async ({ fastify, limit, page, search, id_tugas }) => {
  try {
    const offset = page * limit - limit;
    const connection = await fastify.mysql.getConnection();
    if (search == "") {
      const [rows, fields] = await connection.query(
        "SELECT tugas_siswa.*, siswa.nama as nama_siswa, siswa.nis FROM tugas_siswa LEFT JOIN siswa ON siswa.id_siswa = tugas_siswa.id_siswa WHERE tugas_siswa.id_tugas = ? LIMIT ? OFFSET ?",
        [id_tugas, limit, offset]
      );
      connection.release();
      return rows;
    } else {
      const [rows, fields] = await connection.query(
        "SELECT tugas_siswa.*, siswa.nama as nama_siswa, siswa.nis FROM tugas_siswa LEFT JOIN siswa ON siswa.id_siswa = tugas_siswa.id_siswa WHERE tugas_siswa.id_tugas = ? AND siswa.nama LIKE CONCAT('%',?,'%') LIMIT ? OFFSET ?",
        [id_tugas, search, limit, offset]
      );
      connection.release();
      return rows;
    }
  } catch (error) {
    return error;
  }
};

exports.getJumlahTugas = async ({
  fastify,
  id_mapel,
  id_siswa,
  id_periode,
}) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query(
      "SELECT COUNT(id_tugas) as jumlah_tugas from tugas_siswa WHERE id_mapel = ? AND id_siswa = ? AND tugas_siswa.id_periode = ?",
      [id_mapel, id_siswa, id_periode]
    );
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};

exports.getTotalNilai = async ({ fastify, id_mapel, id_siswa, id_periode }) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query(
      "SELECT SUM(nilai) as total_nilai FROM tugas_siswa WHERE id_mapel = ? AND id_siswa = ? AND tugas_siswa.id_periode = ?",
      [id_mapel, id_siswa, id_periode]
    );
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};

exports.getNilaiTugasSiswa = async ({
  fastify,
  id_mapel,
  id_siswa,
  id_periode,
}) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query(
      "SELECT tugas_siswa.id_ts as id, tugas_siswa.nilai, tugas.judul FROM tugas_siswa LEFT JOIN tugas ON tugas.id_tugas = tugas_siswa.id_tugas WHERE tugas_siswa.id_mapel = ? AND tugas_siswa.id_siswa = ? AND tugas_siswa.id_periode = ?",
      [id_mapel, id_siswa, id_periode]
    );
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};

exports.getSoalByTugas = async ({ fastify, id_tugas }) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query(
      "SELECT id_soal, id_tugas, jenis, pertanyaan, opsi_a, opsi_b, opsi_c, opsi_d FROM soal WHERE id_tugas = ?",
      [id_tugas]
    );
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};

exports.getSoalCampuranByTugas = async ({ fastify, id_tugas }) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query(
      "SELECT * FROM soal WHERE id_tugas = ?",
      [id_tugas]
    );
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};

exports.getSoalJawabanByTugas = async ({ fastify, id_pertanyaan, id_siswa }) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query(
      "SELECT * FROM jawaban_siswa WHERE id_pertanyaan = ? AND id_siswa = ? LIMIT 1",
      [id_pertanyaan, id_siswa]
    );
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};
