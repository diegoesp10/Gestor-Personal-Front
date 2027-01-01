/**
 * Pantallas de los iPhone en puntos y su densidad. iOS solo enseña una imagen al arrancar la app si mide justo lo mismo que la pantalla;
 * con un modelo que no esté aquí, arranca con el fondo liso.
 */
export const screens = [
  {width: 375, height: 667, ratio: 2}, // SE, 8
  {width: 414, height: 896, ratio: 2}, // XR, 11
  {width: 375, height: 812, ratio: 3}, // X, 11 Pro, 12 y 13 mini
  {width: 390, height: 844, ratio: 3}, // 12, 13, 14, 16e
  {width: 393, height: 852, ratio: 3}, // 14 Pro, 15, 16
  {width: 402, height: 874, ratio: 3}, // 16 Pro, 17, 17 Pro
  {width: 414, height: 896, ratio: 3}, // XS Max, 11 Pro Max
  {width: 420, height: 912, ratio: 3}, // Air
  {width: 428, height: 926, ratio: 3}, // 12 y 13 Pro Max, 14 Plus
  {width: 430, height: 932, ratio: 3}, // 14 Pro Max, 15 y 16 Plus
  {width: 440, height: 956, ratio: 3}, // 16 y 17 Pro Max
]

/** Píxeles y archivo de la imagen de una pantalla, dentro de `public`. */
export const startupImage = ({width, height, ratio}) => {
  const pixels = {width: width * ratio, height: height * ratio}
  return {...pixels, file: `splash/${pixels.width}x${pixels.height}.png`}
}

const mediaOf = ({width, height, ratio}) =>
  `(device-width: ${width}px) and (device-height: ${height}px) and (-webkit-device-pixel-ratio: ${ratio}) and (orientation: portrait)`

/** Complemento de Vite: enlaza en la página la imagen de arranque de cada iPhone. */
export const startupImages = () => ({
  name: 'startup-images',
  transformIndexHtml: () => screens.map(screen => ({
    tag: 'link',
    attrs: {rel: 'apple-touch-startup-image', media: mediaOf(screen), href: '/' + startupImage(screen).file},
    injectTo: 'head',
  })),
})
