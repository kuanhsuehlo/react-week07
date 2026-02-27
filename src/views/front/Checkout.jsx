import axios from "axios";
import { useEffect, useState, useRef } from "react";
import { useForm } from "react-hook-form";
import Swal from 'sweetalert2';
import { currency } from "../../utils/filter";
import { Blocks } from "react-loader-spinner";
import * as bootstrap from 'bootstrap';
import SingleProductModal from "../../components/SingleProductModal";
import { emailValidation, nameValidation, telValidation } from "../../utils/validation";



const BASE_URL = import.meta.env.VITE_BASE_URL;
const API_PATH = import.meta.env.VITE_API_PATH;

const Checkout = () => {
    // 這是一個陣列資料
    const [product, setProduct] = useState({});
    const [products, setProducts] = useState([]);
    const [cart, serCart] = useState([]);
    const [loadingCartId, setLoadingCartId] = useState(null);
    const [loadingProductId, setLoadingProductId] = useState(null);
    const productModalRef = useRef(null)

    // 表單的hook
    const {
        register,
        handleSubmit,
        reset,
        formState: { errors }
    } = useForm({
        mode: 'onChange'
    });
    // 取得購物車資料
    // 使用useEffect初始化頁面，執行api
    useEffect(() => {
        const getProducts = async () => {
            try {
                const res = await axios.get(`${BASE_URL}/v2/api/${API_PATH}/products`)
                // 把資料放入setProducts裡
                setProducts(res.data.products);
            } catch (err) {
                Swal.fire({
                    icon: 'error',
                    title: '錯誤',
                    text: err.response?.data?.message || '更新失敗'
                })
            }
        }
        // 這裡要呼叫才會取得
        getProducts();
        const getCart = async () => {
            try {
                const res = await axios.get(`${BASE_URL}/v2/api/${API_PATH}/cart`)
                serCart(res.data.data);
            } catch (err) {
                Swal.fire({
                    icon: 'error',
                    title: '錯誤',
                    text: err.response?.data?.message || '取得購物車失敗'
                })
            }
        }
        getCart();

        productModalRef.current = new bootstrap.Modal("#productModal", {
            keyboard: false
        });
        // Modal 關閉時移除焦點
        document
            .querySelector("#productModal")
            .addEventListener("hide.bs.modal", () => {
                if (document.activeElement instanceof HTMLElement) {
                    document.activeElement.blur();
                }
            });
    }, []);

    const updateCart = async (cartId, productId, qty = 1) => {
        try {
            const data = {
                product_id: productId,
                qty
            }
            const res = await axios.put(`${BASE_URL}/v2/api/${API_PATH}/cart/${cartId}`, { data })
            Swal.fire({
                icon: 'success',
                title: '成功',
                text: res.data.message,
                timer: 1500,
                showConfirmButton: false
            })
            const resUpdate = await axios.get(`${BASE_URL}/v2/api/${API_PATH}/cart`)
            serCart(resUpdate.data.data);
        } catch (err) {
            Swal.fire({
                icon: 'error',
                title: '錯誤',
                text: err.response?.data?.message || '更新失敗'
            })
        }
    }

    const delCart = async (cartId) => {
        const result = await Swal.fire({
            title: '確定要刪除嗎?',
            text: "此操作無法復原!",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: '確定刪除',
            cancelButtonText: '取消'
        })

        if (result.isConfirmed) {
            try {
                await axios.delete(`${BASE_URL}/v2/api/${API_PATH}/cart/${cartId}`)
                Swal.fire({
                    icon: 'success',
                    title: '已刪除!',
                    text: '商品已從購物車移除',
                    timer: 1500,
                    showConfirmButton: false
                })
                const resDel = await axios.get(`${BASE_URL}/v2/api/${API_PATH}/cart`)
                serCart(resDel.data.data);
            } catch (err) {
                Swal.fire({
                    icon: 'error',
                    title: '錯誤',
                    text: err.response?.data?.message || '刪除失敗'
                })
            }
        }
    }

    const deleteCartAll = async () => {
        const result = await Swal.fire({
            title: '確定要清空購物車嗎?',
            text: "所有商品都會被移除!",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: '確定清空',
            cancelButtonText: '取消'
        })

        if (result.isConfirmed) {
            try {
                await axios.delete(`${BASE_URL}/v2/api/${API_PATH}/carts`)
                Swal.fire({
                    icon: 'success',
                    title: '已清空!',
                    text: '購物車已清空',
                    timer: 1500,
                    showConfirmButton: false
                })
                const resDelAll = await axios.get(`${BASE_URL}/v2/api/${API_PATH}/cart`)
                serCart(resDelAll.data.data);
            } catch (err) {
                Swal.fire({
                    icon: 'error',
                    title: '錯誤',
                    text: err.response?.data?.message || '清空失敗'
                })
            }
        }
    }

    const addToCart = async (id, qty = 1) => {
        setLoadingCartId(id)
        try {
            const data = {
                product_id: id,
                qty
            }
            const res = await axios.post(`${BASE_URL}/v2/api/${API_PATH}/cart`, { data })
            Swal.fire({
                icon: 'success',
                title: '成功',
                text: res.data.message,
                timer: 1500,
                showConfirmButton: false
            })
            const res02 = await axios.get(`${BASE_URL}/v2/api/${API_PATH}/cart`)
            serCart(res02.data.data);
        } catch (err) {
            Swal.fire({
                icon: 'error',
                title: '錯誤',
                text: err.response?.data?.message || '更新失敗'
            })
        } finally {
            setLoadingCartId(null)
        }
    }

    const onSubmit = async (formData) => {
        console.log(formData);
        try {
            const data = {
                user: {
                    name: formData.name,
                    email: formData.email,
                    tel: formData.tel,
                    address: formData.address
                },
                message: formData.message || ''
            };
            const res = await axios.post(`${BASE_URL}/v2/api/${API_PATH}/order`, {
                data
            });
            Swal.fire({
                icon: 'success',
                title: '訂單已送出!',
                text: res.data.message,
                timer: 2000,
                showConfirmButton: false
            });
            // 重新取得購物車
            const res02 = await axios.get(`${BASE_URL}/v2/api/${API_PATH}/cart`)
            serCart(res02.data.data);
            reset();
        } catch (err) {
            Swal.fire({
                icon: 'error',
                title: '訂單送出失敗',
                text: err.response?.data?.message || '請稍後再試'
            });
        }

    }

    const handleroduct = async (id) => {
        setLoadingProductId(id)
        try {
            const res = await axios.get(`${BASE_URL}/v2/api/${API_PATH}/product/${id}`)
            console.log(res);
            setProduct(res.data.product);
        } catch (err) {
            Swal.fire({
                icon: 'error',
                title: '錯誤',
                text: err.response?.data?.message || '更新失敗'
            })
        } finally {
            setLoadingProductId(null)
        }
        productModalRef.current.show();
    };

    const closeModal = () => {
        productModalRef.current.hide();
    }
    return (<div className="container">
        {/* 產品列表 */}
        <table className="table align-middle">
            <thead>
                <tr>
                    <th>圖片</th>
                    <th>商品名稱</th>
                    <th>價格</th>
                    <th></th>
                </tr>
            </thead>
            <tbody>
                {products.map((product) => {
                    return (
                        <tr key={product.id}>
                            <td style={{ width: "200px" }}>
                                <div
                                    style={{
                                        height: "100px",
                                        backgroundSize: "cover",
                                        backgroundPosition: "center",
                                        backgroundImage: `url(${product.imageUrl})`,
                                    }}
                                ></div>
                            </td>
                            <td>{product.title}</td>
                            <td>
                                <del className="h6">原價：{product.origin_price}</del>
                                <div className="h5">特價：{product.price}</div>
                            </td>
                            <td>
                                <div className="btn-group btn-group-sm">
                                    <button type="button" className="btn btn-outline-secondary"
                                        onClick={() => handleroduct(product.id)}
                                        disabled={loadingProductId === product.id}
                                    >
                                        {loadingProductId === product.id ? (<Blocks
                                            height="20"
                                            width="20"
                                            color="#4fa94d"
                                            ariaLabel="blocks-loading"
                                            wrapperStyle={{}}
                                            wrapperClass="blocks-wrapper"
                                            visible={true}
                                        />) : '查看更多'}
                                    </button>
                                    <button type="button" className="btn btn-outline-danger"
                                        onClick={() => addToCart(product.id)}
                                        disabled={loadingCartId === product.id}
                                    >
                                        {loadingCartId === product.id ? (<Blocks
                                            height="20"
                                            width="20"
                                            color="#4fa94d"
                                            ariaLabel="blocks-loading"
                                            wrapperStyle={{}}
                                            wrapperClass="blocks-wrapper"
                                            visible={true}
                                        />) : '加到購物車'}
                                    </button>
                                </div>
                            </td>
                        </tr>
                    )
                })}
            </tbody>
        </table>
        <h2>購物車列表</h2>
        <div className="text-end mt-4">
            <button
                type="button"
                className="btn btn-outline-danger"
                onClick={(e) => deleteCartAll(e)}>
                清空購物車
            </button>
        </div>
        <table className="table">
            <thead>
                <tr>
                    <th scope="col"></th>
                    <th scope="col">品名</th>
                    <th scope="col">數量/單位</th>
                    <th scope="col">小計</th>
                </tr>
            </thead>
            <tbody>
                {cart?.carts?.map((cartProduct) => {
                    return (<tr key={cartProduct.id}>
                        <td>
                            <button
                                type="button"
                                className="btn btn-outline-danger btn-sm"
                                onClick={() => delCart(cartProduct.id)}
                            >
                                刪除
                            </button>
                        </td>
                        <th scope="row">{cartProduct.product.title}</th>
                        <td>
                            <div className="input-group input-group-sm mb-3">
                                {/* 可以增加產品的數量，使用put的方法加入 */}
                                <input type="number"
                                    className="form-control"
                                    aria-label="Sizing example input" aria-describedby="inputGroup-sizing-sm"
                                    defaultValue={cartProduct.qty}
                                    onChange={(e) => updateCart(cartProduct.id, cartProduct.product_id, Number(e.target.value))}
                                />
                                <span className="input-group-text" id="inputGroup-sizing-sm">份</span>
                            </div>
                        </td>
                        <td className="text-end">{currency(cartProduct.final_total)}</td>
                    </tr>)
                })}
            </tbody>
            <tfoot>
                <tr>
                    <td className="text-end" colSpan="3">
                        總計
                    </td>
                    <td className="text-end">{currency(cart.final_total)}</td>
                </tr>
            </tfoot>
        </table>
        {/* 結帳頁面 */}
        <div className="my-5 row justify-content-center">
            <form className="col-md-6" onSubmit={handleSubmit(onSubmit)}>
                <div className="mb-3">
                    <label htmlFor="email" className="form-label">
                        Email
                    </label>
                    <input
                        id="email"
                        name="email"
                        type="email"
                        className="form-control"
                        placeholder="請輸入 Email"
                        {...register('email', emailValidation)}
                    />
                    {errors.email && (
                        <div className="text-danger">{errors.email.message}</div>
                    )}
                </div>

                <div className="mb-3">
                    <label htmlFor="name" className="form-label">
                        收件人姓名
                    </label>
                    <input
                        id="name"
                        name="name"
                        type="text"
                        className="form-control"
                        placeholder="請輸入姓名"
                        // defaultValue="小明"
                        {...register('name', nameValidation)}
                    />
                    {errors.name && (
                        <div className="text-danger">{errors.name.message}</div>
                    )}
                </div>

                <div className="mb-3">
                    <label htmlFor="tel" className="form-label">
                        收件人電話
                    </label>
                    <input
                        id="tel"
                        name="tel"
                        type="tel"
                        className="form-control"
                        placeholder="請輸入電話"
                        // defaultValue="0912345678"
                        {...register('tel', telValidation)}
                    />
                    {errors.tel && (
                        <div className="text-danger">{errors.tel.message}</div>
                    )}
                </div>

                <div className="mb-3">
                    <label htmlFor="address" className="form-label">
                        收件人地址
                    </label>
                    <input
                        id="address"
                        name="address"
                        type="text"
                        className="form-control"
                        placeholder="請輸入地址"
                        // defaultValue="臺北市信義區信義路5段7號"
                        {...register('address', {
                            required: '請輸入地址',
                        })}
                    />
                    {errors.address && (
                        <div className="text-danger">{errors.address.message}</div>
                    )}
                </div>

                <div className="mb-3">
                    <label htmlFor="message" className="form-label">
                        留言
                    </label>
                    <textarea
                        id="message"
                        className="form-control"
                        cols="30"
                        rows="10"
                        {...register('message')}
                    ></textarea>
                </div>
                <div className="text-end">
                    <button type="submit" className="btn btn-danger">
                        送出訂單
                    </button>
                </div>
            </form>
        </div>

        <SingleProductModal product={product} addToCart={addToCart} closeModal={closeModal} />
    </div>)
}

export default Checkout