'use client'

import { defineConfig } from 'sanity'
import { structureTool } from 'sanity/structure'

import { dataset, projectId } from './sanity/env'
import { schemaTypes } from './sanity/schemaTypes'

export default defineConfig({
  name: 'thebeetamin',
  title: 'TheBeetamin',
  basePath: '/studio',
  projectId: projectId || 'xxxxxxxx',
  dataset,
  plugins: [structureTool()],
  schema: { types: schemaTypes },
})
