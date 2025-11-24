const model = require("../models/registrosModel");

/**
 * Calcula tarifa según tipo y tiempos.
 * - entry: "YYYY-MM-DD HH:MM:SS" (Date object aceptado)
 * - exit: Date object o string
 */
function calculateFee(entryDateTime, exitDateTime, tipo) {
  const rates = {
    Auto: 2000,
    Carro: 2000,
    Moto: 1000,
    Camioneta: 3000,
    Bicicleta: 0,
    Bici: 0
  };

  const rate = rates[tipo] ?? 2000; // si no existe, usar 2000 por defecto

  const entry = new Date(entryDateTime);
  const exit = new Date(exitDateTime);

  if (isNaN(entry) || isNaN(exit)) return 0;

  const diffMinutes = Math.ceil((exit - entry) / (1000 * 60));
  if (diffMinutes <= 0) return 0;

  const hours = Math.ceil(diffMinutes / 60);
  const fee = hours * rate;

  return fee;
}

module.exports = {
  async crearRegistro(req, res) {
    try {
      const data = {
        nombre: req.body.nombre,
        apellido: req.body.apellido,
        tipo: req.body.tipo,
        placa: req.body.placa,
        telefono: req.body.telefono,
        fechaEntrada: req.body.fechaEntrada,
        horaEntrada: req.body.horaEntrada,
        observaciones: req.body.observaciones || ""
      };

      // Validación básica
      if (!data.placa || !data.fechaEntrada || !data.horaEntrada) {
        return res.status(400).json({ ok: false, error: "placa, fechaEntrada y horaEntrada son obligatorios" });
      }

      const id = await model.insertarRegistro(data);
      res.json({ ok: true, id });
    } catch (error) {
      console.error(error);
      res.status(500).json({ ok: false, error: error.message });
    }
  },

  async listarRegistros(req, res) {
    try {
      const fecha = req.query.fecha || null;
      const registros = await model.obtenerRegistros(fecha);
      res.json({ ok: true, registros });
    } catch (error) {
      console.error(error);
      res.status(500).json({ ok: false, error: error.message });
    }
  },

  async obtenerRegistro(req, res) {
    try {
      const id = req.params.id;
      const registro = await model.obtenerRegistroById(id);
      if (!registro) return res.status(404).json({ ok: false, error: "Registro no encontrado" });
      res.json({ ok: true, registro });
    } catch (error) {
      console.error(error);
      res.status(500).json({ ok: false, error: error.message });
    }
  },

  async salidaRegistro(req, res) {
    try {
      const id = req.params.id;
      const registro = await model.obtenerRegistroById(id);
      if (!registro) return res.status(404).json({ ok: false, error: "Registro no encontrado" });
      if (registro.estado === "salido") return res.status(400).json({ ok: false, error: "Este vehículo ya salió" });

      // construir datetime de entrada: fechaEntrada + horaEntrada
      const entradaStr = `${registro.fechaEntrada} ${registro.horaEntrada}`;
      const ahora = new Date();
      const total = calculateFee(entradaStr, ahora, registro.tipo);

      const success = await model.registrarSalida(id, ahora.toISOString().slice(0,19).replace("T"," "), total);
      if (!success) throw new Error("No se pudo registrar la salida");

      res.json({ ok: true, id, total });
    } catch (error) {
      console.error(error);
      res.status(500).json({ ok: false, error: error.message });
    }
  },

  async buscarPorPlaca(req, res) {
    try {
      const placa = req.query.placa;
      if (!placa) return res.status(400).json({ ok: false, error: "Parametro placa requerido" });
      const rows = await model.buscarPorPlaca(placa);
      res.json({ ok: true, registros: rows });
    } catch (error) {
      console.error(error);
      res.status(500).json({ ok: false, error: error.message });
    }
  },

  async actualizarRegistro(req, res) {
    try {
      const id = req.params.id;
      const data = {
        nombre: req.body.nombre,
        apellido: req.body.apellido,
        tipo: req.body.tipo,
        placa: req.body.placa,
        telefono: req.body.telefono,
        fechaEntrada: req.body.fechaEntrada,
        horaEntrada: req.body.horaEntrada,
        observaciones: req.body.observaciones || ""
      };

      const ok = await model.actualizarRegistro(id, data);
      if (!ok) return res.status(404).json({ ok: false, error: "Registro no encontrado o no modificado" });
      res.json({ ok: true });
    } catch (error) {
      console.error(error);
      res.status(500).json({ ok: false, error: error.message });
    }
  },

  async eliminarRegistro(req, res) {
    try {
      const id = req.params.id;
      const ok = await model.eliminarRegistro(id);
      if (!ok) return res.status(404).json({ ok: false, error: "Registro no encontrado" });
      res.json({ ok: true });
    } catch (error) {
      console.error(error);
      res.status(500).json({ ok: false, error: error.message });
    }
  },

  async reporteDiario(req, res) {
    try {
      const fecha = req.query.fecha;
      if (!fecha) return res.status(400).json({ ok: false, error: "Parametro fecha requerido (YYYY-MM-DD)" });
      const report = await model.reporteDiario(fecha);
      res.json({ ok: true, report });
    } catch (error) {
      console.error(error);
      res.status(500).json({ ok: false, error: error.message });
    }
  }
};
