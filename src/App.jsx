import { useState } from 'react'
import { Navbar } from "./components/Navbar"
import { Sidebar } from './components/Sidebar'
import Dashboard from './pages/Dashboard'

function App() {
  const [activeTab, setActiveTab] = useState('ai-assistant')

  const renderContent = () => {
    switch (activeTab) {
      case 'ai-assistant':
        return <Dashboard activeTab={activeTab} setActiveTab={setActiveTab} />
      default:
        return <Dashboard activeTab={activeTab} setActiveTab={setActiveTab} />
    }
  }
  return (
    <>
      <div className="flex flex-col h-screen">
        <Navbar />
        <div className="flex flex-1 overflow-hidden">
          <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
          <div className="flex-1 overflow-auto">
            {renderContent()}
          </div>
        </div>
      </div>
    </>
  )
}

export default App
