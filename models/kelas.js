"use strict";

exports.addKelas = async ({
  fastify,
  nama,
  wali_kelas,
  id_guru,
  created_at,
  created_by,
  id_periode,
}) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query(
      "INSERT INTO kelas ( nama, wali_kelas, id_guru, created_at, created_by, id_periode) VALUES (?, ?, ?, ?, ?, ?)",
      [nama, wali_kelas, id_guru, created_at, created_by, id_periode]
    );
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};

exports.getKelas = async ({ fastify }) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query("SELECT * FROM kelas", []);
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};

exports.updateKelas = async ({
  fastify,
  nama,
  wali_kelas,
  id_guru,
  updated_at,
  updated_by,
  id_kelas,
}) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows] = await connection.query(
      "UPDATE kelas SET nama = ?, wali_kelas = ?, id_guru=?, updated_at = ?, updated_by = ? WHERE id_kelas = ?",
      [nama, wali_kelas, id_guru, updated_at, updated_by, id_kelas]
    );
    connection.release();
    return { affectedRows: rows.affectedRows }; // penting!
  } catch (err) {
    console.error("Error update kelas:", err);
    return { affectedRows: 0 }; // fallback jika error
  }
};



exports.getKelasById = async ({ fastify, id }) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query(
      "SELECT * FROM kelas WHERE id_kelas = ? LIMIT 1",
      [id]
    );
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};



exports.listKelas = async ({ fastify, limit, page, search, tahun }) => {
  try {
    const offset = page * limit - limit;
    const connection = await fastify.mysql.getConnection();
    let rows;

    if (search === "") {
      [rows] = await connection.query(
        `SELECT kelas.* FROM kelas 
         JOIN periode ON periode.id_periode = kelas.id_periode 
         WHERE periode.tahun = ? 
         LIMIT ? OFFSET ?`,
        [tahun, limit, offset]
      );
    } else {
      [rows] = await connection.query(
        `SELECT kelas.* FROM kelas 
         JOIN periode ON periode.id_periode = kelas.id_periode 
         WHERE periode.tahun = ? AND 
         (kelas.id_kelas LIKE CONCAT('%', ?, '%') 
          OR kelas.nama LIKE CONCAT('%', ?, '%') 
          OR kelas.wali_kelas LIKE CONCAT('%', ?, '%')) 
         LIMIT ? OFFSET ?`,
        [tahun, search, search, search, limit, offset]
      );
    }

    connection.release();
    return rows;
  } catch (error) {
    console.error("Query error:", error);
    return [];
  }
};


exports.listKelasByPeriode = async ({ fastify, limit, page, search, id_periode }) => {
  try {
    const offset = page * limit - limit;
    const connection = await fastify.mysql.getConnection();

    // Ambil id_periode terakhir jika tidak dikirim
    let finalIdPeriode = id_periode;
    if (!id_periode) {
      const [periodeRows] = await connection.query(
        "SELECT id_periode FROM kelas ORDER BY id_kelas DESC LIMIT 1"
      );
      finalIdPeriode = periodeRows[0]?.id_periode || 0;
    }

    let query = "";
    let params = [];

    if (!search || search.trim() === "") {
      // Tanpa pencarian
      query = `
        SELECT * FROM kelas 
        WHERE id_periode = ? 
        ORDER BY id_kelas 
        LIMIT ? OFFSET ?
      `;
      params = [finalIdPeriode, limit, offset];
    } else {
      // Dengan pencarian
      query = `
        SELECT * FROM kelas 
        WHERE id_periode = ? AND (
          id_kelas LIKE CONCAT('%', ?, '%') OR
          nama LIKE CONCAT('%', ?, '%') OR
          wali_kelas LIKE CONCAT('%', ?, '%')
        )
        ORDER BY id_kelas 
        LIMIT ? OFFSET ?
      `;
      params = [finalIdPeriode, search, search, search, limit, offset];
    }

    const [rows] = await connection.query(query, params);
    connection.release();
    return rows;
  } catch (error) {
    console.error("❌ Error listKelasByPeriode:", error);
    return [];
  }
};


exports.listKelasByGuru = async ({ fastify, search, id, tahun }) => {
  try {
    const connection = await fastify.mysql.getConnection();

    let query = `
      SELECT kelas.*, matapelajaran.nama_mp 
      FROM kelas 
      JOIN matapelajaran ON matapelajaran.id_kelas = kelas.id_kelas 
       LEFT JOIN periode ON periode.id_periode = kelas.id_periode 
      WHERE matapelajaran.id_guru = ? AND periode.tahun = ?
    `;
    const params = [id, tahun];

    if (search && search !== "") {
      query += ` AND (kelas.id_kelas LIKE CONCAT('%', ?, '%') OR kelas.nama LIKE CONCAT('%', ?, '%'))`;
      params.push(search, search);
    }

    const [rows] = await connection.query(query, params);
    connection.release();
    return rows;
  } catch (error) {
    return error;
  }
};

exports.listKelasByGuruIdPeriode = async ({ fastify, search, id, tahun }) => {
  
  try {
    const connection = await fastify.mysql.getConnection();

    let query = `
      SELECT kelas.*, matapelajaran.nama_mp 
      FROM kelas 
      JOIN matapelajaran ON matapelajaran.id_kelas = kelas.id_kelas 
      LEFT JOIN periode on periode.id_periode = kelas.id_periode
      WHERE matapelajaran.id_guru = ? AND periode.tahun = ?
    `;
    const params = [id, tahun];

    if (search && search !== "") {
      query += ` AND (kelas.id_kelas LIKE CONCAT('%', ?, '%') OR kelas.nama LIKE CONCAT('%', ?, '%'))`;
      params.push(search, search);
    }

    const [rows] = await connection.query(query, params);
    connection.release();
    return rows;
  } catch (error) {
    return error;
  }
};


