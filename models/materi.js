"use strict";

exports.addMateri = async ({
  fastify,
  judul,
  deskripsi,
  filename,
  kelas_id,
  matapelajaran_id,
  guru_id,
  id_periode,
  uploaded_at,
}) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query(
      "INSERT INTO materi (judul, deskripsi, filename, kelas_id, matapelajaran_id, guru_id, id_periode, uploaded_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
      [
        judul,
        deskripsi,
        filename,
        kelas_id,
        matapelajaran_id,
        guru_id,
        id_periode,
        uploaded_at,
       
      ]
    );
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};

exports.getMateriById = async ({ fastify, id }) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query(
      "SELECT * FROM materi WHERE id_materi = ?",
      [id]
    );
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};

exports.getMateriByGuruId = async ({ fastify, id, guruId }) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query(
      "SELECT materi.*, kelas.nama as nama_kelas, matapelajaran.nama_mp, guru.nama as nama_guru FROM materi LEFT JOIN kelas ON kelas.id_kelas = materi.kelas_id LEFT JOIN matapelajaran ON matapelajaran.id_mp = materi.matapelajaran_id LEFT JOIN guru ON guru.id_guru = materi.guru_id WHERE materi.id_materi = ? AND materi.guru_id = ? LIMIT 1",
      [id, guruId]
    );
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};

exports.getMateriByKelasId = async ({ fastify, id, kelasId }) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query(
      "SELECT materi.*, kelas.nama as nama_kelas, matapelajaran.nama_mp, guru.nama as nama_guru FROM materi LEFT JOIN kelas ON kelas.id_kelas = materi.kelas_id LEFT JOIN matapelajaran ON matapelajaran.id_mp = materi.matapelajaran_id LEFT JOIN guru ON guru.id_guru = materi.guru_id WHERE materi.id_materi = ? AND materi.kelas_id = ?",
      [id, kelasId]
    );
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};

exports.getDetailMateriById = async ({ fastify, id }) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query(
      "SELECT materi.*, kelas.nama as nama_kelas, matapelajaran.nama_mp, guru.nama as nama_guru FROM materi LEFT JOIN kelas ON kelas.id_kelas = materi.kelas_id LEFT JOIN matapelajaran ON matapelajaran.id_mp = materi.matapelajaran_id LEFT JOIN guru ON guru.id_guru = materi.guru_id WHERE materi.id_materi = ?",
      [id]
    );
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};

exports.listMateri = async ({ fastify, limit, page, search }) => {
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

exports.listMateri = async ({ fastify, limit, page, search }) => {
  try {
    const offset = page * limit - limit;
    const connection = await fastify.mysql.getConnection();
    if (search == "") {
      const [rows, fields] = await connection.query(
        "SELECT * FROM materi LIMIT ? OFFSET ?",
        [limit, offset]
      );
      connection.release();
      return rows;
    } else {
      const [rows, fields] = await connection.query(
        "SELECT * FROM materi WHERE id_materi LIKE CONCAT('%',?,'%') OR nama LIKE CONCAT('%',?,'%') LIMIT ? OFFSET ?",
        [search, search, limit, offset]
      );
      connection.release();
      return rows;
    }
  } catch (error) {
    return error;
  }
};

exports.listMateriByGuru = async ({ fastify, limit, page, search, kelasId, matapelajaranId, userId, id_periode, }) => {
  try {
    const offset = page * limit - limit;
    const connection = await fastify.mysql.getConnection();
    if (search == "") {
      const [rows, fields] = await connection.query(
        "SELECT * FROM materi WHERE kelas_id = ? AND matapelajaran_id = ? AND guru_id = ? AND id_periode=? LIMIT ? OFFSET ?",
        [kelasId, matapelajaranId, userId, id_periode, limit, offset]
      );
      connection.release();
      return rows;
    } else {
      const [rows, fields] = await connection.query(
        "SELECT * FROM materi WHERE kelas_id = ? AND matapelajaran_id = ? AND guru_id = ? AND id_periode=? AND (id_guru LIKE CONCAT('%',?,'%') OR nama LIKE CONCAT('%',?,'%')) LIMIT ? OFFSET ?",
        [kelasId, matapelajaranId, userId, id_periode, search, search, limit, offset]
      );
      connection.release();
      return rows;
    }
  } catch (error) {
    return error;
  }
};

exports.listMateriByKelas = async ({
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
        "SELECT * FROM materi WHERE kelas_id = ? AND matapelajaran_id = ? AND id_periode=? LIMIT ? OFFSET ?",
        [kelasId, matapelajaranId, id_periode, limit, offset]
      );
      connection.release();
      return rows;
    } else {
      const [rows, fields] = await connection.query(
        "SELECT * FROM materi WHERE kelas_id = ? AND matapelajaran_id = ? AND id_periode=? AND (guru_id LIKE CONCAT('%',?,'%') OR nama LIKE CONCAT('%',?,'%')) LIMIT ? OFFSET ?",
        [kelasId, matapelajaranId, id_periode, search, search, limit, offset]
      );
      connection.release();
      return rows;
    }
  } catch (error) {
    return error;
  }
};

exports.deleteMateri = async ({ fastify, id }) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query(
      "DELETE FROM materi WHERE id_materi = ?",
      [id]
    );
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};

