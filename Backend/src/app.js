const express = require("express")
const cors = require("cors")

const registrosRoute = require("./routes/registros")

const app = express()

app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

app.use("/api/registros", registrosRoute)

module.exports = app