
export const GlobalMethodsMixin = {
  methods: {
    // 设置缓存 key value 和过期
    $setCache(key, data, timeoutInMinutes) {
      const now = new Date().getTime();
      const timeoutInMilliseconds = timeoutInMinutes ? timeoutInMinutes * 60 * 1000 : 0; // 转换为毫秒
      const item = {
        data: data,
        expire: timeoutInMilliseconds ? now + timeoutInMilliseconds : null
      };
      // alert(JSON.stringify(item));
      localStorage.setItem(key, JSON.stringify(item));
    },
    // 读取缓存 
    $getCache(key) {
      try {
        const item = localStorage.getItem(key);
        if (!item) {
          return null; // 缓存中不存在数据
        }

        const parsedItem = JSON.parse(item);
        const now = new Date().getTime();

        if (parsedItem.expire && now > parsedItem.expire) {
          // 数据已超时
          this.$removeCache(key); // 超时时删除缓存
          return null;
        }

        return parsedItem.data;
      } catch (e) {
        return null;
      }

    },

    // 拼接查询条件 
    $params(name, type, value) {
      var result = {
        name: name,
        type: type,
        value: value,
        orderBy: true,
        desc: true


      }

      return result;

    },
    // 删除缓存
    $removeCache(key) {
      localStorage.removeItem(key);
    },
    // 刷新缓存的过期时间
    $refreshCacheTimeout(key, timeoutInSeconds) {
      const data = this.$getCache(key);
      if (data !== null) {
        this.$setCache(key, data, timeoutInSeconds);
      }
    },
    // 增加最近点击的页面的缓存
    $addlatelyrouter(path) {

      // 忽略特定路径
      if (path === "/" || path === "/NotFound") {
        return;
      }

      // 获取最近访问路由的缓存
      var latelyRouter = this.$getCache("latelyrouter") || [];

      // 检查是否存在相同的路径
      if (latelyRouter.includes(path)) {
        return; // 如果存在，直接返回，不进行插入操作
      }

      // 添加新路径
      latelyRouter.push(path);

      // 删除缓存
      this.$removeCache("latelyrouter");
      // 插入缓存
      this.$setCache("latelyrouter", latelyRouter, 30);
      this.$setCache("LastPage", path, 30);


    },
    //清楚所有的缓存
    $clearAllCache() {
      localStorage.clear(); // 清除整个 localStorage
    },

  },
};


// 缓存
//router 当前用户所有路由信息
//latelyrouter 最近路由列表
//token 信息
//LastPage 最新打开的页面
// 用户信息
// userid 用户id   imgurl 用户图片路径  username 用户名称
//greeting 早上好 晚上好
//LoginTime 本次登录时间
//loadCurrentUserNavigationBar  当前选择一级导航

