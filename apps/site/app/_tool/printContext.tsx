'use client'

import {
  DEFAULT_SETTINGS,
  type PrintSettings
} from 'newspaper-image/core'
import { createContext, useContext } from 'react'

// SettingsTool provides its live settings; outside it the defaults.
export const PrintContext = createContext<PrintSettings>(
  DEFAULT_SETTINGS
)

export const usePrintSettings = () =>
  useContext(PrintContext)
