// Set NODE_PATH to an existing node_modules with esbuild 0.25.12, react and react-dom 19.2.7 and lucide-react 1.21.0.
const nodePaths = process.env.NODE_PATH?.split(require("path").delimiter)
require('esbuild').buildSync({entryPoints:['main.tsx'],nodePaths,bundle:true,minify:true,jsx:'automatic',outfile:'site.js',legalComments:'inline'})
require('esbuild').buildSync({entryPoints:['pricing.tsx'],nodePaths,bundle:true,minify:true,jsx:'automatic',outfile:'pricing.js',legalComments:'inline'})


// Compile only the stepper utilities with Tailwind 3 and PostCSS 8.
const fs = require('node:fs')
const source = fs.readFileSync('components/ui/process-stepper-line-art.tsx','utf8')
const bento = fs.readFileSync('components/ui/animated-bento-features.tsx','utf8')
const theme = {extend:{colors:{
  background:'#fbfaf9', foreground:'#121212', muted:{DEFAULT:'#f2f0ed',foreground:'#474645'},
  border:'#e5d5c3', primary:{DEFAULT:'#121212',foreground:'#fff'},
  card:{DEFAULT:'#ffffff',foreground:'#121212'}
}}}
const tailwind = require('tailwindcss')({
  content: [{raw:source.replace(/^const (ART|DM_).*$/gm,'').replace(/^\{p:.*$/gm,''),extension:'tsx'}],
  theme
})
const bentoTailwind = require('tailwindcss')({
  content: [{raw:bento, extension:'tsx'}],
  theme
})
require('postcss')([tailwind]).process('@tailwind utilities;', {from:undefined})
  .then(result => fs.writeFileSync('process.css',result.css))
  .catch(error => {console.error(error);process.exitCode=1})
require('postcss')([bentoTailwind]).process('@tailwind utilities;', {from:undefined})
  .then(result => fs.writeFileSync('bento.css', '*,::before,::after{--tw-translate-x:0;--tw-translate-y:0;--tw-rotate:0;--tw-skew-x:0;--tw-skew-y:0;--tw-scale-x:1;--tw-scale-y:1;--tw-ring-inset: ;--tw-ring-offset-width:0px;--tw-ring-offset-color:#fff;--tw-ring-color:rgb(37 77 250 / .5);--tw-ring-offset-shadow:0 0 #0000;--tw-ring-shadow:0 0 #0000;--tw-shadow:0 0 #0000;--tw-shadow-colored:0 0 #0000;--tw-blur: ;--tw-brightness: ;--tw-contrast: ;--tw-grayscale: ;--tw-hue-rotate: ;--tw-invert: ;--tw-saturate: ;--tw-sepia: ;--tw-drop-shadow: }\n' + result.css))
  .catch(error => {console.error(error);process.exitCode=1})