exports.deleteKelas = async ({ fastify, id_kelas}) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query(
      "DELETE FROM kelas WHERE id_kelas = ?",
      [id_kelas]
    );
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};

exports.addKelasSiswa = async ({
  fastify,
  id_siswa,
  id,
  created_at,
  created_by,
}) => {
  let connection;
  try {
    connection = await fastify.mysql.getConnection();
    const [rows] = await connection.query(
      "INSERT INTO kelas_siswa (id_siswa, id_kelas, created_at, created_by) VALUES (?, ?, ?, ?)",
      [id_siswa, id, created_at, created_by]
    );
    return rows;
  } catch (err) {
    throw new Error("Gagal menambahkan kelas siswa: " + err.message);
  } finally {
    if (connection) connection.release();
  }
};

exports.updateKelasSiswa = async ({
  fastify,
  id_kelassiswa,
  id_siswa,
  id_kelas,
}) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query(
      " UPDATE kelas_siswa SET id_siswa=?, id_kelas=? WHERE id_kelassiswa=?",
      [id_siswa, id_kelas, id_kelassiswa]
    );
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};

exports.getKelasSiswaById = async ({ fastify, Id }) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query(
      "SELECT * FROM kelas_siswa WHERE id = ? LIMIT 1",
      [Id]
    );
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};

exports.getKelasBySiswaId = async ({ fastify, id }) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query(
      "SELECT * FROM kelas_siswa WHERE id_siswa = ? LIMIT 1",
      [id]
    );
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};

exports.getKelasByGuru = async ({ fastify, id }) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query(
      "SELECT * FROM kelas WHERE id_guru = ?",
      [id]
    );
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};

exports.getKelasBySiswa = async ({ fastify, id }) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query(
      "SELECT kelas_siswa.*, kelas.nama FROM kelas_siswa LEFT JOIN kelas ON kelas.id_kelas = kelas_siswa.id_kelas WHERE kelas_siswa.id_siswa = ? ORDER by kelas_siswa.id_ks DESC",
      [id]
    );
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};

exports.listKelasSiswa = async ({ fastify, limit, page, search, id_kelas }) => {
  try {
    const offset = page * limit - limit;
    const connection = await fastify.mysql.getConnection();

    let rows;

    if (search == "") {
      const [result] = await connection.query(
        `SELECT 
          kelas_siswa.*, 
          siswa.nis AS nis, 
          siswa.nama AS nama_siswa
        FROM kelas_siswa 
        LEFT JOIN siswa ON siswa.id_siswa = kelas_siswa.id_siswa 
        LEFT JOIN kelas ON kelas.id_kelas = kelas_siswa.id_kelas 
        WHERE kelas_siswa.id_kelas = ? 
        LIMIT ? OFFSET ?`,
        [id_kelas, limit, offset]
      );
      rows = result;
    } else {
      const [result] = await connection.query(
        `SELECT 
          kelas_siswa.*, 
          siswa.nis AS nis, 
          siswa.nama AS nama_siswa 
        FROM kelas_siswa 
        LEFT JOIN siswa ON siswa.id_siswa = kelas_siswa.id_siswa 
        LEFT JOIN kelas ON kelas.id_kelas = kelas_siswa.id_kelas 
        WHERE kelas_siswa.id_kelas = ? 
          AND (
            kelas.nama LIKE CONCAT('%', ?, '%') 
            OR siswa.nama LIKE CONCAT('%', ?, '%')
          )
        LIMIT ? OFFSET ?`,
        [id_kelas, search, search, limit, offset]
      );
      rows = result;
    }

    connection.release();
    return rows;
  } catch (error) {
    return error;
  }
};

exports.listKelasBySiswa = async ({ fastify, search, id, tahun }) => {
  try {
    const connection = await fastify.mysql.getConnection();

    let query = `
      SELECT DISTINCT kelas_siswa.*, siswa.nama AS nama_siswa, kelas.nama AS nama_kelas
      FROM kelas_siswa
      LEFT JOIN siswa ON siswa.id_siswa = kelas_siswa.id_siswa
      LEFT JOIN kelas ON kelas.id_kelas = kelas_siswa.id_kelas
      LEFT JOIN matapelajaran ON matapelajaran.id_kelas = kelas.id_kelas
      LEFT JOIN periode on periode.id_periode = kelas.id_periode
      WHERE kelas_siswa.id_siswa = ?
    `;
    const params = [id];

    if (tahun) {
      query += ` AND periode.tahun = ?`;
      params.push(tahun);
    }

    if (search && search !== "") {
      query += ` AND (kelas.nama LIKE CONCAT('%', ?, '%') OR siswa.nama LIKE CONCAT('%', ?, '%'))`;
      params.push(search, search);
    }

    const [rows] = await connection.query(query, params);
    connection.release();
    return rows;
  } catch (error) {
    return error;
  }
};
exports.deleteKelasSiswa = async ({ fastify, id_ks}) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query(
      "DELETE FROM kelas_siswa WHERE id_ks = ?",
      [id_ks]
    );
    console.log(id_ks)
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};