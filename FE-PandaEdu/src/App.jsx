import { ToastContainer } from 'react-toastify'
import './App.css'
import { LoadingProvider } from './contexts/LoadingProvider'
import Router from './route/router'

function App() {
    return (
        <>
            <LoadingProvider>
                <Router />
            </LoadingProvider>
            <ToastContainer
             hideProgressBar
             autoClose={3000}
             position="top-right"
                limit={3}
            />
        </>
    )
}

export default App
