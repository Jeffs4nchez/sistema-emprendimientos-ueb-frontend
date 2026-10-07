// Textos del sitio público. El grupo de investigación puede editarlos aquí
// sin tocar el resto del código.
// Foto de portada: guardar una imagen como  frontend/public/img/portada.jpg
// (si no existe, se muestra un fondo azul).

export const SITIO = {
  nombre: 'GeoEmprende Bolívar',
  nombreCorto: 'GeoEmprende',
  institucion: 'Universidad Estatal de Bolívar',

  bienvenida: {
    etiqueta: 'Bienvenidos · Grupo de investigación UEB',
    titulo: 'Emprendimientos manufactureros de la provincia Bolívar',
    texto: 'Plataforma web que registra, organiza y georreferencia los emprendimientos manufactureros de la ' +
      'provincia. Conozca dónde están, qué producen y las novedades que publican, a través de un geoportal interactivo.',
    boton: 'Explorar el geoportal',
  },

  // Paneles de "Plataforma informativa" (el del centro va en azul)
  tarjetas: [
    {
      titulo: 'Investigación',
      texto: 'El levantamiento de información en territorio permite identificar los emprendimientos manufactureros de ' +
        'cada cantón y parroquia, sus productos, tipo de negocio (CIIU) y forma de organización.',
      enlace: { texto: 'Conozca al grupo', a: '#conocenos' },
    },
    {
      titulo: 'Geoportal',
      texto: 'Explore en el mapa los emprendimientos de la provincia Bolívar. Filtre por cantón, parroquia, tipo de ' +
        'negocio (CIIU) y forma de organización, y consulte la ficha de cada emprendimiento.',
      enlace: { texto: 'Ir al geoportal', a: '/geoportal' },
    },
    {
      titulo: 'Metodología',
      texto: 'Los emprendimientos se clasifican con la CIIU Rev. 4.0 del INEC (Sección C: Industrias manufactureras) y ' +
        'se ubican con puntos GPS tomados en campo por el equipo de investigación.',
      enlace: { texto: 'Ver anuncios', a: '#anuncios' },
    },
  ],

  // Texto bajo el título del collage "Nuestras parroquias"
  parroquias: 'Paisajes, plazas y tradiciones de las parroquias donde nacen los emprendimientos de la provincia Bolívar.',

  conocenos: 'Somos un grupo de investigación de la Universidad Estatal de Bolívar (Guaranda, Ecuador) dedicado al ' +
    'estudio del emprendimiento y el desarrollo productivo local. Este geoportal difunde la información levantada en ' +
    'campo para apoyar a los emprendedores, a las instituciones y a la ciudadanía en la toma de decisiones.',

  // Puntos destacados junto a "Conócenos"
  destacados: [
    'Levantamiento de información en campo, cantón por cantón.',
    'Clasificación según la CIIU Rev. 4.0 del INEC.',
    'Georreferenciación con puntos GPS.',
    'Información abierta a la ciudadanía, sin registro.',
  ],
}
