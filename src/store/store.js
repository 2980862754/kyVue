import { createStore } from 'vuex';
import createPersistedState from 'vuex-persistedstate';

export default createStore({
  plugins: [
    // 使用 vuex-persistedstate 持久化 Vuex 状态（默认 localStorage）
    createPersistedState({
      key: 'vuex_routes', // 存储的 key（可自定义）
      paths: ['dynamicRoutes', 'activeTag'], // 只持久化 dynamicRoutes 和 activeTag
    }),
  ],

  state: {
    dynamicRoutes: [], // 存储动态路由
    activeTag: null,   // 当前激活的标签页
  },

  mutations: {
    SET_DYNAMIC_ROUTES(state, routes) {
      state.dynamicRoutes = routes;
    },
    SET_ACTIVE_TAG(state, tag) {
      state.activeTag = tag;
    },
  },

  actions: {
    // /**
    //  * 动态加载路由（支持刷新后恢复）
    //  * @param {Array} storedRoutes - 从缓存/后端获取的路由配置
    //  */
    // async loadRoutes({ commit }, storedRoutes) {
    //   if (!storedRoutes || !storedRoutes.length) return;

    //   const dynamicRoutes = [];
    //   for (const route of storedRoutes) {
    //     try {
    //       // 动态加载组件
    //       const component = await import(`/src/views${route.component}.vue`);
          
    //       // 处理子路由
    //       const children = [];
    //       if (route.children?.length) {
    //         for (const child of route.children) {
    //           if (!child.component) continue;
    //           try {
    //             const childComponent = await import(`/src/views${child.component}.vue`);
    //             children.push({
    //               path: child.path,
    //               component: childComponent.default,
    //               name: child.name,
    //               meta: { ...child.meta },
    //             });
    //           } catch (error) {
    //             console.error(`加载子路由失败: ${child.component}`, error);
    //           }
    //         }
    //       }

    //       // 构造动态路由对象
    //       dynamicRoutes.push({
    //         path: route.path,
    //         component: component.default,
    //         children,
    //         meta: { ...route.meta },
    //       });
    //     } catch (error) {
    //       console.error(`加载路由失败: ${route.component}`, error);
    //     }
    //   }

    //   commit('SET_DYNAMIC_ROUTES', dynamicRoutes);
    //   return dynamicRoutes; // 返回加载后的路由（供 router 使用）
    // },

    // 设置当前激活的标签页
    setActiveTag({ commit }, tag) {
      commit('SET_ACTIVE_TAG', tag);
    },
  },

  getters: {
    getDynamicRoutes: (state) => state.dynamicRoutes,
    getActiveTag: (state) => state.activeTag,
  },
});