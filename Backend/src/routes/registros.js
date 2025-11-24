const router = require("express").Router();
const controller = require("../controllers/registrosController");

// crear
router.post("/", controller.crearRegistro);

// buscar por placa (antes que :id)
router.get("/search/placa", controller.buscarPorPlaca);

// reporte diario (antes que :id)
router.get("/report/daily", controller.reporteDiario);

// listar (opcional ?fecha=YYYY-MM-DD)
router.get("/", controller.listarRegistros);

// obtener por id
router.get("/:id", controller.obtenerRegistro);

// registrar salida
router.post("/:id/salida", controller.salidaRegistro);

// actualizar
router.put("/:id", controller.actualizarRegistro);

// eliminar
router.delete("/:id", controller.eliminarRegistro);

module.exports = router;
