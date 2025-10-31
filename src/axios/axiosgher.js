import axios from "axios";
import router from "../routers/index";
import { GlobalMethodsMixin } from "../mixins/globalMethods";
import { Message } from "view-ui-plus";

const config = window.url || {};
const isDevelopment = process.env.NODE_ENV === "development";
const axiosInstance = axios.create({
  baseURL: isDevelopment
    ? config.gherdev // 开发环境
    : config.gherpro, // 生产环境
});

// 用于记录是否已经提示过登录失效
let isLoginExpiredPrompted = false;

// 在请求拦截器中设置请求头
axiosInstance.interceptors.request.use((config) => {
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

// 在响应拦截器中处理各种响应情况
axiosInstance.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    console.log("走了这里12");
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
        router.push("/");
        return Promise.resolve(null);
      }
    }
    console.log("走了这里1");
    // 处理400数据验证错误
    if (error.response && error.response.status === 400) {
      console.log("走了这里");

      // 提取Message字段显示，如果不存在则显示默认提示
      const errorMsg = error.response.data?.Message || "数据验证错误";
      Message.error(errorMsg);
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