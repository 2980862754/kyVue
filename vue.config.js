const { defineConfig } = require("@vue/cli-service");

module.exports = defineConfig({
  transpileDependencies: [],
  lintOnSave: false, // 关闭组件命名检查
  css: {
    loaderOptions: {
      less: {
        lessOptions: {
          javascriptEnabled: true,
        },
      },
    },
  },
  configureWebpack: {
    devtool: "eval-source-map", // ✅ 放在这里
    devServer: {
      client: { overlay: false }
    }
  },
  //删除老版本用的cache
  chainWebpack: (config) => {
    // 移除所有 cache-loader 引用
    config.module.rules.values().forEach((rule) => {
      rule.uses.delete("cache-loader");
    });
  },
});
