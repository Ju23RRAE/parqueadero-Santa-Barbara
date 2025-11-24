const pool = require("../db/connection");

module.exports = {
  async insertarRegistro(data) {
    const sql = `
      INSERT INTO registros
      (nombre, apellido, tipo, placa, telefono, fechaEntrada, horaEntrada, observaciones, estado)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'dentro')
    `;

    const params = [
      data.nombre,
      data.apellido,
      data.tipo,
      data.placa,
      data.telefono,
      data.fechaEntrada,
      data.horaEntrada,
      data.observaciones || ""
    ];

    const [result] = await pool.execute(sql, params);
    return result.insertId;
  },

  async obtenerRegistros(fecha = null) {
    let sql = `SELECT * FROM registros`;
    let params = [];

    if (fecha) {
      sql += ` WHERE fechaEntrada = ?`;
      params.push(fecha);
    }

    sql += ` ORDER BY id DESC`;

    const [rows] = await pool.execute(sql, params);
    return rows;
  },

  async obtenerRegistroById(id) {
    const sql = `SELECT * FROM registros WHERE id = ? LIMIT 1`;
    const [rows] = await pool.execute(sql, [id]);
    return rows[0] || null;
  },

  async buscarPorPlaca(placa) {
    const sql = `SELECT * FROM registros WHERE placa = ? ORDER BY id DESC`;
    const [rows] = await pool.execute(sql, [placa]);
    return rows;
  },

  async registrarSalida(id, salidaDatetime, total) {
    const sql = `
      UPDATE registros
      SET salida = ?, total = ?, estado = 'salido'
      WHERE id = ?
    `;
    const [result] = await pool.execute(sql, [salidaDatetime, total, id]);
    return result.affectedRows > 0;
  },

  async actualizarRegistro(id, data) {
    const sql = `
      UPDATE registros
      SET nombre = ?, apellido = ?, tipo = ?, placa = ?, telefono = ?, fechaEntrada = ?, horaEntrada = ?, observaciones = ?
      WHERE id = ?
    `;
    const params = [
      data.nombre,
      data.apellido,
      data.tipo,
      data.placa,
      data.telefono,
      data.fechaEntrada,
      data.horaEntrada,
      data.observaciones || "",
      id
    ];
    const [result] = await pool.execute(sql, params);
    return result.affectedRows > 0;
  },

  async eliminarRegistro(id) {
    const sql = `DELETE FROM registros WHERE id = ?`;
    const [result] = await pool.execute(sql, [id]);
    return result.affectedRows > 0;
  },

  async reporteDiario(fecha) {
    // devuelve conteo y suma de totales para los registros con fechaEntrada = fecha
    const sqlTotals = `
      SELECT COUNT(*) as totalEntradas,
             SUM(IFNULL(total,0)) as totalRecaudado
      FROM registros
      WHERE fechaEntrada = ?
    `;
    const sqlList = `SELECT * FROM registros WHERE fechaEntrada = ? ORDER BY id DESC`;
    const [[totals]] = await pool.execute(sqlTotals, [fecha]);
    const [rows] = await pool.execute(sqlList, [fecha]);
    return { totals, rows };
  }
};