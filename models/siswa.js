"use strict";

exports.addSiswa = async ({ 
  fastify, 
  nis, 
  nama, 
  jenis_kelamin,
  alamat,
  agama,
  no_hp,
  created_at,
  created_by,
  user_id, 
}) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query(
      "INSERT INTO siswa (nis, nama, jenis_kelamin, alamat, agama, no_hp, created_at, created_by, user_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
      [
        nis,
        nama,
        jenis_kelamin,
        alamat,
        agama,
        no_hp,
        created_at,
        created_by,
        user_id,
      ]
    );
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};

exports.getSiswa = async ({ fastify }) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query("SELECT * FROM siswa", []);
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};

exports.getSiswaByUserId = async ({ fastify, userId }) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query(
      "SELECT * FROM siswa WHERE user_id = ? LIMIT 1",
      [userId]
    );
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};

exports.updateSiswa = async ({ fastify, nis, nama, jenis_kelamin, alamat, agama, no_hp }) => {
    try {
      const connection = await fastify.mysql.getConnection();
      const [rows, fields] = await connection.query(
        " UPDATE siswa SET nama=?,jenis_kelamin=?, alamat=?, agama=?, no_hp=? WHERE nis=?",
        [nama, jenis_kelamin, alamat, agama, no_hp, nis]
      );
      connection.release();
      return rows;
    } catch (err) {
      return err;
    }
  };

  exports.listSiswa = async ({ fastify, limit, page, search }) => {
  try {
    const offset = page * limit - limit;
    const connection = await fastify.mysql.getConnection();
    if (search == "") {
      const [rows, fields] = await connection.query(
        "SELECT * FROM siswa LIMIT ? OFFSET ?",
        [limit, offset]
      );
      connection.release();
      return rows;
    } else {
      const [rows, fields] = await connection.query(
        "SELECT * FROM siswa WHERE nis LIKE CONCAT('%',?,'%') OR nama LIKE CONCAT('%',?,'%') LIMIT ? OFFSET ?",
        [search, search, limit, offset]
      );
      connection.release();
      return rows;
    }
  } catch (error) {
    return error;
  }
};

exports.getSiswaByUserId = async ({ fastify, userId }) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [ rows, fields] = await connection.query("SELECT siswa.*, kelas_siswa.id_kelas FROM siswa LEFT JOIN kelas_siswa ON kelas_siswa.id_siswa = siswa.id_siswa WHERE siswa.user_id = ? LIMIT 1", [userId]);
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};

exports.updateSiswa = async ({ fastify, nis, nama, jenis_kelamin, alamat, agama, no_hp, updated_at, updated_by }) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query(
      "UPDATE siswa SET nama=?, jenis_kelamin=?, alamat=?, agama=?, no_hp=?, updated_at=?, updated_by=? WHERE nis=?",
      [nama, jenis_kelamin, alamat, agama, no_hp, updated_at, updated_by, nis]
    );
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};

exports.getSiswaByNis = async ({ fastify, nis }) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query(
      "SELECT * FROM siswa WHERE nis = ? LIMIT 1",
      [nis]
    );
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};

exports.deleteSiswaByNis = async ({ fastify, nis }) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query(
      "DELETE FROM siswa WHERE nis = ?",
      [nis]
    );
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};

exports.getSiswaByKelas = async ({ fastify, id_kelas }) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query(
      "SELECT kelas_siswa.id_ks, kelas_siswa.id_siswa, siswa.nama FROM kelas_siswa LEFT JOIN siswa ON siswa.id_siswa = kelas_siswa.id_siswa WHERE kelas_siswa.id_kelas = ?",
      [id_kelas]
    );
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};

exports.listSiswaKelas = async ({ fastify, limit, page, search }) => {
  try {
    const offset = page * limit - limit;
    const connection = await fastify.mysql.getConnection();
    if (search == "") {
      const [rows, fields] = await connection.query(
        "SELECT siswa.*,EXISTS ( SELECT 1 FROM kelas_siswa JOIN kelas  ON kelas.id_kelas = kelas_siswa.id_kelas WHERE kelas_siswa.id_siswa = siswa.id_siswa AND kelas.id_periode =6 ) AS sudah_terdaftar FROM siswa LIMIT ? OFFSET ?",
        [limit, offset]
      );
      connection.release();
      return rows;
    } else {
      const [rows, fields] = await connection.query(
        "SELECT * FROM siswa WHERE nis LIKE CONCAT('%',?,'%') OR nama LIKE CONCAT('%',?,'%') LIMIT ? OFFSET ?",
        [search, search, limit, offset]
      );
      connection.release();
      return rows;
    }
  } catch (error) {
    return error;
  }
};

exports.listSiswaAvailable = async ({ fastify, id_periode }) => {
  const connection = await fastify.mysql.getConnection();

  const [rows] = await connection.query(
    "SELECT siswa.id_siswa, siswa.nis, siswa.nama FROM siswa WHERE siswa.id_siswa NOT IN (SELECT kelas_siswa.id_siswa FROM kelas_siswa JOIN kelas ON kelas_siswa.id_kelas = kelas.id_kelas WHERE kelas.id_periode = (SELECT MAX(id_periode) FROM kelas))",
    [id_periode]
  );

  connection.release();
  return rows;
};
