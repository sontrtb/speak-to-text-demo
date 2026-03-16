import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import {
  QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query'
import { ToastContainer } from 'react-toastify'
import { TooltipProvider } from '@/components/ui/tooltip'
import App from './App'

import './styles.css'
import 'flatpickr/dist/themes/material_green.css'

const queryClient = new QueryClient()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <TooltipProvider>
        <QueryClientProvider client={queryClient}>
          <App />
        </QueryClientProvider>
      </TooltipProvider>
      <ToastContainer autoClose={1000} />
    </BrowserRouter>
  </StrictMode>,
)
