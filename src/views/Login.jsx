import axios from 'axios';
// import { useState } from 'react'
import { useForm } from 'react-hook-form';
import { emailValidation, passwordValidation } from '../utils/validation';
import { useNavigate } from 'react-router';


const BASE_URL = import.meta.env.VITE_BASE_URL;
const API_PATH = import.meta.env.VITE_API_PATH;

const Login = ({ getProduct, setIsAuth }) => {
    // const [account, setAccount] = useState({
    //     username: '',
    //     password: ''
    // });

    const navigate = useNavigate();

    const {
        register,
        formState: { errors, isValid },
        handleSubmit,
        reset,
    } = useForm({
        mode: "onChange",
        defaultValues: {
            username: '',
            password: ''
        }
    });

    // 帳號和密碼輸入的函式
    // const handleInputChange = (e) => {
    //     // 解構name和value
    //     const { name, value } = e.target;
    //     setAccount((preData) => ({
    //         ...preData, [name]: value
    //     }))
    // }

    // 登入帳密的函式
    const onSubmit = async (formData) => {
        // e.preventDefault();
        try {
            const res = await axios.post(`${BASE_URL}/v2/admin/signin`, formData)
            const { token, expired } = res.data;
            // document.cookie = `hexToken=${token}; expires=${expired}`;
            document.cookie = `hexToken=${token}; expires=${new Date(expired).toUTCString()}; path=/`;

            axios.defaults.headers.common['Authorization'] = token;

            // 這兩個沒辦法單獨移過來，所以只能用props傳遞
            // setIsAuth(true);
            // getProduct();
            reset();
            navigate('/admin/product')
        } catch (err) {
            console.log(err);
        }
    }

    return (<div className="d-flex flex-column justify-content-center align-items-center vh-100">
        <h1 className="mb-5">請先登入</h1>
        <form onSubmit={handleSubmit(onSubmit)} className="d-flex flex-column gap-3">
            <div className="form-floating mb-3">
                <input
                    // name='username'
                    // value={account.username} 
                    // onChange={handleInputChange} 
                    type="email"
                    className="form-control"
                    id="username"
                    name='username'
                    placeholder="name@example.com"
                    {...register('username', emailValidation)}
                />
                <label htmlFor="username">Email address</label>
                {errors.username && (<p className='text-danger'>{errors.username.message}</p>)}
            </div>
            <div className="form-floating">
                <input
                    // name='password'
                    // value={account.password} 
                    // onChange={handleInputChange} 
                    type="password"
                    className="form-control"
                    id="password"
                    name='password'
                    placeholder="Password"
                    {...register('password', passwordValidation)}
                />
                <label htmlFor="password">Password</label>
                {errors.password && (<p className='text-danger'>{errors.password.message}</p>)}
            </div>
            <button className="btn btn-primary"
                disabled={!isValid}>登入</button>
        </form>
        <p className="mt-5 mb-3 text-muted">&copy; 2026~∞ - 在家裡發酵</p>
    </div>
    )
}

export default Login