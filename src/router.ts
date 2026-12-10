import { createHashRouter } from 'react-router'
import { routes } from './routes'

// Hash routing, because GitHub Pages can't rewrite deep links to index.html
export const router = createHashRouter(routes)
