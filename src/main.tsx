import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { BrowserRouter } from "react-router-dom"
import { Direction } from "radix-ui"
import { TooltipProvider } from "@/components/ui/tooltip"
import { Toaster } from "@/components/ui/sonner"
import { StoryProvider } from "@/story/story"
import { App } from "./App"
import "./styles/index.css"

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Direction.Provider dir="rtl">
    <BrowserRouter>
      <StoryProvider>
        <TooltipProvider delayDuration={200}>
          <App />
          <Toaster position="top-center" dir="rtl" />
        </TooltipProvider>
      </StoryProvider>
    </BrowserRouter>
    </Direction.Provider>
  </StrictMode>,
)
