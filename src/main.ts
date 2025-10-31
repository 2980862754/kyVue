import { createApp } from "vue";
import ViewUIPlus from "view-ui-plus";
import App from "./App.vue";
import router from "./routers";
import "view-ui-plus/dist/styles/viewuiplus.css";
import AxiosPlugin from "./axios/axios";
import axiosgher from "./axios/axiosgher";
import { GlobalMethodsMixin } from "./mixins/globalMethods";
import store from "./store/store";
import "./my-theme/index.less";
import * as echarts from "echarts";
import Antd from "ant-design-vue";
import "ant-design-vue/dist/reset.css";

// import infiniteScroll from 'vue-infinite-scroll'
// import ElementUI from 'element-ui';

declare global {
  interface Window {
    url?: {
      gherdev?: string;
      gherpro?: string;
    };
  }
}

declare global {
  namespace NodeJS {
    interface ProcessEnv {
      NODE_ENV: "development" | "production";
    }
  }
}

const app = createApp(App);
app.config.warnHandler = () => null;
app.mixin(GlobalMethodsMixin);
app.use(store);
app.config.globalProperties.$echarts = echarts;
app.use(AxiosPlugin);
app.config.globalProperties.$axiosgher = axiosgher;
app.use(ViewUIPlus).use(Antd).use(router).mount("#app");
