/// <reference types="vite/client" />
import type { PuenteFel } from '../preload/index'

declare global {
  interface Window {
    fel: PuenteFel
  }
}
