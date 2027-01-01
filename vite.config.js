import {defineConfig} from 'vite'
import tailwindcss from '@tailwindcss/vite'
import {startupImages} from './build/startupImages.js'

// "use client" solo afecta a React Server Components, que esta app no usa.
const isLibraryDirective=({code,message})=>code==='MODULE_LEVEL_DIRECTIVE'&&message.includes('use client')&&message.includes('node_modules')

export default defineConfig({
  plugins:[tailwindcss(),startupImages()],
  build:{rolldownOptions:{onwarn:(warning,warn)=>{if(!isLibraryDirective(warning))warn(warning)}}},
  server:{proxy:{'/api':{target:'http://localhost:5190',secure:false}}},
})
