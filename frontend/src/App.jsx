/*
React single-file app for Parqueadero Santabárbara
- Tailwind CSS assumed (install and configure in your Vite project)
- API base: http://localhost:4000/api/registros

How to use:
1) Create a Vite React app: `pnpm create vite@latest frontend --template react`
2) Install dependencies: `pnpm install` then add Tailwind per official guide.
3) Save this file as src/App.jsx (replace default) and run `pnpm dev` inside frontend.

Note: the mockup image the project used is embedded below via a local path. The developer environment will transform the local path to a usable URL:
MOCKUP_URL = "/mnt/data/0b3b7dc2-57f6-4cdd-a999-29771ba05f6f.png"
*/

import React, { useEffect, useState } from "react";

const API_BASE = "http://localhost:4000/api/registros";
// local image uploaded by the user (will be transformed to a URL by the environment)
const MOCKUP_URL = "https://ar.pinterest.com/valenchinaaa/perro-del-meme/"

export default function App() {
  const [form, setForm] = useState({
    nombre: "",
    apellido: "",
    tipo: "Auto",
    placa: "",
    telefono: "",
    fechaEntrada: new Date().toISOString().slice(0, 10),
    horaEntrada: new Date().toTimeString().slice(0,5),
    observaciones: ""
  });
  const [registros, setRegistros] = useState([]);
  const [filterDate, setFilterDate] = useState("");
  const [searchPlaca, setSearchPlaca] = useState("");
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    loadRegistros();
  }, []);

  async function loadRegistros(date=null) {
    try {
      setLoading(true);
      const url = date ? `${API_BASE}?fecha=${encodeURIComponent(date)}` : API_BASE;
      const res = await fetch(url);
      const data = await res.json();
      if (data.ok) setRegistros(data.registros);
      else alert('Error al cargar registros: '+(data.error||''));
    } catch (err) {
      console.error(err);
      alert('Error de conexión');
    } finally { setLoading(false); }
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      const res = await fetch(API_BASE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      const data = await res.json();
      if (data.ok) {
        alert('Registro creado (id: '+data.id+')');
        setForm({ ...form, nombre:'', apellido:'', placa:'', telefono:'', observaciones:'' });
        loadRegistros();
      } else alert('Error: '+(data.error||''));
    } catch (err) { console.error(err); alert('Error de conexión'); }
  }

  async function handleSalida(id) {
    if (!confirm('Registrar salida para el id '+id+'?')) return;
    try {
      const res = await fetch(`${API_BASE}/${id}/salida`, { method: 'POST' });
      const data = await res.json();
      if (data.ok) {
        alert('Salida registrada. Total: '+data.total);
        loadRegistros(filterDate || null);
      } else alert('Error: '+(data.error||''));
    } catch (err) { console.error(err); alert('Error de conexión'); }
  }

  async function handleDelete(id) {
    if (!confirm('Eliminar registro '+id+'?')) return;
    try {
      const res = await fetch(`${API_BASE}/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.ok) { alert('Eliminado'); loadRegistros(filterDate || null); }
      else alert('Error: '+(data.error||''));
    } catch (err) { console.error(err); alert('Error de conexión'); }
  }

  async function handleSearchPlaca() {
    if (!searchPlaca) { loadRegistros(); return; }
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE}/search/placa?placa=${encodeURIComponent(searchPlaca)}`);
      const data = await res.json();
      if (data.ok) setRegistros(data.registros);
      else alert('Error: '+(data.error||''));
    } catch(err) { console.error(err); alert('Error de conexión'); }
    finally { setLoading(false); }
  }

  async function handleEdit(id) {
    const reg = registros.find(r => r.id === id);
    if (!reg) return;
    setEditingId(id);
    setForm({
      nombre: reg.nombre || '',
      apellido: reg.apellido || '',
      tipo: reg.tipo || 'Auto',
      placa: reg.placa || '',
      telefono: reg.telefono || '',
      fechaEntrada: reg.fechaEntrada ? reg.fechaEntrada.slice(0,10) : new Date().toISOString().slice(0,10),
      horaEntrada: reg.horaEntrada ? reg.horaEntrada.slice(0,5) : new Date().toTimeString().slice(0,5),
      observaciones: reg.observaciones || ''
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function saveEdit(e) {
    e.preventDefault();
    if (!editingId) return;
    try {
      const res = await fetch(`${API_BASE}/${editingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      const data = await res.json();
      if (data.ok) {
        alert('Registro actualizado');
        setEditingId(null);
        loadRegistros(filterDate || null);
      } else alert('Error: '+(data.error||''));
    } catch (err) { console.error(err); alert('Error de conexión'); }
  }

  async function showReport() {
    if (!filterDate) return alert('Selecciona una fecha para reporte');
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE}/report/daily?fecha=${encodeURIComponent(filterDate)}`);
      const data = await res.json();
      if (data.ok) {
        const { totals, rows } = data.report;
        alert(`Entradas: ${totals.totalEntradas} \nRecaudado: ${totals.totalRecaudado}`);
      } else alert('Error: '+(data.error||''));
    } catch(err) { console.error(err); alert('Error de conexión'); }
    finally { setLoading(false); }
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-6xl mx-auto bg-white rounded-lg shadow p-6">
        <header className="flex items-center justify-between pb-4">
          <h1 className="text-2xl font-bold">Parqueadero Santabárbara</h1>
          <img src={MOCKUP_URL} alt="mockup" className="h-16 object-contain" />
        </header>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <form onSubmit={editingId ? saveEdit : handleSubmit} className="md:col-span-1 bg-gray-50 p-4 rounded">
            <h2 className="font-semibold mb-2">{editingId ? 'Editar registro' : 'Nuevo registro'}</h2>
            <div className="space-y-2">
              <input name="nombre" value={form.nombre} onChange={handleChange} placeholder="Nombre" className="w-full p-2 border rounded" />
              <input name="apellido" value={form.apellido} onChange={handleChange} placeholder="Apellido" className="w-full p-2 border rounded" />
              <select name="tipo" value={form.tipo} onChange={handleChange} className="w-full p-2 border rounded">
                <option>Auto</option>
                <option>Moto</option>
                <option>Camioneta</option>
                <option>Bicicleta</option>
              </select>
              <input name="placa" value={form.placa} onChange={handleChange} placeholder="Placa" className="w-full p-2 border rounded" />
              <input name="telefono" value={form.telefono} onChange={handleChange} placeholder="Teléfono" className="w-full p-2 border rounded" />
              <div className="flex gap-2">
                <input type="date" name="fechaEntrada" value={form.fechaEntrada} onChange={handleChange} className="p-2 border rounded w-1/2" />
                <input type="time" name="horaEntrada" value={form.horaEntrada} onChange={handleChange} className="p-2 border rounded w-1/2" />
              </div>
              <textarea name="observaciones" value={form.observaciones} onChange={handleChange} placeholder="Observaciones" className="w-full p-2 border rounded" />

              <div className="flex gap-2">
                <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded">{editingId ? 'Guardar' : 'Registrar'}</button>
                {editingId && <button type="button" onClick={()=>{ setEditingId(null); setForm({ ...form, nombre:'', apellido:'', placa:'', telefono:'', observaciones:'' })}} className="px-4 py-2 border rounded">Cancelar</button>}
              </div>
            </div>
          </form>

          <div className="md:col-span-2">
            <div className="flex gap-2 mb-4">
              <input type="date" value={filterDate} onChange={(e)=>{ setFilterDate(e.target.value); if(!e.target.value) loadRegistros(); }} className="p-2 border rounded" />
              <button onClick={()=>loadRegistros(filterDate || null)} className="px-3 py-2 bg-gray-200 rounded">Filtrar</button>
              <button onClick={showReport} className="px-3 py-2 bg-green-200 rounded">Reporte diario</button>
              <input placeholder="Buscar placa" value={searchPlaca} onChange={(e)=>setSearchPlaca(e.target.value)} className="p-2 border rounded ml-auto" />
              <button onClick={handleSearchPlaca} className="px-3 py-2 bg-yellow-200 rounded">Buscar</button>
            </div>

            <div>
              {loading ? <div>cargando...</div> : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {registros.length===0 && <div className="p-4 bg-gray-50 rounded">No hay registros</div>}
                  {registros.map(r => (
                    <div key={r.id} className="p-4 border rounded bg-white">
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="font-semibold">{r.nombre} {r.apellido}</div>
                          <div className="text-sm text-gray-600">{r.tipo} · Placa: {r.placa}</div>
                          <div className="text-sm text-gray-600">Entrada: {r.fechaEntrada} {r.horaEntrada}</div>
                          {r.salida && <div className="text-sm text-gray-600">Salida: {r.salida} · Total: {r.total}</div>}
                        </div>
                        <div className="flex flex-col gap-2">
                          {r.estado==='dentro' && <button onClick={()=>handleSalida(r.id)} className="px-2 py-1 bg-blue-100 rounded">Salida</button>}
                          <button onClick={()=>handleEdit(r.id)} className="px-2 py-1 bg-gray-100 rounded">Editar</button>
                          <button onClick={()=>handleDelete(r.id)} className="px-2 py-1 bg-red-100 rounded">Eliminar</button>
                        </div>
                      </div>
                      {r.observaciones && <div className="mt-2 text-sm text-gray-700">{r.observaciones}</div>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
