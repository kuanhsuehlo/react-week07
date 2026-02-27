import { RouterProvider } from "react-router"
import { routes } from "./routes"
import MessageToast from "./components/MessageToast"
const App = () => {
    return <>
        <MessageToast />
        <RouterProvider router={routes} />
    </>
}

export default App