// Datos que se muestran al desplegar un punto del geoportal.
/** Datos del punto, en el orden pedido por el grupo de investigación. */
export function camposPunto(e, ubicacion) {
  const representante = e.propietario ? `${e.propietario.nombres} ${e.propietario.apellidos}` : null
  return [
    ['Tipo de producción', e.tipo_produccion],
    ['Parroquia', e.parroquia && `${e.parroquia.nombre} (${e.parroquia.canton?.nombre})`],
    ['Tipo de negocio', e.actividad && `${e.actividad.codigo_ciiu} · ${e.actividad.nombre}`],
    ['Punto de referencia', ubicacion?.referencia || ubicacion?.direccion || e.direccion],
    ['Productos', e.productos?.map((p) => p.nombre).join(', ')],
    ['Año de creación', e.fecha_inicio?.slice(0, 4)],
    ['Representante legal', representante],
    ['Contacto', e.celular],
    ['Canal de comercialización', e.canal_comercializacion],
  ]
}
