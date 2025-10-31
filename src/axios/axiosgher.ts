import axios from "axios";
// import router from "../routers/index";
import { GlobalMethodsMixin } from "../mixins/globalMethods";
import { Message } from "view-ui-plus";

const config = window.url || {};
const isDevelopment = process.env.NODE_ENV === "development";
const axiosInstance = axios.create({
  baseURL: isDevelopment
    ? config.gherdev // 开发环境
    : config.gherpro, // 生产环境
});

// const axiosInstance = axios.create({
//     baseURL: 'http://39.107.52.118:9101/'
// });
// 用于记录是否已经提示过登录失效
let isLoginExpiredPrompted = false;

// 在请求拦截器中设置Content-Type为application/json
axiosInstance.interceptors.request.use((config) => {
  // config.headers['Content-Type'] = 'application/json';
  const token = GlobalMethodsMixin.methods.$getCache("token");
  if (token) {
    config.headers["Token"] = token;
  }
  const userId = GlobalMethodsMixin.methods.$getCache("userid");
  if (userId) {
    config.headers['User-Id'] = userId;
  }
  return config;
});

// 在响应拦截器中处理Token验证失败的情况
axiosInstance.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (!error.response) {
      Message.error("网络错误！");
    }

    // 处理401未授权（登录失效）
    if (error.response && error.response.status === 401) {
      if (
        error.response.data &&
        error.response.data.code === 100000 &&
        !isLoginExpiredPrompted
      ) {
        GlobalMethodsMixin.methods.$clearAllCache();
        Message.error("登录已失效！");
        isLoginExpiredPrompted = true;
        // router.push("/");
        return Promise.resolve(null); // 直接返回 null 避免错误继续传播
      }
    }


    if (error.response && error.response.status === 400) {
  
      const errorMessage = error.response.data?.Message || "数据验证错误";
      Message.error(errorMessage);
      return Promise.reject(error);
    }

    // 处理500服务器错误
    if (error.response && error.response.status === 500) {
      if (error.response.data) {
        switch (error.response.data.code) {
          case 40000001:
            Message.error(error.response.data.messagex);
            break;
          case 999999:
            Message.error(error.response.data.messagex);
            break;
          case 0:
            break;
          default:
            Message.error(error.response.data.messagex);
            break;
        }
      }
      return Promise.reject(error);
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;