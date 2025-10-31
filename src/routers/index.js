import { createRouter, createWebHashHistory } from "vue-router";
import Login from "../views/Login";
import NotFound from "../views/Errer/NotFound";
import machineStatus from "../views/noticeboard/machineStatus";
import machineStatus1 from "../views/noticeboard/machineStatus1";
import machineStatusV1 from "../views/noticeboard/machineStatusV1";
import MachineOpePage from "../views/MachineOpe/MachineOpePage.vue";
// import MachineZ1 from "../views/MachineOpe/MachineZ1.vue";
import machineProductionSituation from "../views/noticeboard/machineProductionSituation";
import Layout from "../views/Layout";
import Home from "../views/Home";
import { GlobalMethodsMixin } from "../mixins/globalMethods";
import store from "../store/store";

var routes = [
  { path: "/", component: Login },
  // {
  //   path: "/MachineOpe/MachineZ1",
  //   component: MachineZ1,
  //   name: "MachineZ1",
  // },
  {
    path: "/MachineOpe/MachineOpePage",
    component: MachineOpePage,
    name: "MachineOpePage",
  },
  {
    path: "/noticeboard/machineStatusV1",
    component: machineStatusV1,
    name: "machineStatusV1",
  },
   {
    path: "/noticeboard/machineStatus1",
    component: machineStatus1,
    name: "machineStatus1",
  },
  {
    path: "/noticeboard/machineStatus",
    component: machineStatus,
    name: "machineStatus",
  },
  {
    path: "/noticeboard/machineProductionSituation",
    component: machineProductionSituation,
    name: "machineProductionSituation",
  },
  { path: "/NotFound", component: NotFound, name: "NotFound", hidden: true },

  {
    path: "/Layout",
    component: Layout,
    children: [
      { path: "/Home", component: Home, name: "Home" },
      { path: "/Errer", component: NotFound, name: "404Not" },
    ],
  },
];

// 加载路由
const storedRoutes = GlobalMethodsMixin.methods.$getCache("router");

if (storedRoutes != null) {
  for (const route of storedRoutes) {
    let component;
    try {
      component = await import(`/src/views${route.component}.vue`);
    } catch (error) {
      console.warn(`无法加载组件: /src/views${route.component}.vue`, error);
      continue;
    }

    // 处理子路由
    const childrenComponents = [];
    if (route.children && route.children.length > 0) {
      for (const child of route.children) {
        if (child.component.length === 0) {
          continue;
        }
        let childComponent;
        try {
          childComponent = await import(`/src/views${child.component}.vue`);
        } catch (error) {
          console.warn(
            `无法加载子组件: /src/views${child.component}.vue`,
            error
          );
          continue;
        }
        const childRoute = {
          path: child.path,
          component: childComponent.default,
          name: child.name,
          meta: { keepAlive: true, title: child.title },
        };
        childrenComponents.push(childRoute);
      }
    }

    // 创建路由对象
    const dynamicRoute = {
      path: route.path,
      component: component.default,
      children: childrenComponents,
      meta: { keepAlive: true },
    };

    // 将动态路由添加到静态路由数组中
    routes.push(dynamicRoute);
  }
}

// 创建路由实例
const router = createRouter({
  history: createWebHashHistory(),
  routes,
});

router.beforeEach((to, from, next) => {
  const routeExists = router
    .getRoutes()
    .some((route) => route.path === to.path);

  try {
    if (!routeExists) {
      next({ name: "404Not" });
      return;
    } else if (to.path === "") {
      next({ name: "404Not" });
    } else {
      next();
    }
  } catch (e) {
    next("/");
  }
});

// 加载动态路由的函数
const loadDynamicRoutes = async () => {
  const storedRoutes = GlobalMethodsMixin.methods.$getCache("router");

  if (storedRoutes == null) {
    router.push({ path: "/" });
    return;
  }

  const dynamicRoutes = [];

  // 处理路由信息
  for (const route of storedRoutes) {
    let component;
    try {
      component = await import(`/src/views${route.component}.vue`);
    } catch (error) {
      console.warn(`无法加载组件: /src/views${route.component}.vue`, error);
      continue;
    }

    // 处理子路由
    const childrenComponents = [];
    if (route.children && route.children.length > 0) {
      for (const child of route.children) {
        if (child.component.length === 0) {
          continue;
        }
        let childComponent;
        try {
          childComponent = await import(`/src/views${child.component}.vue`);
        } catch (error) {
          console.warn(
            `无法加载子组件: /src/views${child.component}.vue`,
            error
          );
          continue;
        }
        const childRoute = {
          path: child.path,
          component: childComponent.default,
          name: child.name,
          meta: { keepAlive: true, title: child.title },
        };
        childrenComponents.push(childRoute);
      }
    }

    // 创建路由对象
    const dynamicRoute = {
      path: route.path,
      component: component.default,
      children: childrenComponents,
      meta: { keepAlive: true },
    };

    dynamicRoutes.push(dynamicRoute);
  }

  // 添加路由到 Vuex 存储
  store.dispatch("addRoutesToStore", dynamicRoutes);

  // 添加路由到路由器
  dynamicRoutes.forEach((route) => {
    router.addRoute(route);
  });

  // 等待路由加载完成后再进行跳转
  router.isReady().then(() => {
    const currentPath = router.currentRoute.value.path;
    router.push(currentPath);
  });
};

// 实例化路由后立即加载动态路由
router.isReady().then(() => {
  loadDynamicRoutes();
});

export default router;
