

export const emailValidation = {
    required: '請輸入 Email',
    pattern: {
        value: /^\S+@\S+$/i,
        message: "Email 格式不正確",
    }
}

export const nameValidation = {
    required: '請輸入姓名',
    minLength: {
        value: 2,
        message: '姓名至少2個字'
    }
}

export const telValidation = {
    required: '請輸入電話',
    minLength: {
        value: 10,
        message: '號碼至少10碼'
    },
    pattern: {
        value: /^\d+$/,
        message: "電話僅能輸入數字",
    }
}

export const passwordValidation = {
    required: '請輸入密碼',
    minLength: {
        value: 6,
        message: '密碼最少 6 碼'
    }
}