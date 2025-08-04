"use strict";

exports.addMatapelajaran = async ({ 
  fastify, 
  nama_mp,
  id_mapel, 
  guru_mp,
  id_guru,
  id_kelas,
  id_periode,
  created_at,
  created_by,
}) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query(
      "INSERT INTO matapelajaran (nama_mp,id_mapel, guru_mp, id_guru, id_kelas, id_periode, created_at, created_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
      [
        nama_mp,
        id_mapel,
        guru_mp,
        id_guru,
        id_kelas,
        id_periode,
        created_at,
        created_by,
      ]
    );
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};

exports.getMatapelajaran = async ({ fastify }) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query("SELECT matapelajaran.*,kelas.nama AS nama_kelas FROM matapelajaran JOIN kelas ON kelas.id_kelas = matapelajaran.id_kelas", []);
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};

exports.getMatapelajaranById = async ({ fastify, userId }) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query(
      "SELECT * FROM matapelajaran WHERE id_mp = ? LIMIT 1",
      [userId]
    );
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};

exports.updateMatapelajaran = async ({ fastify, id, nama, jenis_kelamin, alamat, agama, no_hp }) => {
    try {
      const connection = await fastify.mysql.getConnection();
      const [rows, fields] = await connection.query(
        " UPDATE matapelajaran SET nama_mp=?,guru_mp=?, id_guru=?, id_kelas=?,  WHERE id=?",
        [nama_mp, guru_mp, id_guru, id_kelas, id]
      );
      connection.release();
      return rows;
    } catch (err) {
      return err;
    }
  };

 exports.listMatapelajaran = async ({ fastify, limit, page, search, tahun }) => {
  try {
    const offset = page * limit - limit;
    const connection = await fastify.mysql.getConnection();

    let query = `
      SELECT 
        matapelajaran.*, 
        kelas.nama AS nama_kelas,
        periode.semester,
        periode.tahun
      FROM matapelajaran 
      JOIN kelas ON kelas.id_kelas = matapelajaran.id_kelas 
      JOIN periode ON periode.id_periode = matapelajaran.id_periode 
      WHERE periode.tahun = ?
    `;

    let params = [tahun];

    if (search && search !== "") {
      query += ` AND (matapelajaran.id_mp LIKE CONCAT('%', ?, '%') 
                  OR matapelajaran.nama_mp LIKE CONCAT('%', ?, '%'))`;
      params.push(search, search);
    }

    query += ` LIMIT ? OFFSET ?`;
    params.push(limit, offset);

    const [rows] = await connection.query(query, params);
    connection.release();
    return rows;
  } catch (error) {
    return error;
  }
};



  exports.listMatapelajaranByGuru = async ({ fastify, search, userId }) => {
  try {
    const connection = await fastify.mysql.getConnection();
    if (search == "") {
      const [rows, fields] = await connection.query(
        "SELECT matapelajaran.*,kelas.nama AS nama_kelas FROM matapelajaran LEFT JOIN kelas ON kelas.id_kelas = matapelajaran.id_kelas WHERE matapelajaran.id_guru = ?",
        [userId]
      );
      connection.release();
      return rows;
    } else {
      const [rows, fields] = await connection.query(
        "SELECT matapelajaran.*,kelas.nama AS nama_kelas FROM matapelajaran LEFT JOIN kelas ON kelas.id_kelas = matapelajaran.id_kelas WHERE matapelajaran.id_guru = ? AND (matapelajaran.id_mp LIKE CONCAT('%',?,'%') OR nama_mp LIKE CONCAT('%',?,'%'))",
        [userId, search, search]
      );
      connection.release();
      return rows;
    }
  } catch (error) {
    return error;
  }
};

exports.listMatapelajaranByGuruIdPeriode = async ({ fastify, search, id, tahun }) => {
  try {
    const connection = await fastify.mysql.getConnection();

    let query = `
      SELECT matapelajaran.*, kelas.nama 
      FROM matapelajaran 
      JOIN kelas ON kelas.id_kelas = matapelajaran.id_kelas 
      LEFT JOIN periode ON periode.id_periode = kelas.id_periode
      WHERE matapelajaran.id_guru = ? AND periode.tahun = ?;
    `;
    const params = [id, tahun];

    if (search && search !== "") {
      query += ` AND (matapelajaran.id_mp LIKE CONCAT('%', ?, '%') OR matapelajaran.nama LIKE CONCAT('%', ?, '%'))`;
      params.push(search, search);
    }

    const [rows] = await connection.query(query, params);
    connection.release();
    return rows;
  } catch (error) {
    return error;
  }
};

