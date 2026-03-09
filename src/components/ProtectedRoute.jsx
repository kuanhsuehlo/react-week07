import axios from 'axios';
import { useEffect, useState } from 'react';
import { RotatingTriangles } from 'react-loader-spinner';
import { Navigate } from 'react-router';


const BASE_URL = import.meta.env.VITE_BASE_URL;
const API_PATH = import.meta.env.VITE_API_PATH;

const ProtectedRoute = ({ children }) => {
    const [isAuth, setIsAuth] = useState(false);
    const [loading, setLoading] = useState(true);


    useEffect(() => {
        // 檢查登入狀態
        const token = document.cookie
            .split("; ")
            .find((row) => row.startsWith("hexToken="))
            ?.split("=")[1];

        if (token) {
            axios.defaults.headers.common.Authorization = token;
        }

        // 確認登入得函式
        const checkUserlogin = async () => {
            try {
                await axios.post(`${BASE_URL}/v2/api/user/check`)
                setIsAuth(true);
            } catch (err) {
                alert("權限檢查失敗：", err.response?.data?.message);
                setIsAuth(false);
            } finally {
                setLoading(false)
            }
        }
        checkUserlogin();
    }, [])

    if (loading) {
        return <div className='d-flex justify-content-center'>
            <RotatingTriangles />
        </div>
    }

    // loading 結束後，才根據 isAuth 決定
    return isAuth ? children : <Navigate to="/login" />
}

export default ProtectedRoute