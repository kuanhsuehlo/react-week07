import { Link, Outlet } from "react-router"

const AdminLayout = () => {
    return (
        <div>
            <header>
                <ul className="nav">
                    <li className="nav-item">
                        <Link className="nav-link" to="/admin/product">
                            後台產品列表
                        </Link>
                    </li>
                    <li className="nav-item">
                        <Link className="nav-link" to="/admin/order">
                            後台訂單列表
                        </Link>
                    </li>
                </ul>
            </header>
            <main>
                <Outlet />
            </main>
            <footer>
                <p className="d-flex justify-content-center">© 2026 在家裡發酵</p>
            </footer>
        </div>
    )
}

export default AdminLayout