exports.listMatapelajaranByKelasId = async ({ fastify, search, id, tahun, id_kelas }) => {
  try {
    const connection = await fastify.mysql.getConnection();

    let query = `
      SELECT matapelajaran.*, kelas.nama 
      FROM matapelajaran 
      JOIN kelas ON kelas.id_kelas = matapelajaran.id_kelas 
      LEFT JOIN periode ON periode.id_periode = kelas.id_periode
      WHERE matapelajaran.id_guru = ? AND periode.tahun = ? AND matapelajaran.id_kelas = ?;
    `;
    const params = [id, tahun, id_kelas];

    if (search && search !== "") {
      query += ` AND (matapelajaran.id_mp LIKE CONCAT('%', ?, '%') OR matapelajaran.nama LIKE CONCAT('%', ?, '%'))`;
      params.push(search, search);
    }

    const [rows] = await connection.query(query, params);
    connection.release();
    return rows;
  } catch (error) {
    return error;
  }
};




exports.listMateriMatapelajaranByGuru = async ({ fastify, search, kelasId, userId, tahun }) => {
  try {
    const connection = await fastify.mysql.getConnection();

    let query = `
      SELECT matapelajaran.*, kelas.nama AS nama_kelas 
      FROM matapelajaran 
      JOIN kelas ON kelas.id_kelas = matapelajaran.id_kelas 
      LEFT JOIN periode ON periode.id_periode = matapelajaran.id_periode 
      WHERE matapelajaran.id_kelas = ? 
        AND matapelajaran.id_guru = ? 
        AND periode.tahun = ?
    `;
    let params = [kelasId, userId, tahun];

    if (search && search !== "") {
      query += ` AND (matapelajaran.id_mp LIKE CONCAT('%', ?, '%') OR matapelajaran.nama_mp LIKE CONCAT('%', ?, '%'))`;
      params.push(search, search);
    }

    const [rows, fields] = await connection.query(query, params);
    connection.release();
    return rows;

  } catch (error) {
    return error;
  }
};


exports.listMatapelajaranByKelas = async ({ fastify, search, kelasId, tahun }) => {
  try {
    const connection = await fastify.mysql.getConnection();

    let query = `
      SELECT matapelajaran.*, kelas.nama AS nama_kelas 
      FROM matapelajaran 
       JOIN kelas ON kelas.id_kelas = matapelajaran.id_kelas
      LEFT JOIN periode ON periode.id_periode = matapelajaran.id_periode 
      WHERE matapelajaran.id_kelas = ?
    `;
    const params = [kelasId];

    if (tahun) {
      query += ` AND periode.tahun = ?`;
      params.push(tahun);
    }

    if (search && search !== "") {
      query += ` AND (matapelajaran.id_mp LIKE CONCAT('%', ?, '%') OR matapelajaran.nama_mp LIKE CONCAT('%', ?, '%'))`;
      params.push(search, search);
    }

    const [rows] = await connection.query(query, params);
    connection.release();
    return rows;
  } catch (error) {
    return error;
  }
};


exports.getMatapelajaranByKelas = async ({ fastify, id_kelas, tahun }) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query(
      "SELECT id_mp, nama_mp FROM matapelajaran LEFT JOIN periode ON periode.id_periode = matapelajaran.id_periode WHERE id_kelas = ? AND periode.tahun = ?",
      [id_kelas, tahun]
    );
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};

exports.deleteMatapelajaran = async ({ fastify, id_mp}) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query(
      "DELETE FROM matapelajaran WHERE id_mp = ?",
      [id_mp]
    );
    console.log(id_mp)
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};

exports.listMapel = async ({ fastify, limit, page, search }) => {
  try {
    const offset = page * limit - limit;
    const connection = await fastify.mysql.getConnection();
    if (search == "") {
      const [rows, fields] = await connection.query(
        "SELECT * FROM mapel LIMIT ? OFFSET ?",
        [limit, offset]
      );
      connection.release();
      return rows;
    } else {
      const [rows, fields] = await connection.query(
        "SELECT * FROM mapel WHERE id_mapel LIKE CONCAT('%',?,'%') OR nama_mapel LIKE CONCAT('%',?,'%') LIMIT ? OFFSET ?",
        [search, search, limit, offset]
      );
      connection.release();
      return rows;
    }
  } catch (error) {
    return error;
  }
};

exports.deleteMapel = async ({ fastify, id }) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query(
      "DELETE FROM mapel WHERE id_mapel = ?",
      [id]
    );
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};

exports.addMapel = async ({
  fastify,
  nama_mapel,
  created_at,
  created_by,
}) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query(
      "INSERT INTO mapel (  nama_mapel, created_at, created_by) VALUES (  ?, ?, ?)",
      [ nama_mapel, created_at, created_by]
    );
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};

exports.getMapelById = async ({ fastify, id }) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query(
      "SELECT * FROM mapel WHERE id_mapel = ? LIMIT 1",
      [id]
    );
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};

exports.updateMapel = async ({ fastify, nama_mapel, id }) => {
  try {
    const connection = await fastify.mysql.getConnection();
    const [rows, fields] = await connection.query(
      "UPDATE mapel SET  nama_mapel=? WHERE id_mapel=?",
      [ nama_mapel, id]
    );
    connection.release();
    return rows;
  } catch (err) {
    return err;
  }
};
