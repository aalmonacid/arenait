import { defineCliConfig } from 'sanity/cli';

// Configuración del CLI de Sanity (dataset create/export/import, etc.). El dataset
// por defecto es `production`; para operar sobre otro se indica en el comando.
// El sitio y el Studio no leen este archivo (ver src/lib/sanityEnv.ts).
export default defineCliConfig({
  api: {
    projectId: 'xbayv7k2',
    dataset: 'production',
  },
});
