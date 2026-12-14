"use client";

import {useEffect,useState} from "react";
import {leerError} from "@/lib/fetchHelpers";
import {ANTECEDENTES,HABITOS,OPCIONES,TAMANO_MAX} from "@/lib/historiaGuiada";

type Datos = {antecedentes:string[];habitos:Record<string,string>};
type Estudio = {id:string;nombre:string;tamano:number;creadoEn:string};

export default function HistoriaMedicaGuiada({pacienteId}:{pacienteId:string}) {
  const url = "/api/pacientes/"+encodeURIComponent(pacienteId)+"/historia-guiada";
  const [datos,setDatos] = useState<Datos|null>(null);
  const [estudios,setEstudios] = useState<Estudio[]>([]);
  const [archivo,setArchivo] = useState<File|null>(null);
  const [ocupado,setOcupado] = useState(false);
  const [mensaje,setMensaje] = useState("");
  const [error,setError] = useState("");

  useEffect(()=>{
    const controller = new AbortController();
    fetch(url,{cache:"no-store",signal:controller.signal}).then(async res=>{
      if(!res.ok) throw new Error(await leerError(res,"No se pudo cargar la historia guiada"));
      const actual = await res.json();
      if(!controller.signal.aborted) {setDatos(actual.datos);setEstudios(actual.estudios);}
    }).catch(err=>{if(!controller.signal.aborted) setError(err.message);});
    return ()=>controller.abort();
  },[url]);

  async function guardar(e:React.FormEvent) {
    e.preventDefault();
    if(!datos || ocupado) return;
    setOcupado(true);setError("");setMensaje("");
    try {
      const res = await fetch(url,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify(datos)});
      if(!res.ok) throw new Error(await leerError(res,"No se pudo guardar"));
      setMensaje("Selecciones guardadas.");
    } catch(err) {setError(err instanceof Error ? err.message : "No se pudo guardar");}
    finally {setOcupado(false);}
  }

  async function adjuntar(e:React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if(!archivo || ocupado) return;
    const formulario=e.currentTarget;
    if(archivo.size>TAMANO_MAX) {setError("Máximo 2 MiB por estudio.");return;}
    setOcupado(true);setError("");setMensaje("");
    try {
      const res=await fetch(url+"?nombre="+encodeURIComponent(archivo.name),{method:"POST",headers:{"Content-Type":archivo.type},body:archivo});
      if(!res.ok) throw new Error(await leerError(res,"No se pudo adjuntar el estudio"));
      const nuevo=await res.json();
      setEstudios(prev=>[{id:nuevo.id,nombre:archivo.name,tamano:archivo.size,creadoEn:new Date().toISOString()},...prev]);
      formulario.reset();setArchivo(null);setMensaje("Estudio adjuntado al expediente.");
    } catch(err) {setError(err instanceof Error ? err.message : "No se pudo adjuntar el estudio");}
    finally {setOcupado(false);}
  }

  return <section className="card p-5 mb-6 space-y-4" aria-label="Historia médica guiada">
    <h2 className="font-medium">Historia médica guiada</h2>
    {error && <p role="alert" className="text-error text-sm">{error}</p>}
    {mensaje && <p role="status" className="text-sm">{mensaje}</p>}
    {!datos && !error && <p className="text-sm">Cargando historia guiada…</p>}
    {datos && <>
      <form className="space-y-4" onSubmit={guardar}>
        <fieldset disabled={ocupado}>
          <legend className="font-medium">Antecedentes personales</legend>
          <p className="text-xs text-inkmuted mb-2">Marca los antecedentes confirmados. Una casilla vacía no significa que se descartó.</p>
          <div className="flex flex-wrap gap-3 text-sm">{ANTECEDENTES.map(([id,nombre])=><label key={id} className="flex gap-2 items-center">
            <input type="checkbox" checked={datos.antecedentes.includes(id)} onChange={e=>{
              const checked=e.currentTarget.checked;
              setDatos(prev=>prev && {...prev,antecedentes:checked?[...prev.antecedentes,id]:prev.antecedentes.filter(k=>k!==id)});
            }}/>{nombre}
          </label>)}</div>
        </fieldset>
        <fieldset disabled={ocupado}>
          <legend className="font-medium mb-2">Hábitos</legend>
          <div className="grid gap-3 sm:grid-cols-2">{HABITOS.map(([id,nombre])=><label key={id} className="text-sm">
            {nombre}<select className="input-field w-full mt-1 px-2 py-2" value={datos.habitos[id]??""} onChange={e=>{
              const v=e.currentTarget.value;
              setDatos(prev=>prev && {...prev,habitos:{...prev.habitos,[id]:v}});
            }}><option value="">Sin evaluar</option>{OPCIONES.map(o=><option key={o} value={o}>{o}</option>)}</select>
          </label>)}</div>
        </fieldset>
        <p className="text-xs text-inkmuted">Cirugías, medicamentos, notas y antecedentes históricos se conservan en Información clínica general.</p>
        <button type="submit" className="btn-primary px-4 py-2 text-sm" disabled={ocupado}>Guardar selecciones</button>
      </form>
      <form onSubmit={adjuntar} className="space-y-2 border-t pt-4">
        <h3 className="font-medium">Fotos y estudios médicos</h3>
        <p className="text-xs text-inkmuted">Privados en el expediente. Formatos PDF, JPG y PNG, hasta 2 MiB por archivo.</p>
        <label className="block text-sm">Archivo del estudio
          <input type="file" className="block w-full mt-1" accept="image/jpeg,image/png,application/pdf" disabled={ocupado} onChange={e=>setArchivo(e.currentTarget.files?.[0]??null)}/>
        </label>
        <button type="submit" className="btn-secondary px-4 py-2 text-sm" disabled={!archivo || ocupado}>Adjuntar estudio</button>
        {estudios.length>0&&<ul className="text-sm space-y-1">
          {estudios.map(e=><li key={e.id}><a className="underline break-all" href={url+"?estudio="+encodeURIComponent(e.id)}>Descargar {e.nombre}</a></li>)}
        </ul>}
      </form>
    </>}
  </section>;
}
